// Decisions are made from the court the couch can see, then queued.
// A machine cannot react to a new fact before its input delay has elapsed.
// Forecasts never read a rival's buttons, future wave or event selection.
(() => {
  'use strict'
  const S=globalThis.SB
  const {axes,center,dist,SPEED,clamp,advance,chalk:L}=S
  const dirs=Object.keys(axes)
  const classes=[null,
    {lag:27,banks:1,interval:15,notice:42,noise:19,miss:.18},
    {lag:20,banks:2,interval:12,notice:46,noise:11,miss:.13},
    {lag:14,banks:3,interval:10,notice:54,noise:7,miss:.105},
    {lag:10,banks:4,interval:9,notice:64,noise:4,miss:.076}]
  function train(g,p){
    // A separate random sequence for each seat makes AI-only fast-forward
    // and ordinary play agree, even if one player goes out very early.
    const seed=(g.seed^Math.imul(p.num,0x9e3779b9))>>>0
    const spec=classes[p.cpu]
    p.mind={seed,eye:seed,queue:[],think:1+seed%spec.interval,focus:0,until:0}
  }
  function chance(m){
    m.seed=(Math.imul(m.seed,1664525)+1013904223)>>>0
    return m.seed/4294967296
  }
  // One shared distance field per target and layout, in tile steps.
  // A breakable face is a possible route with a banking penalty.
  function route(g,target){
    const m=g.map,w=m.w,h=m.h
    const at=Math.floor(target.y/32)*w+Math.floor(target.x/32)
    if(g.cache?.rev!==g.revision){
      const price=new Uint8Array(w*h).fill(1)
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const e=m.edge,x=center(i),y=center(j)
        if(x<e.x||y<e.y||x>e.x+e.w||y>e.y+e.h)price[j*w+i]=0
      }
      for(const t of m.tiles.slice(4))if(!t.gone&&!t.open)
        price[(t.y/32)*w+t.x/32]=t.drilled?(t.pinned?6:3):0
      g.cache={price,fields:new Map(),rev:g.revision}
    }
    const {price,fields}=g.cache
    if(fields.has(at))return fields.get(at)
    const d=new Uint16Array(w*h).fill(5000)
    d[at]=0
    const q=[at]
    for(let i=0;i<q.length;i++){
      const k=q[i],n=d[k],x=k%w
      const add=j=>{
        if(price[j]&&d[j]>n+price[j]){q.push(j);d[j]=n+price[j]}
      }
      if(x)add(k-1)
      if(x<w-1)add(k+1)
      add(k-w);add(k+w)
    }
    const result={d,target,price,w,h}
    fields.set(at,result)
    return result
  }
  const md=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
  function remaining(field,p,target){
    if(md(p,target)<43)return md(p,target)
    const {price,d,w,h}=field,x=Math.floor(p.x/32),y=Math.floor(p.y/32)
    const dx=p.x-center(x),dy=p.y-center(y),i=y*w+x
    let best=d[i]*32+Math.abs(dx)+Math.abs(dy)
    if(x>0&&price[i-1])best=Math.min(best,d[i-1]*32+32+dx+Math.abs(dy))
    if(x<w-1&&price[i+1])best=Math.min(best,d[i+1]*32+32-dx+Math.abs(dy))
    if(y>0&&price[i-w])best=Math.min(best,d[i-w]*32+32+dy+Math.abs(dx))
    if(y<h-1&&price[i+w])best=Math.min(best,d[i+w]*32+32-dy+Math.abs(dx))
    return best
  }
  function arrive(g,p,at){
    const b={...p.ball,held:null}
    let tick=g.t
    if(!b.vx&&!b.vy)S.direct(b,p.launch)
    for(const input of p.mind.queue){
      advance(b,g.map.tiles,null,SPEED*(input.at-tick))
      if(input.turn)S.direct(b,input.turn)
      tick=input.at
    }
    advance(b,g.map.tiles,null,SPEED*(at-tick))
    return b
  }
  // Trace a candidate until the visible bank budget runs out.
  function trace(g,b,cmd,depth){
    const ball={...b,held:null}
    if(cmd)S.direct(ball,cmd)
    const points=[{x:b.x,y:b.y,t:0}]
    let wall=null
    advance(ball,g.map.tiles,(v,hits)=>{
      if(points.length>depth)return
      const prev=points[points.length-1]
      const t=prev.t+dist(v,prev)/SPEED
      if(!wall)wall={ball:{...v},hits,t}
      points.push({x:v.x,y:v.y,t})
    },SPEED*125)
    if(points.length<=depth)points.push({x:ball.x,y:ball.y,t:125})
    return {wall,points}
  }
  function position(path,t){
    const pt=path.points
    for(let i=1;i<pt.length;i++)if(t<pt[i].t){
      const a=pt[i-1],b=pt[i],f=(t-a.t)/(b.t-a.t)
      return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
    }
    return pt[pt.length-1]
  }
  function notice(p,l){
    // An occasional missed cue concerns this lane only. It cannot change
    // the machine's speed, the damage or another player's controls.
    const v=Math.imul(l.id+7919,p.num*17+9)^Math.imul(p.mind.eye,0x51bf191)
    return ((Math.imul(v^(v>>>13),0x9e3779b9)>>>0)/4294967296)
  }
  function priceDanger(g,p,path,t,spec){
    let cost=0
    const busy=Math.max(0,g.lanes.length-1)
    for(const l of g.lanes){
      const left=l.fire-t
      if(l.end<=t||left>spec.notice)continue
      const begin=position(path,Math.max(left-2,0))
      const end=position(path,l.end-t+1)
      if(p.kit==='roll'&&!p.waitFor.includes(l.id)&&left>3&&
         L.crossing(l,path.points[0],begin))continue
      if(!L.strikes(l,begin,end,21))continue
      if(left>9&&notice(p,l)<spec.miss+.113*busy)continue
      const hit=L.strikes(l,begin,end)
      cost+=(hit?550:70)*(left<26?2:1)
    }
    return cost
  }
  function chooseTarget(g,p,b,spec){
    const m=p.mind
    if(g.ground){
      if(!p.stamp){
        const at=g.t+spec.lag
        const wait=360-at%360,gate=S.courtClock.gate(g,at)
        if(p.cpu>=3&&wait*SPEED<md(b,gate)-20)return S.courtClock.gate(g,at+wait)
        return gate
      }
      const [l,r]=g.map.nets
      if(p.cpu===1)return md(b,l)<md(b,r)?l:r
      return remaining(route(g,l),b,l)<remaining(route(g,r),b,r)?l:r
    }
    if(!p.kit){
      let item=null,best=155+spec.noise*5
      for(const t of g.loose){
        const d=md(b,t)
        if(g.t>=t.back&&d<best){item=t;best=d}
      }
      if(item)return item
    }
    let other=g.players.find(v=>v.num===m.focus&&v.alive)
    if(!other||m.until<=g.t){
      let best=Infinity
      for(const v of g.players)if(p!==v&&v.alive){
        const d=dist(v.ball,b)+chance(m)*180
        if(d<best){other=v;best=d}
      }
      m.focus=other?.num;m.until=g.t+150+Math.floor(chance(m)*120)
    }
    if(!other)return b
    const rival={...other.ball}
    advance(rival,g.map.tiles,null,SPEED*(spec.lag+22))
    return rival
  }
  function choose(g,p){
    const m=p.mind,spec=classes[p.cpu],at=g.t+spec.lag
    const b=arrive(g,p,at)
    const goal=chooseTarget(g,p,b,spec),field=route(g,goal)
    const ready=at>=180&&at<3480&&!g.last&&p.ready<=at&&!p.armed&&!m.queue.some(t=>t.arm)
    const rivals=g.players.filter(a=>a!==p&&a.alive&&!a.back)
    const options=[]
    for(const cmd of dirs){
      const [vx,vy]=axes[cmd]
      const same=b.vx*vx+b.vy*vy>.99999
      const path=trace(g,b,cmd,spec.banks)
      const wall=path.wall
      const danger=priceDanger(g,p,path,at,spec)
      const aim=position(path,spec.interval+3)
      let cost=remaining(field,aim,goal)-remaining(field,b,goal)
      if(g.ground&&dist(b,goal)<42)cost*=2.5
      // A beginner aims straight for a turnstile. Club players check a
      // little of the route. A Pro reads the whole approach to the net.
      if(g.ground&&p.cpu<=2){
        const straight=md(aim,goal)-md(b,goal),weight=p.cpu===1?.84:.49
        cost=cost*(1-weight)+straight*weight
        if(p.cpu===1&&g.loose.length&&!p.kit&&!p.stamp){
          const item=g.loose.find(t=>dist(t,b)<212&&g.t>=t.back)
          if(item)cost=md(aim,item)-md(b,item)
        }
      }
      if(!same)cost+=5
      if(vx*b.vx+vy*b.vy<-.98)cost+=10
      if(wall?.t<spec.interval-1)cost+=wall.hits.some(h=>h.tile.drilled)?-8:20
      let shot=0,arm=false
      if((ready||p.armed>at)&&wall&&wall.t<=(g.ground?47:84)&&
         (p.kit!=='rip'||!wall.hits[0].tile.drilled)){
        const l=L.engrave(wall.ball,wall.hits,p.num,g.map.tiles,at+wall.t,-1)
        const strength=clamp((l.length-20)/85,0,1)
        for(const a of rivals){
          const q={...a.ball}
          advance(q,g.map.tiles,null,SPEED*Math.min(110,spec.lag+wall.t+spec.banks*16))
          const off=L.side(l,q.x,q.y),on=L.along(l,q.x,q.y)
          const d=Math.hypot(off,Math.max(-on,0,on-l.length))
          shot=Math.max(shot,strength*clamp(1-d/220,0,1))
        }
        if(g.ground)cost-=shot*(p.cpu===1?48:p.cpu===2?32:16)
        else cost-=shot*64+strength*clamp(1-wall.t/90,0,1)*31
        arm=ready&&strength>.03&&at+wall.t<3480&&(!g.ground||shot>.15||dist(b,goal)>225)
      }
      const noise=chance(m)*spec.noise
      options.push({cost:cost+danger+noise,turn:same?undefined:cmd,arm,at})
    }
    options.sort((a,b)=>a.cost-b.cost)
    return options[0]
  }
  function coach(g){
    const commands={}
    for(const p of g.players){
      if(!p.alive||!p.cpu)continue
      const m=p.mind
      if(p.back){m.queue.length=0;continue}
      if(g.t>=m.think){
        m.queue.push(choose(g,p))
        m.think=g.t+classes[p.cpu].interval
      }
      if(m.queue[0]?.at<=g.t)commands[p.num]=m.queue.shift()
    }
    return commands
  }
  Object.assign(S,{cpuClasses:classes,train,coach})
})()
