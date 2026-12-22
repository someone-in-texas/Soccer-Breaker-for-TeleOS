(() => {
  'use strict'
  const S=globalThis.SB
  const {center,raise,overlaps}=S
  const span=122,rise=58,lap=360
  // A 360-pixel track and a 90 px/s ball make one trip every four seconds.
  const corner=(x,y)=>({x:center(x),y:center(y)})
  S.Floor.prototype.help=function(x,y,opts={}){
    const helper={origin:corner(x,y),offset:0,...opts}
    if(opts.cover)helper.cover='tile.'+opts.cover.join('.')
    if(opts.eye)this.pad('join',...opts.eye)
    return this.set({helper})
  }
  S.Floor.prototype.turnout=function(x,y,toX,toY,eyeX,eyeY){
    this.wall(x,y)
    this.tiles.at(-1).detail='lever'
    this.rules.helper.second=corner(toX,toY)
    return this.pad('join',eyeX,eyeY)
  }
  S.Floor.prototype.chalk=function(x,y,wipeX,wipeY){
    this.rules.helper.wheel=true
    return this.item('wheel',x,y).pad('wipe',wipeX,wipeY)
  }
  function placeRunner(a,p){
    const q=a.q
    a.x=p.x+(q<span?q:q<180?span:q<302?302-q:0)
    a.y=p.y-(q<span?0:q<180?q-span:q<302?rise:lap-q)
  }
  function setupDoubles(g){
    const rules=g.map.rules.helper
    if(!rules)return
    const a=g.helper={stage:1,q:rules.offset%lap,angle:0,until:0,near:0,far:0,
      gates:g.map.tiles.some(t=>t.lock==='roll'),lit:!rules.cover,shift:false}
    placeRunner(a,rules.origin)
  }
  function rollGate(g,event){
    const a=g.helper
    if(!a.gates||g.flags.roll)return
    const door=g.map.tiles.filter(t=>t.lock==='roll')
    const open=a.until>g.elapsed
    // All leaves of a door wait for the entire aperture to be clear.
    if(!open&&a.open&&door.some(t=>overlaps(g.ball,t,14)))return
    if(!!a.open!==open){a.open=open;event(open?'pin':'bank')}
    for(const t of door)t.open=open
  }
  function match(g,event){
    const a=g.helper
    if(!g.flags.join&&g.elapsed<Math.min(a.near,a.far)){
      raise(g,'join',event,a)
      event('net',a.x,a.y);g.stats.joined=true
    }
  }
  function playRocker(g,event){
    const a=g.helper,r=g.map.rules.helper
    if(!a.lit)return
    a.until=g.elapsed+96
    if(a.stage===1&&a.gates&&r.stay)raise(g,'roll',event,a)
    if((a.stage===2||r.eye)&&!g.flags.join){
      a.far=g.elapsed+72;event('mark',a.x,a.y)
      match(g,event)
    }
    if(a.stage===1&&a.shift&&r.second){
      a.stage=0
      a.x=r.origin.x+span;a.y=r.origin.y
      a.q=0
    }
  }
  function turnDoubles(g,event){
    const a=g.helper
    if(!a)return
    const r=g.map.rules.helper
    if(g.writing&&(Math.abs(g.writing.vx-g.ball.vx)>.01||Math.abs(g.writing.vy-g.ball.vy)>.01))g.writing=null
    a.angle+=.12
    if(a.stage===0){
      const b=r.second
      let dx=b.x-a.x,dy=b.y-a.y
      if(Math.abs(dx)>1.5)a.x+=Math.sign(dx)*1.5
      else if(Math.abs(dy)>1.5){a.x=b.x;a.y+=Math.sign(dy)*1.5}
      else{a.stage=2;a.q=0;placeRunner(a,b)}
    }else{
      const prior=a.q
      a.q=(a.q+1.5)%lap
      placeRunner(a,a.stage===1?r.origin:r.second)
      if(prior<span&&a.q>=span)playRocker(g,event)
    }
    if(g.stripe&&!g.flags.line&&overlaps(a,g.stripe,1.6)){
      raise(g,'line',event,a);event('net',a.x,a.y)
    }
    rollGate(g,event)
  }
  function bankDoubles(g,hits,event){
    const a=g.helper
    if(!a)return
    const r=g.map.rules.helper
    for(const {tile} of hits){
      if(tile.id===r.cover&&!a.lit){a.lit=true;event('go')}
      if(tile.detail==='lever'&&!a.shift){
        a.shift=true;raise(g,'roll',event)
        event('switch',tile.x+16,tile.y+16)
      }
    }
    if(g.kit!=='wheel')return
    const {nx,ny}=hits[0],b=g.ball,w=g.writing
    if(w&&S.dist(w,b)>=64){
      const stroke={x:Math.min(b.x,w.x)-1.5,y:Math.min(b.y,w.y)-1.5,
        w:Math.abs(b.x-w.x)+3,h:Math.abs(b.y-w.y)+3}
      g.stripe=stroke;g.writing=null;g.kit=null
      event('mark');return
    }
    if(Math.abs(nx*b.vx+ny*b.vy)<.9999)return
    g.writing={x:b.x,y:b.y,vx:-b.vx,vy:-b.vy}
    event('pickup')
  }
  function pressDoubles(g,p,event){
    if(!g.helper)return
    if(g.map.rules.duet&&g.musicBox.phase!=='partner')return
    if(p.kind==='join'&&!g.flags.join){
      g.helper.near=g.elapsed+72;event('pin')
      match(g,event)
    }
    if(p.kind==='wipe'&&g.stripe&&!g.flags.line&&!g.kit){
      g.kit='wheel';g.stripe=null;event('pickup')
    }
  }
  function doublesHint(g){
    if(g.map.rules.carriage)return S.finaleHint(g)
    if(!g.started)return g.hint
    if(g.level.id==='main.night-shift'&&!g.flags.night)return 'Roll over the blue lamp below the first wall.'
    if(g.level.id==='main.hanger'&&!g.keys)return 'Pick up the triangle key above the track.'
    if(!g.helper.lit)return g.flags.juice?'Break the yellow tile under the striped ball’s track.':g.hint
    const a=g.helper,r=g.map.rules.helper
    const left=(g.map.exit?.stars||0)-(g.stats.star||0)
    if(left>0&&(g.flags.line||a.gates)){
      const count=left===1?'One star left':left+' stars left'
      return count+(a.gates?(a.open?' · Shutter open!':' · Watch the pedal.'):' to find.')
    }
    if(a.gates&&g.map.exit?.stars&&S.ready(g))return 'The door is open!'
    if(g.flags.join||g.flags.line)return S.ready(g)?'The door is open!':r.after||g.hint
    if(r.wheel)return g.stripe?'The second ball must cross your line. ERASE gives the wheel back.':g.hint
    if(a.shift&&a.stage!==2)return 'The switch is set. Here comes the other ball!'
    if(a.stage===2||r.eye)return 'Roll over the brass ring when the other ball reaches its ring.'
    if(r.second&&g.ball.x>r.origin.x+240)return 'Bank off the tile with the bent arrow.'
    if(a.gates)return a.open?'Through the shutter!':'The other ball opens the shutter on each lap.'
    return g.hint
  }
  Object.assign(S,{setupDoubles,turnDoubles,bankDoubles,pressDoubles,doublesHint,trackSpan:span,trackRise:rise})
})()
