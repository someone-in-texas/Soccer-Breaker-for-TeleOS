// The computer reads the same printed crosses and drives with the same
// taps. No peeking under a crate or changing a turn after seeing a rival's.
(() => {
  'use strict'
  const S=globalThis.SB,F=S.fuse,dirs=Object.keys(S.axes)
  const {speed}=F
  // Fuseball only. Give players time to leave the serve, then space out
  // attacks even with extra bomb bags. Timing and lookahead are in ticks.
  const levels=[null,
    {start:240,rest:240,look:48, margin:0,miss:.24, care:.6},
    {start:165,rest:174,look:72, margin:0,miss:.15, care:1},
    {start:108,rest:124,look:100,margin:1,miss:.075,care:2},
    {start:72, rest:84, look:126,margin:3,miss:.035,care:3}]
  // A ball can't simply wait in a cul-de-sac. Check that a way *out*
  // still exists at each beat of the fuse, allowing a reverse on any tile.
  function escapeRoute(m,danger,reach,step,{margin,look},t){
    const reachSet=new Set(reach)
    const fuse=F.duration(t)
    const depth=Math.ceil(Math.min(look,fuse+F.fire+10)/step)
    const visited=new Map()
    function reachable(i,d){
      const code=i+d*m.w*m.h
      if(visited.has(code))return visited.get(code)
      const enter=(d-.5)*step-margin,leave=(d+.5)*step+margin
      if(m.heatAt[i]-t<=leave||danger.get(i)?.some(v=>v+F.fire>=enter&&v<=leave)||
         reachSet.has(i)&&fuse+F.fire>=enter&&fuse<=leave)return false
      if(d>=depth)return true
      const safe=dirs.some(dir=>{
        const a=F.neighbor(m,i,dir)
        return a>=0&&!m.blocks[a]&&reachable(a,d+1)
      })
      visited.set(code,safe)
      return safe
    }
    return i=>reachable(i,1)
  }
  function coach(g){
    const inputs={}
    for(const p of g.players){
      if(!p.alive||!p.cpu)continue
      const b=p.ball,k=F.cell(g.map,b),pt=F.point(g.map,k)
      const brain=p.brain??={rand:S.rng(g.seed^Math.imul(p.num,0x425f1e53)),recent:[],next:0,attack:levels[p.cpu].start+p.num*3}
      if(brain.brake){
        const {aim,until}=brain.brake
        const wait=g.t<until&&g.map.heatAt[k]>g.t+24&&
          !g.bombs.some(a=>a.fire<g.t+22&&a.cells.includes(k))
        inputs[p.num]={hold:wait,aim}
        if(!wait)delete brain.brake
        continue
      }
      if(g.t<brain.next)continue
      // Make one decision when passing the centre, including on a bank.
      if(Math.max(Math.abs(b.x-pt.x),Math.abs(b.y-pt.y))>speed(p,g.t)*.62)continue
      brain.next=g.t+5
      brain.recent.unshift(k)
      if(brain.recent.length>10)brain.recent.pop()
      inputs[p.num]=think(g,p,k,brain)
    }
    return inputs
  }
  function think(g,p,k,brain){
    const {map:m,t}=g,level=levels[p.cpu],{care}=level
    const {rand,recent}=brain
    const rivals=g.players.filter(a=>a.alive&&a!==p).map(a=>F.cell(m,a.ball))
    const danger=new Map(),gifts=new Map()
    for(const a of g.loose)if(a.at<=t)gifts.set(a.cell,a.kind)
    for(const b of [...g.bombs,...g.flames])for(const i of b.cells){
      const left=b.fire-t
      if(!danger.has(i))danger.set(i,[])
      danger.get(i).push(left)
    }
    // Both bomb types share the CPU's attack schedule. B can stand in
    // when A is busy without adding extra attacks between decisions.
    const big=F.canPlant(g,p),basic=!big&&F.canPlant(g,p,true)
    const reach=F.cross(m,k,basic?1:p.range)
    const block=reach.some(i=>m.blocks[i])
    const gap=(i,j)=>Math.abs(i%m.w-j%m.w)+Math.abs(Math.floor(i/m.w)-Math.floor(j/m.w))
    const close=reach.some(i=>rivals.some(j=>gap(i,j)<=(care>=3?2:1)))
    const chance=close?.86:block?.52:.026
    const tryBomb=t>=brain.attack&&(big||basic)&&!danger.has(k)&&rand()<chance*(.34+p.cpu*.16)
    const step=32/speed(p,t)
    const route=escapeRoute(m,danger,[],step,level,t)
    const after=tryBomb&&escapeRoute(m,danger,reach,step,level,t)
    const options=[]
    for(const dir of dirs){
      const first=F.neighbor(m,k,dir)
      if(first<0||m.blocks[first])continue
      const [x,y]=S.axes[dir],b=p.ball
      let score=(x*b.vx+y*b.vy)*1.65+rand()*(5.7-care)
      let refuge=false,best=-Infinity
      const seen=new Set([k,first]),q=[[first,1]]
      // Find a reachable pocket. A safe landing behind a lethal square
      // isn't a route, even when that landing has a power-up on it.
      for(let j=0;j<q.length;j++){
        const [i,d]=q[j],at=d*step,early=at-step/2,late=at+step/2+care
        const threat=danger.get(i)
        if(m.heatAt[i]-t<late||threat?.some(v=>v+F.fire>=early&&v<=late))continue
        const open=!threat&&!reach.includes(i)&&m.heatAt[i]-t>F.duration(t)
        if(open)refuge=true
        let value=-d*1.45
        if(threat)value-=care*(threat.some(v=>v<80)?4.3:1.7)
        if(tryBomb&&!open)value-=7
        if(m.heatAt[i]-t<F.warning)value-=16
        if(recent.includes(i))value-=5
        if(gifts.has(i)){
          const kind=gifts.get(i),{stat,max}=S.prizes[kind]
          value+=stat&&p[stat]>=max?0:({curse:-9,brake:1,bomb:6,basic:2,reach:4,wheel:3,speed:4})[kind]
        }
        if(rivals.length)value-=Math.min(...rivals.map(r=>gap(i,r)))*.68
        if(!danger.has(k)&&big&&F.cross(m,i,p.range).some(a=>m.blocks[a]))value+=1.9
        best=Math.max(value,best)
        if(d>=1+p.cpu)continue
        for(const next of dirs){
          const a=F.neighbor(m,i,next)
          if(a>=0&&!m.blocks[a]&&!seen.has(a)){seen.add(a);q.push([a,d+1])}
        }
      }
      if(m.heatAt[first]-t<F.warning)score-=12
      if(recent.includes(first))score-=3
      if(gifts.get(first)==='curse')score-=6
      if(danger.has(first))score-=care*1.6
      const safe=route(first)
      if(!safe)score-=400
      if(rivals.includes(first)&&!tryBomb)score-=care*1.4
      options.push({dir,first,refuge:refuge&&safe&&after&&after(first),score:score+Math.max(best,-120)})
    }
    const escape=options.filter(a=>a.refuge)
    const arm=tryBomb&&!!escape.length
    const choices=arm?escape:options
    if(!choices.length)return {}
    choices.sort((a,b)=>b.score-a.score)
    const miss=rand()<level.miss
    const {dir:turn,first}=choices[miss?Math.floor(rand()*choices.length):0]
    // Stop just shy of a live crossing, then accelerate through the gap.
    // Like a human, a CPU has to start braking nine ticks in advance.
    if(!arm&&p.brakes&&speed(p,t)===S.SPEED&&!danger.has(k)&&m.heatAt[k]>t+120){
      const crossing=danger.get(first)?.filter(v=>v>-3&&v<65)
      const worthWaiting=crossing?.length||close&&danger.size&&rand()<.13
      if(worthWaiting&&rand()<care*.24){
        const aim=S.axes[turn],until=t+Math.max(25,...(crossing||[]))+F.fire
        brain.brake={until,aim}
        return {turn,aim,arm:true,hold:true}
      }
    }
    if(arm)brain.attack=t+Math.floor(level.rest+rand()*86)
    return {turn,arm:arm&&!basic,basic:arm&&basic}
  }
  S.fuseCoach=coach
})()
