(() => {
  'use strict'
  const S=globalThis.SB
  const {clamp}=S
  const W=1416,H=696
  const pictures={}
  function picture(key,ext='png'){
    if(!pictures[key]){
      const img=new Image()
      img.src='art/'+key+'.'+ext
      pictures[key]=img
    }
    return pictures[key]
  }
  function surface(w,h,painter){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    const c=el.getContext('2d')
    c.imageSmoothingEnabled=false
    painter(c)
    return el
  }
  function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function line(c,col,pts,width=1){
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  function polygon(c,col,pts){
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fillStyle=col;c.fill()
  }
  function dot(c,col,x,y,r){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function label(c,msg,x,y,size=13,col='white',bg='#091436',align='center'){
    c.font='900 '+size+'px Tahoma, Arial, sans-serif';c.textAlign=align;c.textBaseline='middle'
    if(bg){c.lineJoin='round';c.strokeStyle=bg;c.lineWidth=Math.max(2,size/4);c.strokeText(msg,x,y)}
    c.fillStyle=col;c.fillText(msg,x,y)
  }
  function shine(c,x,y,t){
    const r=2+Math.round(1+1.2*Math.sin(t/14))
    fill(c,'#fffada',x-1,y-r,2,r*2)
    fill(c,'#fffada',x-r,y-1,r*2,2)
  }
  function gradient(c,x,y,w,h,colors){
    const g=c.createLinearGradient(x,y,x+w,y+h)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function bolt(c,x,y){
    fill(c,'#f7f8fc',x,y+1,4,4);fill(c,'#334063',x,y,4,4)
    fill(c,'#7989a9',x+1,y,2,3);fill(c,'#162649',x+1,y+1,2,1)
  }
  const steel=['#faffff','#dadee6','#abb9cb','#90a0bd','#4c6385','#384063']
  const chip=['#ffffda','#fff186','#ffd12e','#ffad0b','#db6a0e','#893810']
  function square(c,colors,cracked){
    const [glint,hi,lit,face,low,depth]=colors
    fill(c,'#11172f',0,0,32,32)
    fill(c,depth,1,1,30,30)
    fill(c,low,1,1,29,29)
    polygon(c,glint,[1,1,31,1,26,6,6,26,1,31])
    polygon(c,hi,[2,2,30,2,27,5,5,5,5,27,2,30])
    fill(c,face,4,4,24,24);fill(c,lit,4,4,23,23)
    polygon(c,face,[27,7,27,27,7,27])
    for(let i=0;i<8;i++)fill(c,hi,5+i*2,24-i*2,2,1)
    if(cracked){
      const fracture=[27,3,27,6,21,12,21,15,15,15,17,18,12,20,12,23,6,27,6,29]
      line(c,glint,fracture.map((v,i)=>v+(i%2)),4)
      line(c,depth,fracture,2.5)
      line(c,low,[16,15,11,12,8,12],1.5)
      fill(c,'#fff9ad',4,4,6,2);fill(c,low,25,23,2,3)
    }else{
      for(const x of [4,24])for(const y of [4,24])bolt(c,x,y)
      fill(c,'#ffffff69',10,4,13,1);fill(c,'#e5f5f98f',4,9,1,8)
    }
  }
  const faces={
    steel:surface(32,32,c=>square(c,steel)),
    chip:surface(32,32,c=>square(c,chip,true))
  }
  const doorSprite=surface(40,56,c=>{
    fill(c,'#15142b',1,1,38,55)
    fill(c,'#fcebb2',2,2,36,52);fill(c,'#704941',4,4,34,50)
    fill(c,'#231638',6,6,28,47)
    fill(c,'#b44f1a',7,7,25,44)
    fill(c,'#dc7522',7,7,23,42)
    for(const x of [9,20])for(const [y,h] of [[10,17],[33,14]]){
      fill(c,'#ffbd54',x,y,9,h)
      fill(c,'#6c2718',x,y,8,h-1);fill(c,'#aa4519',x+2,y+2,6,h-3)
      fill(c,'#e48025',x+2,y+2,1,h-4)
    }
    fill(c,'#58332d',26,27,5,8)
    dot(c,'#331b34',28,30,3.7);dot(c,'gold',28,29,2.8);fill(c,'#fffdda',27,27,2,2)
    for(const y of [10,40]){fill(c,'#212039',4,y,4,6);fill(c,'#ffe166',4,y+1,2,3)}
    fill(c,'#fefbda',1,52,38,2)
    fill(c,'#5f6476',1,54,38,1)
  })
  function paintDoor(c,d,open,time){
    c.save();c.translate(Math.round(d.x),Math.round(d.y))
    if(d.stop){
      for(const [r,col] of [[29,'#201a35'],[27,'#fff'],[24,'#e41d16']]){
        const pts=[]
        for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;pts.push(Math.cos(a)*r,Math.sin(a)*r)}
        polygon(c,col,pts)
      }
      label(c,'STOP',0,1,15,'#fff',null)
    }else{
      fill(c,'#08103f55',-16,-23,40,55)
      c.drawImage(doorSprite,-20,-28)
      if(open){
        const bob=Math.round(Math.sin(time/15)*2)
        c.translate(0,bob-39)
        polygon(c,'#131e4e',[-6,-7,6,-7,6,-3,12,-3,0,9,-12,-3,-6,-3])
        polygon(c,'#fdfa91',[-4,-5,4,-5,4,-1,8,-1,0,6,-8,-1,-4,-1])
      }else{
        fill(c,'#191b35',-21,-6,42,13)
        fill(c,'#a5b7cf',-20,-5,40,9)
        bolt(c,-18,-3);bolt(c,14,-3)
        fill(c,'#2e1e2a',-8,-9,16,18);fill(c,'#ffcb29',-7,-8,14,16)
        dot(c,'#261d2a',0,-2,3.3);fill(c,'#251c33',-2,-1,4,7)
      }
    }
    c.restore()
  }
  const star=surface(32,32,c=>{
    for(const [r,ink] of [[16,'#23194a'],[13,'#fffd9c'],[10,'#ffbb09']]){
      const p=[]
      for(let i=0;i<10;i++){
        const a=Math.PI*(.2*i-.5),s=i%2?r*.53:r
        p.push(16+Math.cos(a)*s,16+Math.sin(a)*s)
      }
      polygon(c,ink,p)
    }
    fill(c,'white',13,11,3,4);fill(c,'#ffeb31',16,10,2,9)
  })
  function item(c,o,t){
    if(o.gone)return
    c.save();c.translate(o.x,o.y)
    c.scale(1,.4);dot(c,'#05092b49',0,32,11);c.scale(1,2.5)
    c.translate(0,Math.round(Math.sin((o.x+t)/21)*1.5))
    if(o.kind==='star'){
      c.drawImage(star,-16,-16)
      if(o.print)label(c,String(o.points),0,20,14,'#ffeb86')
      if(t%145<22)shine(c,8,-7,t)
    }else if(o.kind==='pip'){
      polygon(c,'#3a113d',[0,-12,10,-2,10,4,0,12,-10,3,-10,-3])
      polygon(c,'#ff46ce',[0,-10,8,-1,0,9,-8,-1])
      polygon(c,'#ffcaff',[0,-10,4,-4,-4,1,-7,-2])
      shine(c,0,-1,t)
    }else if(o.kind==='rainbow'){
      fill(c,'#20183b',-16,-9,32,18)
      ;['#ff4161','#ff9811','#fbf652','#6afc64','#18cdf3','#7d5cfb','#ef70fb'].forEach((col,i)=>fill(c,col,-14+i*4,-7,4,14))
      fill(c,'#fff8',-14,-6,28,3);fill(c,'#1a16404a',-14,3,28,4)
      shine(c,9,-5,t)
    }else if(o.kind==='key'){
      if(o.shape&&o.shape!=='clover'){S.keyFace(c,o.shape,0,0);c.restore();return}
      c.rotate(-.65)
      for(const [s,col] of [[1,'#262041'],[0,'#ffce23']]){
        fill(c,col,-14-s,-2-s,23+2*s,5+2*s);fill(c,col,-15-s,0,4+s*2,8+s)
        dot(c,col,7,0,9+s*1.5)
      }
      S.keyBow(c,'clover',7,0);fill(c,'#fffda0',-12,-2,13,1);shine(c,5,-6,t)
    }else S.paintItem?.(c,o,t)
    c.restore()
  }
  const atlas=[
    ['starting-line',1,302,[197,548,899,1250],[192,544,896]],
    ['sports',13,245,[156,470,783,1097],[167,480,792,1104]],
    ['odd-sports',29,302,[181,543,904,1267],[186,548,911]],
    ['hardware',41,314,[182,543,902,1264],[189,540,894]],
    ['plasma',53,309,[192,544,896,1249],[199,542,884]]
  ]
  const tint=['#131728','#b91c31','#0c53d0','#df9a0c','#27a955','#833de8','#fa5c94','#e85f1b','#1fb8ae','#683925','#8f9ca8','#142463']
  const stamps=new Map()
  function sheetFrame(id){
    const [file,start,d,xs,ys]=atlas.filter(a=>id>=a[1]).pop(),i=id-start
    const [w,h]=file==='sports'?[1254,1254]:[1448,1086]
    return {file,d,x:xs[i%4]-d/2,y:ys[Math.floor(i/4)]-d/2,w,h}
  }
  function sample(id){
    if(stamps.has(id))return stamps.get(id)
    const {file,d,x,y}=sheetFrame(id),img=picture(file)
    if(!img.naturalWidth)return null
    const el=surface(128,128,c=>{
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
      c.drawImage(img,x,y,d,d,0,0,128,128)
    })
    stamps.set(id,el)
    return el
  }
  function ball(c,b,t=0,scale=1,color) {
    const x=Math.round(b.x),y=Math.round(b.y)
    c.save();c.translate(x,y);c.scale(scale,scale)
    dot(c,'#090b3355',2,4,13.5)
    S.streak(c,b,t,color)
    dot(c,'#0b122a',0,0,13.4)
    if(S.db?.data.options.contrast){dot(c,'#fff',0,0,15.2);dot(c,'#05071b',0,0,13.8)}
    const pic=sample(S.db?.data.options.plain?1:b.skin)
    c.rotate(b.angle||0)
    if(pic)c.drawImage(pic,-12.5,-12.5,25,25)
    else{
      dot(c,'white',0,0,12)
      dot(c,tint[b.skin-1]||'#001927',0,0,5)
      for(let n=0;n<5;n++){c.rotate(1.2566);fill(c,'#181a33',-1,4,2,6);fill(c,'#181a33',-4,8,8,3)}
    }
    c.restore()
  }
  function heat(c,r,t){
    if(r.off){S.grate?.(c,r,t);return}
    fill(c,'#4d1535',r.x,r.y,r.w,r.h)
    c.save(); c.beginPath();c.rect(r.x+1,r.y+1,r.w-2,r.h-2);c.clip()
    for(let x=-r.h;x<r.w;x+=15)line(c,'#f7b616',[r.x+x,r.y+r.h,r.x+x+r.h,r.y],6)
    fill(c,'#961529',r.x,r.y+6,r.w,r.h-12)
    for(let x=0;x<r.w;x+=5){
      const v=2+Math.round((Math.sin(x*.24+t*.1)+1)*2.2)
      fill(c,'#ff4a17',r.x+x,r.y+7,5,r.h-14)
      fill(c,'#ffdf57',r.x+x,r.y+9+v,5,Math.max(1,r.h-22-v))
    }
    c.restore()
  }
  function viewport(m){
    const wide=m.rules?.wide
    const zoom=Math.min(W/Math.min(m.w*32,wide?960:832),H/Math.min(m.h*32,wide?480:416))
    return {zoom,x:Math.round(Math.max(0,(W-m.w*32*zoom)/2)),y:Math.round(Math.max(0,(H-m.h*32*zoom)/2))}
  }
  // Treat adjoining blocks as one casting. Painting an offset rectangle
  // after its neighbour has been drawn puts a dark lip across that neighbour.
  function tileShadows(c,tiles,color,dx,dy){
    c.beginPath()
    for(const a of tiles){
      if(a.gone||a.open||a.type==='frame'||a.type==='edge'||a.type==='ghost')continue
      c.rect(a.x+dx,a.y+dy,a.w,a.h)
    }
    c.fillStyle=color
    c.fill()
  }
  function scene(c,g,t){
    const m=g.map,b=g.ball,v=viewport(m),decor=S.db.data.options.motion?0:t
    const {zoom,x,y}=v
    if(c===S.ui.ctx)v.density=S.ui.fitField(S.ui.courtScale)
    Object.assign(v,S.camera(g,v))
    const {ox,oy}=v
    c.save()
    fill(c,'#354761',0,0,W,H)
    c.translate(x,y)
    c.beginPath();c.rect(0,0,W-2*x,H-2*y);c.clip()
    if(!S.backdrop?.(c,g,v,t,ox,oy)){
      const sky=picture('sky')
      if(sky.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(sky,0,0,W-2*x,H-2*y)}
      else fill(c,'#38b9ff',0,0,W-2*x,H-2*y)
    }
    if(g.level.theme==='dusk')S.gallery(c,v,ox,oy)
    c.scale(zoom,zoom);c.translate(-ox,-oy)
    c.imageSmoothingEnabled=false
    S.floorArt?.(c,g,t)
    for(const r of m.hazards)heat(c,r,decor)
    tileShadows(c,m.tiles,'#0d164b55',3,6)
    for(const a of m.tiles)if(!a.gone&&!a.open&&a.type!=='frame'&&a.type!=='edge'){
      if(a.type==='ghost'){S.ghostFace(c,a,g);continue}
      c.drawImage(S.tileSkin?.(a,g)||faces[a.type]||faces.steel,a.x,a.y,a.w,a.h)
      S.detail?.(c,a,g,t)
    }
    if(m.exit&&!S.specialDoor?.(c,g,t))paintDoor(c,m.exit,S.ready(g),decor)
    for(const o of m.items)item(c,o,decor)
    S.overlayArt?.(c,g,t)
    S.direction(c,g,v)
    if(g.fall&&!S.db.data.options.motion){
      const {x,y,frames}=g.fall,q=Math.min(1,frames/31)
      if(q<1){
        c.save();c.translate(b.x+x*q*13,b.y+y*q*13)
        c.scale(1-q,1-q);c.translate(-b.x,-b.y)
        ball(c,b,g.elapsed)
        c.restore()
      }
    }else ball(c,b,g.elapsed)
    if(!g.started){
      c.save();c.translate(b.x,b.y)
      for(let i=0;i<4;i++){
        polygon(c,'#132865',[-6,-18,0,-26,6,-18])
        polygon(c,'#fefb83',[-4,-19,0,-24,4,-19])
        c.rotate(Math.PI/2)
      }
      c.restore()
    }
    for(const e of g.fx||[]){
      const f=(g.elapsed-e.start)/30
      if(f<0||f>1)continue
      c.save()
      c.globalAlpha=Math.min(1,(1-f)*2)
      if(e.kind==='impact'||e.kind==='copy')S.burst(c,e,f,S.db.data.options.motion)
      if(e.kind==='crack')for(let i=-2;i<=2;i++){
        const dx=e.x+f*i*19,dy=e.y+f*(Math.abs(i)*12-62)+105*f*f
        fill(c,'#703013',dx,dy,6,6);fill(c,'#ffd121',dx,dy,5,4)
      }
      if(e.points){
        const px=clamp(e.x,ox+25,ox+v.sw-25)
        const py=e.y-oy<57?e.y+18+27*f:e.y-18-27*f
        label(c,'+'+e.points,px,py,14,'#fff6ad')
      }
      c.restore()
    }
    c.restore()
    S.topArt?.(c,g,t,v)
    return {x:b.x*zoom+x-ox*zoom,y:b.y*zoom+y-oy*zoom}
  }
  Object.assign(S,{square,paintDoor,W,H,picture,surface,fill,line,polygon,dot,label,shine,gradient,bolt,faces,tileShadows,ball,heat,viewport,scene,sheetFrame,sample,item})
})()
