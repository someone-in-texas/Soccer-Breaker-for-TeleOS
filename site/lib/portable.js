// One Universal Saves 1 file owns the entire club. The two alternating
// keys remain the authoritative store in browsers and on older consoles.
(() => {
  'use strict'
  const S=globalThis.SB
  const names=['games.soccer-breaker.book.0','games.soccer-breaker.book.1']
  const preferences='games.soccer-breaker.preferences'
  function requireBook(ok){
    if(!ok)throw Error('Check this score book before using it')
  }
  const allowed=key=>typeof key==='string'&&/^[a-z0-9][a-z0-9.-]*$/.test(key)&&
    !['__proto__','constructor','prototype'].includes(key)
  function table(data,encode=v=>v){
    return Object.keys(data).sort().map(key=>{
      requireBook(allowed(key))
      return {key,value:encode(data[key])}
    })
  }
  function records(rows,decode=v=>v){
    const out={}
    let last=''
    for(const {key,value} of rows){
      requireBook(allowed(key)&&key>last)
      out[key]=decode(value)
      last=key
    }
    return out
  }
  // The original room simulator has different fields for each machine.
  // Bind its canonical snapshot to the frozen campaign, layout and map.
  function roomKey(level,index){
    const {w,h,tiles,devices,hazards,items}=S.createGame(level).map
    return [index,level.id,level.version||1,w,h,tiles.length,devices.length,hazards.length,items.length].join('/')
  }
  function frozen(image){
    return image==null?null:{...image,model:S.ordered(image.model)}
  }
  function thaw(image){
    if(!image)return null
    const model=JSON.parse(image.model)
    requireBook(image.model===S.ordered(model))
    return {...image,model}
  }
  function encodeTrip(t){
    const r=t.run
    return {...t,bests:table(t.bests||{}),run:r?{...r,layout:roomKey(S.main.rooms[r.index],r.index),
      snapshot:frozen(r.snapshot),checkpoint:frozen(r.checkpoint)}:null}
  }
  function decodeTrip(t){
    let run=null
    if(t.run){
      const {layout,...r}=t.run
      requireBook(layout===roomKey(S.main.rooms[r.index],r.index))
      run={...r,snapshot:thaw(r.snapshot),checkpoint:thaw(r.checkpoint)}
    }
    return {...t,bests:records(t.bests),run}
  }
  const arcade=(book,convert)=>({...book,bests:convert(book.bests)})
  function board(sheet,convert){
    return convert(sheet,stamp=>stamp.people?{...stamp,people:convert(stamp.people)}:stamp)
  }
  function linked(book){
    const ids=new Set(book.players.filter(Boolean).map(p=>p.id))
    for(const sheet of Object.values(book.boards))for(const stamp of Object.values(sheet)){
      for(const id of Object.keys(stamp.people||{}))requireBook(ids.has(id))
    }
    for(const sheet of Object.values(book.results)){
      const used=new Set()
      for(const row of sheet.rows){
        if(row.id===null)continue
        requireBook(!used.has(row.id)&&Number(row.id.slice(6))<=book.serial)
        used.add(row.id)
        if(ids.has(row.id))requireBook(book.players[row.slot]?.id===row.id)
      }
    }
    return ids
  }
  // Records survive a profile deletion. Retain the original attribution
  // separately, never as a live link to a later player in the same seat.
  function packBook(book){
    const {options,revision,players,cabinet,boards,orders,rack,results,...rest}=book
    requireBook(S.checkBook(book)&&Object.keys(orders).length===0)
    const ids=linked(book)
    return {...rest,
      players:players.map(p=>p&&({...p,trips:table(p.trips,encodeTrip),
        arcade:table(p.arcade,a=>arcade(a,table))})),
      cabinet:table(cabinet),boards:table(boards,b=>board(b,table)),
      rack:{...rack,hints:table(rack.hints)},
      results:table(results,b=>({...b,rows:b.rows.map(row=>row.id&&!ids.has(row.id)?
        {...row,id:null,retired:row.id}:row)}))}
  }
  function unpackBook(payload,options=S.defaults){
    const {players,cabinet,boards,rack,results,...rest}=payload
    const ids=new Set(players.filter(Boolean).map(p=>p.id))
    const book={...rest,options:S.copy(options),revision:0,orders:{},
      players:players.map(p=>p&&({...p,trips:records(p.trips,decodeTrip),
        arcade:records(p.arcade,a=>arcade(a,records))})),
      cabinet:records(cabinet),boards:records(boards,b=>board(b,records)),
      rack:{...rack,hints:records(rack.hints)},
      results:records(results,b=>({...b,rows:b.rows.map(({retired,...row})=>{
        if(retired!==undefined){
          requireBook(row.id===null&&!ids.has(retired))
          row.id=retired
        }else requireBook(row.id===null||ids.has(row.id))
        return row
      })}))}
    linked(book)
    // Re-run the existing strict backup and per-machine room decoder.
    const accepted=S.readCopy(S.backup({data:book},new Date(0)))
    requireBook(accepted&&S.ordered(packBook(accepted.book))===S.ordered(payload))
    return accepted.book
  }
  const file=payload=>({label:'Club score book',payload})
  function recoverBook(copies,keep=()=>{}){
    let chosen
    for(const [index,raw] of copies.entries()){
      if(raw===null)continue
      const parsed=S.readBook(raw)
      if(parsed?.newer)return {status:'unsupported'}
      if(!parsed)continue
      try{
        const next=S.readCopy(S.backup({data:parsed},new Date(0)))
        if(!next)continue
        const payload=packBook(next.book)
        unpackBook(payload)
        if(!chosen||chosen.revision<parsed.revision)
          chosen={index,payload,revision:parsed.revision,options:parsed.options}
      }catch{}
    }
    if(!chosen)return {status:'damaged'}
    keep(chosen.options)
    return {index:chosen.index,...file(chosen.payload)}
  }
  async function openScoreBook(){
    let previous
    const store=await S.openManaged({
      model:'shared',keys:[names],
      recover(copies){return recoverBook(copies,opts=>{previous=opts})},
      unpack(payload){return [JSON.stringify(unpackBook(payload)),null]},
      pack(copies,index){
        const data=JSON.parse(copies[index])
        return file(packBook(data))
      }
    })
    if(!store)return null
    let cached=''
    function preferenceCopy(value){
      if(!value||typeof value!=='object')return null
      const result=Object.fromEntries(Object.keys(S.defaults).filter(k=>Object.hasOwn(value,k)).map(k=>[k,value[k]]))
      return S.checkBook({...S.emptyBook(),options:result})?result:null
    }
    store.options=()=>{
      let saved
      try{
        cached=localStorage.getItem(preferences)||''
        if(cached)saved=preferenceCopy(JSON.parse(cached))
      }catch{}
      return saved||preferenceCopy(previous)||S.copy(S.defaults)
    }
    store.saveOptions=options=>{
      const raw=JSON.stringify(options)
      if(raw===cached)return
      try{
        localStorage.setItem(preferences,raw)
        cached=raw
      }catch{
        S.saveNotice('Your device settings could not be saved. Check free space on this computer.')
      }
    }
    store.occupied=()=>names.some(n=>store.getItem(n)!==null)
    return store
  }
  Object.assign(S,{roomKey,packBook,unpackBook,recoverBook,openScoreBook})
})()
