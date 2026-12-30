(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {panel,box,button,esc,strip,key,grid,$}=U
  // The IDs on old score sheets stay put even when the swatches move.
  const colors=['#b82423','#0648bd','#077257','#911d81','#8530cc','#a74604','#11728d','#514432','#27304f','#367913','#9e2a48','#494969',
    '#ff4923','#ff9120','#ffd52e','#9ada28','#23c34e','#2cbaf6','#080911','#888991']
  const palette=[0,12,5,13,14,15,9,16,2,6,17,1,8,4,3,10,18,19]
  const names=['Red','Royal blue','Emerald','Magenta','Violet','Rust','Teal','Walnut','Navy','Grass','Raspberry','Slate',
    'Vermilion','Orange','Yellow','Lime','Kelly green','Sky blue','Black','Gray']
  const titles=['Lightning','Floppy disk','Goal','Flag','Plus','Key','Arrow','Diamond','Ring','Cup','Steps','Star',
    'Music note','Crown','Door','Clock','Pine tree','Rocket']
  // Solid 16 by 16 pixel shapes. The same identity appears on the score sheet.
  const symbols=[
    'M8 1H14L9 7H13L4 16L6 10H2Z',
    'M1 1H12L15 4V15H1ZM4 1V7H12V1ZM3 10V15H13V10ZM9 2H11V6H9Z',
    'M1 3H15V6H13V14H3V6H1ZM5 6V12H11V6Z',
    'M1 2H3V14H1ZM3 2H14V9H3ZM3 2V5H6V2ZM6 5V8H9V5ZM9 2V5H12V2Z',
    'M6 1H10V5H15V10H10V15H6V10H1V5H6Z',
    'M2 1H9V3H14V10H12V14H8V10H1V3H2ZM4 4V7H7V4Z',
    'M1 6H6V1H10V6H15L8 15Z',
    'M8 0L16 8L8 16L0 8ZM8 5L5 8L8 11L11 8Z',
    'M3 1H13V3H15V13H13V15H3V13H1V3H3ZM5 5V11H11V5Z',
    'M2 3H7V1H9V3H14V9H9V11H13V15H3V11H7V9H2Z',
    'M1 13V4H5V13ZM6 13V2H10V13ZM11 13V7H15V13Z',
    'M8 0L10 5H16L11 9L13 15L8 12L3 15L5 9L0 5H6Z',
    'M6 3L15 1V12H14V14H10V13H9V10H10V9H13V5L8 6V13H7V15H3V14H2V11H3V10H6Z',
    'M1 3L5 7L8 1L11 7L15 3L13 12H3ZM3 13H13V15H3Z',
    'M2 1H14V15H2ZM4 3V13H12V3ZM8 7H11V9H8Z',
    'M4 1H12V2H14V4H15V12H14V14H12V15H4V14H2V12H1V4H2V2H4ZM7 3V9H12V7H9V3Z',
    'M8 0L13 6H11L15 12H10V15H6V12H1L5 6H3Z',
    'M6 4L8 1L10 4V8L14 12V14L10 12H6L2 14V12L6 8ZM7 5V7H9V5ZM7 13H9V16H7Z'
  ]
  function icon(p){
    const skin=p.ballIcon&&S.skins.find(s=>s?.key===p.ballIcon)
    if(skin&&S.db.data.rack.order.includes(skin.key)){
      const {file,x,y,d,w,h}=S.sheetFrame(skin.id)
      return '<span class="avatar ball-portrait" aria-hidden="true" style="background-image:url(art/'+file+'.png);background-size:'+
        (w*100/d)+'% '+(h*100/d)+'%;background-position:'+(x*100/(w-d))+'% '+(y*100/(h-d))+'%"></span>'
    }
    const ink=[13,14,15,16,17].includes(p.tint)?'#121538':'white'
    return '<span class="avatar" style="background:'+colors[p.tint%colors.length]+'"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="'+ink+'" fill-rule="evenodd" d="'+symbols[p.icon%symbols.length]+'"/></svg></span>'
  }
  const identity=p=>icon(p)+'<span class="name">'+esc(p.name)+'</span>'
  function chooseIcon(draft,back){
    const list=S.db.data.rack.order.map(k=>S.skins.find(v=>v?.key===k))
    const pageSize=12,pages=Math.ceil(list.length/pageSize)
    let current=Math.max(0,list.findIndex(v=>v.key===draft.ballIcon))
    let symbol=draft.icon
    function show(balls,onTab=false){
      const page=Math.floor(current/pageSize)
      const entries=balls?list.slice(page*pageSize,(page+1)*pageSize).map(s=>({ballIcon:s.key,title:s.name})):
        titles.map((title,i)=>({icon:i,tint:draft.tint,title}))
      const turn=d=>{
        if(!balls||pages===1){show(!balls);return}
        current=((page+d+pages)%pages)*pageSize;show(true)
      }
      const pick=pic=>{
        if(pic.ballIcon)draft.ballIcon=pic.ballIcon
        else{draft.icon=pic.icon;draft.ballIcon=null}
        back()
      }
      const active=()=>2+(balls?current%pageSize:symbol)
      const update=i=>{
        const item=entries[(i<2?active():i)-2]
        const note=i<2?'Left and Right switch tabs. Down goes to the icons.':
          i===U.nodes.length-1?'Keep your current icon.':
          !item?(i===entries.length+2?'Show the previous page of balls.':'Show the next page of balls.'):
          balls?'Choose a ball for your name card.':'Go up to switch between Symbols and Balls.'
        strip(note,...(paging?[key('Q')+' '+key('E')+' Page']:[]),key('Enter')+' '+(i<2?'Browse':'Choose'),key('Esc')+' Cancel')
        if(!item)return
        if(i>=2){
          if(balls)current=i-2+page*pageSize
          else symbol=i-2
        }
        $('portrait').innerHTML=icon(item)+'<h1>'+esc(item.title)+'</h1>'+
          '<p>'+(balls?'Ball icons keep their own colors.':'Pick a color back in your file.')+'</p>'
      }
      const paging=balls&&pages>1
      const title=balls?'Balls'+(paging?'   '+(page+1)+' / '+pages:''):'Symbols'
      panel('portraits',()=>box('Change icon','<div class="row icon-tabs">'+
        button('Symbols',()=>show(false),'btn'+(balls?'':' chosen'))+
        button('Balls',()=>show(true),'btn'+(balls?' chosen':''))+'</div>'+
        '<div class="icons"><div class="inset stamps '+(balls?'rounds':'')+'">'+
        entries.map(q=>button(icon(q),()=>pick(q),'stamp','aria-label="'+esc(q.title)+'"')).join('')+
        '</div><div id="portrait" class="paper" aria-live="polite"></div></div><div class="actions">'+
        (paging?button('Previous',()=>turn(-1))+button('Next',()=>turn(1)):'')+
        button('Cancel',back)+'</div>',title),{
        back,focus:update,index:onTab?Number(balls):active(),
        key(a){
          if(a==='lb'||a==='rb'){turn(a==='lb'?-1:1);return true}
          if(a==='x'){show(!balls);return true}
          const i=U.index,cols=balls?4:6
          if(i<2){
            if(a==='left'||a==='right'){show(a==='right',true);return true}
            if(a==='down'){U.select(active());return true}
            if(a==='up')return true
          }
          if(i>=2&&i<2+cols&&a==='up'){U.select(Number(balls));return true}
          if(i>=2&&i<2+entries.length){
            if(!balls&&a==='right'&&(i-1)%cols===0){show(true);return true}
            if(balls&&a==='left'&&(i-2)%cols===0){show(false);return true}
          }
          return grid(a)
        }
      })
    }
    show(!!draft.ballIcon)
  }
  function chooseTint(draft,back){
    if(draft.ballIcon)return
    const initial=palette.indexOf(draft.tint)
    let at=initial>=0?initial:(draft.tint===7?2:17)
    function update(i){
      at=S.clamp(i,0,palette.length-1)
      const tint=palette[at],slider=$('rainbow')
      slider.value=at
      slider.setAttribute('aria-valuetext',names[tint])
      $('color-sample').innerHTML=icon({...draft,tint})+'<b>'+esc(names[tint])+'</b>'
      $('grip').style.left=((at+.5)/palette.length*100)+'%'
    }
    const accept=()=>{draft.tint=palette[at];back()}
    panel('swatches',()=>box('Change color','<div class="palette"><div class="paper" id="color-sample"></div>'+
      '<div class="palette-track inset">'+palette.map(id=>'<i style="background:'+colors[id]+'"></i>').join('')+
      '<span id="grip"></span><input '+U.choice(accept)+' type="range" min="0" max="'+(palette.length-1)+'" step="1" id="rainbow" aria-label="Icon color"></div>'+
      '<div class="actions">'+button('OK',accept)+button('Cancel',back)+'</div></div>'),{
      back,key(a){
        if(a==='lb'||a==='rb'||U.index===0&&(a==='left'||a==='right')){
          update(at+(a==='left'||a==='lb'?-1:1))
          return true
        }
        return grid(a)
      },focus:i=>strip(i===0?'Use Left and Right to change the color.':i===1?'Keep this color.':'Keep your original color.',
        key('Enter')+' Choose',key('Esc')+' Cancel')
    })
    const blocked=()=>U.suspended||U.capture&&U.capture.device!=='desk'
    $('rainbow').onpointerdown=e=>{if(blocked()||e.pointerType==='touch')e.preventDefault()}
    $('rainbow').oninput=e=>{
      if(blocked()){update(at);return}
      update(+e.target.value)
      U.select(0,true)
    }
    update(at)
  }
  Object.assign(S,{icon,identity,chooseIcon,chooseTint})
})()
