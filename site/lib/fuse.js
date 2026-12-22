// One cell is a unit of cover. The ball still rolls, banks and turns in
// room pixels, including on a free-angle launch from an Air Brake.
(() => {
  'use strict'
  const S=globalThis.SB
  const {axes,SPEED,center,direct,advance,unit}=S,{sound}=S.courtClock
  const fuse=138,fire=13,hold=9,stop=144,warning=150
  const fastAt=42*60
  const duration=t=>t>=fastAt?72:fuse
  const close=S.partyTime.horn-duration(fastAt)-fire
  const cell=(m,p)=>Math.floor(p.x/32)+m.w*Math.floor(p.y/32)
  const point=(m,k)=>({x:center(k%m.w),y:center(Math.floor(k/m.w))})
  function neighbor(m,k,dir){
    const [x,y]=axes[dir],nx=k%m.w+x,ny=Math.floor(k/m.w)+y
    return nx<0||nx>=m.w||ny<0||ny>=m.h?-1:ny*m.w+nx
  }
  function cross(m,k){
    const list=[k]
    for(const dir of Object.keys(axes)){
      let i=k
      for(let n=0;n<3;n++){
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
        launch:s.direction,feats:{},goals:0,hits:0,cleared:0,capacity:1,reload:0,brakes:0,fast:0,slow:0}
    })
    return {t:0,mode:'fuse',ground:false,map:m,seed,plain,round,players,done:null,last:false,
      loose:m.loose,lanes:[],debris:[],events:[],notice:[],bombs:[],flames:[],stage:0}
  }
  const available=(g,p)=>p.capacity-g.bombs.filter(b=>b.owner===p.num).length
  const canPlant=(g,p)=>!g.last&&g.t<close&&p.alive&&p.reload<=g.t&&available(g,p)>0
  function plant(g,p){
    if(!canPlant(g,p)){
      if(!p.cpu&&!g.last&&g.t<close&&!available(g,p))
        g.notice.push({num:p.num,at:g.t,why:'empty'})
      return
    }
    const m=g.map,k=cell(m,p.ball)
    if(m.blocks[k]||g.bombs.some(b=>b.cell===k))return
    // Lock the printed reach at placement. Removing a crate later can
    // never turn a visibly safe square into part of this blast.
    const cells=cross(m,k)
    g.bombs.push({owner:p.num,cell:k,...point(m,k),cells,born:g.t,fire:g.t+duration(g.t)})
    p.reload=g.t+18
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
      g.loose=g.loose.filter(a=>m.heatAt[a.cell]>g.t)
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
        if(a.kind==='bomb')p.capacity=Math.min(3,p.capacity+1)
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
  function steer(g,p,turn){
    const b=p.ball,m=g.map
    if(turn)delete p.buffer
    const dir=turn||p.buffer?.dir
    if(!dir)return
    const [dx,dy]=axes[dir]
    const along=dx?'y':'x',v=dx?b.vy:b.vx
    if(Math.abs(v)>.999){
      // An early tap waits up to a quarter second for the mouth of an
      // aisle. A slightly late one can catch its lip. Never skip a wall.
      const target=center(Math.floor(b[along]/32)),delta=target-b[along]
      const q={...b,[along]:target,vx:dx,vy:dy}
      if(Math.abs(delta)<=9&&delta*v<=1.6&&!m.tiles.some(t=>!t.gone&&S.overlaps(q,t))&&
         !S.firstContact(q,m.tiles,20)){
        b[along]=target;delete p.buffer;direct(b,dir);return
      }
      if(p.buffer||S.firstContact({...b,vx:dx,vy:dy},m.tiles,19)){
        if(turn)p.buffer={dir,until:g.t+15}
        if(p.buffer.until<=g.t)delete p.buffer
        return
      }
    }
    delete p.buffer;direct(b,dir)
  }
  function move(g,p,cmd){
    const b=p.ball
    if(!b.vx&&!b.vy)direct(b,serve(g.map,p,cmd.turn||p.launch))
    const aiming=p.press&&g.t-p.press.start>=hold
    if(brake(g,p,cmd))return
    // A quick bomb and turn may arrive on the same poll. Only a real
    // brake release replaces steering with a full-angle launch.
    steer(g,p,aiming||g.t===1?null:cmd.turn)
    const rate=(p.slow>g.t?.71:p.fast>g.t?1.26:1)*(p.boost>g.t?1.52:1)
    advance(b,g.map.tiles,(_,hits)=>{
      delete p.buffer
      g.events.push({kind:'bank',x:b.x,y:b.y,owner:p.num,material:S.surfaceSound(hits[0].tile,g.map)})
    },SPEED*rate)
  }
  function out(g,p){
    const k=cell(g.map,p.ball)
    const causes=[...new Set(g.flames.filter(b=>b.cells.includes(k)).map(b=>b.owner))]
    if(!causes.length&&g.map.heatAt[k]>g.t)return
    p.alive=false;p.out=g.t;p.causes=causes;delete p.press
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
  S.fuse={fuse,fire,hold,stop,warning,close,fastAt,duration,cell,point,neighbor,cross,serve,available,canPlant}
  Object.assign(S,{openFuse,stepFuse})
})()
