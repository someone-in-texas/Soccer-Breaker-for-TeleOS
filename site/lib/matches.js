// The lobby can change while a match is over. A running match keeps a
// snapshot of the entrants and options. Only controller bindings may move.
(() => {
  'use strict'
  const S=globalThis.SB
  const roundCounts=[1,3,5,7]
  const defaultSetup=()=>({mode:'return',rounds:3,court:-1,plain:false})
  function validSeats(seats){
    const humans=seats.filter(p=>!p.cpu)
    if(!humans.length||humans.length>4||seats.length<2||seats.length>8)return false
    const devices=new Set(),players=new Set(),numbers=new Set()
    for(const s of seats){
      if(!Number.isInteger(s.num)||s.num<1||s.num>8||numbers.has(s.num)||!S.skins[s.skin])return false
      numbers.add(s.num)
      if(s.cpu){
        if(!Number.isInteger(s.cpu)||!S.cpuClasses[s.cpu]||s.player||s.device)return false
      }else{
        if(!s.player||!(/^(desk|pad[0-3])$/).test(s.device)||devices.has(s.device))return false
        devices.add(s.device)
        if(s.player.id&&players.has(s.player.id))return false
        if(s.player.id)players.add(s.player.id)
      }
    }
    return true
  }
  function newMatch(seats,rules,seed=1,rotation=0,id){
    if(!validSeats(seats)||!roundCounts.includes(rules.rounds)||!S.partyGames[rules.mode]||
       (rules.court!==-1&&!S.tables[rules.court]))return null
    const roster=seats.map(s=>Object.freeze({num:s.num,player:s.player,skin:s.skin,cpu:s.cpu||0,
      token:s.token||s.player?.id||'seat'+s.num,name:s.player?.name||'CPU '+s.num}))
    const rows=roster.map(s=>({num:s.num,seat:s,trophies:0,goals:0,feats:{},won:[]}))
    return {id,seed,rotation,rules:Object.freeze({...rules}),seats:Object.freeze(roster),rows,
      scores:[],wins:[],time:0,complete:false,current:null,settled:false}
  }
  // Imported names can exceed the ten characters on the game keyboard.
  // Keep the full name on the roster and distinguish identical short labels.
  const shortName=name=>name.length<=10?name:[...name].slice(0,9).join('')+'…'
  function matchName(m,num){
    if(!m)return 'CPU '+num // CPU-only exhibition
    const seat=m.seats.find(s=>s.num===num)
    const name=shortName(seat.name)
    return m.seats.some(s=>s!==seat&&shortName(s.name)===name)?'#'+num+' '+name:name
  }
  function playNext(m){
    if(m.current||m.complete)return null
    const index=m.scores.length,{mode,court,plain}=m.rules
    const i=court<0?(m.rotation+index)%S.tables.length:court
    const g=S.openPlay(m.seats,{mode,plain,court:i,round:m.rotation+index,
      seed:(m.seed^Math.imul(0x6c8e9cf5,index+1))>>>0})
    if(m.nextGear){
      for(const p of g.players)Object.assign(p,m.nextGear[p.num])
      delete m.nextGear
    }
    m.current=g
    return g
  }
  function signRound(m,g){
    if(!g?.done||m.current!==g||m.complete)return false
    const {wins,time}=g.done
    for(const row of m.rows){
      const p=g.players.find(a=>a.num===row.num)
      const yes=wins.includes(p.num)
      row.won.push(yes)
      row.trophies+=Number(yes)
      row.goals+=p.goals
      Object.assign(row.feats,p.feats)
    }
    m.time+=time
    m.scores.push({court:g.map.style,wins:wins.slice(),time})
    m.current=null
    if(g.mode==='fuse'&&m.scores.length<m.rules.rounds){
      m.nextGear={}
      for(const p of g.players)if(p.alive)m.nextGear[p.num]=S.fuse.gear(p)
    }
    if(m.scores.length===m.rules.rounds){
      m.complete=true
      m.rows.sort((a,b)=>b.trophies-a.trophies||a.num-b.num)
      const top=m.rows[0].trophies
      if(top)m.wins=m.rows.filter(a=>a.trophies===top).map(a=>a.num)
    }
    return true
  }
  function partyBook(m){
    const {mode,rounds,court,plain}=m.rules
    const opponents=m.seats.filter(a=>a.cpu).map(a=>a.cpu).sort()
    const names=[...new Set(opponents)].map(n=>{
      const count=opponents.filter(v=>v===n).length
      return (count>1?count+'× ':'')+S.cpuNames[n-1]
    })
    const grounds=court===-1?'Rotation':S.tables[court].short
    const order=m.scores.map(s=>s.court).sort().join('')
    const opponentsLabel=names.length?'CPU   '+names.join(', '):'No computer players'
    return {mode:'party',game:mode,key:['party','v1',mode,rounds,court,order,+plain,m.seats.length,opponents.join('')].join('.'),
      title:S.partyGames[mode].title+'   /   '+rounds+' round'+(rounds>1?'s':'')+'   /   '+m.seats.length+' players',
      detail:grounds+(court===-1&&rounds%S.tables.length?' from '+S.tables[m.scores[0].court].short:'')+(plain?', plain floor':'')+'   ·   '+opponentsLabel}
  }
  function creditParty(db,news,row,m,humans){
    const {seat,feats}=row,p=seat.player
    const win=m.wins.includes(row.num)
    const stat=p.party
    stat.matches++
    S.include(stat.shirts,S.skins[seat.skin].key)
    if(win&&m.wins.length===1)S.include(stat.wins,m.rules.mode)
    const pin=(i,yes)=>S.patch(db,news,p,i,yes)
    pin(23,true);pin(24,feats.escape);pin(25,feats.cut);pin(26,feats.rip)
    pin(27,humans>=2);pin(28,m.seats.length===8)
    pin(29,win&&m.wins.length>1);pin(30,feats.both);pin(31,feats.late)
    pin(32,Object.keys(S.partyGames).every(v=>stat.wins.includes(v)))
    S.collect(db,news,p,'party',stat.matches)
  }
  function recordMatch(db,m,tonight={}){
    if(!m?.id||!m.complete||m.settled||m.scores.length!==m.rules.rounds)return null
    const folk=m.rows.filter(r=>r.seat.player)
    const book=partyBook(m),news=S.findings()
    const result=db.mark(m.id,()=>{
      const totals=db.data.totals
      totals.party++
      if(folk.length===4)totals.four++
      if(folk.some(r=>r.seat.player.id)){
        totals.namedMatches++
        S.unlock(db,news,null,s=>s.source==='party'&&s.amount<=totals.namedMatches)
      }
      for(const row of folk){
        const p=row.seat.player
        const value=row.trophies
        S.post(db,book,p,{score:value,sort:[-value],goals:row.goals,time:m.time,
          label:String(value)+' / '+m.rules.rounds,skin:row.seat.skin})
        if(p.id)creditParty(db,news,row,m,folk.length)
      }
      S.systemPatches(db,news)
    })
    if(!result)return null
    for(const row of m.rows){
      const token=row.seat.token
      const tally=tonight[token]??={played:0,wins:0,rounds:0}
      tally.played++;tally.wins+=Number(m.wins.includes(row.num))
      tally.rounds+=row.trophies
    }
    m.settled=true
    return {book,news}
  }
  Object.assign(S,{roundCounts,defaultSetup,validSeats,newMatch,matchName,playNext,signRound,partyBook,recordMatch})
})()
