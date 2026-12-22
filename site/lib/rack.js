(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui,db=S.db
  const {panel,box,button,grid,strip,key,$}=U
  function drawSkin(el,id){
    if(!el)return
    el.dataset.skin=id
    const c=el.getContext('2d'),tile=S.sample(id)
    c.clearRect(0,0,el.width,el.height)
    if(!tile){
      requestAnimationFrame(()=>{if(el.isConnected&&+el.dataset.skin===id)drawSkin(el,id)})
      return
    }
    c.imageSmoothingQuality='high'
    c.drawImage(tile,0,0,el.width,el.height)
  }
  function rack(id,choose,back){
    S.desktop('Ball Rack')
    const {cols,rows,cells}=S.tray(db)
    const {order,hints}=db.data.rack
    const mystery=S.skins.slice(13).find(v=>!order.includes(v.key))
    const side=Math.floor(Math.min(117,503/rows))
    function update(i){
      const skin=cells[i]?.skin
      if(i>=cells.length){strip('Keep your current ball.',key('Esc')+' Back');return}
      strip(skin?'Pick any ball you like. They all bounce the same.':'Choose the mystery ball for a clue.',key('Enter')+(skin?' Choose':' Clue'),key('Esc')+' Back')
      $('brand').innerHTML=skin?'<canvas id="big" width="224" height="224"></canvas>':'<span>?</span>'
      if(skin)drawSkin($('big'),skin.id)
      $('brand-name').textContent=skin?.name||'What’s next?'
      $('finish').textContent=skin?.look||'Pick the ? for a clue.'
      $('clue').textContent=skin?S.condition(db,skin):'Try it three times for the answer.'
    }
    function hint(){
      const n=hints[mystery.key]=(hints[mystery.key]||0)+1
      $('clue').textContent=S.condition(db,mystery,n>=3)
      db.save()
    }
    panel('rack',()=>box('Ball Rack','<div class="row rack">'+
      '<div class="felt inset"><div class="tray" style="grid-template:repeat('+rows+','+side+'px)/repeat('+cols+','+side+'px)">'+
      cells.map(({x,y,skin})=>button(skin?'<canvas width="128" height="128" data-ball="'+skin.id+'"></canvas>':'?',
        skin?src=>choose(skin.id,src):hint,'well','style="grid-area:'+(y+1)+'/'+(x+1)+'" aria-label="'+(skin?.name||'Mystery ball')+'"')).join('')+
      '</div></div><div class="rack-side"><div class="paper preview"><div id="brand"></div><h1 id="brand-name"></h1><div id="finish"></div>'+
      '<p id="clue"></p></div>'+button('Back',()=>back())+'</div></div>'),
      {back:()=>back(),key:grid,index:Math.max(0,cells.findIndex(c=>c.skin?.id===id)),focus:update})
    for(const canvas of U.front.querySelectorAll('[data-ball]'))drawSkin(canvas,+canvas.dataset.ball)
  }
  function ribbon(news,back){
    if(!news.patches.length&&!news.balls.length)return ''
    const ids=news.balls
    const balls=ids.map(id=>'<div><canvas width="80" height="80" data-award="'+id+'"></canvas>'+S.skins[id].name+'</div>').join('')
    const patches=news.patches
    requestAnimationFrame(()=>{
      for(const canvas of U.front.querySelectorAll('[data-award]'))drawSkin(canvas,+canvas.dataset.award)
    })
    return '<div class="ribbon inset">'+(balls?'<b>New ball'+(ids.length>1?'s':'')+'!</b>'+balls:'')+
      (patches.length&&S.casebook?button(S.badge('patch')+' '+(patches.length>1?patches.length+' new patches':'New patch'),()=>S.casebook(back,patches[0],patches),'btn opt'):'')+'</div>'
  }
  Object.assign(S,{drawSkin,rack,ribbon})
})()
