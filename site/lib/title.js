(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {W,H,faces,axes,fill,ball,audio}=S
  const {ctx:c,heading,strip,panel,button,key,$}=U
  const scale=1.62,radius=scale*S.R
  const corners=[
    [0,0,1,1,[5,4,3,2,1,1]],[W,0,-1,1,[5,4,3,2,1,1]],
    [0,H,1,-1,[6,3,2]],[W,H,-1,-1,[5,2,2,1]]
  ]
  function blocks(){
    const tiles=S.bounds(W/32,H/32)
    for(const [tx,ty,sx,sy,lens] of corners){
      for(const [j,n]of lens.entries())for(let i=0;i<n;i++){
        const x=tx+(sx<0?-1-i:i)*42,y=ty+(sy<0?-1-j:j)*42
        tiles.push({x,y,w:42,h:42,type:i===n-1&&(i+j)%3!==0?'chip':'steel'})
      }
    }
    return tiles
  }
  // Convert the typeset buttons back into court coordinates, even at TV zoom.
  function target(el){
    const a=el.getBoundingClientRect(),b=U.field.getBoundingClientRect()
    const word=el.classList.contains('title-choice')
    const dx=word?13:2,dy=word?14:2
    return {x:(a.left-b.left)*W/b.width+dx,y:(a.top-b.top)*H/b.height+dy,
      w:a.width*W/b.width-2*dx,h:a.height*H/b.height-2*dy}
  }
  // Leave the binding in front, even where the ball crosses a thin wing.
  // Intersect the logo's alpha with shifted copies to keep a clean outer lip.
  let lining
  function liner(logo,w,h){
    if(lining?.width===w)return lining
    lining=document.createElement('canvas')
    lining.width=w;lining.height=Math.ceil(h)
    const front=lining.getContext('2d')
    front.drawImage(logo,0,0,w,h)
    front.globalCompositeOperation='destination-in'
    for(const [x,y] of [[5,0],[3,3],[0,5],[-3,3],[-5,0],[-3,-3],[0,-5],[3,-3]]){
      front.drawImage(logo,x,y,w,h)
    }
    return lining
  }
  function underPrint(b){
    const el=$('tracer'),logo=$('title-art')
    if(!logo.naturalWidth)return
    const x=Math.round(b.x),y=Math.round(b.y)
    const w=logo.offsetWidth,h=w*logo.naturalHeight/logo.naturalWidth
    const left=(W-w)/2,top=H*.3-h/2
    el.hidden=x<left-24||x>left+w+24||y>top+h+24
    if(el.hidden)return
    el.style.transform='translate('+(x-26)+'px,'+(y-26)+'px)'
    const ink=el.getContext('2d')
    ink.clearRect(0,0,52,52)
    ink.save()
    // No rim, panels or glint on the other side of the cloth. The same
    // lettering and stitches are visible through a small travelling shadow.
    const shade=ink.createRadialGradient(26,26,0,26,26,24)
    shade.addColorStop(0,'#130e288f')
    shade.addColorStop(.53,'#130e2879')
    shade.addColorStop(.87,'#130e282b')
    shade.addColorStop(1,'#130e2800')
    fill(ink,shade,0,0,52,52)
    ink.globalCompositeOperation='destination-in'
    ink.drawImage(liner(logo,w,h),left-x+26,top-y+26)
    ink.restore()
  }
  function confetti(c,a){
    const dt=U.clock-a.tick
    c.save()
    c.globalAlpha=Math.min(1,(29-dt)/12)
    for(let i=-2;i<=2;i++){
      const x=a.x+21+i*dt,y=a.y+21-dt*(2.9-Math.abs(i)*.6)+.13*dt*dt
      fill(c,'#3a1527',x,y,8,8)
      fill(c,i%2?'#fff589':'#ffb500',x+1,y+1,6,5)
    }
    c.restore()
  }
  // The court stays on the field. Only a broken tile invalidates it. Keep
  // animation on a transparent canvas so a rolling ball never repaints steel.
  function backdrop(court){
    fill(c,'#f2190e',0,0,W,H)
    c.save();c.rotate(.785398)
    for(let x=0;x<2000;x+=163)fill(c,'#ef0c0b',x,-1600,82,2800)
    c.restore()
    S.tileShadows(c,court.tiles,'#840b1b',4,6)
    c.save();c.imageSmoothingEnabled=false
    for(const a of court.tiles)if(!a.gone&&a.type!=='edge')c.drawImage(faces[a.type],a.x,a.y,a.w,a.h)
    c.restore()
    court.rebuild=false
  }
  function paint(court,c){
    if(court.rebuild)backdrop(court)
    const b=court.ball,still=S.db.data.options.motion
    const parked=!b.vx&&!b.vy
    if(parked&&court.rest===U.index)return
    c.clearRect(0,0,W,H)
    if(parked){
      const target=court.targets[U.index]
      const ax=target.x+target.w/2,down=target.y>b.y
      const ay=down?target.y-5:target.y+target.h+21
      const head=down?-1:1
      c.save();c.setLineDash([6,14])
      S.line(c,'#fff8aa',[b.x+Math.sign(ax-b.x)*32,b.y,ax,b.y,ax,ay+15*head],5)
      c.restore()
      S.polygon(c,'#fff9ae',[ax,ay,ax+16,ay+18*head,ax-16,ay+18*head])
    }
    if(!still)for(const chip of court.chips)confetti(c,chip)
    ball(c,b,U.clock,scale)
    underPrint(b)
    court.rest=parked&&S.sample(S.db.data.options.plain?1:b.skin)?U.index:null
  }
  function title(index=0){
    U.fitField()
    U.capture=null
    const app=S.app
    app.game=null;app.mode='main';app.turn=null
    audio.theme(30)
    heading('Soccer Breaker: Rebound','Main Menu','<small>TeleOS</small>')
    const links=S.menuLinks()
    const ball=app.cursor={x:W*.65,y:570,angle:0,skin:app.skin,vx:0,vy:0}
    const court=app.titleCourt={ball,tiles:blocks(),chips:[],idle:0,rebuild:true,rest:null}
    // Left and right steer on every tap, even at the ends of the menu.
    // Keep the highlight there until the player heads the other way.
    function move(a){
      const next=U.index+(a==='left'||a==='lb'?-1:1)
      if(next>=0&&next<U.nodes.length)U.select(next)
    }
    panel('title',()=>'<canvas id="kickabout" width="'+W+'" height="'+H+'" aria-hidden="true"></canvas>'+
      '<img class="logo" id="title-art" alt="Soccer Breaker Rebound" src="art/title.png">'+
      '<canvas id="tracer" aria-hidden="true" width="52" height="52" hidden></canvas>'+
      links.map(([txt,fn],i)=>button(txt,fn,'title-choice','style="left:'+(.26+.235*i)*100+'%"')).join('')+
      button(S.badge('folder')+'All Options',()=>S.options(),'btn title-options'),{
      index,
      key(a,s,p){
        if(a==='point'){
          const dx=p.x-ball.x,dy=p.y-ball.y
          if(Math.hypot(dx,dy)<radius)return true
          a=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down'
        }
        if(axes[a]){
          S.direct(ball,a)
          app.owner=s
          if(a==='left'||a==='right')move(a)
          else U.grid(a)
          return true
        }
        if(a==='lb'||a==='rb'){move(a);return true}
        if(a==='help'){const i=U.index;S.instructions(()=>title(i));return true}
        if(a==='back'||a==='pause'||a==='x'){S.options();return true}
      }
    })
    const targets=court.targets=U.nodes.map(target)
    const playfield=$('kickabout').getContext('2d')
    const prompt=()=>strip('<i>➜</i> Roll in or pick the yellow button.',key('Enter')+' Start',key('Esc')+' All options',key('F1')+' Help',key('M')+(audio.muted?' Sound on':' Mute'))
    prompt()
    const bank=(b,hits)=>{
      let crack=false
      for(const {tile} of hits)if(tile.type==='chip'){
        tile.gone=true;crack=true;court.rebuild=true
        court.chips.push({x:tile.x,y:tile.y,tick:U.clock})
      }
      audio.fx(crack?'crack':'bank')
    }
    U.step=()=>{
      if(++court.idle>=120*60&&S.attract)return S.attract(U.index)
      S.advance(ball,court.tiles,bank,3,radius)
      court.chips=court.chips.filter(a=>U.clock-a.tick<29)
      const hit=targets.findIndex(a=>S.overlaps(ball,a,radius-3))
      if(hit!==-1){
        U.select(hit,true)
        U.handle('ok',app.owner)
      }
    }
    U.draw=()=>paint(court,playfield)
    U.activity=()=>{court.idle=0}
    U.onHide=null;U.onLoss=id=>{if(app.owner===id)app.owner='desk'}
    U.onMute=prompt
    U.headingOf=()=>ball
  }
  S.title=title
})()
