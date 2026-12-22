// First settle the feat. The board observes it and has no say in progression.
(() => {
  'use strict'
  const S=globalThis.SB
  const include=(array,value)=>{
    if(array.includes(value))return false
    array.push(value)
    return true
  }
  function stamp(now=new Date()){
    const two=n=>('0'+n).slice(-2)
    return {instant:now.getTime(),date:[now.getFullYear(),two(now.getMonth()+1),two(now.getDate())].join('-')}
  }
  function findings(){
    return {balls:[],patches:[],unlocked:[],when:stamp()}
  }
  function patch(db,news,p,id,yes,board=S.catalog.boards[0]){
    if(!yes)return
    const def=board.patches.find(d=>d.id===id)
    if(!def||!def.shared&&!p?.id)return
    const casebook=db.data.boards[board.key]??={}
    let entry=casebook[def.key]
    if(def.shared){
      if(entry)return
      casebook[def.key]={first:news.when}
    }else{
      if(!entry)entry=casebook[def.key]={first:news.when,people:{}}
      if(entry.people[p.id])return
      entry.people[p.id]=news.when
    }
    include(news.patches,id)
  }
  function cabinet(db,tree=S.catalog.trees[0]){
    if(!tree)return {open:[],clears:[]}
    const state=db.data.cabinet[tree.key]??={open:[],clears:[]}
    for(const c of tree.cards){
      if(!state.open.includes(c.key)&&c.canOpen(state.clears))state.open.push(c.key)
    }
    return state
  }
  function arcadeMark(p,tree=S.catalog.trees[0]){
    if(!tree)return {bests:{},improved:[]}
    return p.arcade[tree.key]??={bests:{},improved:[]}
  }
  function systemPatches(db,news=findings()){
    const {totals:t,rack}=db.data
    const pin=(i,yes)=>patch(db,news,null,i,yes)
    pin(41,t.active>=216000);pin(42,t.active>=5400000)
    pin(43,t.party>=10);pin(44,t.party>=100)
    pin(45,t.four>0);pin(46,t.arcade>=250)
    pin(47,cabinet(db).open.length>=96)
    pin(48,rack.order.length===64)
    return news
  }
  function unlock(db,news,p,earned){
    const rack=db.data.rack
    for(const skin of S.skins.slice(13)){
      if(!earned(skin))continue
      if(include(rack.order,skin.key))include(news.balls,skin.id)
      if(p?.id)include(p.earned,skin.key)
    }
  }
  function sweepCount(trip){
    return Object.values(trip.bests||{}).filter(r=>r.sweep).length
  }
  const firstFive=p=>S.skins.filter(s=>s?.source==='campaign'&&s.amount<=30&&p.earned.includes(s.key)).length
  const secretCount=p=>S.skins.filter(s=>s?.source==='oddity'&&p.earned.includes(s.key)).length
  function collect(db,news,p,source,amount,oddities=[],drawers={}){
    if(!p?.id)return
    const pin=(id,yes)=>patch(db,news,p,id,yes)
    const sweeps=source==='campaign'?sweepCount(db.journey(p)):0
    unlock(db,news,p,skin=>{
      if(skin.source==='sweep')return sweeps>=skin.amount
      if(skin.source==='oddity'){
        if(skin.amount==='pair'){
          const which=db.data.rack.pair.indexOf(skin.id)
          return oddities.includes(which===0?'B':'C')
        }
        return oddities.includes(skin.amount)
      }
      if(skin.source!==source)return false
      if(skin.drawer)return drawers[skin.drawer]>=skin.amount
      return source==='campaign'?amount===skin.amount:amount>=skin.amount
    })
    pin(33,p.earned.length>=4)
    pin(34,firstFive(p)>=5)
    pin(35,Object.keys(arcadeMark(p).bests).length>=25)
    pin(36,p.party.matches>=8)
    pin(37,secretCount(p)>=3)
    pin(38,p.shirts.length>=6)
    pin(39,S.skins.slice(1,13).every(v=>p.party.shirts.includes(v.key)))
    pin(40,p.earned.length>=16)
  }
  function campaignFeats(db,news,p,g,run,practice,finished){
    if(!p?.id)return
    const id=g.level.order,stats=g.stats
    const odd=[]
    if(id===2&&g.elapsed>=480&&g.elapsed<540)odd.push('A')
    if(id===1&&stats.star===2&&g.last==='rainbow')odd.push('B')
    if(id===21&&stats.circuit)odd.push('D')
    if(id===24&&stats.bothLadders)odd.push('E')
    if(id===64&&stats.encore)odd.push('F')
    if(!practice&&finished&&run.bank>=800000)odd.push('G')
    collect(db,news,p,'campaign',practice?0:id,odd)
    const pin=(n,yes)=>patch(db,news,p,n,yes)
    pin(1,id===1&&g.split);pin(2,id===1&&stats.rainbow&&stats.star===2)
    pin(4,id===24&&g.keys&&stats.star===2)
    pin(5,id>=25&&id<=40&&stats.pip&&stats.star===2)
    pin(7,id===64&&stats.firstPhrase)
    if(practice)return
    pin(3,id===20);pin(6,id===64);pin(8,id===72)
    pin(9,id===87);pin(10,finished);pin(11,finished&&run.bank>=600000)
    pin(12,finished&&run.bank>=850000)
  }
  function finishRoom(db,p,g,run,practice=false,route=S.main){
    const news=findings(),score=S.result(g),trip=db.journey(p,route)
    const finished=!practice&&g.level.id===route.terminal
    if(g.done!=='won'||run.owner!==p.id||!run.attempt||
      (!practice&&(trip.run!==run||route.rooms[run.index]?.id!==g.level.id)))return null
    const charged=run.attempt,prior=trip.bests?.[g.level.id]
    const sweep=!g.fromCheckpoint&&score.marks===3000&&score.pace===2000
    const time=g.fromCheckpoint?prior?.time??null:Math.min(g.elapsed,prior?.time??Infinity)
    const best={time,marks:Math.max(score.marks,prior?.marks||0),
      sweep:!!prior?.sweep||sweep}
    if(sweep)best.sweepTime=Math.min(g.elapsed,prior?.sweepTime??Infinity)
    else if(prior?.sweepTime!=null)best.sweepTime=prior.sweepTime
    const changed=db.mark(charged,()=>{
      // The time and finds can be personal records from separate tries.
      // A sweep always requires both goals on the same trip to the door.
      const records=trip.bests??={}
      records[g.level.id]=best
      if(!practice){
        run.bank+=score.total;run.index++;run.failures=0
        run.attempt=null;run.snapshot=null;run.checkpoint=null
        include(run.cleared,g.level.id);include(trip.practice,g.level.id)
        run.room=route.rooms[run.index]?.id||null
        if(finished){
          trip.run=null
          const book={key:'run.'+route.key+'.'+run.edition,mode:'campaign',title:'Campaign'}
          news.result=S.post(db,book,p,{sort:[-run.bank,run.time],score:run.bank,time:run.time,skin:g.ball.skin})
        }
      }else run.attempt=null
      if(route===S.main)campaignFeats(db,news,p,g,run,practice,finished)
      systemPatches(db,news)
    })
    const allSwept=sweep&&!prior?.sweep&&sweepCount(trip)===route.rooms.length
    const faster=prior?.time!=null&&time<prior.time
    const fasterSweep=sweep&&prior?.sweepTime!=null&&g.elapsed<prior.sweepTime
    return changed?{news,score,finished,best,sweep,allSwept,faster,fasterSweep}:null
  }
  function charge(db,p,run){
    if(!run.attempt)return false
    return db.mark(run.attempt,()=>{
      run.failures++
      run.attempt=null
      run.snapshot=null
    })
  }
  // A stable coordinate for each additional ball, even as the tray widens.
  function tray(db){
    const {order}=db.data.rack,slots=[]
    const add=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)slots.push([i,j])}
    add(0,0,4,4);add(4,0,2,4);add(6,0,2,4);add(0,4,8,2);add(0,6,8,2)
    const size=order.length
    const cells=slots.slice(0,Math.min(64,size+1)).map(([x,y],i)=>({x,y,skin:S.skins.find(s=>s?.key===order[i])||null}))
    return {cols:size<16?4:size<24?6:8,rows:size<32?4:size<48?6:8,cells}
  }
  function condition(db,skin,exact=true){
    const {source,amount,drawer}=skin
    if(source==='start')return 'In the bag on opening day.'
    if(source==='campaign')return 'Finish Campaign room '+String(amount).padStart(3,'0')+'.'
    if(source==='sweep')return 'Earn a clean sweep in '+amount+' different rooms.'
    if(source==='party')return 'Finish '+amount+' Party match'+(amount>1?'es':'')+' with a Player File.'
    if(source==='arcade')return 'Clear '+amount+(amount>1?' different':'')+' '+(drawer?drawer[0].toUpperCase()+drawer.slice(1):'Arcade')+' card'+(amount>1?'s':'')+'.'
    const goal=amount==='pair'?db.data.rack.pair[0]===skin.id?'B':'C':amount
    return ({
      A:['Watch the clock in Crossbar.','Leave room 002 between 8.00 and 8.99 seconds.'],
      B:['Stars first. What comes last?','Take both stars in Sky and save the rainbow for last.'],
      C:['Save a corner for last in Lane Change.','In Lane Change, break the top left yellow tile last.'],
      D:['Go around the outside of Second Copy.','Touch all four marked banks in clockwise order in 021.'],
      E:['Take a good look around the pool in 024.','Visit both ladder tops before you take the key in 024.'],
      F:['Ask for an encore at the Glass Organ.','Ask for three repeats in 064, then play the tune correctly.'],
      G:['Aim for a big score in Campaign.','Finish a Campaign with at least 800,000 points.'],
      H:['Go for late gold in every drawer.','Get gold on card 10, 11 or 12 in every drawer.']
    })[goal][+exact]
  }
  Object.assign(S,{include,stamp,findings,patch,systemPatches,cabinet,arcadeMark,collect,unlock,
    campaignFeats,finishRoom,charge,tray,condition,sweepCount,firstFive,secretCount})
})()
