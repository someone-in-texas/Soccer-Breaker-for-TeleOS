(() => {
  'use strict'
  const S=globalThis.SB
  const {center,raise,overlaps,dist,direct}=S
  S.Floor.prototype.whistle=function(x,y,sx,sy,X,Y,w,h){
    this.item('whistle',x,y).pad('spring',sx,sy)
    this.wall(X,Y,w,h)
    for(const v of this.tiles.slice(-w*h))v.detail='reed'
    return this.set({whistle:true})
  }
  S.Floor.prototype.slide=function(x,y,height,travel=2,period=300,lag=0){
    const group=(this.rules.slides??=[])
    this.wall(x,y,1,height)
    const pieces=this.tiles.slice(-height)
    for(const v of pieces){v.detail='slide';v.baseY=v.y}
    group.push({x:x*32,y:y*32,height:height*32,ids:pieces.map(v=>v.id),travel:travel*32,period,lag})
    return this
  }
  function setupFinale(g){
    const r=g.map.rules
    if(r.home)g.home={step:0,angle:0,flash:0}
    if(r.slides)for(const s of r.slides){
      s.first=g.map.tiles.findIndex(v=>v.id===s.ids[0])
      s.offset=0
      s.progress=s.lag
      slideTo(g,s,true)
    }
    if(r.carriage)S.setupCarriage(g)
  }
  function slideTo(g,s,first=false){
    const list=g.map.tiles.slice(s.first,s.first+s.ids.length)
    const u=(s.progress+1)%s.period
    const delta=s.travel*(1-Math.cos(Math.PI*2*u/s.period))*.5
    if(!first&&list.some(v=>overlaps(g.ball,{...v,y:v.baseY+delta},13)))return
    for(const v of list)v.y=v.baseY+delta
    s.offset=delta;s.progress=u
  }
  function turnFinale(g,event){
    const r=g.map.rules
    if(r.slides)for(const s of r.slides)slideTo(g,s)
    if(r.carriage)S.turnCarriage(g,event)
  }
  function threshold(g){
    const o=g.home
    g.events.push({kind:'threshold',note:o.step++});o.flash=g.elapsed+27
  }
  function bankFinale(g,hits,event){
    if(g.home){
      const o=g.home
      o.angle=(o.angle+1)%4
      if(!o.step&&hits.some(h=>h.tile.detail==='contact'))threshold(g)
    }
    if(g.armed){
      g.kit=null;g.armed=false
      if(hits.some(h=>h.tile.detail==='reed')){
        raise(g,'blown',event)
        event('whistle')
      }else{
        g.map.items.find(i=>i.kind==='whistle').gone=false
        event('thud');g.badCall=g.elapsed
      }
    }
  }
  function pressFinale(g,p,event){
    if(p.kind==='register'&&!g.flags.punched){
      if((g.stamps||0)+1===p.n){
        g.stamps=p.n;event('pin')
        if(p.n===4)raise(g,'punched',event)
      }else if(p.n!==g.stamps){g.stamps=Number(p.n===1);event('thud')}
    }
    if(p.kind==='spring'&&g.kit==='whistle'&&!g.armed){
      g.armed=true;event('pin')
    }
    if(p.kind==='portal'&&g.home.step===p.step){
      const {ball:b}=g
      b.x=center(p.to[0]);b.y=center(p.to[1]);direct(b,p.dir)
      ++g.warps
      if(p.step===3)g.flags.home=true
      threshold(g)
    }
    if(g.map.rules.carriage)S.pressCarriage(g,p,event)
  }
  function finaleHint(g){
    if(g.home){
      const step=g.home.step
      if(step>0)return step<4?'Roll over the red plate with the glowing arrow.':''
      return g.stats.banks>=7?'Try banking off the gold strip by the screw.':g.hint
    }
    if(g.map.rules.carriage)return S.carriageHint(g)
  }
  Object.assign(S,{setupFinale,turnFinale,bankFinale,pressFinale,finaleHint})
})()
