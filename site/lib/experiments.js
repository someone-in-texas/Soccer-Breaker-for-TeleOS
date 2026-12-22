(() => {
  'use strict'
  const S=globalThis.SB
  const {center,dist,clamp,raise,direct,loss}=S
  S.Floor.prototype.rail=function(x,y,slash=true,target=0){
    // A diagonal elastomer strip reflects the incoming centre line.
    return this.pad('cushion',x,y,{slope:slash?-1:1,hits:0,target})
  }
  function cardPhysics(g,turn,event){
    if(!g.trial)return
    const b=g.ball
    g.previous={x:b.x,y:b.y}
    S.labMove?.(g,turn,event)
    S.clockFixture?.(g,event)
  }
  function pressCard(g,p,event){
    if(!g.trial)return
    S.pressFixture?.(g,p,event)
    S.chooseExperiment?.(g,p,event)
  }
  function bankCard(g,hits,event){
    if(!g.trial)return
    g.trial.banks=(g.trial.banks||0)+1
    S.bankFixture?.(g,hits,event)
    S.labBank?.(g,hits,event)
  }
  function completeExperiment(g,event){
    const b=g.ball,before=g.previous
    for(const p of g.map.devices){
      if(p.kind!=='cushion'||Math.abs(b.x-p.x)>16||Math.abs(b.y-p.y)>16)continue
      const s=p.slope
      const last=before.x-p.x-s*(before.y-p.y)
      const next=b.x-p.x-s*(b.y-p.y)
      // At three tiles per second a tap can land exactly on the rail.
      // Count that approach once, even with sub-pixel roundoff on either side.
      if(Math.abs(last)<1e-6||Math.sign(last)*next>1e-6||g.elapsed-p.cooldown<8)continue
      p.cooldown=g.elapsed
      // Mirror the overshoot as well as velocity. This preserves distance.
      b.x-=next;b.y+=s*next
      direct(b,[s*b.vy,s*b.vx])
      p.hits++
      event('bank',p.x,p.y)
      if(p.target&&p.hits>=p.target)raise(g,'rail',event,p)
    }
    if(g.map.rules.duet&&g.flags.join&&g.musicBox.phase==='partner'){
      g.musicBox.phase='done';g.musicBox.hit++
      g.events.push({kind:'note',note:g.musicBox.heard.at(-1),length:.44})
      raise(g,'phrase',event,g.helper)
    }
    S.labAfter?.(g,event)
  }
  Object.assign(S,{cardPhysics,pressCard,bankCard,completeExperiment})
})()
