// Validate the shape of a save before any screen uses it. Fields added to
// settings in newer builds may be absent. Book keys are permanent IDs.
(() => {
  'use strict'
  const S=globalThis.SB
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  const list=(a,check)=>Array.isArray(a)&&a.every(check)
  const text=v=>typeof v==='string'
  const ids=a=>list(a,text)
  const dict=(o,check)=>obj(o)&&Object.entries(o).every(([k,v])=>check(v,k))
  const playerID=s=>text(s)&&/^player[0-9]+$/.test(s)
  const stamp=s=>obj(s)&&nat(s.instant)&&text(s.date)&&/^\d{4}-\d\d-\d\d$/.test(s.date)
  const named=r=>obj(r)&&text(r.name)&&r.name.length<=32&&nat(r.icon)&&nat(r.tint)&&
    (r.ballIcon==null||text(r.ballIcon))
  const mark=r=>obj(r)&&list(r.sort,Number.isFinite)&&r.sort.length>0&&
    (r.label===undefined||text(r.label))&&['time','score','medal','goals','turns'].every(k=>r[k]===undefined||nat(r[k]))
  function scores(book,k){
    return obj(book)&&book.key===k&&(book.title==null||text(book.title))&&
      (book.detail==null||text(book.detail))&&list(book.rows,r=>mark(r)&&named(r)&&(r.id===null||playerID(r.id)))
  }
  function trip(j,key,p){
    if(!obj(j)||!ids(j.practice))return false
    if(j.bests!==undefined&&!dict(j.bests,b=>obj(b)&&(b.time===null||nat(b.time))&&nat(b.marks)&&b.marks<=3000&&
      typeof b.sweep==='boolean'&&(!b.sweep||b.marks===3000&&b.time!==null)&&
      (b.sweepTime===undefined||b.sweep&&nat(b.sweepTime)&&b.sweepTime>=b.time)))return false
    const r=j.run
    if(r==null)return true
    if(!obj(r)||r.owner!==p.id||r.campaign!==key||!text(r.room)||!ids(r.cleared)||
      !text(r.runID)||(r.attempt!==null&&!text(r.attempt))||
      !['bank','time','index','failures','edition'].every(k=>nat(r[k])))return false
    const route=S.catalog.campaigns.find(a=>a.key===key)
    return !route||route.edition!==r.edition||route.rooms[r.index]?.id===r.room
  }
  function file(p,i){
    return named(p)&&playerID(p.id)&&p.slot===i&&ids(p.shirts)&&ids(p.earned)&&
      dict(p.trips,(t,k)=>trip(t,k,p))&&
      dict(p.arcade,v=>obj(v)&&dict(v.bests,r=>mark(r)&&nat(r.score)&&nat(r.medal))&&ids(v.improved))&&
      obj(p.party)&&nat(p.party.matches)&&ids(p.party.shirts)&&ids(p.party.wins)
  }
  function settings(opts){
    if(!obj(opts))return false
    for(const [k,v] of Object.entries(opts)){
      if(k==='keys'){
        if(!dict(v,(action,id)=>/^(Key[A-Z]|Digit\d)$/.test(id)&&
          ['up','down','left','right','ok','pause','retry','back'].includes(action)))return false
      }else if(k==='rumble'){
        if(!nat(v)||v>2)return false
      }else if(k==='threshold'){
        if(!nat(v)||v<4||v>9)return false
      }else if(typeof S.defaults[k]==='number'){
        if(!nat(v)||v>10)return false
      }else if(typeof S.defaults[k]==='boolean'&&typeof v!=='boolean')return false
    }
    return true
  }
  function checkBook(d){
    if(!obj(d)||d.format!==1||!nat(d.serial)||!nat(d.revision)||!settings(d.options)||
      !obj(d.totals)||!['active','party','namedMatches','four','arcade'].every(k=>nat(d.totals[k]))||
      !Array.isArray(d.players)||d.players.length!==12||!ids(d.history)||!obj(d.orders))return false
    const names=new Set()
    for(const [i,p]of d.players.entries()){
      if(p===null)continue
      if(!file(p,i)||names.has(p.id)||Number(p.id.slice(6))>d.serial)return false
      names.add(p.id)
    }
    if(!dict(d.results,scores)||!dict(d.cabinet,a=>obj(a)&&ids(a.open)&&ids(a.clears))||
      !dict(d.boards,b=>dict(b,entry=>obj(entry)&&stamp(entry.first)&&
        (entry.people===undefined||dict(entry.people,(date,k)=>playerID(k)&&stamp(date))))))return false
    const r=d.rack
    return obj(r)&&dict(r.hints,nat)&&Array.isArray(r.pair)&&r.pair.length===2&&
      r.pair.includes(34)&&r.pair.includes(38)&&ids(r.order)&&r.order.length>=12&&
      S.skins.slice(1,13).every((s,i)=>r.order[i]===s.key)&&
      r.order.length===new Set(r.order).size&&r.order.every(key=>S.skins.some(s=>s?.key===key))
  }
  // Match a frozen room against its own edition. Machines change position,
  // lights and timers during play but retain their original parts and keys.
  const templates=new WeakMap()
  function fits(model,initial){
    if(initial==null)return true
    if(Array.isArray(initial))return Array.isArray(model)&&(!initial.length||
      model.length===initial.length&&initial.every((part,i)=>fits(model[i],part)))
    if(obj(initial))return obj(model)&&Object.keys(initial).every(k=>fits(model[k],initial[k]))
    if(typeof initial==='number')return Number.isFinite(model)
    return typeof model===typeof initial
  }
  function checkRoom(level,image){
    if(!level||image?.version!==(level.version||1)||image.id!==level.id||!obj(image.model))return false
    const g=image.model
    if(g.done!==null||g.trial||g.level||!obj(g.map)||!obj(g.ball)||
       !['elapsed','marks','keys','turns','failures','split','items','warps'].every(k=>nat(g[k])))return false
    if(!templates.has(level))templates.set(level,S.photograph(S.createGame(level)).model)
    const base=templates.get(level),m=g.map,b=g.ball
    if(!fits(g,base)||m.w!==base.map.w||m.h!==base.map.h||
      !nat(b.skin)||!S.skins[b.skin]||b.x<0||b.y<0||b.x>m.w*32||b.y>m.h*32||
      (b.held!=null&&(!Object.hasOwn(S.axes,b.held.dir)||!nat(b.held.ticks))))return false
    if(!list(g.weights,w=>obj(w)&&['x','y','vx','vy','angle','age'].every(k=>Number.isFinite(w[k])))||
       !ids(g.ring)||g.kit!=null&&typeof g.kit!=='string')return false
    if(g.kit==='bomb'&&!m.items.some(v=>v.kind==='bomb'&&v.gone))return false
    if(g.bomb!=null&&(!obj(g.bomb)||g.kit!=='bomb'||!S.validBomb(g)))return false
    if(g.fromCheckpoint!==undefined&&typeof g.fromCheckpoint!=='boolean')return false
    for(const k of ['tiles','devices','hazards','items']){
      const a=base.map[k]
      if(m[k].length!==a.length||m[k].some((p,i)=>p.id!==a[i].id||p.kind!==a[i].kind||p.type!==a[i].type))return false
    }
    return true
  }
  Object.assign(S,{checkBook,checkRoom})
})()
