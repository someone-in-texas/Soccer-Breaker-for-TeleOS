(() => {
  'use strict'
  const S=globalThis.SB, U=S.ui
  const {W,H,fill,axes,audio}=S
  const {ctx:c,heading,strip,panel,button,box,pad,num,timer,key}=U
  const app={game:null,mode:'main',run:null,owner:'desk',turn:null,player:null,skin:1}
  const footerHelp=()=>strip('Use the arrows or the control pad.',key('Enter')+' Choose',key('Esc')+' Back')
  function curtain(){
    fill(c,'#05103190',0,0,W,H)
  }
  const {title}=S
  const {instructions}=S
  const {db}=S
  function roomHint(g){
    if(g.level.id==='main.sky'&&g.claimed['tile.12.5'])return 'Tap Up again to go through the opening.'
    return S.hint(g)??g.hint
  }
  function launch(g,paused,index){
    app.game=g;app.turn=null;app.action=false;app.position=null
    audio.theme(g.silent?0:g.level.track)
    function suspend(){
      if(U.view==='play'||U.view==='course-ready')pause()
    }
    U.onHide=suspend
    U.onLoss=id=>{if((U.view==='play'||U.view==='course-ready')&&app.owner===id)pause('Controller disconnected')}
    U.draw=()=>{
      app.position=S.scene(c,g,U.clock)
      if(U.view!=='play'&&U.view!=='hold')curtain()
    }
    if(paused)pause(paused,index)
    else resume()
  }
  function resume(){
    const g=app.game
    U.reset=true
    panel('play',()=>'',{key(a,s,p){
      if(a==='pause'||a==='back'||a==='help'){pause();if(a==='help')U.handle('help',s);return true}
      if(s!==app.owner)return true
      if(app.mode==='arcade'&&S.arcadeInput?.(a,p))return true
      if(a==='point'&&app.position){
        const x=p.x-app.position.x,y=p.y-app.position.y
        if(Math.hypot(x,y)<20)return true
        a=Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'
      }
      if(a==='retry'){S.retry();return true}
      if(a==='ok'||a==='alternate')app.action=true
      if(axes[a])app.turn=a
      return true
    }})
    if(app.run.snapshot)S.persist(true)
    readout()
    U.step=()=>{
      S.prepareAim?.(g)
      const before=g.started
      const input=!!(app.turn||app.action)
      if((app.turn||before||g.trial?.stage>0)&&!app.run.attempt)S.startAttempt()
      S.tick(g,app.turn,app.action);app.turn=null;app.action=false
      if(g.started){
        app.run.time++;db.playTick(input)
        const seam=g.saveSeam
        delete g.saveSeam
        if(seam&&app.mode!=='arcade')app.run.checkpoint=S.photograph(g)
        S.persist(!before||seam)
      }
      S.effects(g,db.data.options.motion)
      for(const e of g.events){
        if(e.kind==='silence')audio.stop()
        if(!g.silent)audio.fx(e.kind,e)
      }
      if(!g.silent)S.rumble(app.owner,g.events)
      g.events.length=0
      readout()
      if(g.done==='won')S.scored()
      if(g.done==='lost')lost()
    }
  }
  function readout(){
    const {game:g,run:r,mode}=app,practice=mode==='practice'
    if(mode==='arcade')return S.cardReadout()
    heading((practice?'Practice  ':'Campaign  ')+pad(g.level.order,3),g.level.name,practice?'':'<small>Score</small>'+pad(r.bank,7))
    strip(U.esc(roomHint(g)),'Finds <b>'+num(g.marks)+'</b>',practice?'Practice':'Room <b>'+S.rate(g.failures)+'%</b>','<b>'+timer(g.elapsed)+'</b>')
  }
  // Only take over for a missing pad. Anyone may call time.
  function reclaim(source){
    if(source&&app.owner!=='desk'&&!U.pads[app.owner])app.owner=source
  }
  function pause(message='Time out',index=0){
    S.stopRumble()
    U.step=null
    const {game:g,run:r,mode}=app
    const campaign=mode==='campaign',arcade=mode==='arcade'
    app.turn=null;app.action=false
    const again=source=>{
      reclaim(source)
      resume()
    }
    const leave=()=>{
      if(arcade)return S.returnCard()
      if(!campaign)return S.practiceList(Math.floor(r.index/12),r.index%12)
      S.locker()
    }
    const restore=()=>launch(g,message,index)
    const manual=()=>{
      index=U.buttons.length-2
      instructions(restore,arcade?7:g.map.rules.organ?6:0)
    }
    const nextValue=S.rate(g.failures+(g.started?1:0))
    const row=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>'
    const card=arcade?app.ticket.card:null
    const text=arcade?S.cardHint(g)||roomHint(g)||card.goal:roomHint(g)
    readout()
    panel('pause',()=>box(message,'<div class="time-out"><div class="paper"><h1>'+U.esc(g.level.name)+'</h1><p>'+U.esc(text)+'</p>'+
      '<div class="slip">'+row('Time',timer(g.elapsed))+
      (arcade?row('Turns',num(g.turns)):
        (g.phase==null?row('Par',timer(g.level.par*60)):row('Rings',g.phase+' / 4'))+
        row('Tiles and finds',num(g.marks)+' / 3,000'))+
      (campaign?row('Room value',S.rate(g.failures)+'%')+row('After a restart',nextValue+'%'):'')+'</div></div>'+
      '<div class="stack">'+button('Keep playing',again)+
      button(r.checkpoint?'Back to the checkpoint':card?.stages.length>1?'Restart course':'Try again',source=>{reclaim(source);S.retry()})+
      (r.checkpoint?button('Restart room',source=>{reclaim(source);S.retry(true)}):'')+
      button('Settings',()=>{index=U.index;S.settings(restore)})+
      button('How to Play',manual)+
      button(campaign?'Back to Campaign':arcade?'Back to drawer':'Practice rooms',leave)+'</div></div>'),{
      back:again,index,key(a){if(a==='help'){manual();return true}}
    })
    S.persist(true)
    if(campaign)strip(key('Esc')+' Keep playing','If you score now <b>'+num(S.result(g).total)+'</b>','Best possible next try <b>'+num(10*g.level.weight*nextValue)+'</b>')
    else strip(key('Esc')+' Keep playing',key('F1')+' How to Play')
  }
  // Reactions are local to this play session. Hints are for repeated misses
  // in the same room, even if two rooms have the same kind of hazard.
  const reactions={
    fire:['Ouch, that burned!','Toast!','A little too hot!','Sizzled!'],
    roller:['Flattened!','Oof, right in the seams!','What a wallop!','Run over!'],
    return:['It came back!','Caught on the rebound!','Double take!'],
    drill:['Right through!','Drilled!','There goes my cover!'],
    dash:['Whoosh!','Too quick!','A red blur!'],
    blast:['Kaboom!','Singed my laces!','Caught in the blast!','Extra crispy!'],
    drop:['Bonk!','That came down hard!','Squashed flat!','Right on the head!'],
    net:['The net shut!','Just missed the net!','Too late for the net!'],
    power:['Out of juice!','Lights out!','The power ran out!'],
    time:['Time’s up!','Beaten by the bell!','Out of time!'],
    fall:['Over the edge!','Down we go!','That’s a long drop!','Whoooa!'],
    rings:['A ring got away!','Just short on rings!','Missed the hoop!'],
    turns:['One turn too many!','Out of turns!','That last bend!'],
    locks:['One move too many!','Out of moves!','No moves left!'],
    misses:['One sour note too many!','Off key!','Lost the tune!']
  }
  const advice={fire:'Cross when the grate is silver.',roller:'Watch the chute lights.',drop:'Watch the stripes under the carriage.',
    net:'Try a shorter route back.',power:'Look for the gap by the arrow.',time:'Leave time for the door.',fall:'The broken rail marks a drop.',
    return:'Mint rollers bounce back once.',drill:'Brass rollers go through one yellow tile.',
    dash:'Red rollers speed up after a second.',rings:'Only the lit hoop counts.',
    blast:'Turn a corner before the cross lights up.',
    turns:'Banks are free.',locks:'Leave a switch alone if you can.',misses:'Replay the tune with A or Space.'}
  const visits=new Map(),lines=new Map()
  function lost(){
    const {game,mode,player,run}=app
    if(mode==='campaign')S.charge(db,player,run)
    const course=mode==='arcade'&&app.ticket.card.stages.length>1
    const leave=()=>mode==='arcade'?S.returnCard():mode==='practice'?S.practiceList(Math.floor(run.index/12),run.index%12):S.locker()
    const cause=game.reason,choices=reactions[cause]||['Ouch!','Close one!','So close!']
    const index=lines.get(cause)||0,text=choices[index%choices.length]
    lines.set(cause,index+1)
    const id=game.level.id+'/'+cause,count=(visits.get(id)||0)+1
    visits.set(id,count)
    const hint=count%5===0?advice[cause]:''
    app.action=false;app.turn=null
    let delay=81
    panel('reaction',()=>'<div role="status" class="reaction">'+text+'</div>')
    strip('')
    U.step=()=>{
      if(game.fall)game.fall.frames++
      if(--delay>0)return
      U.step=null
      const retryLabel=course?'Restart course':'Try again'
      const again=s=>{reclaim(s);S.retry()}
      panel('loss',()=>box(game.level.name,'<div class="paper miss"><h1>'+text+'</h1>'+(hint?'<p>'+hint+'</p>':'')+'</div>'+
        '<div class="actions">'+button(retryLabel,again)+(course?button('Rehearse from here',S.rehearseCard):'')+
        button('Menu',leave)+'</div>'),{back:leave,key(a,s){
          if(a==='retry'){again(s);return true}
          return U.grid(a)
        },focus(i,el){
          const msg=i===0?(mode==='campaign'?'Room value  '+S.rate(run.failures)+'%':course?'Start from room one.':''):
            course&&i===1?'Practice from here.':'Return to the menu.'
          strip(msg,key('Enter')+' '+el.textContent,key('Esc')+' Menu')
        }})
    }
  }
  Object.assign(S,{app,title,launch,resume,pause,reclaim,roomHint,footerHelp,instructions,curtain})
  S.startBook(()=>{
    S.picture('sky');S.picture('starting-line')
    title()
    U.run()
  })
})()
