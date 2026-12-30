// One cell is a unit of cover. The ball still rolls, banks and turns in
// room pixels, including on a free-angle launch from an Air Brake.
(() => {
  'use strict'
  const S=globalThis.SB
  const {axes,SPEED,TILE,center,direct,advance,unit}=S,{sound}=S.courtClock
  const fuse=138,fire=13,hold=9,stop=144,warning=150,reload=18
  const fastAt=42*60
  const duration=t=>t>=fastAt?72:fuse
  const speed=(p,t)=>SPEED*(1+.1*(p.wheels||0))*(p.slow>t?.71:p.fast>t?1.26:1)*(p.boost>t?1.52:1)
  // Only these four upgrades can follow a survivor into the next round.
  const gear=({capacity=1,basicCapacity=1,range=3,wheels=0}={})=>({capacity,basicCapacity,range,wheels})
  const close=S.partyTime.horn-duration(fastAt)-fire
  const cell=(m,p)=>Math.floor(p.x/32)+m.w*Math.floor(p.y/32)
  const point=(m,k)=>({x:center(k%m.w),y:center(Math.floor(k/m.w))})
  function neighbor(m,k,dir){
    const [x,y]=axes[dir],nx=k%m.w+x,ny=Math.floor(k/m.w)+y
    const left=m.rim?.x||0,top=m.rim?.y||0
    return nx<left||nx>=m.w-left||ny<top||ny>=m.h-top?-1:ny*m.w+nx
  }
  function cross(m,k,range=3){
    const list=[k]
    for(const dir of Object.keys(axes)){
      let i=k
      for(let n=0;n<range;n++){
        i=neighbor(m,i,dir)
        if(i<0||m.blocks[i]?.type==='steel')break
        list.push(i)
        if(m.blocks[i])break
      }
    }
    return list
  }
  function serve(m,p,dir){
    if(neighbor(m,cell(m,p.ball),dir)>=0)return dir
    return {left:'right',right:'left',up:'down',down:'up'}[dir]
  }
  function heatMap(m){
    // Announce a step before the border lights up. Even at the end the
    // three squares across the centre remain playable until the horn.
    const cx=(m.w-1)/2,cy=(m.h-1)/2
    m.heatAt=Array(m.w*m.h).fill(Infinity)
    m.borders=[]
    for(let y=1;y<cy;y++){
      const at=1800+Math.round((y-1)*1320/(cy-2)),x=Math.round(y*(cx-1)/(cy-1))
      m.borders.push({x,y,at})
      for(let i=0;i<m.heatAt.length;i++){
        const a=i%m.w,b=Math.floor(i/m.w)
        if(a<x||a>=m.w-x||b<y||b>=m.h-y)m.heatAt[i]=Math.min(m.heatAt[i],at)
      }
    }
  }
  function openFuse(seats,{court=0,plain=false,seed=1,round=0}){
    const m=S.makeFuseCourt(seats.length,court,seed,plain)
    heatMap(m)
    const count=2*Math.ceil(seats.length/2)
    const players=seats.map((seat,i)=>{
      const s=m.starts[(round+i)%count]
      return {num:seat.num??i+1,alive:true,cpu:seat.cpu||0,ball:S.body(s.x,s.y,seat.skin||1),
        launch:s.direction,feats:{},goals:0,hits:0,cleared:0,...gear(),reload:0,basicReload:0,brakes:0,fast:0,slow:0}
    })
    return {t:0,mode:'fuse',ground:false,map:m,seed,plain,round,players,done:null,last:false,
      loose:m.loose,lanes:[],debris:[],events:[],notice:[],bombs:[],flames:[],stage:0}
  }
  const available=(g,p,basic=false)=>(basic?p.basicCapacity:p.capacity)-
    g.bombs.filter(b=>b.owner===p.num&&!!b.basic===basic).length
  const canPlant=(g,p,basic=false)=>!g.last&&g.t<close&&p.alive&&
    (basic?p.basicReload:p.reload)<=g.t&&available(g,p,basic)>0
  function plant(g,p,basic=false){
    if(!canPlant(g,p,basic)){
      if(!p.cpu&&!g.last&&g.t<close&&!available(g,p,basic))
        g.notice.push({num:p.num,at:g.t,why:'empty',basic})
      return
    }
    const m=g.map,k=cell(m,p.ball)
    if(m.blocks[k]||g.bombs.some(b=>b.cell===k)){
      if(!p.cpu)g.notice.push({num:p.num,at:g.t,why:'occupied'})
      return
    }
    // Lock the printed reach at placement. Removing a crate later can
    // never turn a visibly safe square into part of this blast.
    const cells=cross(m,k,basic?1:p.range)
    g.bombs.push({owner:p.num,basic,cell:k,...point(m,k),cells,born:g.t,fire:g.t+duration(g.t)})
    if(basic)p.basicReload=g.t+reload
    else p.reload=g.t+reload
    sound(g,'plant',p.ball,p.num)
    // Telegraph chain reactions immediately. Even a newly added bomb on
    // the last beat of another one must show its cross before it can fire.
    let changed
    do{
      changed=false
      for(const a of g.bombs)for(const b of g.bombs){
        const at=Math.max(a.fire,b.born+54)
        if(b.fire>at&&a.cells.includes(b.cell)){b.fire=at;changed=true}
      }
    }while(changed)
  }
  function breakTile(g,i,drop=true){
    const m=g.map,t=m.blocks[i]
    if(t?.type!=='chip')return
    t.gone=true;m.blocks[i]=null
    const spot=point(m,i)
    g.debris.push({...spot,t:g.t,cover:t.cover})
    if(drop&&t.loot)g.loose.push({...spot,cell:i,kind:t.loot,at:g.t+fire})
  }
  function closeRim(g,rim){
    const m=g.map,{x,y}=rim
    m.rim=rim
    const walls=S.bounds(m.w-2*x,m.h-2*y)
    for(const wall of walls){wall.x+=x*TILE;wall.y+=y*TILE}
    m.tiles.splice(0,4,...walls)
    const inside=i=>m.heatAt[i]>g.t
    // A buried bomb frees its slot. Even a burning cross stops at the wall.
    g.loose=g.loose.filter(a=>inside(a.cell))
    g.bombs=g.bombs.filter(b=>inside(b.cell))
    g.flames=g.flames.filter(b=>inside(b.cell))
    for(const b of [...g.bombs,...g.flames])b.cells=b.cells.filter(inside)
    for(const p of g.players)if(p.alive){
      const b=p.ball
      // Test the centre before moving the lip of a surviving ball clear.
      // The next physics step banks outward velocities against the new rail.
      if(!inside(cell(m,b))){out(g,p);continue}
      b.x=S.clamp(b.x,x*TILE+S.R,(m.w-x)*TILE-S.R)
      b.y=S.clamp(b.y,y*TILE+S.R,(m.h-y)*TILE-S.R)
    }
    // A sole survivor cannot lay another bomb on the frame the walls close.
    g.last=g.players.filter(p=>p.alive).length<=1
  }
  function heat(g){
    const m=g.map,next=m.borders[g.stage]
    if(!next)return
    if(g.t===next.at-warning){
      sound(g,'whistle')
      // Open escape routes into the next band before sealing the rim.
      for(let i=0;i<m.blocks.length;i++){
        const x=i%m.w,y=Math.floor(i/m.w)
        if(x<=next.x||x>=m.w-1-next.x||y<=next.y||y>=m.h-1-next.y)breakTile(g,i,false)
      }
    }
    if(g.t===next.at){
      g.stage++
      closeRim(g,next)
      sound(g,'thunk')
    }
  }
  function fireBombs(g){
    const hits=new Map()
    for(const b of g.bombs){
      const left=b.fire-g.t
      if(left===60||left===24||left===9)sound(g,'tick',b,b.owner)
      if(left)continue
      g.flames.push(b)
      sound(g,'boom',b,b.owner)
      for(const i of b.cells)if(g.map.blocks[i]?.type==='chip'){
        if(!hits.has(i))hits.set(i,new Set())
        hits.get(i).add(b.owner)
      }
    }
    for(const [i,owners] of hits){
      breakTile(g,i)
      for(const p of g.players)if(owners.has(p.num))p.cleared++
    }
    g.bombs=g.bombs.filter(b=>b.fire>g.t)
    g.flames=g.flames.filter(b=>g.t-b.fire<fire)
  }
  function take(g){
    g.loose=g.loose.filter(a=>{
      if(g.t<a.at||g.map.heatAt[a.cell]<=g.t)return g.map.heatAt[a.cell]>g.t
      if(g.flames.some(b=>b.cells.includes(a.cell)))return true
      const on=g.players.filter(p=>p.alive&&S.dist(p.ball,a)<20)
      // Two players reaching the same bottle on one tick can share it.
      for(const p of on){
        const {stat,max}=S.prizes[a.kind]
        if(stat)p[stat]=Math.min(max,p[stat]+1)
        if(a.kind==='brake')p.brakes=3
        if(a.kind==='speed'){p.fast=g.t+420;p.slow=0}
        if(a.kind==='curse'){p.slow=g.t+240;p.fast=0}
        sound(g,a.kind==='curse'?'curse':'pickup',a,p.num)
        g.notice.push({num:p.num,why:a.kind,at:g.t})
      }
      return !on.length
    })
  }
  function brake(g,p,cmd){
    const b=p.ball
    if(cmd.arm&&!p.press){
      if(!p.brakes||!cmd.hold){plant(g,p);return false}
      p.press={start:g.t,aim:[b.vx,b.vy]}
    }
    const press=p.press
    if(!press)return false
    const age=g.t-press.start
    const aim=cmd.aim||axes[cmd.turn]
    if(aim&&Math.hypot(...aim)>.1)press.aim=unit(...aim)
    if(age<hold){
      if(!cmd.hold){delete p.press;plant(g,p)}
      return false
    }
    if(age===hold){sound(g,'pin',b,p.num);delete p.buffer}
    if(cmd.hold&&age<stop)return true
    direct(b,press.aim);delete p.press
    p.brakes--;p.boost=g.t+30
    sound(g,'launch',b,p.num)
    return false
  }
  function steer(g,p,turn,held,travel){
    const b=p.ball,m=g.map
    if(turn||p.buffer?.left<=0&&!held)delete p.buffer
    const dir=turn||p.buffer?.dir
    if(!dir)return
    const [dx,dy]=axes[dir]
    const along=dx?'y':'x',v=dx?b.vy:b.vx
    if(Math.abs(v)>.999){
      // The outer rail has no gaps to wait for.
      if(neighbor(m,cell(m,b),dir)<0){delete p.buffer;return}
      // Catch the opening until the centre of the ball leaves its square.
      // On open floor turn immediately, without pulling back to the grid.
      const target=center(Math.floor(b[along]/TILE)),delta=target-b[along]
      const blocked=S.firstContact({...b,vx:dx,vy:dy},m.tiles,TILE)
      const q={...b,[along]:target,vx:dx,vy:dy}
      const aligned=Math.abs(delta)<=TILE/2-S.R
      if((aligned||delta*v<=travel&&(blocked||p.buffer))&&
         !m.tiles.some(t=>!t.gone&&S.overlaps(q,t))&&!S.firstContact(q,m.tiles,TILE)){
        b[along]=target;delete p.buffer;direct(b,dir);return
      }
      if(p.buffer||blocked){
        // One post plus half a square, even under a speed tonic or curse.
        // Holding extends this request only until the first turn or bank.
        if(turn)p.buffer={dir,left:1.5*TILE}
        p.buffer.left-=travel
        return
      }
    }
    delete p.buffer;direct(b,dir)
  }
  function move(g,p,cmd){
    const b=p.ball
    if(!b.vx&&!b.vy)direct(b,serve(g.map,p,cmd.turn||p.launch))
    // B stays independent even during a held Air Brake or an A reload.
    if(cmd.basic)plant(g,p,true)
    const aiming=p.press&&g.t-p.press.start>=hold
    if(brake(g,p,cmd))return
    // A quick bomb and turn may arrive on the same poll. Only a real
    // brake release replaces steering with a full-angle launch.
    const travel=speed(p,g.t)
    steer(g,p,aiming||g.t===1?null:cmd.turn,cmd.heldTurn,travel)
    advance(b,g.map.tiles,(_,hits)=>{
      delete p.buffer
      g.events.push({kind:'bank',x:b.x,y:b.y,owner:p.num,material:S.surfaceSound(hits[0].tile,g.map)})
    },travel)
  }
  function out(g,p){
    const k=cell(g.map,p.ball)
    const causes=[...new Set(g.flames.filter(b=>b.cells.includes(k)).map(b=>b.owner))]
    if(!causes.length&&g.map.heatAt[k]>g.t)return
    p.alive=false;p.out=g.t;p.causes=causes;delete p.press;delete p.buffer
    for(const n of causes)if(n!==p.num)g.players.find(a=>a.num===n).hits++
    sound(g,'out',p.ball,p.num)
    g.notice.push({num:p.num,at:g.t,why:causes.length?'blast':'heat',by:causes})
  }
  function stepFuse(g,commands){
    g.t++;g.events=[]
    g.notice=g.notice.filter(a=>g.t-a.at<108)
    g.debris=g.debris.filter(a=>g.t-a.t<22)
    heat(g)
    if(g.t===fastAt)g.events.push({kind:'threshold',note:2})
    // Decide before anyone moves, then settle all blasts as a set.
    const cpu=S.fuseCoach(g)
    for(const p of g.players)if(p.alive)move(g,p,(p.cpu?cpu:commands)[p.num]||{})
    fireBombs(g)
    for(const p of g.players)if(p.alive)out(g,p)
    take(g)
    const live=g.players.filter(p=>p.alive)
    g.last=live.length<=1
    if(g.t>=S.partyTime.horn||g.last&&(!live.length||!g.bombs.length&&!g.flames.length)){
      const hits=Math.max(0,...live.map(p=>p.hits))
      const leaders=live.filter(p=>p.hits===hits)
      const blocks=Math.max(0,...leaders.map(p=>p.cleared))
      const wins=live.length===1||hits||blocks?leaders.filter(p=>p.cleared===blocks).map(p=>p.num):[]
      if(live.length>1&&(hits||blocks))g.tieBreak={hits,blocks}
      g.done={wins,time:g.t}
      sound(g,wins.length?'door':'thud')
      return g.done
    }
  }
  S.fuse={fuse,fire,hold,stop,warning,reload,close,fastAt,duration,speed,gear,cell,point,neighbor,cross,serve,available,canPlant}
  Object.assign(S,{openFuse,stepFuse})
})()
