(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {button,panel,box,esc,key,strip,grid,num,timer,pad}=U
  const names=['Campaign','Arcade','Party']
  const marks={turns:'Turns',time:'Time',points:'Points',locks:'Moves',rings:'Rings',misses:'Wrong notes'}
  // Keep the index in the same order as the cabinet, even if someone
  // started in Sound or played the last card first.
  function sections(mode){
    const all=Object.values(S.db.data.results).filter(b=>b.mode===mode)
    const groups=[],left=new Set(all)
    function divide(title,entries,limit,drawer){
      for(let i=0;i<entries.length;i+=limit){
        const sheets=entries.slice(i,i+limit)
        for(const s of sheets)left.delete(s.book)
        groups.push({title,sheets,drawer})
      }
    }
    if(mode==='arcade'){
      for(const d of S.cabinetSet.drawers){
        const sheets=[]
        for(const c of d.cards){
          const book=S.db.data.results[c.key+'.v'+c.edition]
          if(book&&left.has(book))sheets.push({book,card:c})
        }
        divide(d.name,sheets,12,d)
      }
    }
    if(mode==='party'){
      for(const game of Object.keys(S.partyGames)){
        const sheets=all.filter(b=>b.game===game)
          .sort((a,b)=>String(a.title).localeCompare(b.title)||String(a.detail).localeCompare(b.detail))
        divide(S.partyGames[game].title,sheets.map(book=>({book})),4)
      }
    }
    divide('Record sheets',[...left].map(book=>({book})),4)
    return groups
  }
  function printIndex(mode,groups,n,selected,open,back){
    const {title,sheets,drawer}=groups[n]
    const shift=by=>printIndex(mode,groups,(n+groups.length+by)%groups.length,0,open,back)
    S.desktop('Records')
    const contents=()=>sheets.map(({book,card})=>button(card?
      '<span class="sheet-number" style="background:'+drawer.color+'">'+pad(card.number)+'</span>'+esc(card.title):
      '<b>'+esc(book.title)+'</b>'+(book.detail?'<small>'+esc(book.detail)+'</small>':''),
      ()=>open(book.key),'btn sheet-link')).join('')
    panel('sheets',()=>box('Record Index  /  '+title,
      '<div class="sheet-list '+(drawer?'by-card':'by-game')+'">'+contents()+'</div>'+
      '<div class="actions">'+(groups.length>1?button('Previous',()=>shift(-1))+button('Next',()=>shift(1)):'')+
      button('Back',back)+'</div>',(n+1)+' / '+groups.length),{
      back,index:selected,focus:i=>{
        const note=sheets[i]?'See the scores for '+esc(sheets[i].card?.title||sheets[i].book.title)+'.':
          i===U.nodes.length-1?'Return to Records.':i===sheets.length?'Previous page of scores.':'Next page of scores.'
        strip(note,...(groups.length>1?[key('Q')+' '+key('E')+(mode==='arcade'?' Drawer':' Page')]:[]),key('Esc')+' Back')
      },key(a){
        if(groups.length>1&&(a==='lb'||a==='rb')){shift(a==='lb'?-1:1);return true}
        return grid(a)
      }
    })
  }
  function records(back=()=>S.options(6),mode='campaign',which=0,page=0,focus){
    const groups=sections(mode),books=groups.flatMap(g=>g.sheets.map(s=>s.book))
    const i=typeof which==='string'?Math.max(0,books.findIndex(b=>b.key===which)):which
    const book=books[i],list=book?.rows||[],unit=book?.unit
    const party=mode==='party',goals=party&&book?.game==='ground'
    const turns=unit==='time'||unit==='rings'
    const more=books.length>1,totalPages=Math.ceil(list.length/6)
    const change=(by,idx)=>records(back,mode,(i+by+books.length)%books.length,0,idx)
    const index=()=>{
      const n=groups.findIndex(g=>g.sheets.some(s=>s.book===book))
      const selected=groups[n].sheets.findIndex(s=>s.book===book)
      printIndex(mode,groups,n,selected,k=>records(back,mode,k,0,3),()=>records(back,mode,i,page,3))
    }
    const row=r=>{
      const score=party?r.label:unit==='time'?timer(r.time):num(r.score??0)
      const tie=goals?num(r.goals??0):turns?num(r.turns??0):timer(r.time??0)
      return '<tr><td>'+S.place(list,r)+'</td><td>'+S.identity(r)+'</td><td>'+esc(score)+'</td><td>'+tie+'</td></tr>'
    }
    S.desktop('Records')
    const table='<table class="results"><thead><tr><th>Place</th><th>Player</th><th>'+
      (party?'Trophies':marks[unit]||'Score')+'</th><th>'+(goals?'Goals':turns?'Turns':'Time')+'</th></tr></thead><tbody>'+
      list.slice(page*6,page*6+6).map(row).join('')+'</tbody></table>'
    const active=names.findIndex(s=>s.toLowerCase()===mode)
    const sheets=()=>more?button('Index…',index):''
    const buttons=()=>names.map((s,j)=>button(s,()=>records(back,s.toLowerCase()),'btn'+(active===j?' chosen':''))).join('')
    const title=esc(book?.title||'Open for entries')
    const empty=mode==='campaign'?'Finish a full run to put your name on this sheet.':
      mode==='arcade'?'Finish an Arcade card to set the first record.':'Finish a Party match to put the first scores on the board.'
    const tie=turns?'Fewer turns win a tie.':party?'Each trophy is a round won.':'The faster time wins a tie.'
    const hints=[...names.map((s,j)=>j===active?(book?esc(book.detail)||tie:empty):'See '+s+' records.'),
      ...(more?['Find a record sheet.','Previous record sheet.','Next record sheet.']:[]),
      ...(totalPages>1?['Show more scores on this sheet.']:[]),'See the club’s patches.','Leave Records.']
    panel('records',()=>box('Records','<div class="row">'+buttons()+sheets()+
      '</div><div class="paper ledger"><h1>'+title+'</h1>'+(book?table:'<p>'+empty+'</p>')+
      '</div><div class="actions">'+(more?button('Previous',()=>change(-1,4))+button('Next',()=>change(1,5)):'')+
      (totalPages>1?button('More scores  '+(page+1)+' / '+totalPages,()=>records(back,mode,i,(page+1)%totalPages,more?6:3)):'')+
      button('Patch Board',()=>S.casebook(()=>records(back,mode,i,page)))+button('Back',back)+'</div>',
      book?(i+1)+' / '+books.length:''),{
      back,index:focus??active,focus:j=>strip(hints[j],...(more?[key('Q')+' '+key('E')+' Sheet']:[]),key('Esc')+' Back'),key(a){
        if(more&&(a==='lb'||a==='rb')){change(a==='lb'?-1:1);return true}
        if(more&&a==='x'){index();return true}
        return grid(a)
      }
    })
  }
  S.records=records
})()
