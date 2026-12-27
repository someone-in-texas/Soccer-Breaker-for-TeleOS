(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,db=S.db={}
  const {ctx:c,button,strip,heading,panel,box,esc,key,grid,pad,num,timer,$}=U
  let opts
  function apply(){
    const a=S.audio
    for(const k of ['master','music','effects','cues'])a[k]=opts[k]/10
    a.muted=opts.mute
    a.mono=opts.mono
    a.volume()
    document.documentElement.classList.toggle('still',!!opts.motion)
    document.documentElement.classList.toggle('large',!!opts.large)
  }
  S.startBook=start=>{
    function ready(store){
      if(store){
        S.load(store,db)
        store.checkpoint(U.hide)
      }else S.open(db)
      opts=db.data.options
      apply()
      start()
    }
    if(window.TeleOS?.saves)S.openScoreBook().then(ready).catch(S.cannotOpen)
    else ready(null)
  }
  function mute(){
    opts.mute=!opts.mute
    apply();db.save();if(!opts.mute){S.audio.start();S.audio.theme(S.audio.playing())}
  }
  const home=()=>S.title()
  const {icon,identity}=S
  const badge=(img)=>'<img class="sm-icon" alt="" src="art/'+img+'.svg">'
  function desktop(caption,mode='Soccer Breaker: Rebound',info=''){
    U.fitField()
    U.step=null;U.onHide=null;U.onLoss=null;U.headingOf=null
    heading(mode,caption,info)
    // Preview panes have separate canvases. Repaint the desktop only on
    // entry, even if an animated pane calls through for every frame.
    let fresh=true
    U.draw=()=>{
      if(!fresh)return
      fresh=false
      S.fill(c,'#007d80',0,0,S.W,S.H)
      for(let y=-150;y<S.H;y+=135){
        for(let i=0;i<12;i++){
          const x=i*158+(y%270?0:79)
          c.save();c.translate(x,y);c.rotate(-.38)
          c.globalAlpha=.22
          S.line(c,'#035562',[0,0,22,-11,44,0,44,25,22,36,0,25,0,0],3)
          S.line(c,'#46afac',[4,3,22,-6,40,3,40,22,22,31,4,22,4,3],2)
          S.polygon(c,'#075e65',[13,9,24,3,34,12,28,23,15,23])
          c.restore()
        }
      }
    }
  }
  function message(title,text,close=home){
    U.step=null
    panel('message',()=>box(title,'<div class="paper"><p>'+text+'</p></div><div class="actions">'+button('OK',()=>close())+'</div>'),{back:()=>close()})
    strip('Press Enter or pad A to return.')
  }
  function confirm(title,text,yes,action,back,files=false){
    U.step=null
    const hint='Use a mouse or keyboard in a window to confirm. Cancel keeps your current data.'
    const commit=source=>{
      if(files&&(source!=='desk'||window.TeleOS?.fullscreen||document.fullscreenElement))return strip(hint)
      action(source)
    }
    panel('confirm',()=>box(title,'<div class="paper"><p>'+text+'</p></div><div class="actions">'+
      button('Cancel',()=>back())+button(yes,commit,'btn',files?'data-teleos-windowed':'')+'</div>'),{back:()=>back(),columns:2})
    strip(files?hint:'Choose Cancel to go back.')
  }
  function profiles(label,choose,back=home,settings={}){
    const {used=[],guest=true,manage=false,number=0,device=null}=settings
    const players=db.data.players
    const count=players.filter(Boolean).length
    // Keep occupied slots and their numbers even after a deletion. Offer a
    // fresh row of four only when the last empty spot has been filled.
    const size=Math.min(players.length,4*(1+Math.floor(count/4)))
    const all=players.map((p,i)=>({p,i}))
    const empty=all.filter(v=>!v.p).slice(0,size-count)
    const slots=all.filter(v=>v.p||empty.includes(v))
    const focus=settings.focus==null?(guest?slots.length:0):Math.max(0,slots.findIndex(v=>v.i===settings.focus))
    desktop(label,undefined,guest&&!number?'<small>1 Player</small>':'')
    const again=i=>profiles(label,choose,back,{...settings,focus:i})
    const pick=(p,source)=>{
      if(p?.id&&used.includes(p.id))return message('Already playing',esc(p.name)+' is already playing. Pick another file or play as a guest.',()=>again(p.slot))
      if(db.locked&&p?.id&&!manage)return message('No save',esc(db.warning),()=>choose(p,source))
      choose(p,source)
    }
    const lines=()=>slots.map(({p,i})=>{
      const style='btn member'+(p&&used.includes(p.id)?' taken':'')
      return button('<small>File '+pad(i+1)+'</small>'+(p?identity(p):badge('folder')+'New File'),
        source=>p&&!manage?pick(p,device||source):edit(i,q=>manage?again(i):pick(q,device||source),()=>again(i),manage),style)
    }).join('')
    const hint=manage?'Pick a file to change its name, icon or color.':
      !guest?'Pick a file to check your patches.':
      number?'Each player picks a different file or plays as a guest.':
      label==='Arcade'?'A file keeps your best scores and opens more cards. Guests can set records, too.':
      'A file saves your place, even mid-room. Guest runs end when you leave.'
    panel('profiles',()=>box(guest?'Who’s playing?':'Player Files',
      '<div class="members">'+lines()+'</div><div class="actions">'+
      (guest?button('Play as Guest'+(number?' '+number:''),src=>pick(db.create(-1,'Guest'+(number?' '+number:''),number||8,number||6),device||src)):'')+
      (manage?button('Backups…',()=>S.backups(()=>profiles(label,choose,back,settings),apply)):'')+
      button('Back',()=>back())+'</div><div class="legend">'+esc(db.warning||hint)+'</div>',count+' of '+players.length+' files used'),
      {back:()=>back(),index:focus,key:(a,s)=>device&&s!==device&&a!=='pause'?true:grid(a),
        focus:i=>{
          const slot=slots[i]
          const note=i===U.nodes.length-1?'Leave Player Files.':
            !slot&&manage?'Save or load a copy of the score book.':
            !slot?'Pick one file or play as a guest.':
            !slot.p?'Create a player file.':manage?'Edit this player’s name, icon or color.':
            used.includes(slot.p.id)?'Already playing. Choose another file.':'Choose this player.'
          strip(note,key('Enter')+' Choose',key('Esc')+' Back')
        }})
    for(const el of U.front.querySelectorAll('.member .name')){
      if(el.scrollWidth>el.clientWidth){
        const size=parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize=Math.max(18,Math.floor(size*el.clientWidth/el.scrollWidth))+'px'
      }
    }
  }
  function edit(slot,done,back,manage){
    const old=db.data.players[slot]
    const draft={slot,name:old?.name||'',icon:old?.icon??slot,
      tint:old?.tint??[0,1,2,3,4,5,6,13,8,9,10,17][slot],ballIcon:old?.ballIcon||null}
    const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-!?'
    let fresh=!!old
    function update(){
      $('draft').innerHTML=identity({...draft,name:(draft.name||'')+(draft.name.length<10?'_':'')})
    }
    function insert(text){
      if(fresh&&text!=='erase')draft.name=''
      fresh=false
      draft.name=text==='erase'?draft.name.slice(0,-1):(draft.name+text).slice(0,10)
      update()
    }
    function submit(){
      const name=draft.name.trim()
      if(!name){strip('Enter a name for this file.');return}
      if(old){Object.assign(old,{...draft,name});db.save()}
      done(old||db.create(slot,name,draft.icon,draft.tint,draft.ballIcon))
    }
    function remove(){
      confirm('Erase the file for '+esc(old.name)+'?', 'This will erase the saved run, practice rooms and personal patch dates for '+esc(old.name)+'. The score tables and the club’s collection will stay as they are.',
        'Erase File',()=>{db.remove(old);back()},()=>show(),true)
    }
    function show(index){
      const colors=!draft.ballIcon,start=colors?2:1
      const finishPick=i=>show(U.lastDevice==='desk'?undefined:i)
      panel('entry',()=>box(old?'Edit File':'New File',
        '<div class="row"><div id="draft" class="identity paper"></div>'+
        button('Change icon',()=>S.chooseIcon(draft,()=>finishPick(0)))+
        (colors?button('Change color',()=>S.chooseTint(draft,()=>finishPick(1))):
          '<button type="button" class="btn" disabled title="Ball icons keep their own colors.">Change color</button>')+'</div>'+
        '<div class="keyboard">'+[...letters].map(a=>button(a,()=>insert(a))).join('')+'</div>'+
        '<div class="actions">'+button('Space',()=>insert(' '))+button('Backspace',()=>insert('erase'))+button(old?'Save':'OK',submit)+button('Cancel',back)+
        (old&&manage?button('Erase File…',remove):'')+'</div>','File '+pad(slot+1)),
        {back,index:index??start,key:a=>{if(a==='x'){insert('erase');return true}if(a==='y'){submit();return true}return grid(a)}})
      strip(colors?'Type your name or pick up to ten characters.':'Ball icons keep their own colors.',key('Backspace','X')+' Erase letter',key('Enter','Y')+' Done')
      U.typing=e=>{
        if(e.code==='Enter'||e.code==='NumpadEnter'){
          if(U.index<start||U.index>=start+letters.length)return false
          submit();return true
        }
        if(e.code==='Backspace'){insert('erase');return true}
        if(/^[\p{L}\p{N}.?!' -]$/u.test(e.key)){
          if(U.index<start||U.index>=start+letters.length)U.select(start,true)
          insert(e.key);return true
        }
        return false
      }
      update()
    }
    show()
  }
  function options(i=0){
    S.audio.theme(31)
    desktop('All Options')
    const entries=[
      ['flag','Campaign',S.campaign],
      ['cards','Arcade',S.arcade],
      ['ball','Party',S.party],
      ['folder','Player Files',()=>profiles('Player Files',()=>{},()=>options(3),{guest:false,manage:true})],
      ['ball','Ball Rack',()=>S.rack(S.app.skin,skin=>{S.app.skin=skin;options(4)},()=>options(4))],
      ['patch','Patch Board',()=>S.casebook(()=>options(5))],
      ['cards','Records',()=>S.records(()=>options(6))],
      ['note','Settings',()=>settings(()=>options(7))],
      ['book','How to Play',()=>S.instructions(()=>options(8))]]
    const notes=['Start a run or revisit a room.','Choose a drawer of challenges.','Play a match with friends or the computer.',
      'Edit a player or back up the score book.','Pick a ball or ask for a clue.','See who earned each patch.',
      'Check scores, times and trophies.','Adjust sound, controls and display.','See the controls, tools and hazards.',
      'About Soccer Breaker.','Return to the title screen.']
    panel('options',()=>box('All Options','<div class="option-list">'+entries.map(([img,title,open])=>
      button(badge(img)+title,open,'btn opt')).join('')+'</div><div class="actions">'+button('About…',()=>about(()=>options(entries.length)))+button('Main menu',home)+'</div>'),
      {key:grid,index:i,back:home,focus:n=>strip(notes[n],key('Enter')+' Choose',key('Esc')+' Main menu')})
  }
  function about(back){
    desktop('About')
    panel('about',()=>box('About Soccer Breaker: Rebound',
      '<div class="about-art inset"><img src="art/title.png" alt="Soccer Breaker: Rebound"></div>'+
      '<div class="paper about-card"><p>Based on the original <b>Soccer Breaker</b> (2005)</p>'+
      '<p>One to four players &nbsp; · &nbsp; Made for TeleOS</p></div>'+
      '<div class="actions">'+button('OK',back)+'</div>',document.querySelector('meta[name="version"]').content),{back})
    strip('Thanks for playing!')
  }
  function settings(back,index=0){
    desktop('Settings')
    const entries=[
      ['Master volume','master','Adjust all game audio.'],
      ['Music','music','Set the volume of the soundtrack.'],
      ['Sound effects','effects','Adjust sounds like banks and tile breaks.'],
      ['Puzzle cues','cues','Set the volume of the puzzle notes.'],
      ['Mute','mute','Turn all sound on or off.'],
      ['Mono sound','mono','Play the same audio in both speakers.'],
      ['Visual note cues','visuals','Show the notes as the tune plays.'],
      ['Less motion','motion','Reduce trails, camera movement and flashes.'],
      ['High contrast','contrast','Outline the ball and reveal hidden walls.'],
      ['Show soccer balls only','plain','Use the classic soccer ball on the court.'],
      ['D-pad only','padOnly','Use the D-pad to steer and ignore stick movement.'],
      ['Stick threshold','threshold','Lower it for a lighter flick.'],
      ['Larger type','large','Make menu text easier to read from the couch.'],
      ['Rumble','rumble','Try Light or Full on a controller with a motor.']]
    function change(i,d){
      const field=entries[i][1],v=opts[field]
      if(typeof v==='boolean')opts[field]=!v
      else{
        const lo=field==='threshold'?4:0,hi=field==='threshold'?9:field==='rumble'?2:10
        opts[field]=v+d>hi?lo:v+d<lo?hi:v+d
      }
      if(field==='rumble'){
        opts.rumbleChosen=true
        S.stopRumble()
        if(v!==opts.rumble)S.rumble(U.lastDevice,[{kind:'crack'}])
      }
      apply()
      if(field==='mute'&&!opts.mute)S.audio.start()
      if(field==='effects'&&opts.effects)S.audio.fx('crack')
      if(field==='cues'&&opts.cues)S.audio.cue(2)
      db.save();settings(back,i)
    }
    const meter=(i,k)=>i<4?'<span class="meter" aria-hidden="true" style="--volume:'+opts[k]*10+'%"></span>':''
    panel('settings',()=>box('Settings','<div class="settings">'+entries.map(([name,k],i)=>button(name+meter(i,k)+'<b>'+
      (k==='rumble'?['Off','Light','Full'][opts[k]]:typeof opts[k]==='boolean'?opts[k]?'On':'Off':opts[k]*10+'%')+'</b>',()=>change(i,1),'btn setting')).join('')+
      '</div><div class="actions">'+button('Sound test',()=>S.jukebox(()=>settings(back,entries.length)))+button('Change keys',()=>bindings(()=>settings(back,entries.length+1)))+
      button('Done',()=>back())+'</div>'),{back:()=>back(),index,focus:i=>{
        const note=entries[i]?.[2]||['Listen to the soundtrack.','Add keyboard shortcuts.','Keep these settings and go back.'][i-entries.length]
        strip(note,...(entries[i]?[key('Q')+' '+key('E')+' Adjust']:[]),key('Esc')+' Done')
      },key(a){
        if(a==='ok'&&(U.index===2||U.index===3)){change(U.index,1);return true}
        if((a==='lb'||a==='rb')&&U.index<entries.length){change(U.index,a==='lb'?-1:1);return true}
        return grid(a)
      }})
    U.onMute=()=>settings(back,U.index)
  }
  function jukebox(back){
    const prior=S.audio.playing(),old=prior||30
    if(!prior)S.audio.theme(old)
    const leave=()=>{S.audio.theme(prior);back()}
    const pages=Math.ceil((S.tracks.length-1)/8)
    let page=Math.floor((old-1)/8),previous=0,etching=false
    function select(track){
      etching=previous===20&&track.id===5
      previous=track.id
      S.audio.theme(track.id)
      read()
    }
    function show(i=0){
      const list=S.tracks.slice(page*8+1,page*8+9)
      const next=d=>{page=(page+d+pages)%pages;show()}
      panel('jukebox',()=>box('Sound Test','<div class="cd-window"><div class="cover-art inset"><div class="compact-disc"></div><b id="counter"></b><output id="pressing" aria-live="polite"></output></div>'+
        '<div class="stack">'+list.map(track=>button(pad(track.id)+' &nbsp; '+track.title,()=>select(track),'btn tune')).join('')+
        '</div></div><div class="actions">'+button('Previous',()=>next(-1))+button('Next',()=>next(1))+button('Back',leave)+'</div>','Page '+(page+1)+' / '+pages),
        {index:i,back:leave,key(a){if(a==='lb'||a==='rb'){next(a==='lb'?-1:1);return true}return grid(a)}})
      U.onMute=read
      read()
    }
    function read(){
      $('pressing').textContent=etching?'UNUNQUADIUM / 2005':''
      $('counter').textContent='TRACK  '+pad(S.audio.playing())
      strip((opts.mute?'Muted. ':'Now playing  ')+S.tracks[S.audio.playing()].title,key('M')+(opts.mute?' Sound on':' Mute'),key('Q')+' '+key('E')+' Page')
    }
    show((old-1)%8)
  }
  function bindings(back,index=0){
    const actions=['up','left','right','down','ok','pause','retry','back']
    const labels=['Up','Left','Right','Down','Action','Pause','Retry','Back']
    const normal=['Up arrow','Left arrow','Right arrow','Down arrow','Space','Escape','R','Backspace']
    function listen(i){
      strip('Press a letter or number for '+labels[i]+'. Press Escape to cancel.')
      U.typing=e=>{
        if(e.code==='Escape'){bindings(back,i);return true}
        if(!/^(Key[A-Z]|Digit\d)$/.test(e.code))return true
        for(const k in opts.keys)if(opts.keys[k]===actions[i])delete opts.keys[k]
        opts.keys[e.code]=actions[i];db.save()
        bindings(back,i)
        return true
      }
    }
    panel('bindings',()=>box('Extra keys','<div class="settings">'+actions.map((a,i)=>button(labels[i]+'<b>'+
      (Object.keys(opts.keys).find(k=>opts.keys[k]===a)?.replace(/Key|Digit/,'')||normal[i])+'</b>',()=>listen(i),'btn setting')).join('')+
      '</div><div class="actions">'+button('Reset',()=>{opts.keys={};db.save();bindings(back)})+button('Done',back)+'</div>'),
      {index,back,key:grid,focus:i=>strip(i<actions.length?'Pick an extra key for '+labels[i]+'.':
        i===actions.length?'Remove all extra keys.':'Keep these keys and go back.',key('Esc')+' Back')})
  }
  function menuLinks(){
    return [['Campaign',S.campaign],S.arcade?['Arcade',S.arcade]:['Ball rack',()=>S.rack(S.app.skin,n=>{S.app.skin=n;home()},home)],S.party?['Party',S.party]:['Options',()=>options()]]
  }
  Object.assign(S,{mute,icon,badge,identity,desktop,message,confirm,profiles,options,settings,menuLinks,jukebox})
})()
