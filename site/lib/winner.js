(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,P=S.partyState,D=S.partyUI
  const {strip,heading,button,panel,box,grid,key,pad,esc}=U
  function pennant(c){
    // The same doubled edge and pale running stitch as the cloth patches.
    const {fill,line,polygon,gradient,dot}=S
    const flag=[12,26,346,3,375,28,351,51,380,81,34,103]
    polygon(c,'#090830',flag)
    polygon(c,'#ffe385',[17,29,344,8,369,28,344,51,372,78,37,98])
    polygon(c,gradient(c,0,0,0,96,['#ff714d','#df160f','#9f1430']),[22,32,342,12,363,28,338,51,367,75,39,94])
    c.save();c.setLineDash([8,5])
    line(c,'#fff1be',[25,36,339,17,356,28,331,51,357,71,42,90,25,36],2)
    c.restore()
    for(let i=0;i<7;i++){
      const pts=[]
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5-Math.PI/2,r=j%2?5.5:12
        pts.push(73+i*40+r*Math.cos(a),60-i*2.5+r*Math.sin(a))
      }
      polygon(c,'#61091e',pts);c.save();c.translate(0,-2);polygon(c,'#ffec84',pts);c.restore()
    }
  }
  function results(){
    const m=P.match,champ=m.rows.filter(r=>m.wins.includes(r.num))
    const one=champ.length===1,featured=one?champ[0]:null
    const shirts=one?[featured]:champ
    const size=one?167:champ.length<=2?135:champ.length<=4?77:58
    const title=featured?esc(S.matchName(m,featured.num))+' wins!':champ.length?'A tie for first!':'No winner'
    const bottom=featured?'Player '+featured.num+'  ·  '+featured.trophies+' round'+(featured.trophies===1?'':'s')+' won':
      champ.length?champ.length+' players each get a match win.':'Every round was a draw.'
    return '<div class="honors inset"><canvas class="pennant" width="390" height="110"></canvas>'+
      '<h1>'+title+'</h1><div class="featured">'+(shirts.length?shirts.map(row=>D.face(row.seat.skin,size)).join(''):
        '<canvas width="156" height="156" id="cup"></canvas>')+'</div><strong>'+bottom+'</strong></div>'
  }
  function scoreRows(){
    const m=P.match
    const rounds=m.scores.map((_,i)=>'<i>'+(i+1)+'</i>').join('')
    const details=m.rows.map(row=>{
      const a=row.seat,k=a.token,winner=m.wins.includes(a.num)
      const trophies=row.won.map(y=>y?'<canvas width="34" height="32" data-trophy></canvas>':'<i>·</i>').join('')
      return '<div class="recap'+(winner?' winner':'')+'">'+D.tag(a)+'<b>'+esc(a.name)+'</b>'+
        '<div class="cups">'+trophies+'</div><span>'+row.trophies+'</span><span class="party-wins">'+P.tonight[k].wins+'</span></div>'
    }).join('')
    return '<div class="paper scoresheet"><div class="recap labels"><b>Player</b>'+
      '<div>By round<div class="cups">'+rounds+'</div></div>'+
      '<span>Rounds won <small>This match</small></span>'+
      '<span class="party-wins">Matches won <small>This party</small></span></div>'+details+'</div>'
  }
  function partyWinner(focus=0){
    const m=P.match,{news}=m.receipt
    S.desktop('Final standings','Party','<small>Match</small>'+pad(P.played))
    S.audio.theme(29)
    const again=()=>partyWinner()
    const leave=()=>D.exitParty(again)
    const start=()=>D.missingSeats().length?D.lobby():S.kickoff()
    const more=()=>news.patches.length?S.casebook(again,news.patches[0],news.patches):D.lobby()
    const last=m.scores.at(-1)
    const label=S.partyGames[m.rules.mode].title+'  /  '+(m.rules.court<0&&m.rules.rounds>1?'Court rotation':S.tables[last.court].name)
    const award=()=>{
      const bits=[]
      if(news.balls.length)bits.push('New ball'+(news.balls.length>1?'s':'')+'!  '+news.balls.map(i=>S.skins[i].name).join(' & '))
      if(news.patches.length)bits.push(news.patches.length===1?'New patch!':news.patches.length+' new patches!')
      return bits.join('  ·  ')
    }
    let ready=false
    function note(){
      const lost=D.missingSeats().length
      strip(D.missingSeats().includes(D.owner())?'Press Enter or pad A to return to Players.':lost?'Choose Change Players to reconnect a controller.':award()||'Ties for first count. Leaving Party resets match wins.',
        news.patches.length?key('X')+' Patches':key('Esc')+' Leave party','Host <span class="name">'+D.playerName(D.owner())+'</span>')
    }
    panel('winner',()=>box(label,
      '<div class="final-sheet">'+results()+scoreRows()+'</div><div class="actions rematch">'+
      button('Play Again',start)+button('Change Players',()=>D.lobby())+button('Match Setup',()=>S.partySetup())+'</div>',
      m.rules.rounds+' round'+(m.rules.rounds===1?'':'s')+' played'),{
      index:focus,back:leave,pointer:D.owner().device==='desk',key(a,id){
        if(!ready)return true
        const lost=D.missingSeats().includes(D.owner())
        if(lost&&a==='ok'){D.lobby();return true}
        if(!lost&&id!==D.owner().device)return true
        if(a==='x'&&news.patches.length){more();return true}
        return grid(a)
      }
    })
    U.fitNames('.honors h1,.recap:not(.labels)>b')
    note()
    const flag=U.front.querySelector('.pennant').getContext('2d')
    pennant(flag);D.shirts()
    for(const el of U.front.querySelectorAll('[data-trophy]'))S.trophy(el.getContext('2d'),17,16,.94)
    const cup=U.$('cup')
    if(cup)S.trophy(cup.getContext('2d'),78,78,4.3)
    U.onLoss=id=>{
      const missing=D.seatOf(id)
      if(missing){P.missing.add(missing.num);note()}
    }
    U.step=()=>{
      const owner=D.owner()
      if(!ready&&(D.missingSeats().includes(owner)||U.released(owner.device)))ready=true
    }
  }
  S.partyWinner=partyWinner
})()
