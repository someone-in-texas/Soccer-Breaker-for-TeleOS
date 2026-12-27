// Explicit file copies let a browser game and a TeleOS cartridge exchange
// the entire local score book. Neither store follows the other afterward.
(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {button,box,panel,grid,key,strip,esc,$}=U
  const size=book=>book.players.filter(Boolean).length
  const details=book=>{
    const used=size(book),n=Object.keys(book.results).length
    return used+' player file'+(used===1?'':'s')+' and '+n+' record sheet'+(n===1?'':'s')
  }
  function backups(back,apply){
    const managed=S.db.managed
    const show=index=>{
      S.desktop('Player Files')
      const redraw=i=>()=>show(i)
      const tell=s=>strip(s,key('Esc')+' Back')
      const allow=source=>{
        if(window.TeleOS?.fullscreen||document.fullscreenElement){tell('Leave full screen to save or load a copy.');return false}
        if(source!=='desk'){
          tell('Press Enter or click to save or load a copy.')
          return false
        }
        return true
      }
      const save=source=>{
        if(!allow(source))return
        const date=new Date(),day=date.getFullYear()+'-'+U.pad(date.getMonth()+1)+'-'+U.pad(date.getDate())
        const a=document.createElement('a')
        a.download='soccer-breaker-book-'+day+'.json'
        const book=managed?{...S.db.data,options:S.defaults}:S.db.data
        a.href=URL.createObjectURL(new Blob([S.backup({data:book},date)],{type:'application/json'}))
        a.hidden=true
        document.body.appendChild(a);a.click();a.remove()
        setTimeout(()=>URL.revokeObjectURL(a.href),30000)
        tell('Save another copy after your next game to bring it up to date.')
      }
      const load=source=>{
        if(!allow(source))return
        if(S.db.locked)return S.message('Can’t replace the score book',esc(S.db.warning),redraw(1))
        const input=$('copy-source')
        input.value='';input.click()
      }
      panel('backups',()=>box('Backups','<div class="paper"><h1>Score Book</h1>'+
        '<p>You have '+details(S.db.data)+'.</p>'+
        (managed?'<p>Use TeleOS Settings → Save Data to move your whole club. Keep your backups private.</p>'+
          '<p>These older JSON copies also work in a browser. Loading one replaces every player and record. Device settings stay here.</p>':
          '<p>A copy includes every player file, the Ball Rack, Patch Board, Arcade cards, records and settings. Loading a copy replaces the entire score book here.</p>'+
          '<p>On the other machine, choose All Options → Player Files → Backups.</p>')+'</div>'+
        '<input type="file" id="copy-source" accept=".json,application/json" hidden aria-label="Choose a score book">'+
        '<div class="actions">'+button('Save a Copy…',save,'btn','data-teleos-windowed')+
        button('Load a Copy…',load,'btn','data-teleos-windowed')+button('Back',back)+'</div>'),{
        back,index,key:grid
      })
      tell(window.TeleOS?.fullscreen?'Leave full screen to save or load a copy.':'Press Enter or click to save or load a copy.')
      const input=$('copy-source')
      input.onchange=async()=>{
        const file=input.files[0]
        if(!file||!allow('desk'))return
        let raw,copy
        try{
          if(file.size<=5*1024*1024){
            raw=await file.text()
            copy=S.readCopy(raw)
          }
        }catch{}
        if(!input.isConnected||!allow('desk'))return
        if(!copy)return S.message('Can’t read this copy',
          'Choose a score book saved by this version of Soccer Breaker. Your files are still here.',redraw(1))
        const date=new Date(copy.saved).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'})
        S.confirm('Replace the whole score book?',
          'The copy from '+esc(date)+' has '+details(copy.book)+'.</p><p>It will replace every player’s progress, the club’s collection and records'+
            (managed?'. TeleOS will ask before moving an existing book to Save History. Device settings stay here.':' and settings here.')+
            ' To keep the current book, choose Cancel, then Save a Copy.',
          'Replace Score Book',async()=>{
            const loaded=managed?await S.db.installManaged(raw):S.db.install(raw)
            if(!loaded)return S.message('Score book not replaced',
              esc(S.db.warning||'The copy was cancelled or could not be loaded. Your score book is unchanged.'),redraw(1))
            Object.assign(S.app,{game:null,player:null,run:null,ticket:null,skin:1})
            apply()
            S.message('Score book loaded','You have '+details(S.db.data)+'.',back)
          },redraw(1),true)
      }
    }
    show(0)
  }
  window.addEventListener('teleos:fullscreenchange',()=>{
    if(U.view==='backups')strip(window.TeleOS?.fullscreen?'Leave full screen to save or load a copy.':
      'Press Enter or click to save or load a copy.',key('Esc')+' Back')
  })
  S.backups=backups
})()
