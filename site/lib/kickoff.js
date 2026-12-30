(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,P=S.partyState,D=S.partyUI
  const {esc,heading,strip,button,panel,grid,box,ctx:c,key,pad}=U
  const {W,H,audio,fill,label}=S
  const humans=()=>P.seats.filter(v=>!v.cpu)
  function kickoff(){
    if(!S.validSeats(P.seats)||D.missingSeats().length)return D.lobby()
    D.unclip()
    P.seed=(Math.imul(P.seed,1664525)+1013904223)>>>0
    P.match=S.newMatch(P.seats,P.rules,P.seed,P.rotation,S.db.id('match'))
    S.app.mode='party';S.app.game=null
    next()
  }
  function next(){
    const m=P.match
    P.live={g:S.playNext(m),phase:'release',inputs:{},launch:{},remaining:120,hold:0,fast:false,frames:0}
    audio.theme(S.partyGames[m.rules.mode].track)
    rolling()
  }
  function nobody(g){
    return !g.ground&&!g.players.some(a=>!a.cpu&&a.alive)
  }
  const winner=(m,list)=>{
    if(!list.length)return 'Draw'
    if(list.length>2)return list.length+' players tie!'
    return list.map(n=>S.matchName(m,n)).join(' & ')+(list.length===1?' wins!':' tie!')
  }
  const player=n=>'<span class="play-name">'+esc(S.matchName(P.match,n))+'</span>'
  function hitNote({num,by,why}){
    const name=player(num)
    if(why==='heat')return name+' was outside the wall!'
    if(why==='goal')return 'Goal for '+name
    if(by.length===1&&by[0]===num)return name+(why==='blast'?' got caught in their own blast!':' hit their own stripe!')
    const who=by.length>3?player(by[0])+' + '+(by.length-1)+' others':by.map(player).join(' &amp; ')
    return P.match.rules.mode==='ground'?who+' sent '+name+' down the gutter.':who+' knocked out '+name
  }
  function highlight(text,caption,y=H/2,size=64){
    c.save()
    c.font='900 '+size+'px Tahoma,Arial,sans-serif'
    const width=c.measureText(text).width
    const w=Math.min(1040,Math.max(315,Math.round(width)+90,caption.length*17+60)),h=size+72
    const x=W/2-w/2
    fill(c,'#10152f88',x+9,y-h/2+9,w,h)
    fill(c,'#c2c4c9',x,y-h/2,w,h)
    S.house.frame(c,x,y-h/2,w,h,5,'#b9bcc4','white','#13152a')
    fill(c,'#000478',x+7,y-h/2+7,w-14,h-14)
    label(c,caption,W/2,y-h/2+30,25,'white',null)
    const font=size*Math.min(1,(w-42)/width)
    label(c,text,W/2,y+19,font,'#ffe057')
    c.restore()
  }
  function display(){
    const l=P.live,{g}=l,m=P.match
    l.where=S.arena(c,g,m,l.launch)
    if(l.phase==='release'&&l.hold>16)highlight('Ready?', 'Let go of the controls')
    if(l.phase==='count')highlight(l.remaining>60?'2':'1','Choose a direction')
    if(l.phase==='result'){
      const caption=g.tieBreak?'At the bell   /   '+g.tieBreak.hits+' KOs  ·  '+g.tieBreak.blocks+' blocks':'Round '+(g.round+1-P.rotation)+'  /  '+g.map.name
      highlight(winner(m,g.done.wins),caption,H/2,56)
    }
    if(l.fast&&l.phase==='play')highlight('Fast forward','Computer players only',H/2,41)
  }
  function headsUp(){
    const l=P.live,{g}=l,m=P.match,t=g.t
    const number=g.round-P.rotation+1
    const seconds=Math.max(0,Math.ceil((3600-t)/60))
    const time=pad(Math.floor(seconds/60))+':'+pad(seconds%60)
    const rush=g.mode==='fuse'&&t>=S.fuse.fastAt&&t<S.fuse.close
    const clock='<small>Round</small>'+number+' / '+m.rules.rounds+(rush?' <small>Fast fuses</small>':'')+' &nbsp; <b style="color:#ffef69">'+time+'</b>'
    heading('Party  /  '+S.partyGames[g.mode].title,g.map.name,clock)
    const padOnly=humans().every(s=>s.device!=='desk')
    const fire=padOnly?key('Pad A'):humans().length===1?key('Space'):key('Space')+' or '+key('Pad A')
    let note
    const lastOut=!g.ground&&g.notice.findLast(a=>a.by)
    if(l.phase==='result'){
      strip(lastOut?hitNote(lastOut):esc(winner(m,g.done.wins)),m.complete?'Final standings':'Next up &nbsp; Round '+(number+1));return
    }
    if(l.phase==='release'){
      strip('Let go of the controls to start the countdown.',key('Esc','Menu')+' Time out');return
    }
    if(nobody(g)){
      strip(l.fast?'Finishing the round…':lastOut?hitNote(lastOut):'Only the computer players are left.',fire+' Fast forward');return
    }
    if(g.mode==='fuse'){
      const next=g.map.borders[g.stage]
      const live=g.players.filter(p=>p.alive&&!p.cpu)
      const notice=g.notice.findLast(a=>a.by||live.some(p=>p.num===a.num))
      const hasBrake=live.some(p=>p.brakes)
      const drop=!g.last&&t<S.fuse.close
      if(live.some(p=>p.press&&t-p.press.start>=S.fuse.hold))note='Aim, then release to launch!'
      else if(g.last)note='One left. Watch the last blast!'
      else if(next&&t>=next.at-S.fuse.warning)note='Get off the stripes! Walls closing.'
      else if(g.stage&&t-g.map.rim.at<90)note='Bounce off the new walls!'
      else if(t>=S.fuse.close)note='Last blasts! KOs break ties.'
      else if(t>=S.fuse.fastAt-120&&t<S.fuse.fastAt)note='Fast fuses in '+Math.ceil((S.fuse.fastAt-t)/60)+'…'
      else if(notice?.why==='empty')note=player(notice.num)+' · '+(notice.basic?'B':'A')+' refills after the blast.'
      else if(notice?.why==='occupied')note=player(notice.num)+' · Move to an empty square.'
      else if(notice?.by)note=hitNote(notice)
      else if(notice&&S.prizes[notice.why]&&live.some(p=>p.num===notice.num)){
        const a=S.prizes[notice.why]
        const p=live.find(p=>p.num===notice.num)
        const effect={bomb:p.capacity+' A slots',basic:p.basicCapacity+' B slots',reach:p.range+' squares',
          wheel:'+'+p.wheels*10+'%',brake:'3 launches',speed:'7 seconds',curse:'Slow for 4 s'}
        note=player(notice.num)+' · '+a.name+' · '+effect[notice.why]
      }else if(t<240)note='Dodge the cross before it blows!'
      else if(g.stage)note='At the bell, KOs then blocks.'
      else note='Roll through bombs. Use cover.'
      const trigger=padOnly?key('A'):humans().length>1?key('Space / A'):key('Space')
      const action=drop?(hasBrake?' Bomb · Hold brake':' Big bomb'):hasBrake?' Hold brake':''
      const basicKey=!padOnly&&S.db.data.options.keys.KeyB?key('Backspace','B'):key('B')
      strip(note,...(action?[trigger+action]:[]),...(drop?[basicKey+' Basic']:[]),key(padOnly?'Menu / +':'Esc','Menu / +')+' Pause')
      return
    }
    const notice=g.notice.at(-1),h=g.show
    if(!t)note=g.ground?'Pass through the lit ring, then score in either net.':'Pick a direction or follow the arrows.'
    else if(t<108)note='Stripes ready in '+Math.ceil((180-t)/60)+' seconds.'
    else if(t<180)note='Get ready to arm your first shot!'
    else if(t>=3480)note=g.ground?'No more stripes. You can still score!':'No more shots. Watch for the last stripe!'
    else if(g.last)note='One ball left. Mind the last stripe!'
    else if(t>=g.foldAt-120)note='Move in! The striped rails are closing.'
    else if(!g.plain&&t>=h.at-72&&t<h.at+120)note=h.kind==='house'?'Open House! The two shutters are going up.':'Floor Change! Follow the arrows.'
    else if(g.coming)note=S.equipment[g.coming.kind].name+'  ·  '+S.equipment[g.coming.kind].hint
    else if(notice)note=hitNote(notice)
    else if(g.ground)note=g.stage?'Middle ring for a star, then either net!':'Cross the lit ring, then score in either net.'
    else note='Get off the stripe before the third knock dies away.'
    strip(note,...(t>=180&&t<3480&&!g.last?[fire+' Arm a shot']:[]),key(padOnly?'Menu':'Esc','Menu')+' Time out')
  }
  function input(a,id,xy){
    const l=P.live,g=l.g
    const seat=D.seatOf(id)
    // Back is physical B on both pad layouts. Backspace also works when
    // the keyboard player has assigned B to another action in Extra keys.
    if(g.mode==='fuse'&&a==='back')a='basic'
    if(a==='pause'||a==='back'||a==='help'){
      if((seat||id==='desk')&&l.phase!=='result')pauseParty()
      return true
    }
    if(!seat||l.phase==='result'||l.phase==='release')return true
    const k=seat.num
    const p=g.players.find(v=>v.num===k)
    if(!p.alive){
      if(nobody(g)&&a==='ok')l.fast=true
      return true
    }
    if(a==='point'){
      if(fuseStick(id))return partyAim(xy)
      const b=l.where?.[k]
      if(!b)return true
      const x=xy.x-b.x,y=xy.y-b.y
      if(Math.hypot(x,y)<18)return true
      a=Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up'
    }
    const next=l.inputs[k]??={}
    if(S.axes[a]){
      if(!g.t&&g.mode==='fuse')a=S.fuse.serve(g.map,p,a)
      next.turn=a
      if(!g.t)l.launch[k]=a
    }
    if(g.t&&(a==='ok'||a==='alternate'))next.arm=true
    if(g.t&&g.mode==='fuse'&&a==='basic')next.basic=true
    return true
  }
  function fuseStick(id){
    const g=P.live?.g
    if(g?.mode!=='fuse')return false
    const n=D.seatOf(id)?.num
    return g.players.some(p=>p.num===n&&p.alive&&!!p.press)
  }
  function partyAim(xy){
    const k=D.seatOf('desk')?.num,l=P.live,b=l?.where?.[k]
    if(!b||!xy)return true
    const x=xy.x-b.x,y=xy.y-b.y
    if(Math.hypot(x,y)>12)(l.inputs[k]??={}).aim=[x,y]
    return true
  }
  function pedals(g,commands){
    for(const {num,device}of humans()){
      const p=g.players.find(a=>a.num===num)
      if(!p.alive)continue
      if(p.buffer&&U.pressed(device,p.buffer.dir))(commands[num]??={}).heldTurn=true
      if(!p.brakes||(!commands[num]?.arm&&!p.press))continue
      const cmd=commands[num]??={}
      cmd.hold=U.pressed(device,'ok')
      const pressed=a=>Number(U.pressed(device,a))
      const x=pressed('right')-pressed('left'),y=pressed('down')-pressed('up')
      if(x||y)cmd.aim=[x,y]
      else if(device!=='desk'&&!S.db.data.options.padOnly){
        const stick=U.axes[device]||[0,0]
        if(Math.hypot(...stick)>S.db.data.options.threshold/10)cmd.aim=stick
      }
    }
  }
  function audioEvents(g,turbo){
    for(const e of g.events){
      if(!turbo||e.kind==='door')audio.fx(e.kind,e)
    }
    if(!turbo&&g.events.length&&S.db.data.options.rumble){
      for(const seat of humans())S.rumble(seat.device,g.events,seat.num)
    }
    if(!turbo&&g.lanes.length>=4&&g.t%12===0)audio.duckFor(340)
  }
  function conclude(){
    const m=P.match,l=P.live
    l.phase='result';l.remaining=180;l.fast=false
    S.signRound(m,l.g)
    if(m.complete){
      m.receipt=S.recordMatch(S.db,m,P.tonight)
      P.played++
      S.db.save()
    }
  }
  function advance(){
    const l=P.live,{g}=l
    if(l.phase==='release'){
      l.hold++
      if(humans().every(s=>U.released(s.device))){
        l.phase='count';audio.fx('knock')
      }
    }else if(l.phase==='count'){
      l.remaining--
      if(l.remaining===60)audio.fx('knock')
      if(l.remaining<=0){l.phase='play';audio.fx('whistle')}
    }else if(l.phase==='result'){
      if(--l.remaining<=0){
        if(P.match.complete){
          P.rotation+=P.match.rules.rounds
          S.partyWinner()
        }else next()
        return
      }
    }else{
      const repeats=l.fast&&nobody(g)?60:1
      for(let i=0;i<repeats;i++){
        const commands=l.inputs
        if(g.mode==='fuse'&&!l.fast)pedals(g,commands)
        S.stepPlay(g,commands)
        if(!l.fast)S.db.playTick(Object.keys(commands).length>0)
        l.inputs={}
        audioEvents(g,l.fast)
        if(g.done){conclude();break}
      }
    }
    headsUp()
  }
  function watch(){
    U.onHide=()=>{
      if(U.view==='match'){
        const pads=humans().filter(a=>a.device!=='desk')
        if(pads.length>1){
          for(const v of pads)P.missing.add(v.num)
          rebind()
        }else pauseParty()
      }
    }
    U.onLoss=id=>{
      const seat=D.seatOf(id)
      if(!seat)return
      P.missing.add(seat.num)
      if(U.suspended)return
      if(U.view==='match'||U.view==='party-pause'||U.view==='repair')rebind()
    }
    U.headingOf=id=>{
      const n=D.seatOf(id)?.num
      return P.live?.g.players.find(p=>p.num===n)?.ball
    }
  }
  function rolling(){
    if(D.missingSeats().length)return rebind()
    panel('match',()=>'',{key:input})
    watch()
    U.reset=true;U.draw=display;U.step=advance
    headsUp()
  }
  function abandon(back){
    const go=()=>{
      P.match=null;P.live=null
      D.lobby()
    }
    S.confirm('End this match?', 'You’ll go back to the lineup. An unfinished match stays off the score sheet.', 'End match',go,back)
  }
  function background(){
    S.stopRumble()
    if(P.live.g.mode==='fuse'){
      // A release while paused or unplugged must not fire a shot or turn.
      P.live.inputs={}
      for(const p of P.live.g.players)if(!p.cpu){delete p.press;delete p.buffer}
    }
    U.step=null
    U.draw=()=>{display();S.curtain()}
    watch()
  }
  function rebind(){
    const missing=D.missingSeats()
    if(!missing.length)return pauseParty()
    for(const p of missing)P.missing.add(p.num)
    const now=missing[0],n=now.num
    background()
    const back=()=>abandon(rebind)
    let accept=false
    U.step=()=>{
      if(!accept&&['desk',...Object.keys(U.pads)].every(id=>U.released(id))){
        accept=true
        strip('Player '+n+', press A on your controller.',key('Esc')+' End match…')
      }
    }
    panel('repair',()=>box('Check controllers','<div class="paper"><h1>Player '+n+'  /  '+D.playerName(now)+'</h1>'+
      '<p>Press A on your controller.'+(D.seatOf('desk')?'':' Press Enter to use the keyboard instead.')+'</p>'+
      '<p>Your ball and your place in the match stay the same.</p></div>'+
      '<div class="actions">'+button('End match…',back)+'</div>',D.deviceName(now.device)),{
      back,key(a,id){
        if(a!=='ok'||U.pointerOk)return false
        if(!accept)return true
        const taken=D.seatOf(id)
        if(taken&&taken!==now&&!P.missing.has(taken.num)){
          strip(D.deviceName(id)+' belongs to Player '+taken.num+'. Choose a free controller.');return true
        }
        if(taken&&taken!==now)taken.device=now.device
        now.device=id;P.missing.delete(n)
        rebind();return true
      }
    })
    strip('Everyone let go of the controls.',key('Esc')+' End match…')
  }
  function pauseParty(){
    if(D.missingSeats().length)return rebind()
    background()
    const m=P.match
    const list=humans().map(a=>'<div>'+D.tag(a)+D.face(a.skin,48)+'<b>'+D.playerName(a)+'</b><span>'+D.deviceName(a.device)+'</span></div>').join('')
    const resume=()=>{
      if(D.missingSeats().length)return rebind()
      rolling()
    }
    panel('party-pause',()=>box('Time out','<div class="paper check-players">'+list+'</div>'+
      '<div class="stack" style="margin-top:15px">'+button('Keep playing',resume)+
      button('How to play',()=>S.partyGuide(pauseParty))+
      button('Settings',()=>S.settings(pauseParty))+
      button('End match…',()=>abandon(pauseParty))+'</div>',S.partyGames[m.rules.mode].title),{back:resume,
        focus:i=>strip(['Resume the round.','See the rules and items.','Adjust sound, picture or controls.','Return to the lineup without a result.'][i],key('Esc','Menu')+' Resume')})
    D.shirts()
  }
  Object.assign(S,{kickoff,pauseParty,repairParty:rebind,partyDisplay:display,fuseStick,partyAim})
})()
