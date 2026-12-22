(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {ctx:c,panel,strip,heading,timer,$}=U
  function attract(index=0){
    const set=S.afterHours
    const state=S.app.demo={index:-1,age:0,fade:0}
    const still=S.db.data.options.motion
    S.audio.theme(set[0],set)
    const next=()=>{
      const seed=Math.floor(Math.random()*0xffffffff)
      state.round=S.exhibition(++state.index,seed)
      state.age=0;state.fade=0
      const {mode,name}=state.round
      heading('Demonstration',mode,'<small>'+name+'</small>')
    }
    next()
    panel('attract',()=>'<div class="showcard"><img alt="Soccer Breaker Rebound" src="art/title.png">'+
      '<strong id="call-up">Press any button</strong></div>')
    U.headingOf=null;U.onHide=null;U.onLoss=null
    U.wake=()=>{
      S.app.demo=null
      S.title(index)
    }
    U.step=()=>{
      const {g,solo,tick}=state.round
      state.age++
      if(state.fade){
        if(!--state.fade)next()
      }else if(state.age>36){
        tick()
        if(g.done||state.age>3690)state.fade=86
      }
    }
    U.draw=()=>{
      const {g,solo}=state.round
      if(solo)S.scene(c,g,U.clock)
      else S.arena(c,g)
      const alpha=still?0:Math.max(0,(33-state.age)/33,state.fade?(33-state.fade)/33:0)
      S.fill(c,'rgba(3,7,36,'+(.09+alpha*.91)+')',0,0,S.W,S.H)
      $('call-up').style.opacity=still?'1':String(.78+.22*Math.sin(U.clock*Math.PI/115))
      const song=S.tracks[S.audio.playing()]
      const clock=solo?timer(g.elapsed).slice(0,5):timer(Math.max(0,3659-g.t)).slice(0,5)
      strip('♫ &nbsp; '+song.title,solo?'Campaign &nbsp; '+U.pad(g.level.order,3):g.players.length+' club players','<b>'+clock+'</b>')
    }
  }
  S.attract=attract
})()
