(() => {
  'use strict'
  const S=globalThis.SB
  const {dist,clamp,R,overlaps,axes,center,chalk:L}=S
  function sound(g,kind,p,owner){
    g.events.push({kind,x:p?.x,y:p?.y,owner})
  }
  function program(g){
    const rand=S.rng(g.seed^0x2bddf635),floor=g.map
    const bag=['rip','roll','stud']
    for(let j=bag.length-1;j>0;j--){
      const next=Math.floor((j+1)*rand())
      ;[bag[j],bag[next]]=[bag[next],bag[j]]
    }
    g.waves=[8,22,36].map((s,k)=>({at:s*60,kind:bag[k],spots:floor.hatches[k]}))
    g.loose=[]
    const open=rand()<.5
    g.show={kind:open?'house':'change',at:floor.second*60,end:(floor.second+(open?8:6))*60}
    g.stage=0;g.foldAt=(g.ground?49:45)*60
  }
  function trigger(g){
    const t=g.t,m=g.map,e=g.show
    if(t===108||t===156||t===180||t===45*60||t===58*60)sound(g,'feed')
    for(const lane of g.lanes){
      const wait=lane.fire-t
      if(wait===48||wait===24)sound(g,'knock',lane,lane.owner)
      if(!wait&&lane.pieces.length)sound(g,'stamp',lane,lane.owner)
    }
    if(g.last)return
    if(g.stage<2){
      const before=g.foldAt-t
      if(before===120||before===60||before===24)sound(g,'knock')
      if(before<=0)foldApron(g)
    }
    if(g.plain)return
    if([72,48,24].includes(e.at-t))sound(g,'knock')
    if(t===e.at){
      e.live=true;sound(g,'switch')
      if(e.kind==='house'){
        for(const v of m.tiles)if(v.door)v.open=true
        g.revision++
      }
    }
    if(t>=e.end&&e.live){
      if(e.kind==='change')e.live=false
      else{
        const leaves=m.tiles.filter(v=>v.door)
        const occupied=leaves.some(v=>g.players.some(p=>p.alive&&!p.back&&overlaps(p.ball,v,R+1))||
          g.lanes.some(l=>L.clip(l,v)<l.length))
        e.wait=occupied
        if(!occupied){
          for(const v of leaves)v.open=false
          e.live=false;g.revision++;sound(g,'thunk')
        }
      }
    }
    for(const wave of g.waves){
      if(t===wave.at-120&&g.loose.length===0){g.coming=wave;sound(g,'pin')}
      if(t===wave.at&&wave===g.coming){
        g.loose=wave.spots.map(s=>({...s,kind:wave.kind,back:0}))
        g.coming=null;sound(g,'pickup')
      }
      if(t===wave.at+600)g.loose=[]
    }
    for(const item of g.loose)if(item.back===t)sound(g,'pin',item)
  }
  function inside(p,box,r=R){
    return p.x>=box.x+r&&p.y>=box.y+r&&p.x<=box.x+box.w-r&&p.y<=box.y+box.h-r
  }
  // A moving apron cannot eat a printed warning or take away its exit.
  // Hold the moving edge until every such stroke has finished.
  function nextEdge(g){
    const m=g.map,n=m.margins[g.stage],dx=g.ground?0:(m.w-(g.stage?7:11))/2
    return S.rect(dx,n,m.w-2*dx,m.h-2*n,'apron')
  }
  function foldApron(g){
    const edge=nextEdge(g),dx=edge.x/32,n=edge.y/32,m=g.map
    const slides=[]
    const safe=point=>g.ground?point.y>edge.y+22&&point.y<edge.y+edge.h-22:inside(point,edge,22)
    for(const l of g.lanes){
      const tail={x:l.x+l.u*l.length,y:l.y+l.v*l.length}
      if(!safe(l)||!safe(tail))return
    }
    const walls=S.bounds(m.w-2*dx,m.h-2*n)
    for(const w of walls){w.x+=dx*32;w.y+=n*32}
    for(const t of m.tiles.slice(4)){
      if(!t.gone&&inside({x:t.x+16,y:t.y+16},edge))walls.push(t)
    }
    const ok=b=>!walls.some(a=>!a.open&&overlaps(b,a))
    for(const p of g.players){
      if(!p.alive||p.back)continue
      const b=p.ball
      if(inside(b,edge))continue
      let best=Infinity,x=b.x,y=b.y,face
      for(let j=n;j<m.h-n;j++)for(let i=dx;i<m.w-dx;i++){
        const spot=S.body(i,j)
        const d=dist(b,spot)
        if(d>=best||!ok(spot)||g.lanes.some(l=>L.atRisk(l,spot,30)))continue
        const options=Object.keys(axes).filter(dir=>{
          const [u,v]=axes[dir]
          return ok({x:spot.x+u*32,y:spot.y+v*32})
        })
        if(options.length<2)continue
        const weight=dir=>{
          const [u,v]=axes[dir]
          return (m.w*16-spot.x)*u+(m.h*16-spot.y)*v
        }
        options.sort((a,b)=>weight(b)-weight(a))
        best=d;x=spot.x;y=spot.y;face=options[0]
      }
      if(!face)return
      slides.push({p,x,y,face})
    }
    for(const {p,x,y,face}of slides){
      p.push={x:p.ball.x,y:p.ball.y,t:g.t}
      p.ball.x=x;p.ball.y=y;S.direct(p.ball,face)
      p.gateInside=true;p.netInside=true
    }
    m.tiles=walls;m.edge=edge;g.stage++;g.revision++
    g.foldAt=g.stage===1?Math.max(g.t+150,(g.ground?54:51)*60):Infinity
    sound(g,'thunk')
  }
  function protectGutter(g,p){
    const k=p.back,m=g.map
    if(!k)return
    const danger=g.lanes.filter(l=>l.end>k.until&&l.fire<=k.until+18)
    const near=b=>danger.some(l=>L.atRisk(l,b,24))
    const canStand=b=>!m.tiles.some(t=>!t.open&&!t.gone&&overlaps(b,t))
    if(inside(k,m.edge)&&!near(k)&&canStand(k))return
    const home=m.chutes[k.side]
    let best=Infinity
    for(let i=1;i<=4;i++){
      for(let j=0;j<m.h;j++){
        const q=S.body(k.side?m.w-1-i:i,j)
        if(canStand(q)&&!near(q)&&inside(q,m.edge)){
          const exits=Object.keys(axes).filter(dir=>{
            const [dx,dy]=axes[dir]
            return canStand({x:q.x+32*dx,y:q.y+32*dy})
          })
          if(exits.length<2)continue
          const d=dist(home,q)
          if(d>=best)continue
          best=d;k.x=q.x;k.y=q.y
          const inward=k.side?'left':'right'
          k.dir=exits.includes(inward)?inward:exits[0]
        }
      }
    }
  }
  function pickup(g){
    if(!g.loose.length)return
    const given=new Set()
    for(const item of g.loose){
      if(item.back>g.t)continue
      const inReach=g.players.filter(a=>a.alive&&!a.back&&!a.kit&&dist(a.ball,item)<=22)
      if(inReach.length>1){
        item.back=g.t+60;sound(g,'thud',item)
      }else if(inReach.length===1){
        const p=inReach[0]
        p.kit=item.kind;given.add(item)
        p.waitFor=g.lanes.filter(l=>L.atRisk(l,p.ball)).map(l=>l.id)
        sound(g,'pickup',item,p.num)
      }
    }
    if(given.size)g.loose=g.loose.filter(v=>!given.has(v))
  }
  function forced(g,p){
    const e=g.show
    if(e?.kind!=='change'||g.last)return
    for(const [i,r] of g.map.rollers.entries()){
      const b=p.ball
      const touching=Math.abs(b.x-r.x)<22&&Math.abs(b.y-r.y)<16
      if(e.live&&!p.onStrip[i]&&touching){
        S.direct(b,r.dir);sound(g,'warp',b,p.num)
      }
      p.onStrip[i]=touching
    }
  }
  function gate(g,time=g.t){
    const ix=g.stage?1:Math.floor(time/360)%3
    return g.map.gates[ix]
  }
  Object.assign(S,{courtClock:{trigger,program,pickup,forced,gate,sound,foldApron,inside,protectGutter,nextEdge}})
})()
