// One write replaces an entire ledger. Alternate two copies so a torn write
// never invalidates the other one. A second window cannot silently rewind it.
(() => {
  'use strict'
  const S=globalThis.SB
  const STORE='games.soccer-breaker.book.'
  const copy=v=>JSON.parse(JSON.stringify(v))
  const defaults={master:7,music:5,effects:9,cues:9,mute:false,mono:false,
    visuals:false,motion:false,contrast:false,large:false,rumble:1,rumbleChosen:false,plain:false,padOnly:false,threshold:6,keys:{}}
  function settings(saved){
    const opts={...copy(defaults),...saved}
    // Before 0.9.6 all books stored Off by default. Apply the new default
    // once. An explicit Off in this version survives reload and import.
    if(!Object.hasOwn(saved,'rumbleChosen')&&saved.rumble===0)opts.rumble=1
    return opts
  }
  function blank(){
    return {
      format:1,revision:0,serial:0,players:Array(12).fill(null),options:copy(defaults),
      cabinet:{},boards:{},orders:{},results:{},history:[],
      rack:{order:S.skins.slice(1,13).map(s=>s.key),pair:Math.random()<.5?[34,38]:[38,34],hints:{}},
      totals:{active:0,party:0,namedMatches:0,four:0,arcade:0}
    }
  }
  function read(raw){
    try{
      const data=JSON.parse(raw)
      if(data?.format>1)return {newer:true}
      if(!S.checkBook(data))return null
      // A rollback can understand the book but be too old for a paused
      // room. Protect both slots just as we do for a newer book format.
      for(const p of data.players)if(p)for(const trip of Object.values(p.trips)){
        const r=trip.run
        if(!r)continue
        const route=S.catalog.campaigns.find(c=>c.key===r.campaign)
        const level=route?.rooms[r.index]
        if(route&&r.edition>route.edition)return {newer:true}
        if(level?.id===r.room&&!updatePosition(level,r))return {newer:true}
      }
      return data
    }catch{return null}
  }
  const game='games.soccer-breaker'
  function backup(db,now=new Date()){
    return JSON.stringify({game,version:1,saved:now.toISOString(),book:db.data})
  }
  function updatePosition(level,run){
    const current=level.version||1
    let changed=false
    for(const key of ['snapshot','checkpoint']){
      const image=run[key]
      if(!Number.isSafeInteger(image?.version)||image.version<1||image.id!==level.id)continue
      if(image.version>current)return false
      if(image.version===current||!image.model?.map)continue
      // Keep the room, bank and retry count. A real interrupted attempt
      // without a suspended position still follows the normal retry rule.
      if(key==='snapshot')run.attempt=null
      run[key]=null
      changed=true
    }
    if(changed&&!run.snapshot&&!run.checkpoint)run.rebuilt=true
    return true
  }
  function readCopy(raw){
    try{
      const doc=JSON.parse(raw,(key,v)=>{
        if(key==='__proto__'||key==='constructor'||key==='prototype'||
          typeof v==='string'&&v.includes('<')||
          typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid value')
        return v
      })
      if(doc?.game!==game||doc.version!==1||typeof doc.saved!=='string'||
         !Number.isFinite(Date.parse(doc.saved))||!S.checkBook(doc.book))return null
      for(const p of doc.book.players){
        if(!p)continue
        for(const trip of Object.values(p.trips)){
          const r=trip.run
          if(!r)continue
          const route=S.catalog.campaigns.find(c=>c.key===r.campaign)
          const level=route?.rooms[r.index]
          if(!level||route.edition!==r.edition||level.id!==r.room)return null
          if(!updatePosition(level,r))return null
          for(const image of [r.snapshot,r.checkpoint]){
            if(image&&!S.checkRoom(level,image))return null
          }
        }
      }
      return doc
    }catch{return null}
  }
  function load(storage,db={}){
    const managed=storage?.checkpoint ? storage : null
    let data=blank(), saved=[null,null], good=-1, warning='',locked=false
    try{
      if(!storage)throw Error()
      saved=saved.map((_,i)=>storage.getItem(STORE+i))
      const books=saved.map(read)
      if(books.some(d=>d?.newer)){
        warning='This score book needs a newer copy of the game. Changes will last until you quit.'
        locked=true
      }else{
        for(let i=0;i<2;i++){
          const book=books[i]
          if(book&&(good<0||book.revision>data.revision)){good=i;data=book}
        }
        if(saved.some((v,i)=>v!==null&&!books[i])){
          if(good>=0)warning='We found a damaged score book and opened the last good copy.'
          else{locked=true;warning='The score book can’t be read. Nothing will be saved this time.'}
        }
      }
    }catch{warning='There’s no room to save here. You can play until you quit.';locked=true}
    data.options=settings(managed?managed.options():data.options)
    if(managed){
      if(locked)throw Error('Unreadable score book')
      managed.saveOptions(data.options)
    }
    Object.assign(db,{data,warning,locked,managed,dirty:good<0&&!managed})
    function write(book){
      if(db.locked||managed?.hasFailed(0))return false
      try{
        if(saved.some((prev,i)=>prev!==storage.getItem(STORE+i))){
          db.warning='Another window has changed the score book. Reopen the game to see its scores.'
          db.locked=true;return false
        }
        const next=good===0?1:0
        const revision=data.revision+1
        const raw=JSON.stringify({...book,revision})
        const check=read(raw)
        if(!check||check.newer)throw Error('invalid')
        storage.setItem(STORE+next,raw)
        managed?.saveOptions(book.options)
        if(storage.getItem(STORE+next)!==raw)throw Error('write')
        saved[next]=raw;good=next;db.dirty=false
        book.revision=revision
        return true
      }catch{
        if(book===data){
          db.warning='The game couldn’t save your progress. Keep this window open.'
          db.locked=true
        }
        return false
      }
    }
    function save(){
      db.dirty=true
      return write(data)
    }
    // The current store stays live until the new file has passed validation
    // and a read-back. Give the replacement the next local revision, even if
    // the portable copy was written much earlier on a different machine.
    function install(raw){
      if(managed)return false
      const incoming=readCopy(raw)
      if(!incoming)return false
      const next=incoming.book
      next.options=settings(next.options)
      if(!write(next))return false
      next.options=Object.assign(data.options,next.options)
      Object.assign(data,next)
      db.idle=0;db.warning=''
      return true
    }
    // A browser JSON copy has no TeleOS identity. Validate it before
    // touching the active book, then get native consent to archive the
    // departing club. Never append another club's scores to its history.
    async function installManaged(raw){
      if(!managed||db.locked||db.replacing||managed.waiting||
        globalThis.TeleOS?.fullscreen||document.fullscreenElement)return false
      const incoming=readCopy(raw)
      if(!incoming)return false
      let next
      try{next=S.unpackBook(S.packBook(incoming.book),data.options)}catch{return false}
      db.replacing=true
      try{
        if(db.dirty&&!save()||!await managed.flush(0))return false
        if(managed.waiting||globalThis.TeleOS?.fullscreen||document.fullscreenElement)return false
        if(managed.occupied()&&!await managed.erase(0))return false
        saved=[null,null];good=-1
        if(!write(next)||!await managed.flush(0)){
          db.locked=true
          db.warning='The copy was not confirmed. Keep your backup. Check Save History for the previous book.'
          return false
        }
        next.options=data.options
        Object.assign(data,next)
        db.idle=0;db.warning=''
        return true
      }finally{db.replacing=false}
    }
    function id(prefix){return prefix+(++data.serial)}
    function create(slot,name,icon=0,tint=0,ballIcon=null){
      const guest=slot<0
      if(!guest&&(slot>11||data.players[slot]))throw new Error('That seat is taken')
      const p={id:guest?null:id('player'),name,icon,tint,slot,ballIcon:data.rack.order.includes(ballIcon)?ballIcon:null,trips:{},earned:[],arcade:{},shirts:[],
        party:{matches:0,shirts:[],wins:[]}}
      if(!guest){data.players[slot]=p; save()}
      return p
    }
    function remove(p){
      if(!p?.id||data.players[p.slot]!==p)return
      for(const board of Object.values(data.boards)){
        for(const entry of Object.values(board)){
          if(entry.people)delete entry.people[p.id]
        }
      }
      data.players[p.slot]=null
      save()
    }
    const player=id=>data.players.find(p=>p?.id===id)
    function journey(p,route=S.main){
      return p.trips[route.key]??={practice:[],run:null}
    }
    function fresh(p,route=S.main){
      const r={campaign:route.key,edition:route.edition,owner:p.id,index:0,bank:0,time:0,failures:0,
        runID:id('visit'),attempt:null,snapshot:null,checkpoint:null,room:route.rooms[0].id,cleared:[]}
      journey(p,route).run=r
      if(p.id)save()
      return r
    }
    function mark(event,callback){
      if(data.history.includes(event))return false
      callback()
      data.history.push(event)
      if(data.history.length>64)data.history.splice(0,data.history.length-64)
      save()
      return true
    }
    function playTick(input){
      db.idle=input?0:(db.idle||0)+1
      if(db.idle>=3600)return
      data.totals.active++;db.dirty=true
      if(data.totals.active%3600===0){
        S.systemPatches?.(db)
        save()
      }
    }
    return Object.assign(db,{save,install,installManaged,id,create,remove,player,journey,fresh,mark,playTick})
  }
  function open(db){
    let storage
    try{storage=globalThis.localStorage}catch{}
    return load(storage,db)
  }
  function compare(a,b) {
    for(let i=0;i<a.sort.length;i++)if(a.sort[i]!==b.sort[i])return a.sort[i]-b.sort[i]
    return 0
  }
  function place(rows,row){return 1+rows.filter(r=>compare(r,row)<0).length}
  function post(db,board,p,result){
    const table=db.data.results[board.key]??={...board,rows:[]}
    const row={name:p.name,id:p.id,icon:p.icon,tint:p.tint,slot:p.slot,ballIcon:p.ballIcon,...result}
    const former=p.id&&table.rows.find(r=>r.id===p.id)
    if(former&&compare(former,row)<=0)return {row,place:place(table.rows,row),stored:false}
    if(former)table.rows.splice(table.rows.indexOf(former),1)
    table.rows.push(row)
    table.rows.sort(compare)
    const pos=place(table.rows,row)
    if(table.rows.length>10){
      const last=table.rows[9]
      // Keep named ties at tenth. Guest 1 can post the same one-round win
      // all evening, so keep at most ten anonymous entries on each sheet.
      const better=table.rows.filter(r=>!r.id&&compare(r,last)<0).length
      const tied=table.rows.filter(r=>!r.id&&!compare(r,last))
      const recent=new Set(tied.slice(better-10))
      table.rows=table.rows.filter(r=>compare(r,last)<0||!compare(r,last)&&(r.id||recent.has(r)))
    }
    return {row,place:pos,stored:table.rows.includes(row)}
  }
  function photograph(g){
    const {level,events,fx,hint,...model}=g
    return copy({version:level.version||1,id:level.id,model})
  }
  function restore(level,image){
    if(!S.checkRoom(level,image))return null
    const g={...copy(image.model),level,hint:level.hint,events:[],fx:[]}
    g.map.seam??=null
    Object.setPrototypeOf(g.map,S.Floor.prototype)
    return g
  }
  Object.assign(S,{load,open,backup,readCopy,post,compare,place,defaults,copy,photograph,restore,
    readBook:read,emptyBook:blank})
})()
