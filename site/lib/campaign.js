(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,db=S.db
  const {desktop,identity,main}=S
  const {panel,box,button,heading,key,strip,pad,num,timer,grid,esc}=U
  const home=()=>S.title()
  function campaign(source){
    S.audio.theme(33)
    S.profiles('Campaign',(player,device)=>{
      Object.assign(S.app,{owner:device||source,player,route:main,mode:'campaign'})
      locker()
    },home)
  }
  function locker(index=0){
    const app=S.app,{player:p,route}=app
    const trip=db.journey(p,route),{run,practice}=trip
    const sweeps=S.sweepCount(trip)
    const current=run&&(route.rooms.find(r=>r.id===run.room)||route.rooms[run.index])
    desktop('Campaign')
    S.audio.theme(33)
    function go(source,r){
      app.owner=source
      app.mode='campaign'
      if(!r)r=db.fresh(p,route)
      S.start(r.index,source,r)
    }
    const take=source=>{
      if(current)S.confirm('Start over?', 'Starting at room 001 will replace this run and its '+num(run.bank)+' points. You’ll keep your records and practice rooms.',
        'Start new run',device=>go(p.id?device:source),()=>locker(1),!!p.id)
      else go(source)
    }
    panel('locker',()=>box('Campaign','<div class="locker"><div class="locker-info">'+
      '<div class="identity">'+identity(p)+'</div><div class="ball-display"><canvas id="kit" width="180" height="180"></canvas></div>'+
      '<b>'+S.skins[app.skin].name+'</b></div><div class="locker-menu">'+
      '<div class="paper">'+(current?'<h1>'+pad(current.order,3)+' &nbsp;'+esc(current.name)+'</h1>'+
        '<p>'+num(run.bank)+' points &nbsp; · &nbsp; Room value '+S.rate(run.failures)+'%</p>':
        '<h1>Ready to roll?</h1><p>Knock out the yellow tiles and make for the door. You have all the tries you need.</p>')+
      '</div><div class="stack">'+
      (current?button('Continue',s=>go(s,run)):'')+button('New run',take)+
      (practice.length?button('Practice'+(sweeps===route.rooms.length?'  ★ '+sweeps+'/'+sweeps:''),()=>practiceList()):'')+
      button('Choose ball',()=>S.rack(app.skin,n=>{app.skin=n;locker()},()=>locker()))+
      button('Change File',()=>campaign(app.owner))+'</div></div></div>'+
      '<div class="legend">'+(esc(db.warning)||(p.id?'We’ll save your place as you play. Practice won’t affect your score.':
      'Guest runs end when you change files or return to the main menu. High scores stay on the board.'))+'</div>'),
      {index,back:home,focus:(i,el)=>{
        const name=el.textContent
        const note=name==='Continue'?(run.rebuilt?'New layout! Start at the entrance with your score intact.':'Go back to your room.'):
          name.startsWith('Practice')?'Chase a clean sweep or beat your time.':
          name==='Choose ball'?'Pick a ball for Campaign.':name==='Change File'?'Choose another player.':
          current?'Start again at room 001.':'Tap a direction to get rolling.'
        strip(note,key('Enter')+' Choose',key('Esc')+' Main menu')
      }})
    S.drawSkin(document.getElementById('kit'),app.skin)
  }
  function practiceList(page=0,selected=0){
    const app=S.app,p=app.player,route=app.route
    const trip=db.journey(p,route),passed=trip.practice
    const list=route.rooms.filter(level=>passed.includes(level.id))
    const pages=Math.ceil(list.length/12)
    const batch=list.slice(page*12,page*12+12)
    desktop('Practice','Campaign')
    S.audio.theme(33)
    const move=d=>practiceList((page+d+pages)%pages)
    function entry(level){
      const best=trip.bests?.[level.id]
      const stamp=best?.sweep?'<i aria-label="Clean sweep">★</i>':''
      const detail=best?(best.time==null?'--:--.--':timer(best.time))+' · Finds '+num(best.marks):'Set a best'
      return button('<b>'+pad(level.order,3)+'</b> '+esc(level.name)+'<small>'+stamp+detail+'</small>',
        src=>rehearse(level,src),'btn room-entry')
    }
    function focus(i,el){
      const level=batch[i]
      if(!level){strip(el.textContent==='Back'?'Back to Campaign.':el.textContent+' page of rooms.');return}
      const goal=level.order===20||level.order===97?'catch all four rings':'finish by '+timer(level.par*60)
      const sweep=trip.bests?.[level.id]?.sweepTime
      const cells=[sweep?'★ Best sweep '+timer(sweep)+' · '+goal+'.':'For a clean sweep, collect every point and '+goal+'.',key('Enter')+' Play']
      if(pages>1)cells.push(key('Q')+' '+key('E')+' Page')
      strip(...cells)
    }
    panel('practice',()=>box('Practice rooms','<div class="practice">'+batch.map(entry).join('')+'</div><div class="actions">'+
      (pages>1?button('Previous',()=>move(-1))+button('Next',()=>move(1)):'')+button('Back',()=>locker())+'</div>',
      '★ '+S.sweepCount(trip)+' / '+route.rooms.length+' clean sweeps &nbsp; · &nbsp; Page '+(page+1)+' / '+pages),
      {index:selected,focus,key:a=>{if(a==='rb'||a==='lb'){move(a==='rb'?1:-1);return true}return grid(a)},back:()=>locker()})
  }
  function rehearse(level,source){
    const app=S.app,p=app.player,route=app.route
    if(!db.journey(p,route).practice.includes(level.id))return
    app.mode='practice'
    app.owner=source
    const index=route.rooms.indexOf(level)
    S.start(index,source,{index,owner:p.id,bank:0,time:0,failures:0,attempt:null})
  }
  function openRoom(index,owner,run){
    const app=S.app
    app.owner=owner;app.run=run
    const level=app.route.rooms[index]
    if(!level)return locker()
    delete run.rebuilt
    let game
    if(run.attempt){
      game=S.restore(level,run.snapshot)
      if(!game){S.charge(db,app.player,run);app.interrupted=true}
    }
    if(!game&&run.checkpoint){
      game=S.restore(level,run.checkpoint)
      if(game){game.fromCheckpoint=true;game.started=false;game.ball.vx=game.ball.vy=0;game.ball.held=null}
    }
    if(!game)game=S.createGame(level,{skin:app.skin,failures:run.failures})
    game.failures=run.failures
    game.ball.skin=app.skin
    const pause=app.interrupted?'Play was interrupted. This room has restarted.':run.attempt?'Welcome back':null
    app.interrupted=false
    S.launch(game,pause)
  }
  function persist(force=false){
    const {game:g,run:r,player,mode}=S.app
    if(mode!=='campaign'||!g?.started||g.done||!r.attempt)return
    if(force||g.elapsed%180===0){
      // Consume a suspended image before the first fresh tick. An abrupt process
      // loss must not let the same saved approach be tried over and over.
      r.snapshot=U.view==='play'?null:S.photograph(g)
      if(player.id)db.save()
    }
  }
  function startAttempt(){
    const app=S.app
    if(!app.run.attempt)app.run.attempt=db.id('attempt')
  }
  function retry(fromStart=false){
    const {mode,run,player,owner,game}=S.app
    if(mode==='arcade')return S.resetArcade()
    if(mode==='campaign'&&game.started)S.charge(db,player,run)
    if(fromStart===true)run.checkpoint=null
    if(mode==='practice')run.attempt=null
    openRoom(run.index,owner,run)
  }
  function scored(){
    U.step=null
    const app=S.app,{player,run:r,game:g,mode,route}=app
    if(mode==='arcade')return S.finishCard()
    const practice=mode==='practice'
    const receipt=S.finishRoom(db,player,g,r,practice,route)
    if(!receipt)return locker()
    const {news,score,finished,best,sweep,allSwept,faster,fasterSweep}=receipt
    const fanfare=()=>{
      if(news.patches.length)S.audio.fx('thread')
      if(finished)S.audio.theme(32)
    }
    const next=route.rooms[r.index],end=!practice&&!next
    const line=(txt,n,cls='')=>'<div class="'+cls+'"><span>'+txt+'</span><b>'+n+'</b></div>'
    function onward(src){
      if(practice)return rehearse(g.level,src)
      if(end)return locker()
      openRoom(r.index,src,r)
    }
    const back=()=>practice?practiceList(Math.floor(r.index/12),r.index%12):home()
    const backdrop=U.draw
    let offer=news.balls[0]||app.skin
    const pick=()=>S.rack(offer,n=>{offer=app.skin=n;print()},print)
    function print(){
      U.draw=backdrop
      U.step=null
      S.audio.theme(finished?32:g.silent?0:g.level.track)
      const lead=practice?'Once more':end?'Campaign':'Next room'
      const exit=practice?'Choose a room':'Main menu'
      const upcoming=practice?'Practice won’t change your score.':finished?'Campaign time  '+timer(r.time):
        end?'All rooms clear!':'Next up · '+next.name
      function focus(i){
        const item=i-(U.buttons.length-3)
        const note=item===0?upcoming:item===1?'Pick another ball.':
          item===2?exit:'View your new patches.'
        strip(note,key('X')+' Choose ball',key('Enter')+' '+(item<0?'Patches':[lead,'Choose ball',exit][item]))
      }
      const title=allSwept?'★ All 100 swept!':finished?'Full stop!':sweep?'★ Clean sweep!':practice?'Practice complete':end?'All clear!':'You’re through!'
      const goal=g.phase==null?'Par '+timer(g.level.par*60):g.phase+' / 4 rings'
      const record=g.fromCheckpoint?'Checkpoint clear':sweep?(fasterSweep?'New sweep best ':'Best sweep ')+timer(best.sweepTime):
        (faster?'New best ':'Best ')+timer(best.time)
      panel('clear',()=>box(g.level.name+'  /  '+timer(g.elapsed),
        '<div class="slipwrap"><div class="paper"><h1>'+title+'</h1><div class="slip">'+
        (practice?line('Tiles broken',g.split)+line('Turns',g.turns)+line('Tiles and finds',num(score.marks)+' / 3,000')+line('Best finds',num(best.marks)):
        line(g.phase==null?'Through the door':'Survived the round','5,000')+line('Tiles and finds',num(score.marks))+
        line(g.phase==null?'Time bonus':'Ring bonus',num(score.pace))+line('Room value','× '+(score.weight/10).toFixed(1)+' × '+score.value+'%')+
        line('Room score',num(score.total),'bank')+line('Total',num(r.bank)))+
        (finished?line('Place','#'+news.result.place):'')+'</div></div>'+
        S.ribbon(news,print)+'</div><div class="actions">'+button(lead,onward)+
        button('<canvas id="next-ball" width="76" height="76"></canvas>Choose ball',pick,'btn ball-swap')+
        button(exit,back)+'</div>',goal+' &nbsp; · &nbsp; '+record),{back,focus,key(a){
          if(a==='x'){pick();return true}
          return grid(a)
        }})
      U.select(U.buttons.length-3,true)
      S.drawSkin(U.$('next-ball'),app.skin)
      for(const el of U.front.querySelectorAll('[data-award]'))S.drawSkin(el,+el.dataset.award)
      heading((practice?'Practice':'Campaign')+'  '+pad(g.level.order,3),g.level.name,practice?'':'<small>Score</small>'+pad(r.bank,7))
    }
    const quiet=g.map.rules.last?114:g.home?38:0
    if(!quiet){fanfare();print();return}
    // The transaction is already durable. Leave this image on the glass
    // for one beat before the receipt covers it.
    panel('hold')
    let remaining=quiet
    strip('')
    U.step=()=>{
      if(--remaining>0)return
      U.step=null;fanfare();print()
    }
  }
  Object.assign(S,{campaign,locker,practiceList,rehearse,start:openRoom,persist,startAttempt,retry,scored})
})()
