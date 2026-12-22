// All players respond to the same pre-contact court. Settle strikes as a
// set after all motion, before any goal, item or victory can be awarded.
(() => {
  'use strict'
  const S=globalThis.SB
  const L=S.chalk,C=S.courtClock,{sound}=C
  const {dist,advance,direct,applyTurn,R,SPEED}=S
  const horn=3600,close=3480,free=180
  function openPlay(seats,opts={}){
    const {mode='return',court=0,plain=false,seed=1,round=0}=opts
    if(mode==='fuse')return S.openFuse(seats,opts)
    const ground=mode==='ground'
    const m=S.makeCourt(seats.length,court,ground)
    const g={t:0,ground,mode,plain,map:m,players:[],events:[],seed,revision:0,
      nextLane:0,lanes:[],done:null,last:false,round,notice:[],debris:[]}
    C.program(g)
    const count=2*Math.ceil(seats.length/2)
    for(const [i,seat] of seats.entries()){
      const s=m.starts[(round+i)%count]
      const a={num:seat.num??i+1,alive:true,cpu:seat.cpu||0,ball:S.body(s.x,s.y,seat.skin||1),
        launch:s.direction,goals:0,onStrip:[],stamp:false,netInside:false,gateInside:false,
        kit:null,armed:0,ready:0,feats:{},hits:0,ends:[],cuts:[],escapes:[],waitFor:[]}
      g.players.push(a)
      if(a.cpu)S.train?.(g,a)
    }
    return g
  }
  function canArm(g,a){
    return g.t>=free&&g.t<close&&!g.last&&!g.done&&a.alive&&!a.back&&!a.armed&&g.t>=a.ready
  }
  function steer(g,a,input){
    const b=a.ball
    if(g.t>=close||g.last)a.armed=0
    if(a.armed&&g.t>=a.armed){a.armed=0;a.ready=g.t+30}
    if(input?.arm&&canArm(g,a)){
      a.armed=g.t+120;sound(g,'pin',b,a.num)
    }
    if(input?.turn)direct(b,input.turn,g.map.tiles)
    else if(!b.vx&&!b.vy)direct(b,a.launch)
    else applyTurn(b,g.map.tiles)
  }
  function bank(g,p,b,hits,walls,contacts){
    const chips=hits.filter(h=>h.tile.type==='chip')
    const key=p.kit
    if(key==='rip'&&hits.length===1&&chips.length){
      const tile=chips[0].tile
      walls.splice(walls.indexOf(tile),1)
      contacts.push({tile,rip:true,num:p.num})
      p.kit=null;p.ripped=true
      sound(g,'thread',b,p.num)
      return false
    }
    for(const {tile}of chips){
      const pin=p.kit==='stud'&&tile.drilled&&!tile.pinned
      if(pin)p.kit=null
      contacts.push({tile,pin,num:p.num})
    }
    if(p.armed&&hits.some(h=>b.vx*h.nx+b.vy*h.ny<-.08)){
      const lane=L.engrave(b,hits,p.num,g.map.tiles,g.t,g.nextLane++)
      if(lane.length>2){
        p.armed=0;p.ready=g.t+180
        g.lanes.push(lane);sound(g,'knock',lane,p.num)
      }
    }
    if(!chips.length)g.events.push({kind:'bank',x:b.x,y:b.y,owner:p.num,material:S.surfaceSound(hits[0].tile,g.map)})
  }
  function settleTiles(g,contacts){
    if(!contacts.length)return
    const changed=new Set(contacts.map(c=>c.tile))
    for(const t of changed){
      const ripped=contacts.some(c=>c.tile===t&&c.rip)
      const pinned=contacts.some(c=>c.tile===t&&c.pin)
      const pt={x:t.x+16,y:t.y+16}
      if(!ripped&&pinned){
        t.pinned=true;sound(g,'pin',pt)
      }else{
        t.gone=true;t.pinned=false
        g.debris.push({...pt,t:g.t,cover:t.cover})
        // One sound per tile. Every ball that hit it feels the break.
        const owners=contacts.filter(c=>c.tile===t).map(c=>c.num)
        g.events.push({kind:'crack',...pt,owners})
      }
    }
    g.revision++
  }
  function move(g,a,input,contacts){
    const b=a.ball
    if(a.back){
      C.protectGutter(g,a)
      if(g.t<a.back.until)return
      const {x,y,dir}=a.back
      b.x=x;b.y=y;direct(b,dir)
      a.back=null;a.gateInside=true;a.netInside=true
      sound(g,'warp',b,a.num)
    }
    steer(g,a,input)
    const walls=a.kit==='rip'?g.map.tiles.slice():g.map.tiles
    a.path=[{x:b.x,y:b.y}]
    advance(b,walls,(_,hits)=>{
      a.path.push({x:b.x,y:b.y})
      return bank(g,a,b,hits,walls,contacts)
    })
    a.path.push({x:b.x,y:b.y})
    C.forced(g,a)
  }
  function cutWarnings(g){
    const ways=[]
    for(const p of g.players){
      if(!p.alive||p.back||p.kit!=='roll')continue
      p.waitFor=p.waitFor.filter(id=>g.lanes.some(l=>l.id===id&&L.atRisk(l,p.path[0])))
      for(const l of g.lanes){
        if(l.fire<=g.t||l.born===g.t||p.waitFor.includes(l.id))continue
        let gone=0
        for(let i=1;i<p.path.length;i++){
          const a=p.path[i-1],b=p.path[i]
          const x=L.crossing(l,a,b)
          if(x)ways.push({l,p,d:gone+x.time*dist(a,b),at:x.at})
          gone+=dist(a,b)
        }
      }
    }
    ways.sort((a,b)=>a.d-b.d||a.l.id-b.l.id)
    for(const {l,p,at}of ways){
      if(!p.kit||!l.pieces.some(([x,y])=>x<=at&&y>=at))continue
      L.cut(l,at)
      p.kit=null;sound(g,'mark',p.ball,p.num)
    }
  }
  function impacts(g){
    const hits=new Map()
    for(const p of g.players){
      if(!p.alive||p.back)continue
      const causes=[]
      for(const l of g.lanes){
        if(g.t<l.fire){
          if(l.owner===p.num&&l.fire-g.t<=15&&L.atRisk(l,p.path[0])&&!L.atRisk(l,p.ball))
            p.escapes.push(l.id)
          continue
        }
        let touched=false,clean=false
        for(let i=1;i<p.path.length;i++){
          const a=p.path[i-1],b=p.path[i]
          if(L.strikes(l,a,b)){touched=true;break}
          if(l.slots.length){
            const x=L.crossing(l,a,b)
            if(x&&l.slots.some(([s,e])=>x.at>=s&&x.at<=e))clean=true
          }
        }
        if(touched)causes.push(l.owner)
        else if(clean)p.cuts.push(l.id)
      }
      if(causes.length)hits.set(p,causes)
    }
    return hits
  }
  function postNotice(g,p,why,by=[]){
    p.flash={why,at:g.t,by}
    g.notice.push({num:p.num,why,at:g.t,by})
  }
  function returnTrip(g,p,side,scored){
    // The re-entry is advertised for a full second. It can slide up or
    // down to a safe square before the return if a new attack was printed.
    const spot=g.map.chutes[side]
    const b=p.ball
    p.stamp=false;p.armed=0;p.ready=Math.max(p.ready,g.t+60)
    p.back={x:spot.x,y:spot.y,startX:b.x,startY:b.y,side,dir:side?'left':'right',until:g.t+60,scored}
  }
  function react(g,p,causes){
    const b=p.ball
    p.armed=0;p.causes=causes
    for(const owner of causes)if(owner!==p.num)g.players.find(v=>v.num===owner).hits++
    p.cuts=[];p.escapes=[]
    sound(g,'out',b,p.num);postNotice(g,p,'hit',causes)
    if(g.ground)returnTrip(g,p,Number(b.x>g.map.w*16),false)
    else{p.alive=false;p.out=g.t}
  }
  function score(g,p){
    const b=p.ball
    const gate=C.gate(g)
    const touching=dist(gate,b)<=25
    // A change of lights underneath a player isn't a crossing.
    if(!p.gateInside&&touching&&dist(p.path[0],gate)>25&&!p.stamp){
      p.stamp=true;sound(g,'pickup',b,p.num)
    }
    p.gateInside=touching
    const end=g.map.nets.findIndex(n=>Math.abs(n.x-b.x)<20&&Math.abs(n.y-b.y)<43)
    if(p.stamp&&!p.netInside&&end>=0){
      p.goals++
      S.include(p.ends,end)
      sound(g,'goal',b,p.num);postNotice(g,p,'goal')
      returnTrip(g,p,end^1,true)
    }
    p.netInside=end>=0
  }
  function retire(g){
    if(!g.lanes.some(l=>l.end<=g.t))return
    for(const lane of g.lanes)if(lane.end===g.t){
      for(const p of g.players)if(p.alive&&!p.back){
        if(p.escapes.includes(lane.id))p.feats.escape=true
        if(p.cuts.includes(lane.id))p.feats.cut=true
      }
    }
    g.lanes=g.lanes.filter(l=>l.end>g.t)
  }
  function finish(g){
    const live=g.players.filter(p=>p.alive)
    let winners=[]
    if(g.ground){
      const top=Math.max(...live.map(a=>a.goals))
      if(top)winners=live.filter(p=>p.goals===top)
    }else if(live.length===1)winners=live
    for(const p of g.players){
      if(p.alive&&p.ripped)p.feats.rip=true
      if(p.ends.length===2)p.feats.both=true
      if(!g.ground&&winners.includes(p)&&g.t>=2700)p.feats.late=true
    }
    g.done={wins:winners.map(p=>p.num),time:g.t}
    sound(g,winners.length?'door':'thud')
    return g.done
  }
  function stepPlay(g,commands={}){
    if(g.done)return g.done
    if(g.mode==='fuse')return S.stepFuse(g,commands)
    g.events=[];g.t++
    g.notice=g.notice.filter(v=>g.t-v.at<114)
    g.debris=g.debris.filter(v=>g.t-v.t<22)
    retire(g)
    if(g.t>=horn)return finish(g)
    if(g.last&&!g.lanes.length)return finish(g)
    C.trigger(g)
    const inputs=S.coach?.(g)||{}
    const contacts=[]
    for(const p of g.players){
      if(!p.alive)continue
      const command=p.cpu?inputs[p.num]:commands[p.num]
      move(g,p,command,contacts)
    }
    settleTiles(g,contacts)
    cutWarnings(g)
    const hits=impacts(g)
    for(const [p,causes]of hits)react(g,p,causes)
    if(g.ground)for(const p of g.players)if(!p.back)score(g,p)
    C.pickup(g)
    if(!g.ground){
      const count=g.players.filter(p=>p.alive).length
      if(!count||count===1&&!g.lanes.length)return finish(g)
      if(count===1&&!g.last){
        g.last=true
        for(const p of g.players)p.armed=0
        g.show.live=false;g.loose=[];g.coming=null
      }
    }
  }
  Object.assign(S,{openPlay,stepPlay,canArm,partyTime:{horn,close,free}})
})()
