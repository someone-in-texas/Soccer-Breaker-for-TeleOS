(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {esc,key,strip,panel,box,button,grid}=U
  const P={seats:[]}
  const owner=()=>P.seats.find(s=>s.num===P.host)
  const humanCount=()=>P.seats.filter(s=>!s.cpu).length
  const seatOf=device=>P.seats.find(s=>s.device===device)
  const deviceName=id=>id==='desk'?'Keyboard & mouse':'Controller '+(1+Number(id.slice(3)))
  const playerName=a=>a.cpu?'CPU '+a.num:esc(a.player.name)
  const tag=a=>'<span class="seat-tag'+(a.cpu?' cpu':'')+'" style="--ink:'+S.inks[a.num-1]+'">'+a.num+'</span>'
  const face=(skin,size=68)=>'<canvas data-shirt="'+skin+'" width="144" height="144" style="width:'+size+'px;height:'+size+'px"></canvas>'
  const portrait=p=>'<span class="file-icon" title="Player icon">'+S.icon(p)+'</span>'
  const uniform=s=>'<div class="paper uniform">'+tag(s)+face(s.skin,130)+
    '<b>Ball · '+esc(S.skins[s.skin].name)+'</b>'+
    (s.player?'<div class="file-name">'+portrait(s.player)+'<span class="name">'+playerName(s)+'</span></div>':'')+'</div>'
  function shirts(){
    for(const canvas of U.front.querySelectorAll('[data-shirt]'))S.drawSkin(canvas,Number(canvas.dataset.shirt))
  }
  function exclusive(device,leave){
    // A picker can visit several dialogs before the controller is released.
    U.capture={device,leave}
  }
  function unclip(){U.capture=null;U.onLoss=null}
  function home(){
    unclip();P.seats=[];P.tonight={};P.live=null;P.match=null
    S.app.game=null;S.app.player=null;S.title(2)
  }
  function exitParty(back){
    S.confirm('Leave the party?','Leaving resets the match wins for this party. You’ll keep your records and patches.','Leave party',home,back)
  }
  function freeSeat(){
    for(let num=1;num<=8;num++)if(!P.seats.some(s=>s.num===num))return num
  }
  function suggested(num){
    const colors=S.tray(S.db).cells.filter(v=>v.skin).map(v=>v.skin.id)
    return colors.find(id=>!P.seats.some(s=>s.skin===id))||num
  }
  function addSeat(s){
    if(!P.seats.length)P.host=s.num
    s.token=s.player?.id||'visit'+(++P.ticket)
    P.seats.push(s)
    P.seats.sort((a,b)=>a.num-b.num)
  }
  function drop(s){
    P.missing.delete(s.num)
    P.seats=P.seats.filter(v=>v!==s)
    if(s.num===P.host)P.host=P.seats.find(v=>v.player)?.num
    if(!owner())return home()
    lobby()
  }
  function pickBall(id,start,done,back){
    const end=(fn,n)=>{unclip();fn(n)}
    S.rack(start,skin=>end(done,skin),()=>end(back))
    exclusive(id,back)
  }
  function join(device,first=false,change=null){
    const previous=()=>{unclip();first?home():lobby()}
    if(device!=='desk'&&!U.pads[device])return previous()
    if(!change&&humanCount()>=4)return strip('Four people are already signed up.')
    const num=change?.num||freeSeat()
    if(!num)return strip('All eight places are taken. Choose a player to make room.')
    const used=P.seats.filter(v=>v!==change&&v.player?.id).map(v=>v.player.id)
    const choose=p=>{
      unclip()
      if(change){
        change.player=p
        change.token=p.id||'visit'+(++P.ticket)
        return lobby()
      }
      pickBall(device,first?S.app.skin:suggested(num),skin=>{
        addSeat({num,device,player:p,skin})
        if(first)S.app.player=p
        lobby(P.seats.length===1?9:8)
      },()=>join(device,first))
    }
    S.profiles('Party  /  Player '+num+'  ·  '+deviceName(device),choose,previous,{device,used,number:num})
    exclusive(device,previous)
  }
  function party(source='desk'){
    S.app.mode='party';S.app.game=null;S.app.run=null
    S.audio.theme(26)
    Object.assign(P,{rules:S.defaultSetup(),ticket:0,match:null,live:null,tonight:{},played:0,
      rotation:0,seats:[],host:0,missing:new Set(),seed:Math.floor(Math.random()*4294967296)})
    join(source,true)
  }
  function promptJoin(){
    if(humanCount()===4||P.seats.length===8){
      strip('The lineup is full. Pick a name to change players.')
      return
    }
    S.desktop('Join in','Party')
    const back=()=>lobby(10)
    panel('join',()=>box('Add player','<div class="paper"><h1>Who’s next?</h1>'+
      '<p>Press A on a free controller'+(seatOf('desk')?'.':', or press Enter on the keyboard.')+'</p>'+
      '<p>Up to four people can play. You can fill the other places with computer players.</p></div>'+
      '<div class="actions">'+button('Cancel',back)+'</div>'),{
      back,key(a,id){
        if(a==='ok'&&!seatOf(id)){join(id);return true}
        return false
      }
    })
    strip('Each person needs a separate controller. One player can take the keyboard.')
  }
  function replace(s,back){
    S.desktop('Change controller','Party')
    panel('bind',()=>box('Player '+s.num,'<div class="paper"><h1>'+playerName(s)+'</h1>'+
      '<p>Press A on a free controller, or Enter if the keyboard is free.</p></div>'+
      '<div class="actions">'+button('Back',back)+'</div>'),{
      back,key(a,id){
        if(a!=='ok')return false
        if(seatOf(id)&&seatOf(id)!==s){
          if(id===owner().device)return false
          strip(deviceName(id)+' is already in play.');return true
        }
        s.device=id;P.missing.delete(s.num);lobby();return true
      }
    })
    strip('The number on the ball stays with the player.')
  }
  function computer(prev=null,draft=null,index=0){
    if(!prev&&!freeSeat())return strip('All eight places are taken. Pick a name to make room.')
    const n=prev?.num||freeSeat()
    const d=draft||{num:n,cpu:prev?.cpu||2,skin:prev?.skin||suggested(n)}
    const back=()=>lobby(prev?P.seats.indexOf(prev):9)
    const choose=delta=>{d.cpu=(d.cpu-1+delta+4)%4+1;computer(prev,d,0)}
    const change=()=>pickBall(owner().device,d.skin,id=>{d.skin=id;computer(prev,d,1)},()=>computer(prev,d,1))
    const save=()=>{
      if(prev)Object.assign(prev,d)
      else addSeat(d)
      lobby(8)
    }
    S.desktop('Choose an opponent','Party')
    panel('computer',()=>box(prev?'Edit CPU':'Add CPU',
      '<div class="opponent">'+uniform(d)+
      '<div class="stack"><p>Choose the CPU difficulty.</p>'+
      button('<span data-prev>◀</span><b>'+S.cpuNames[d.cpu-1]+'</b><span>▶</span>',()=>choose(U.pointerBack?-1:1),'btn adjust')+
      '<div class="skills">'+S.cpuNames.map((a,i)=>'<b class="'+(d.cpu===i+1?'now':'')+'">'+a+'</b>').join('')+'</div>'+
      button('Choose ball',change)+'</div></div><div class="actions">'+button(prev?'Done':'Add CPU',save)+
      (prev?button('Drop CPU',()=>drop(prev)):'')+button('Cancel',back)+'</div>','CPU '+d.num),{
      index,back,pointer:owner().device==='desk',key(a,id){
        if(id!==owner().device)return true
        if(U.index===0){
          if(a==='left'||a==='right'){choose(a==='left'?-1:1);return true}
          if(a==='ok'&&!U.pointerOk){save();return true}
        }
        return grid(a)
      },focus:i=>strip(['Use Left and Right to change the level. Press Enter or pad A when you’re ready.',
        'Pick the CPU’s ball.',prev?'Keep the changes.':'Add this CPU to the lineup.',
        ...(prev?['Remove this CPU.']:[]),'Return to Players.'][i])
    })
    shirts()
    U.onLoss=lostLobby
  }
  function editSeat(s,device){
    if(s.cpu)return computer(s)
    const back=()=>lobby(P.seats.indexOf(s))
    const byHost=device===owner().device
    const more=humanCount()>1
    S.desktop('Change players','Party')
    panel('edit-seat',()=>box('Player '+s.num,
      '<div class="opponent">'+uniform(s)+'<div class="stack">'+
      button('Choose ball',()=>pickBall(device,s.skin,n=>{s.skin=n;back()},back))+
      button('Change player',()=>join(device,false,s))+
      button('Change controller',()=>replace(s,back))+
      (more?button('Drop player',()=>drop(s)):'')+button('Done',back)+'</div></div>',deviceName(s.device)),
      {back,pointer:device==='desk'||byHost&&s.device==='desk',key:(a,id)=>id!==device&&!(byHost&&id===s.device),
        focus:i=>strip(['Pick any ball in the rack.','Choose a different player file.','Switch controllers for this player.',
          ...(more?[s.num===P.host?'Pass control to the next person.':'Remove this player.']:[]),'Return to Players.'][i])})
    shirts();U.onLoss=lostLobby
  }
  function lostLobby(id){
    const s=seatOf(id)
    if(s){P.missing.add(s.num);lobby()}
  }
  function occupied(a){
    const old=P.missing.has(a.num)||(!a.cpu&&a.device!=='desk'&&!U.pads[a.device])
    const legend=a.cpu?S.cpuNames[a.cpu-1]:old?'Reconnect':deviceName(a.device)
    const ball=esc(S.skins[a.skin].name)
    return button(tag(a)+(a.player?portrait(a.player):'')+'<span class="seat-card">'+
      '<b class="name">'+playerName(a)+'</b><small>'+legend+(a.num===P.host?'  •  Host':'')+'</small></span>'+
      '<span class="match-ball" role="img" aria-label="Ball, '+ball+'" title="'+ball+'">Ball'+face(a.skin,68)+'</span>',
      id=>old&&a.num!==P.host?editSeat(a,id):old?replace(a,()=>lobby()):editSeat(a,id),'btn person'+(old?' unplugged':''))
  }
  function missingSeats(){
    return P.seats.filter(a=>!a.cpu&&a.device!=='desk'&&(P.missing.has(a.num)||!U.pads[a.device]))
  }
  function lobby(focus=8){
    unclip()
    if(!owner())return home()
    S.audio.theme(26)
    S.desktop('Change players','Party')
    const lost=missingSeats()
    const back=()=>exitParty(()=>lobby())
    const start=()=>{
      if(lost.length)return replace(lost[0],()=>lobby())
      if(!S.validSeats(P.seats))return computer()
      setup()
    }
    const people=humanCount(),n=P.seats.length
    const legend=lost.length?'A controller came loose. Press A to put it back in the game.':
      n===8?'Full house! Select a name to change a player.':
      people===4?'Four people are in. Choose Add CPU to fill the other spots.':
      'To join, press A on a free controller.'+(seatOf('desk')?'':' Press Enter to use the keyboard.')
    const arrange=[]
    for(let num=1;num<=8;num++)arrange.push(P.seats.find(s=>s.num===num))
    panel('lobby',()=>box('Players', '<div class="roster">'+arrange.map((s,i)=>s?occupied(s):
      button('<span class="seat-empty">'+(i+1)+'</span> '+(people===4?'CPU only':'Open'),()=>people===4?computer():promptJoin(),'btn person blank')).join('')+
      '</div><div class="legend">'+legend+'</div><div class="actions">'+
      button('Match Setup',start)+button('Add CPU',()=>computer())+button('Add player',promptJoin)+button('Leave party',back)+'</div>',
      people+' human'+(people===1?'':'s')+'  +  '+(n-people)+' CPU'),{
      index:focus,back,key(a,id){
        const s=seatOf(id)
        if(lost.length&&a==='ok'&&(!s||lost.includes(s))){
          const target=s||lost[0]
          target.device=id;P.missing.delete(target.num);lobby();return true
        }
        if(id!==owner().device&&!lost.includes(owner())){
          if(a==='ok'){
            if(!s)join(id)
            else editSeat(s,id)
          }
          return true
        }
        return grid(a)
      },
      focus:i=>strip(i<8?(arrange[i]?.cpu?'Change the CPU’s difficulty or ball, or drop it.':arrange[i]?'Select a player to change their ball or take them out.':people===4?'Add a CPU.':'Press A on another controller to join in.'):
        i===8?(n<2?'Bring in a friend or add a CPU to start.':'Choose a game, a court and the number of rounds.'):i===9?'Choose a difficulty and a ball for the CPU.':
        i===10?'Up to four people can play at once.':'Leaving resets match wins for this party.',key('Esc')+' Back')
    })
    U.onLoss=lostLobby;shirts()
  }
  function setup(index=0){
    S.partySetup(index)
  }
  Object.assign(S,{party,partyState:P,partyUI:{owner,humanCount,seatOf,deviceName,playerName,tag,face,shirts,
    exclusive,unclip,home,exitParty,lobby,lostLobby,missingSeats}})
})()
