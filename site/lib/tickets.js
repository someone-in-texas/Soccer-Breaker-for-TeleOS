(() => {
  'use strict'
  const S=globalThis.SB
  function deal(card,stage=0,skin=1){
    const g=S.createGame(card.stages[stage],{skin})
    return prepare(g,card,stage)
  }
  function prepare(g,card,stage=0){
    g.trial={stage,card:card.key,limit:card.limit,unit:card.unit,cap:card.cap}
    g.latches=0
    S.startExperiment?.(g)
    return g
  }
  function valueOf(card,g,prior=0){
    switch(card.unit){
      case 'points':return g.marks
      case 'turns':return g.turns
      case 'locks':return g.latches
      case 'rings':return g.phase||0
      case 'misses':return g.musicBox?.wrong||0
      case 'time':return prior+g.elapsed
    }
    throw Error('Missing card unit')
  }
  const more=card=>card.unit==='points'||card.unit==='rings'
  function grade(card,value){
    let n=0
    for(const target of card.targets)if(more(card)?value>=target:value<=target)n++
    return n
  }
  function arcadeBook(card){
    const d=S.cabinetSet.drawers.find(d=>d.id===card.drawer)
    return {key:card.key+'.v'+card.edition,title:d.name+' '+String(card.number).padStart(2,'0')+'  /  '+card.title,mode:'arcade',unit:card.unit}
  }
  // The card slip travels with one attempt. A course has no independently
  // bankable legs, and an aborted one is worth nothing.
  function issue(card,skin,id){
    return {card:card.key,skin,id,legs:[],time:0,turns:0}
  }
  function signLeg(ticket,card,g){
    if(g.done!=='won'||ticket.card!==card.key||g.level!==card.stages[ticket.legs.length]||
       g.trial.stage!==ticket.legs.length||g.ball.skin!==ticket.skin)return false
    const value=valueOf(card,g,ticket.time)
    ticket.time+=g.elapsed
    ticket.turns+=g.turns
    ticket.legs.push({time:g.elapsed,turns:g.turns,marks:g.marks,value,last:g.lastChip})
    return true
  }
  function markCard(db,player,card,ticket,tree=S.cabinetSet){
    const access=S.cabinet(db,tree)
    if(!ticket.id||!access.open.includes(card.key)||ticket.card!==card.key||
       ticket.legs.length!==card.stages.length||ticket.practice||ticket.settled)return null
    const {time,turns,skin}=ticket
    const last=ticket.legs.at(-1),value=last.value
    const medal=grade(card,value)
    const book=arcadeBook(card),tiebreak=['time','rings'].includes(card.unit)?turns:time
    const sort=[more(card)?-value:value,tiebreak]
    const name={points:'pts',turns:'turns',misses:'wrong',rings:'rings',locks:'moves'}[card.unit]
    const label=card.unit==='time'?turns+' turns':value+' '+name
    const row={score:value,sort,medal,skin,time,turns,label,edition:card.edition}
    const news=S.findings()
    const written=db.mark(ticket.id,()=>{
      news.result=S.post(db,book,player,row)
      db.data.totals.arcade++
      if(player.id){
        const p=player,key=card.key
        const record=S.arcadeMark(p,tree)
        const old=record.bests[key]
        const newBest=!old||old.edition!==card.edition||S.compare(row,old)<0
        if(old&&old.edition===card.edition&&(newBest||medal===3))S.include(record.improved,key)
        if(newBest)record.bests[key]=row
        news.personal=newBest
        S.include(p.shirts,S.skins[skin].key)
        const openBefore=new Set(access.open)
        if(S.include(access.clears,key)){
          S.cabinet(db,tree)
          news.unlocked=access.open.filter(k=>!openBefore.has(k))
        }
        const total=Object.keys(record.bests).length
        const counts={},oddities=[]
        for(const drawer of tree.drawers)counts[drawer.id]=drawer.cards.filter(c=>record.bests[c.key]).length
        const complete=tree.drawers.every(d=>counts[d.id]>0)
        const gold=tree.drawers.every(d=>d.cards.some(c=>record.bests[c.key]?.medal===3))
        if(card.short==='lane-change'&&last.last==='tile.4.2')oddities.push('C')
        if(gold&&tree.drawers.every(d=>d.cards.some(c=>c.number>=10&&record.bests[c.key]?.medal===3)))oddities.push('H')
        const pin=(id,yes)=>S.patch(db,news,p,id,yes)
        if(tree===S.cabinetSet){
          pin(13,true)
          pin(14,card.unit==='time'&&value<card.targets[1]&&value>=card.targets[1]-15)
          pin(15,card.short==='lane-change'&&value<=12)
          pin(16,card.stages.length===3)
          pin(17,card.unit==='points'&&value===3000)
          pin(18,record.improved.length>=3)
          pin(19,complete);pin(20,total>=48);pin(21,gold);pin(22,total>=96)
          S.collect(db,news,p,'arcade',total,oddities,counts)
        }
      }
      S.systemPatches(db,news)
    })
    if(!written)return null
    ticket.settled=true
    return {news,row,book,medal}
  }
  function beforeCardFinish(g,event){
    if(!g.trial)return
    if(g.trial.limit&&g.elapsed>g.trial.limit){
      S.loss(g,event,'time')
      return
    }
    if(g.map.rules.shortDrawer&&g.stats.star>=6){
      for(const o of g.map.items)if(!o.gone)o.gone=true
    }
    S.completeExperiment?.(g,event)
    const {cap,unit}=g.trial
    if(cap!=null&&valueOf(g.trial,g)>cap)S.loss(g,event,unit)
  }
  Object.assign(S,{beforeCardFinish,deal,prepare,valueOfCard:valueOf,grade,arcadeBook,issue,signLeg,markCard})
})()
