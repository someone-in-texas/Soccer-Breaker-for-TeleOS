(() => {
  'use strict'
  const S=globalThis.SB, $=id=>document.getElementById(id)
  const field=$('field'), ctx=field.getContext('2d',{alpha:false}),front=$('front')
  const ui={field,ctx,front,buttons:[],index:0,view:'',controller:'desk',suspended:false,clock:0}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const pad=(v,n=2)=>String(v).padStart(n,'0')
  const num=v=>v.toLocaleString('en-US')
  const timer=t=>pad(Math.floor(t/3600))+':'+pad(Math.floor(t/60)%60)+'.'+pad(Math.floor(t%60*100/60))
  const padNames={Enter:'A',Esc:'B',Q:'L',E:'R',M:'Y',F1:'View'}
  const key=(v,alt=padNames[v])=>'<kbd'+(alt?' data-pad="'+esc(alt)+'" data-desk="'+esc(v)+'"':'')+'>'+esc(v)+'</kbd>'
  function prompts(){
    const label=ui.lastDevice?.startsWith('pad')?'pad':'desk'
    for(const el of $('strip').querySelectorAll('kbd[data-pad]')){
      if(el.textContent!==el.dataset[label])el.textContent=el.dataset[label]
    }
  }
  function resize(){
    const scale=Math.min(innerWidth/1440,innerHeight/810)
    $('screen').style.transform='scale('+scale+')'
    // Keep a scrolling court on the display pixel grid. Above 2x use
    // integer upscaling so a 4K panel doesn't need a 4K draw every tick.
    const pixels=Math.max(.25,scale*devicePixelRatio)
    ui.courtScale=pixels/Math.ceil(pixels/2)
  }
  function fitField(density=1){
    if(ui.density!==density){
      ui.density=density
      field.width=Math.round(S.W*density);field.height=Math.round(S.H*density)
      ctx.setTransform(density,0,0,density,0,0)
    }
    return density
  }
  function setText(id,s){
    const el=$(id)
    if(el.textContent!==s)el.textContent=s
  }
  function fitNames(selector){
    for(const el of front.querySelectorAll(selector)){
      if(el.scrollWidth>el.clientWidth){
        const size=parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize=Math.max(18,Math.floor(size*el.clientWidth/el.scrollWidth))+'px'
      }
    }
  }
  function heading(mode,title,readout=''){
    setText('mode',mode);setText('caption',title)
    if(ui.lastHeader!==readout){$('readout').innerHTML=readout;ui.lastHeader=readout}
  }
  function strip(...cells){
    if(ui.lastCells?.length===cells.length&&cells.every((cell,i)=>cell===ui.lastCells[i]))return
    const footer=$('strip')
    while(footer.children.length>cells.length)footer.lastChild.remove()
    cells.forEach((s,i)=>{
      if(!footer.children[i])footer.append(document.createElement('div'))
      if(ui.lastCells?.[i]!==s){
        const el=footer.children[i];el.innerHTML=s
        el.classList.toggle('long',el.textContent.length>56)
      }
    })
    ui.lastCells=cells
    prompts()
  }
  function box(title,body,sub=''){
    return '<section class="panel" role="dialog" aria-label="'+esc(title)+'"><div class="bar"><img alt="" src="art/ball.svg">'+esc(title)+'<span>'+sub+'</span></div><div class="pad">'+body+'</div></section>'
  }
  const choice=fn=>'data-choice="'+(ui.buttons.push(fn)-1)+'"'
  function button(text,fn,classes='btn',attrs=''){
    return '<button type="button" '+choice(fn)+' class="'+classes+'" '+attrs+'>'+text+'</button>'
  }
  function select(i,quiet=false){
    const prev=ui.nodes[ui.index],target=ui.nodes[i]
    if(!target)return
    if(i!==ui.index&&!quiet)S.audio.fx('tick')
    if(prev){prev.classList.remove('selected');prev.tabIndex=-1}
    target.classList.add('selected');target.tabIndex=0;ui.index=i
    ui.onFocus?.(i,target)
  }
  const waiting=()=>!S.db?.data||S.db.replacing||S.db.managed?.waiting
  const accepted=id=>!waiting()&&!ui.suspended&&(!ui.capture||ui.capture.device===id)
  function panel(view,render=()=>'',options={}){
    ui.view=view;ui.buttons=[];ui.index=-1;ui.typing=null
    ui.onMute=null;ui.activity=null;ui.wake=null
    ui.onKey=options.key;ui.onBack=options.back
    ui.onFocus=options.focus
    ui.onPoint=options.point
    front.innerHTML=render()
    ui.nodes=Array.from(front.querySelectorAll('[data-choice]'))
    const pointer=()=>options.pointer!==false&&accepted('desk')
    for(const el of ui.nodes){
      const i=+el.dataset.choice
      el.tabIndex=-1
      el.onpointerdown=e=>{if(!pointer())e.preventDefault()}
      el.onpointermove=e=>{if(e.pointerType!=='touch'&&pointer()&&ui.index!==i)select(i)}
      el.onfocus=()=>{if(pointer())select(i)}
      if(el.type==='range')continue // Dragging a slider never confirms the dialog.
      el.onclick=e=>{
        if(e.pointerType==='touch'||!pointer())return
        ui.pointerOk=true;ui.pointerBack=e.target.hasAttribute('data-prev')
        try{select(i,true);handle('ok','desk')}finally{ui.pointerOk=false;ui.pointerBack=false}
      }
    }
    // Renderers can assemble nested markup in a different order than the registrations.
    ui.nodes.sort((a,b)=>+a.dataset.choice-+b.dataset.choice)
    select(Math.max(0,Math.min(options.index??0,ui.nodes.length-1)),true)
    setText('notice',front.querySelector('.bar')?.textContent||$('caption').textContent)
  }
  // Stay in the row on Left/Right. On Up/Down pick the closest column
  // in the adjacent row, even if the row below it lines up better.
  function grid(action){
    const dir=S.axes[action]
    if(!dir||ui.index<0)return false
    const [dx,dy]=dir,at=ui.nodes[ui.index].getBoundingClientRect()
    let nearest=Infinity,offset=Infinity,index=ui.index
    ui.nodes.forEach((node,i)=>{
      if(i===ui.index)return
      const r=node.getBoundingClientRect()
      const sameRow=r.top<at.bottom&&r.bottom>at.top
      if(sameRow!==!!dx)return
      const x=r.x+r.width/2-at.x-at.width/2,y=r.y+r.height/2-at.y-at.height/2
      const along=x*dx+y*dy,side=Math.abs(x*dy-y*dx)
      if(along<=0)return
      if(along<nearest||along===nearest&&side<offset){index=i;nearest=along;offset=side}
    })
    if(index!==ui.index)select(index)
    return true
  }
  function handle(action,source='desk',extra=null){
    if(!accepted(source))return
    if(ui.wake){
      ui.lastDevice=source
      ui.neutral=true
      ui.wake()
      S.audio.start()
      return
    }
    ui.activity?.()
    S.audio.start()
    if(ui.lastDevice!==source){
      ui.lastDevice=source
      prompts()
    }
    if(action==='mute'||action==='y'&&source!=='desk'&&(ui.view==='title'||ui.view==='jukebox')){
      S.mute();ui.onMute?.()
      return
    }
    if(ui.onKey?.(action,source,extra))return
    if(action==='ok'){
      if(ui.buttons[ui.index]){S.audio.fx('go'); ui.buttons[ui.index](source)}
    }else if(action==='back'||action==='pause'){
      ui.onBack?.(source)
    }else{
      const len=ui.nodes.length
      const step={left:-1,right:1,up:-1,down:1,next:1,prior:-1}[action]
      if(len&&step)select((ui.index+step+len)%len)
    }
  }
  function pointer(event,alt){
    if(event.pointerType==='touch'||ui.suspended)return
    const r=field.getBoundingClientRect()
    handle(alt?'alternate':'point','desk',{x:(event.clientX-r.left)*S.W/r.width,y:(event.clientY-r.top)*S.H/r.height})
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'&&!ui.suspended&&ui.view==='title'&&(e.movementX||e.movementY))ui.activity?.()
  })
  field.onpointerdown=e=>{if(e.button===0||e.button===2)pointer(e,e.button===2)}
  field.onpointermove=e=>{
    if(e.pointerType!=='mouse'||ui.suspended||!S.freeStick?.('desk'))return
    const r=field.getBoundingClientRect()
    S.previewAim({x:(e.clientX-r.left)*S.W/r.width,y:(e.clientY-r.top)*S.H/r.height})
  }
  document.addEventListener('contextmenu',e=>e.preventDefault())
  document.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
  const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',Enter:'ok',NumpadEnter:'ok',Space:'ok',Backspace:'back',Escape:'pause',KeyP:'pause',KeyQ:'lb',KeyE:'rb',KeyX:'x',KeyY:'y',KeyR:'retry',F1:'help',KeyM:'mute'}
  const keys=new Set()
  ui.pressed=(id,action)=>{
    if(id!=='desk')return !!ui.hold[id]?.[action]
    for(const code of keys)if((S.db?.data?.options.keys?.[code]??map[code])===action)return true
    return false
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(!accepted('desk')){if(ui.typing||map[e.code])e.preventDefault();return}
    if(ui.wake){
      e.preventDefault()
      if(!e.repeat&&!keys.has(e.code)){keys.add(e.code);handle('wake')}
      return
    }
    if(ui.view==='title')ui.activity?.()
    if(ui.typing?.(e)){e.preventDefault();return}
    const basic=e.code==='KeyB'&&ui.view==='match'&&S.partyState?.live?.g.mode==='fuse'
    const action=e.code==='Tab'?(e.shiftKey?'prior':'next'):(S.db?.data?.options.keys?.[e.code]??(basic?'basic':map[e.code]))
    if(!action)return
    e.preventDefault()
    if(e.repeat||keys.has(e.code))return
    keys.add(e.code)
    handle(action)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  ui.released=id=>{
    if(id==='desk')return !keys.size
    const axes=ui.axes[id]||[]
    return !Object.keys(ui.hold[id]||{}).length&&
      (S.db.data.options.padOnly||Math.max(Math.abs(axes[0]||0),Math.abs(axes[1]||0))<.35)
  }
  const before={}
  ui.pads={};ui.axes={};ui.hold={};ui.motors={}
  function poll(){
    const pads=window.TeleOS?.pollGamepads?.()??navigator.getGamepads?.()??[]
    const seen={}
    ui.motors={}
    for(const pad of pads){
      if(!pad || !pad.connected || pad.index<0 || pad.index>=4)continue
      const id='pad'+pad.index,sw=pad.switchLayout
      seen[id]=pad.id
      ui.motors[id]=pad.vibrationActuator??pad.hapticActuators?.[0]
      const down={}
      const actions=[sw?'back':'ok',sw?'ok':'back',sw?'y':'x',sw?'x':'y','lb','rb',null,null,'help','pause',null,null,'up','down','left','right']
      actions.forEach((a,k)=>{
        if(pad.buttons[k]?.pressed){
          if(a)down[a]=true
          else if(ui.view==='title'||ui.wake)down['extra'+k]=true
        }
      })
      const x=pad.axes[0]||0,y=pad.axes[1]||0, ax=Math.abs(x),ay=Math.abs(y)
      const prior=before[id]||{}
      let stick=prior.stick||null
      if(Math.max(ax,ay)<.35)stick=null
      ui.axes[id]=[x,y]
      if(Math.max(ax,ay)>(S.db?.data.options.threshold||6)/10){
        const diff=stick ? .15 : 0
        if(ax>ay+diff)stick=x<0?'left':'right'
        else if(ay>ax+diff)stick=y<0?'up':'down'
      }
      // A neutral stick during a D-pad press has already been released.
      if(down.up||down.down||down.left||down.right||S.freeStick?.(id))stick=Math.max(ax,ay)>=.35?'lock':null
      if(prior.stick==='lock'&&Math.max(ax,ay)>=.35)stick='lock'
      if(stick&&stick!=='lock'&&!S.db?.data.options.padOnly)down[stick]=true
      if(down.left&&down.right){delete down.left;delete down.right}
      if(down.up&&down.down){delete down.up;delete down.down}
      ui.hold[id]=down
      before[id]={...down,stick}
      if(!ui.suspended&&!ui.neutral&&ui.pads[id]===pad.id){
        const view=ui.view
        for(const a of Object.keys(down)){
          if(!S.axes[a]&&!prior[a])handle(a,id)
          if(view!==ui.view)break
        }
        const edges=Object.keys(S.axes).filter(a=>down[a]&&!prior[a])
        const b=ui.headingOf?.(id)||S.app?.game?.ball
        const turn=b&&edges.find(a=>Math.abs(b.vx*S.axes[a][0]+b.vy*S.axes[a][1])<.1)
        if(view===ui.view&&edges.length)handle(turn||edges[0],id)
      }
    }
    const old=ui.pads
    ui.pads=seen
    for(const id of Object.keys(old))if(!seen[id]||seen[id]!==old[id]){
      S.stopRumble(id)
      if(!seen[id]){delete before[id];delete ui.hold[id];delete ui.axes[id]}
      if(ui.capture?.device===id){
        const {leave}=ui.capture
        ui.capture=null;leave()
      }else ui.onLoss?.(id)
    }
    ui.neutral=false
  }
  function hide(){
    if(ui.suspended)return
    ui.suspended=true
    S.stopRumble()
    keys.clear()
    if(!S.db?.replacing){
      ui.onHide?.()
      if(S.db?.dirty)S.db.save()
    }
    S.audio.pause(true)
  }
  function show(){
    if(window.TeleOS?.suspended||document.hidden)return
    ui.suspended=false
    ui.neutral=true
    ui.reset=true
    S.audio.pause(false)
  }
  for(const e of ['blur','teleos:suspend','teleos:close','pagehide'])window.addEventListener(e,hide)
  for(const e of ['focus','teleos:resume','pageshow'])window.addEventListener(e,show)
  document.addEventListener('visibilitychange',()=>document.hidden?hide():show())
  window.addEventListener('resize',resize)
  resize()
  let last,rest=0
  function frame(ms){
    if(waiting()){
      ui.reset=true;ui.neutral=true
      requestAnimationFrame(frame)
      return
    }
    poll()
    if(ui.reset||last===undefined||ui.suspended){rest=0;last=ms;ui.reset=false}
    rest+=Math.min(125,Math.max(0,ms-last));last=ms
    if(!ui.suspended){
      while(rest>=1000/60){rest-=1000/60;ui.clock++;ui.step?.()}
      ui.draw?.()
    }
    requestAnimationFrame(frame)
  }
  Object.assign(ui,{hide,$,esc,pad,num,timer,key,grid,heading,strip,box,choice,button,select,panel,handle,fitField,fitNames,run:()=>requestAnimationFrame(frame)})
  S.ui=ui
})()
