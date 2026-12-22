(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const degrees=Math.PI/180
  function canAim(g){
    return g?.dial&&(g.map.rules.aim==='full'||!g.started)
  }
  function freeStick(id){
    if(U.view==='match')return S.fuseStick(id)
    return U.view==='play'&&S.app.owner===id&&canAim(S.app.game)
  }
  function point(p){
    if(U.view==='match')return S.partyAim(p)
    const {position:where,game:g}=S.app
    if(!where||!canAim(g)||!p)return false
    const dx=p.x-where.x,dy=p.y-where.y
    if(Math.hypot(dx,dy)<18)return false
    g.dial.show=true;g.dial.angle=Math.atan2(dy,dx)/degrees
    return true
  }
  function aimStick(g){
    const d=g.dial,id=S.app.owner
    if(!U.axes[id]||S.db.data.options.padOnly)return
    const [x,y]=U.axes[id],mag=Math.hypot(x,y)
    if(mag<.35){d.lock=false;return}
    if(d.lock||mag<S.db.data.options.threshold/10)return
    d.show=true;d.angle=Math.atan2(y,x)/degrees
  }
  function rotate(d,step){
    d.show=true
    d.angle=(Math.round(d.angle)+step+360)%360
  }
  // A held stick is a suggestion until A. Once committed it has to come
  // home before it can suggest another heading, including after a bank.
  function prepareAim(g){
    if(!canAim(g))return
    const d=g.dial,id=S.app.owner
    if(S.app.turn){
      d.lock=true;d.held=0
      return
    }
    aimStick(g)
    const move=Number(U.pressed(id,'rb'))-Number(U.pressed(id,'lb'))
    if(move&&++d.held>12)rotate(d,move*(d.held>36?3:1))
    if(!move)d.held=0
  }
  function arcadeInput(a,p){
    const {game:g}=S.app
    if(!canAim(g))return false
    const d=g.dial
    if(a==='hover')return point(p)
    if(a==='lb'||a==='rb'){
      d.lock=true;d.held=0
      rotate(d,a==='lb'?-1:1)
      return true
    }
    if(a==='point'&&!point(p))return true
    if(a==='ok')aimStick(g)
    if(a==='point'||a==='ok'){
      if(!d.show)return true
      const v=d.angle*degrees
      S.app.turn=[Math.cos(v),Math.sin(v)]
      return true
    }
    return false
  }
  function aimHint(g){
    if(!canAim(g))return S.ready(g)?'Use the arrows from here to reach the door.':'Bank off a wall or the yellow rail.'
    if(g.dial.show){
      const n=(Math.round(g.dial.angle)+360)%360
      return 'Aim '+n+'°  ·  Q/E or shoulders to turn  ·  Space or pad A to shoot'
    }
    if(S.ready(g))return 'The door is open!'
    return 'Next ring  '+(g.index+1)+'     Aim and press Space or pad A, or tap an arrow.'
  }
  // A separate machine plays the printed sample. No score slip or player
  // is attached to it. A demo tick can never advance the player's attempt.
  function sampleShot(g,card){
    if(!g.map.rules.lab||S.db.data.options.motion)return
    const commands={
      tilt:['up'],sheet:['right'],chalk:['right',213,'down'],blinds:['down'],
      wells:['right'],bank:[[.81,-.59]],negative:['right'],fold:['right'],throw:['left'],
      compass:[[.3,-.954],118,'right'],print:['right',40,'up',200,'right',260,'down'],judge:['up',149,'right']
    }[g.map.rules.lab]
    const length=({chalk:460,print:325})[g.map.rules.lab]||222
    let start=U.clock,ghost=null
    return ()=>{
      if(U.clock-start>length+120){start=U.clock;ghost=null}
      const t=U.clock-start-48
      if(t<0)return g
      ghost??=S.deal(card,0,g.ball.skin)
      for(let i=ghost.elapsed;i<Math.min(length,t)&&!ghost.done;i++){
        const at=commands.indexOf(i)
        const input=i===0?commands[0]:at>0?commands[at+1]:null
        S.tick(ghost,input)
        ghost.events.length=0
      }
      return ghost
    }
  }
  Object.assign(S,{sampleShot,prepareAim,freeStick,arcadeInput,canAim,aimHint,previewAim:point})
})()
