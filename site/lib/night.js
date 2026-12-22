(() => {
  'use strict'
  const S=globalThis.SB
  const {raise,loss,overlaps,center}=S
  function setupNight(g){
    if(g.map.rules.goal){
      for(const t of g.map.tiles)if(t.lock==='outbound')t.open=true
    }
    S.setupMusicBox?.(g)
    S.setupDoubles?.(g)
    S.setupFinale?.(g)
  }
  function clockNight(g,event,turn){
    const {map:m,elapsed:t}=g
    if(m.rules.goal){
      const p=m.exit
      p.x=center(5)+Math.sin(t*Math.PI/180)*75
      if(g.deadline){
        const ticks=g.deadline-t
        if(ticks===360||ticks===180||ticks===60)event('feed')
      }
    }
    S.turnOrgan?.(g,event)
    S.turnDoubles?.(g,event,turn)
    S.turnFinale?.(g,event)
    S.cardPhysics?.(g,turn,event)
  }
  function bankNight(g,hits,event){
    S.bankDoubles?.(g,hits,event)
    S.bankFinale?.(g,hits,event)
    S.bankCard?.(g,hits,event)
  }
  function enterNight(g,p,event){
    if(p.kind==='lamp'){
      raise(g,p.flag,event,p);p.lit=true
    }
    if(p.kind==='plunger'&&!g.deadline){
      if(!g.ring.includes('square')||!g.ring.includes('triangle')){
        event('thud');return
      }
      g.deadline=g.elapsed+2000
      g.ball.x=center(p.to[0]);g.ball.y=center(p.to[1]);g.ball.held=null
      g.warps++
      for(const a of g.map.tiles)if(a.lock==='outbound')a.open=false
      raise(g,'net',event,p)
      event('warp')
    }
    if(p.kind==='ticketGate'&&!p.opened&&g.keys>=p.count){
      raise(g,p.flag,event,p);p.opened=true
    }
    S.pressOrgan?.(g,p,event)
    S.pressDoubles?.(g,p,event)
    S.pressFinale?.(g,p,event)
    S.pressCard?.(g,p,event)
  }
  function updateNight(g,event){
    if(g.deadline&&g.elapsed>=g.deadline)loss(g,event,'net')
    S.afterDoubles?.(g,event)
    S.afterFinale?.(g,event)
    S.beforeCardFinish?.(g,event)
  }
  function nightHint(g){
    const m=g.map
    if(m.rules.goal){
      if(g.deadline)return 'Race left to the moving net! · '+((g.deadline-g.elapsed)/60).toFixed(1)+' seconds'
      return g.keys===2?'Roll over the red switch at the far right.':'Find both keys before you try the switch.  '+g.keys+' / 2'
    }
    if(m.rules.organ)return S.organHint(g)
    if(m.rules.helper)return S.doublesHint(g)
    if(m.rules.home||m.rules.carriage)return S.finaleHint(g)
    if(m.rules.night){
      const lamps=m.devices.filter(p=>p.kind==='lamp')
      if(lamps.length&&lamps.some(p=>p.lit)&&!S.ready(g)){
        const n=lamps.filter(p=>p.lit).length
        if(n!==lamps.length)return 'Lamps on  '+n+' / '+lamps.length+'.  Look for a blue ring.'
      }
    }
  }
  Object.assign(S,{setupNight,clockNight,bankNight,enterNight,updateNight,nightHint})
})()
