(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,db=S.db
  const {panel,box,grid,button,strip,heading,pad,key,timer,num,esc,$}=U
  const tree=S.cabinetSet
  const drawers=()=>tree.drawers.filter(d=>d.cards.length)
  const state=()=>S.cabinet(db,tree)
  const personal=()=>S.arcadeMark(S.app.player,tree)
  const medalName=['Clear','Bronze','Silver','Gold']
  const text={time:'Time',points:'Points',turns:'Turns',rings:'Rings',locks:'Moves',misses:'Wrong notes'}
  const unit=(a,n)=>a==='time'?timer(n):num(n)
  const active=()=>S.app.ticket.card
  const medal=(n,small=false)=>'<span class="coin m'+n+(small?' mini':'')+'" aria-label="'+medalName[n]+'">'+(n?'★':'✓')+'</span>'
  const byKey=k=>tree.cards.find(c=>c.key===k)
  const shelfIndex=k=>drawers().findIndex(d=>d.id===k)
  const best=c=>personal().bests[c.key]
  const access=c=>state().open.includes(c.key)
  const mark=(d,c)=>'<span class="tab" style="--tab:'+d.color+'">'+esc(d.name)+(c?' '+pad(c.number):'')+'</span>'
  const backHome=()=>S.title(1)
  function arcade(source){
    S.audio.theme(23)
    S.profiles('Arcade',(p,device)=>{
      Object.assign(S.app,{player:p,mode:'arcade',owner:device||source,run:null,game:null,route:null})
      cabinet()
    },backHome)
  }
  function tabs(d){
    const a=state()
    return '<div class="files">'+d.cards.map(c=>'<i class="'+(best(c)?'done':a.open.includes(c.key)?'lit':'')+'"></i>').join('')+'</div>'
  }
  function changeKit(then){
    S.rack(S.app.skin,n=>{S.app.skin=n;then()},then)
  }
  function cabinet(focus=0){
    const p=S.app.player
    S.desktop('Choose a drawer','Arcade')
    S.audio.theme(23)
    const stacks=drawers()
    const open=state().open
    function note(i){
      const d=stacks[i]
      if(d)strip(d.rule,open.filter(k=>d.cards.some(c=>c.key===k)).length+' cards open',key('Enter')+' Open',key('Esc')+' Back')
      else strip(['Pick a ball for Arcade.','Choose a different player.','See the top scores for each card.','Return to the main menu.'][i-stacks.length],key('Enter')+' Choose',key('Esc')+' Back')
    }
    panel('cabinet',()=>box('Arcade','<div class="cabinet">'+stacks.map((d,i)=>
      button('<canvas width="72" height="64" data-emblem="'+i+'"></canvas><b>'+d.name+'</b>'+tabs(d)+
        '<span>'+d.cards.filter(best).length+' cleared</span>',()=>drawer(i),'drawer','style="--tab:'+d.color+'"')).join('')+
      '</div><div class="actions">'+button('Choose ball',()=>changeKit(()=>cabinet(stacks.length)))+
      button('Change File',arcade)+button('Records',()=>S.records(()=>cabinet(stacks.length+2),'arcade'))+
      button('Main menu',backHome)+'</div>','Player &nbsp; '+esc(p.name)),{key:grid,back:backHome,index:focus,focus:note})
    for(const el of U.front.querySelectorAll('[data-emblem]'))S.emblem(el,stacks[+el.dataset.emblem].id)
  }
  function drawer(index=0,chosen=0){
    const list=drawers(),d=list[index],p=S.app.player,book=state(),a=d.cards.filter(access)
    const home=()=>cabinet(index)
    const flip=delta=>drawer((index+delta+list.length)%list.length)
    S.desktop(d.name,'Arcade')
    S.audio.theme(23)
    const total=d.cards.filter(c=>book.clears.includes(c.key)).length
    const goal=a.length===d.cards.length?'Every card in this drawer is open.':p.id?'Clear an unmarked card to open '+pad(a.length+1)+'.':'Use a file to open more cards.'
    function note(i){
      const c=a[i]
      strip(c?c.goal:['See the previous drawer.','See the next drawer.','Pick a ball for Arcade.','Return to the drawers.'][i-a.length],key('Q')+' '+key('E')+' Drawer',key('Esc')+' Back')
    }
    const big=a.length<=3,show=a.length<=6
    panel('drawer',()=>box(d.name+'  /  '+esc(p.name),'<div class="card-list '+(big?'posters':show?'pairs':'')+'">'+a.map((c,i)=>{
      const v=best(c)
      const screen=show?'<canvas data-proof="'+i+'" width="708" height="348"></canvas>':''
      const subtitle=big?'<small>'+text[c.unit]+' &nbsp; '+unit(c.unit,c.targets[2])+' for gold</small>':''
      return button(screen+'<span class="stub" style="background:'+d.color+'">'+pad(c.number)+'</span><b>'+esc(c.title)+'</b>'+subtitle+
        (v?medal(v.medal,true):book.clears.includes(c.key)?'<span class="tick">✓</span>':''),()=>brief(c),'btn indexcard')
    }).join('')+'</div><div class="legend">'+goal+'</div><div class="actions">'+
      button('Previous drawer',()=>flip(-1))+button('Next drawer',()=>flip(1))+
      button('Choose ball',()=>changeKit(()=>drawer(index,chosen)))+button('Back',home)+'</div>',
      total+' clear &nbsp; / &nbsp; '+a.length+' open'),{
      back:home,key(a){
        if(a==='lb'||a==='rb'){flip(a==='rb'?1:-1);return true}
        return grid(a)
      },focus:note,index:chosen
    })
    if(show){
      const bg=U.draw
      const previews=[...U.front.querySelectorAll('[data-proof]')].map(el=>{
        const g=S.deal(a[+el.dataset.proof],0,S.app.skin),ctx=el.getContext('2d')
        ctx.scale(.5,.5)
        return ()=>S.scene(ctx,g,0)
      })
      let start=U.clock,prev=-90
      U.draw=()=>{
        bg()
        if(U.clock-start>220||U.clock-prev<12)return
        prev=U.clock
        for(const paint of previews)paint()
      }
    }
  }
  function cardRecords(c,back){
    const book=S.arcadeBook(c)
    if(!db.data.results[book.key])return S.message(c.title,'Nobody has posted a score here yet.',back)
    S.records(back,'arcade',book.key)
  }
  function cardControls(c,g){
    if(c.cap!=null){
      const count={'turns':' turns. Banks are free.','misses':' wrong notes. Replay for free.',
        'locks':c.short==='fixture'?' moves. RUN, CUT and striped rails count.':' moves. Each switch pass costs a move.'}
      return 'At most '+c.cap+count[c.unit]
    }
    if(c.unit==='time'&&c.limit)return 'Beat the clock! Finish in '+c.limit/60+' seconds.'
    if(g.map.rules.aim)return 'Aim with the stick, shoulders or Q and E. Shoot with Space, pad A or a click. Arrows shoot straight.'
    if(g.musicBox)return 'Roll over PLAY to answer or REPLAY to hear it again.'
    if(c.stages.length>1)return 'You start the first ball. The rest roll out in the direction shown.'
    if(c.unit==='locks')return c.short==='fixture'?'Each striped rail costs a move, and so do RUN and CUT.':'Each lock you work costs a move. Steering is free.'
    if(c.unit==='turns')return 'Each change of direction costs a turn. Banks are free.'
    if(g.map.rules.shortDrawer)return 'Take six stars in '+c.limit/60+' seconds!'
    if(c.unit==='points')return 'Score '+num(c.targets[0])+' and get out in '+c.limit/60+' seconds!'
    if(c.unit==='rings'){
      const n=g.map.rules.minRings
      return 'Survive '+Math.ceil(g.map.rules.survive/60)+' seconds. '+(n?'Catch at least '+n+' ring'+(n===1?'':'s')+'.':'Rings are a bonus.')
    }
    return 'Tap the arrows or the control pad to start and steer.'
  }
  function brief(c){
    if(!access(c))return cabinet()
    const i=shelfIndex(c.drawer),d=drawers()[i],v=best(c),player=S.app.player
    const back=()=>drawer(i,c.number-1)
    const g=S.deal(c,0,S.app.skin)
    S.desktop(c.title,'Arcade')
    S.audio.theme(23)
    const b=S.arcadeBook(c)
    const top=db.data.results[b.key]?.rows[0]
    const personal=v?'Your best &nbsp; <b>'+unit(c.unit,v.score)+'</b>':player.id?'Your first try':'Guest'
    function again(){brief(c)}
    const tie=c.unit==='time'||c.unit==='rings'?'Fewer turns win a tie.':'The faster time wins a tie.'
    function focus(i){
      strip([tie,'Pick a ball for this card.','See the top scores for this card.','Return to '+d.name+'.'][i],
        S.skins[S.app.skin].name,key('Enter')+' '+['Play','Choose ball','Records','Back'][i],key('Esc')+' Back')
    }
    panel('brief',()=>box(c.title,
      '<div class="ticket"><div class="proof inset"><canvas id="diagram" width="1416" height="696"></canvas><p>'+cardControls(c,g)+'</p></div>'+
      '<div class="paper goals"><h1>'+esc(c.title)+'</h1><p>'+esc(c.goal)+'</p>'+
      '<div class="ladder"><b>'+text[c.unit]+'</b><b>Bronze</b><b>Silver</b><b>Gold</b><span></span>'+
      c.targets.map((target,i)=>'<span class="step'+i+'">'+unit(c.unit,target)+'</span>').join('')+'</div>'+
      '<div class="record-tag">'+personal+'<br>'+(top?'Record &nbsp; '+unit(c.unit,top.score)+' &nbsp; '+esc(top.name):'Record still open')+
      '</div></div></div><div class="actions">'+button('Play',src=>take(c,src))+button('Choose ball',()=>changeKit(again))+
      button('Records',()=>cardRecords(c,again))+button('Back',back)+'</div>',mark(d,c)),{key:grid,back,focus})
    const ctx=$('diagram').getContext('2d')
    U.draw=withPreview(U.draw,ctx,g,c)
  }
  function withPreview(bg,c,g,card){
    let prev=-80
    const preview=S.sampleShot(g,card)
    return ()=>{
      bg()
      if(U.clock-prev<6)return
      prev=U.clock
      const picture=preview?.()||g
      S.scene(c,picture,U.clock)
      if(picture!==g){
        S.fill(c,'#101638',11,10,112,38)
        S.label(c,'DEMO',67,29,24,'#ffef97',null)
      }
    }
  }
  function take(c,source){
    if(!access(c))return cabinet()
    const app=S.app
    app.mode='arcade';app.owner=source||app.owner
    app.ticket={card:c,slip:S.issue(c,app.skin,db.id('card'))}
    startStage()
  }
  function startStage(){
    const a=S.app,{card:c,slip}=a.ticket,k=slip.legs.length
    const g=S.deal(c,k,slip.skin)
    a.run={index:k,time:slip.time,bank:0,attempt:null}
    S.launch(g)
    if(!k)return
    let ticks=72
    const dir=g.level.serve
    const arrow={left:'←',right:'→',up:'↑',down:'↓'}[dir]
    panel('course-ready',()=>'<div class="serve">'+arrow+' &nbsp; '+esc(g.level.name)+'</div>',{
      key(action,source){
        if(['pause','back','help'].includes(action)){
          S.pause()
        }
        return true
      }
    })
    strip('Starting '+dir+'  ·  '+g.hint,'Course time <b>'+timer(slip.time)+'</b>')
    U.step=()=>{if(--ticks===0)S.resume()}
  }
  function returnCard(){
    const c=active()
    S.app.game=null;S.app.run=null
    drawer(shelfIndex(c.drawer),c.number-1)
  }
  function resetArcade(source){
    S.reclaim(source)
    take(active(),S.app.owner)
  }
  function rehearseCard(source){
    S.reclaim(source)
    S.app.ticket.slip.practice=true
    startStage()
  }
  function cardReadout(){
    const a=S.app,g=a.game,{card:c,slip}=a.ticket
    const v=S.valueOfCard(c,g,slip.time)
    const course=c.stages.length>1
    const clock=slip.time+g.elapsed
    const label=slip.practice?'Rehearsal':course?'Course '+(slip.legs.length+1)+' / '+c.stages.length:drawers()[shelfIndex(c.drawer)].name+' '+pad(c.number)
    heading(label,g.level.name,'<small>'+text[c.unit]+'</small>'+unit(c.unit,v))
    let hint=S.cardHint?.(g)||S.roomHint(g)||c.goal
    if(!g.started&&!course&&!g.dial)hint=c.goal
    if(c.unit==='rings'){
      const left=g.map.rules.minRings-g.phase
      hint=left>0?'Catch '+left+' more lit ring'+(left===1?'':'s')+' to qualify.':'Stay clear! Catch lit rings for a better medal.'
    }
    if(c.unit==='points'&&!g.kit&&!g.map.tiles.some(t=>t.pinned)&&!(g.badCall&&g.elapsed-g.badCall<165)){
      const left=c.targets[0]-g.marks
      if(g.map.rules.shortDrawer){
        const n=6-(g.stats.star||0)
        hint=n?'Take '+n+' more star'+(n===1?'':'s')+'. Watch the clock!':'That’s six! Head for the door.'
      }
      else if(left>0)hint=num(left)+' more points to open the door.'
      else if(S.ready(g))hint='Door open! Cash in or go for more.'
    }
    if(c.unit==='turns'&&g.map.rules.bowling)hint=g.split>=3?'All clear! Head for the red RETURN.':'Yellow tiles left to split  '+(3-g.split)
    const limit=c.limit||g.map.rules.survive
    const timing=limit?'Left <b>'+timer(Math.max(0,limit-g.elapsed))+'</b>':c.cap!=null?'Limit <b>'+c.cap+'</b>':
      c.unit==='time'?'Turns <b>'+(slip.turns+g.turns)+'</b>':'<b>'+timer(clock)+'</b>'
    strip(hint,slip.practice?'Rehearsal':'Gold <b>'+unit(c.unit,c.targets[2])+'</b>',timing)
  }
  function finishCard(){
    const a=S.app,g=a.game,{card:c,slip}=a.ticket
    if(!S.signLeg(slip,c,g))return returnCard()
    if(slip.legs.length<c.stages.length)return startStage()
    if(slip.practice){
      S.desktop('Rehearsal','Arcade')
      panel('rehearsal',()=>box(c.title,'<div class="paper"><h1>Course complete</h1><p>Ready for a try at the record?</p></div>'+
        '<div class="actions">'+button('Play for keeps',resetArcade)+button('Back',returnCard)+'</div>'),{back:returnCard,key:grid})
      strip('Rehearsal times stay off the board.')
      return
    }
    const receipt=S.markCard(db,a.player,c,slip)
    if(!receipt)return returnCard()
    const {news,row,medal:n}=receipt
    if(news.unlocked.length)S.audio.fx('pin')
    if(news.patches.length)S.audio.fx('thread')
    function print(){
      S.desktop(c.title,'Arcade')
      const line=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>'
      const table=db.data.results[receipt.book.key].rows
      const prior=!news.result.stored&&a.player.id&&table.find(v=>v.id===a.player.id)
      const place=prior?S.place(table,prior):news.result.place
      const ranking=place>10?'Off the board':(prior?'Best place ':'Place ')+place
      const next=byKey(news.unlocked[0])
      const tie=['rings','time'].includes(c.unit)?line('Turns',row.turns):line('Time',timer(row.time))
      panel('receipt',()=>box(c.title,'<div class="slipwrap"><div class="paper result-card">'+
        '<div class="rosette">'+medal(n)+'<div><h1>'+medalName[n]+(n?' medal!':'!')+'</h1>'+
        (news.personal?'Personal best!':ranking)+'</div></div>'+
        '<div class="slip">'+line(text[c.unit],unit(c.unit,row.score))+tie+
        (news.personal?line('Place',place>10?'Off the board':'#'+place):'')+
        '</div><div class="new-card">'+(next?'Now open &nbsp; '+esc(next.title):n<3?'Next up &nbsp; '+medalName[n+1]+' &nbsp; '+unit(c.unit,c.targets[n]):'')+
        '</div></div>'+S.ribbon(news,print)+'</div>'+
        '<div class="actions">'+button('Try again',resetArcade)+button('Back to drawer',returnCard)+
        button('Records',()=>cardRecords(c,print))+'</div>',esc(a.player.name)),{back:returnCard,key:grid,focus(i){
          const at=i-U.buttons.length+3
          strip(at<0?'View your new patches.':[a.player.id?'Play the same card again.':'Use a file to open more cards.',
            'Choose another card.','See the top scores for this card.'][at],key('Enter')+' Choose',key('Esc')+' Back')
        }})
      U.select(U.buttons.length-3,true)
    }
    print()
  }
  Object.assign(S,{arcade,arcadeMenu:cabinet,drawer,brief,take,cardReadout,returnCard,resetArcade,rehearseCard,finishCard})
})()
