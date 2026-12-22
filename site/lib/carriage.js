(() => {
  'use strict'
  const S=globalThis.SB
  const {center,raise,clamp}=S
  function setupCarriage(g){
    const spec=g.map.rules.carriage
    g.car={x:center(spec.stops[0]),y:86,warn:false,t:0}
    for(const t of g.map.tiles)if(t.lock==='quiet')t.open=true
  }
  const pins=[-61,14,60]
  function turnCarriage(g,event){
    const {map:m,car:a}=g,{stops,cycle}=m.rules.carriage
    if(g.silent)return
    const t=a.t++,phase=t%cycle,i=Math.floor(t/cycle)%stops.length
    const brake=Math.floor(cycle*.55)
    let q=clamp(phase/brake,0,1)
    q=q*q*(3-2*q)
    const left=(a.origin!=null&&t<cycle)?a.origin:center(stops[i]),right=center(stops[(i+1)%stops.length])
    a.x=left+(right-left)*q
    a.y=76+Math.round(6*Math.sin(t*.042))
    const ticks=cycle-1-phase
    a.warn=ticks<=76
    a.left=ticks
    if(ticks===76)event('feed',a.x,a.y)
    if(!ticks){
      for(const [i,d]of pins.entries()){
        g.weights.push({x:a.x+d,y:183,vx:0,vy:g.alarm?3.4:2.8,angle:i,age:0,carriage:true,guide:true})
      }
      event('thunk',a.x,a.y)
    }
    if(g.alarm){
      const left=g.alarm-g.elapsed
      if(left===360||left===180||left===60)event('feed')
    }
  }
  function hitPuzzle(g,w){
    return w.carriage&&w.y>384
  }
  function pressCarriage(g,p,event){
    if(p.kind!=='alarm'||g.alarm)return
    if(g.keys<2){event('thud');return}
    raise(g,'blackout',event,p);g.alarm=g.elapsed+2100
    g.map.rules.carriage.stops.reverse()
    g.car.origin=g.car.x;g.car.t=0
    event('strike')
  }
  function afterFinale(g,event){
    if(!g.car)return
    if(g.alarm&&g.elapsed>=g.alarm){
      S.loss(g,event,'power')
    }
    if(g.map.rules.last&&!g.silent&&g.ball.x>46*32+17){
      for(const v of g.map.tiles)if(v.lock==='quiet')v.open=false
      for(const p of g.map.devices)if(p.kind==='feed'){p.stop=true;p.warn=false}
      g.car.warn=false
      for(const w of g.weights)S.scatter(g,w)
      g.weights=[]
      g.silent=true;g.flags.stop=true
      event('silence')
    }
  }
  function carriageHint(g){
    if(g.silent)return ' '
    if(g.alarm)return 'Reach the door before the lights go out.  '+((g.alarm-g.elapsed)/60).toFixed(1)+' s'
    if(g.map.rules.last){
      if(g.flags.join)return g.keys?'Through the last gate!':'Take the high road for the triangle key.'
      if(g.helper.shift)return 'Cross the ring as the striped ball reaches its own.'
    }
    if(g.keys===2)return 'Press the switch at the far right to start the return trip.'
    return g.hint
  }
  Object.assign(S,{setupCarriage,turnCarriage,hitPuzzle,pressCarriage,afterFinale,carriageHint,carriagePins:pins})
})()
