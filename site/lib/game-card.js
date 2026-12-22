(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,P=S.partyState,D=S.partyUI
  const {box,panel,button,grid,strip,key,esc,$}=U
  const games=Object.keys(S.partyGames)
  function ballLine(a){
    return '<span class="lineup">'+D.tag(a)+D.face(a.skin,56)+'</span>'
  }
  function partySetup(index=0){
    S.desktop('Choose your game','Party')
    D.unclip()
    S.audio.theme(26)
    if(!S.validSeats(P.seats)||D.missingSeats().length)return D.lobby()
    const r=P.rules,side=r.court<0?P.rotation%S.tables.length:r.court
    const goal={
      return:'Press Space or pad A before a bank. Dodge the red stripe. Last ball rolling wins!',
      ground:'Cross the lit ring for a star, then score in either net. A hit costs you the star.',
      fuse:'Tap Space or pad A to plant a bomb. Duck out of the cross! Last ball rolling wins.'
    }[r.mode]
    const field=()=>'<div class="paper plan-note"><h1>'+S.partyGames[r.mode].title+'</h1><p>'+goal+'</p></div>'+
      '<canvas width="708" height="348" id="preview-field"></canvas>'
    const adjust=(i,d=1)=>{
      const cycle=(n,count)=>(n+d+count)%count
      if(i===0)r.mode=games[cycle(games.indexOf(r.mode),games.length)]
      if(i===1)r.rounds=S.roundCounts[cycle(S.roundCounts.indexOf(r.rounds),S.roundCounts.length)]
      if(i===2)r.court=cycle(r.court+1,S.tables.length+1)-1
      if(i===3)r.plain=!r.plain
      partySetup(i)
    }
    const controls=[
      ['Game',S.partyGames[r.mode].title],
      ['Rounds',r.rounds],
      ['Court',r.court<0?'Rotate':S.tables[r.court].name],
      ['Floor',r.plain?'Plain floor':'Full works']]
    const back=()=>D.lobby()
    const hints=['Use Left and Right to pick a game. Press Enter or pad A to start.',
      r.rounds===1?'One round for the whole match!':'Play all '+r.rounds+' rounds. Whoever wins the most trophies takes the match.',
      r.court<0?'First up is '+S.tables[side].name+'. You’ll switch courts after each round.':'Choose Rotate to play a different court each round.',
      r.mode==='fuse'?(r.plain?'Plain floor keeps the bombs and skips the pickups.':'Find brakes, extra bombs and speed tonics. Dodge the curse!'):
        r.plain?'Plain floor skips the tools and floor change.':'Look for tools eight seconds into the round.',
      'Start the match.','Change the lineup.','See the rules and items.','Leave Party and clear tonight’s tally.']
    const play=()=>S.kickoff()
    panel('setup',()=>box('Match Setup',
      '<div class="matchcard"><div class="match-image">'+field()+'</div><div class="match-right">'+
      '<div class="signup">'+P.seats.map(ballLine).join('')+'</div>'+
      controls.map(([name,value],i)=>button('<span>'+name+'</span><i data-prev>◀</i><b>'+value+'</b><i>▶</i>',()=>adjust(i,U.pointerBack?-1:1),'btn field-choice')).join('')+
      '</div></div><div class="actions">'+button('Play',play)+button('Change players',back)+
      button('How to play',()=>partyGuide(()=>partySetup(6)))+button('Leave party',()=>D.exitParty(()=>partySetup(7)))+'</div>',
      'Host &nbsp; '+D.playerName(D.owner())),{
      index,back,pointer:D.owner().device==='desk',key(a,id){
        if(id!==D.owner().device)return true
        if(U.index<4){
          if(a==='left'||a==='right'){adjust(U.index,a==='left'?-1:1);return true}
          if(a==='up'||a==='down'){U.select((U.index+(a==='down'?1:4))%5);return true}
          if(a==='ok'&&!U.pointerOk&&U.index===0){play();return true}
        }else if(a==='up'){U.select(3);return true}
        return grid(a)
      },
      focus:i=>strip(hints[i],key('Esc')+' Players')
    })
    D.shirts()
    renderCard(side)
    U.onLoss=D.lostLobby
  }
  function renderCard(side){
    const g=S.openPlay(P.seats,{...P.rules,court:side,round:P.rotation})
    const c=$('preview-field').getContext('2d')
    c.scale(.5,.5)
    const paint=U.draw,t=U.clock
    U.draw=()=>{
      paint()
      if(U.clock-t<120)S.arena(c,g)
    }
    S.arena(c,g)
  }
  const info=[
    ['Return Match','Put a stripe on the floor!',
     'Press Space or pad A, then hit a wall or tile within two seconds. A stripe marks the way you came.',
     'After three knocks, the stripe turns red. Anyone on it is out, including you! You can arm another shot three seconds after the bounce.',
     'The last ball rolling wins the trophy. If everyone’s out or more than one survives the minute, it’s a draw.'],
    ['Ground Rules','Shoot for either net!',
     'Roll through the lit ring for a star, then head for either net. After a goal you come back at the other end.',
     'Press Space or pad A before a bounce to lay a stripe. If you’re hit you’ll lose your star, but you’re back a second later.',
     'Score the most goals to win the trophy. Tied leaders each get one. No goals means a draw.'],
    ['Fuseball','Watch the cross!',
     'Tap Space or pad A to drop a bomb. It comes back after the blast. Roll through bombs, turn a corner and stay off the cross.',
     'A blast breaks one block in each direction. Steel stops it. Catch another bomb in the cross to set it off early.',
     'Leave the stripes before they burn! Fuses speed up with 18 seconds left. Last ball wins. At the bell, count knockouts, then blocks.'],
    ['Fuseball pickups','Crack a block for a surprise',
     'With an Air Brake, tap for a bomb or hold Space or pad A to stop. Aim with the stick, arrows or mouse. Release to launch!'],
    ['Stripe tools','Make the most of one tool',
     'A fresh pair appears at 8, 22 and 36 seconds. Roll over a tool to pick it up. You’ll use it automatically.',
     'Reach one together and you’ll both have to wait a second.'],
    ['Stripe courts','Watch for the white arrows',
     'About halfway through the round, a pair of shutters may go up for a few seconds. See white arrows instead? They’ll send you rolling in the direction they point.',
     'Plain floor skips the tools and switches. You can still put down a stripe.',
     'A warning near the end means the sidelines are coming in. The moving rails will push you back onto the court.']
  ]
  function partyGuide(back,page=games.indexOf(P.rules.mode)){
    S.desktop('How to play','Party')
    const [title,header,...lines]=info[page]
    const equipment=page===3?S.prizes:page===4?S.equipment:null
    const toolList=equipment?'<div class="kit-list">'+Object.entries(equipment).map(([k,v])=>
      '<div><canvas width="54" height="54" data-kit="'+k+'"></canvas><b>'+esc(v.name)+'</b> '+esc(v.hint)+'</div>').join('')+'</div>':''
    const flip=n=>partyGuide(back,(page+n+info.length)%info.length)
    panel('party-guide',()=>box(title,
      '<div class="paper rule-paper"><h1>'+header+'</h1>'+lines.map(s=>'<p>'+s+'</p>').join('')+toolList+'</div>'+
      '<div class="actions">'+button('Previous',()=>flip(-1))+button('Next',()=>flip(1))+button('Done',back)+'</div>',
      page+1+' / '+info.length),{
      back,index:1,key(a){
        if(a==='left'||a==='lb'){flip(-1);return true}
        if(a==='right'||a==='rb'){flip(1);return true}
        return grid(a)
      }
    })
    for(const el of U.front.querySelectorAll('[data-kit]')){
      const draw=page===3?S.fuseIcon:S.tool
      draw(el.getContext('2d'),el.dataset.kit,27,27,1.5)
    }
    strip('Use Left and Right to turn the page.',key('Esc')+' Back')
  }
  Object.assign(S,{partySetup,partyGuide})
})()
