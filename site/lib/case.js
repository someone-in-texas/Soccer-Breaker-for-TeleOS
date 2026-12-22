(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,db=S.db
  const {panel,button,box,grid,strip,key,esc,pad,num,timer,$}=U
  const sheets=[
    ['cloth',[1,4,3,6,8,9]],['club',[14,15,29,24,45,42]],
    ['prizes',[2,5,7,10,11,12,13,16,17,18,19,20]],
    ['match',[21,22,23,25,26,27,28,30,31,32,33,34]],
    ['team',[35,36,37,38,39,40,41,43,44,46,47,48]]]
  const boards=S.catalog.boards
  const board=boards[0]
  const award=patch=>db.data.boards[board.key]?.[patch.key]
  const day=d=>new Date(d.date+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})
  function stitch(id,show,turn=false){
    if(!show)return '<span class="reverse">'+pad(id)+'</span>'
    const [name,cells]=sheets.find(([,ids])=>ids.includes(id)),i=cells.indexOf(id)
    const cols=cells.length===6?3:4,rows=cells.length/cols
    return '<span class="thread'+(turn?' turn':'')+'" style="background-image:url(art/'+name+'.png);background-size:'+(cols*100)+'% '+(rows*100)+'%;background-position:'+(i%cols/(cols-1)*100)+'% '+(Math.floor(i/cols)/(rows-1)*100)+'%"></span>'
  }
  function counter(patch,p){
    const t=db.data.totals, n=patch.id
    if(n===41||n===42)return Math.floor(t.active/216000)+' h '+Math.floor(t.active/3600%60)+' min played'
    const progress=(v,target,s)=>num(Math.min(v,target))+' of '+target+' '+s
    if(n===43||n===44)return progress(t.party,n===43?10:100,'matches played')
    if(n===46)return progress(t.arcade,250,'cards finished')
    if(n===47)return progress(S.cabinet(db).open.length,96,'cards open')
    if(!p)return ''
    if([20,22,35].includes(n))return progress(Object.keys(S.arcadeMark(p).bests).length,{20:48,22:96,35:25}[n],'different cards')
    if(n===36)return progress(p.party.matches,8,'matches played')
    if(n===38)return progress(p.shirts.length,6,'different balls')
    if(n===39)return progress(p.party.shirts.filter(k=>S.skins.slice(1,13).some(s=>s.key===k)).length,12,'colors worn')
    if(n===33||n===40)return progress(p.earned.length,n===33?4:16,'balls earned')
    if(n===34)return progress(S.firstFive(p),5,'milestones')
    if(n===37)return progress(S.secretCount(p),3,'secret balls')
    return ''
  }
  function casebook(back=()=>S.options(),first=1,newIDs=[],filter=0,person=S.app.player?.id?S.app.player:null){
    const p=person&&db.player(person.id)
    const earned=q=>q.shared?!!award(q):!!award(q)?.people?.[p?.id]
    const group=board.patches.filter(q=>!p||!filter||(filter===1?!q.shared&&earned(q):!earned(q)))
    const index=Math.max(0,group.findIndex(q=>q.id===first))
    const start=Math.floor(index/24)*24,visible=group.slice(start,start+24)
    const pages=Math.ceil(group.length/24)
    const move=d=>casebook(back,group[(start+24*d+pages*24)%(pages*24)]?.id||1,[],filter,p)
    const toggle=()=>casebook(back,first,[],(filter+1)%3,p)
    const change=()=>S.profiles('Patch Board',who=>casebook(back,first,[],0,who),()=>casebook(back,first,[],filter,p),{guest:false})
    S.desktop('Patch Board')
    S.audio.theme(31)
    let earnerPage=0,selected=-1
    const actions=[...(pages>1?['Previous page of patches.','Next page of patches.']:[]),
      ...(p?[['Show your patches.','Show patches still to earn.','Show all patches.'][filter]]:[]),
      'Check another player’s patches.','Leave the Patch Board.']
    function update(i){
      const q=visible[i]
      strip(q?'Pick a patch to see how to earn it.':actions[i-visible.length],
        ...(pages>1?[key('Q')+' '+key('E')+' Page']:[]),...(p?[key('X','X')+' Filter']:[]),key('Esc')+' Back')
      if(!q)return
      if(selected!==i){earnerPage=0;selected=i}
      const a=award(q)
      const group=q.id<=12?'Campaign':q.id<=22?'Arcade':q.id<=32?'Party':q.id<=40?'Collection':'This console'
      const rows=Object.entries(a?.people||{}).filter(([k])=>db.player(k)).sort((a,b)=>a[1].instant-b[1].instant)
      const max=Math.max(1,Math.ceil(rows.length/3))
      earnerPage%=max
      const people=rows.slice(earnerPage*3,earnerPage*3+3).map(([pid,when])=>'<div class="earner">'+
          S.identity(db.player(pid))+'<time>'+day(when)+'</time></div>').join('')
      const pageNote=max>1?'<div class="tiny page-note">'+(earnerPage+1)+' / '+max+' &nbsp; Pick this patch for more names.</div>':''
      const who=a?q.shared?'<p>This console &nbsp; '+day(a.first)+'</p>':people||'<p>First earned '+day(a.first)+'</p>':'<p>Still to earn</p>'
      $('label').innerHTML='<div class="patch-head">'+stitch(q.id,!!a)+'<div><b>'+group+' &nbsp; '+pad(q.id)+'</b><h1>'+
        (a?esc(q.name):'Patch '+pad(q.id))+'</h1></div></div><div class="criteria">'+esc(q.goal)+'</div><div class="tally">'+
        counter(q,p)+'</div><div class="earners">'+who+'</div>'+pageNote
    }
    panel('case',()=>box('Patch Board','<div class="case"><div class="felt inset"><div class="badges">'+
      visible.map((q,i)=>button(stitch(q.id,!!award(q),newIDs.includes(q.id)),()=>{earnerPage++;update(i)},'medallion',
        'aria-label="'+esc('Patch '+q.id+'. '+q.goal)+'"')).join('')+
      (!visible.length?'<div>'+(filter===1?'No patches yet.':'You’ve got the lot!')+'</div>':'')+
      '</div></div><div class="paper label" id="label">'+
      (visible.length?'':'<h1>'+esc(p.name)+'</h1><p>'+(filter===1?'Pick Mine again to see what’s still to earn.':
        'You’ve earned every player patch. The club has the rest.')+'</p>')+'</div></div><div class="actions">'+
      (pages>1?button('Previous',()=>move(-1))+button('Next',()=>move(1)):'')+
      (p?button(['All patches','Mine','Still to earn'][filter],toggle):'')+
      button(p?esc(p.name):'Pick a File',change)+button('Back',()=>back())+'</div>',(start/24+1)+' / '+Math.max(1,pages)),{
      index:index-start,back:()=>back(),focus:update,
      key(a){
        if(pages>1&&(a==='lb'||a==='rb')){move(a==='lb'?-1:1);return true}
        if(a==='x'&&p){toggle();return true}
        return grid(a)
      }
    })
  }
  Object.assign(S,{casebook,stitch})
})()
