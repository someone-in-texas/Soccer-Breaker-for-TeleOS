(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,label,polygon,surface,pool,bolt,gradient,shine,clamp,duct,W,H}=S
  const pi=Math.PI
  const ink='#15132f',gold='#ffcf22',light='#ffffbc',on='#77ff95'
  const shutter=surface(32,32,c=>{
    fill(c,ink,0,0,32,32)
    fill(c,'#556683',1,0,30,32)
    for(let i=0;i<32;i+=7){
      fill(c,'#a8b4cd',2,i,28,4)
      fill(c,'#f4f8ff',3,i,25,1)
    }
    fill(c,'#eb4e35',3,0,4,32);fill(c,'#eb4e35',25,0,4,32)
  })
  function grate(c,r,t){
    fill(c,ink,r.x,r.y,r.w,r.h)
    for(let x=1;x<r.w-1;x+=8)fill(c,r.warning?'#934922':'#9caecb',r.x+x,r.y+2,6,r.h-4)
    for(const y of [r.y+1,r.y+r.h-5]){
      fill(c,r.warning?'#ffc039':'#d6effa',r.x+1,y,r.w-2,4)
      for(let x=2;x<r.w-3;x+=11)fill(c,ink,r.x+x,y,4,4)
    }
    if(r.warning){
      label(c,'!',r.x+r.w/2,r.y+r.h/2,18,light)
      fill(c,gold,r.x+1,r.y+r.h-2,(r.w-2)*r.left/60,2)
    }
  }
  function detail(c,a,g,t){
    if(!a.pair&&!a.pin&&!a.lock&&!a.detail)return
    c.save();c.translate(a.x+16,a.y+16)
    if(a.pair)for(const i of [-9,0,9])for(const j of [-9,9]){
      dot(c,ink,i,j,3.5);dot(c,'#00d7ff',i,j,2)
    }
    if(a.pin){
      dot(c,ink,0,0,9)
      if(a.pinned){dot(c,'#bd6406',0,0,7);dot(c,gold,-1,-1,5);line(c,'#592920',[-5,3,3,-5],2)}
      else{dot(c,'#914827',0,0,7);dot(c,'#251b2d',0,0,5)}
    }
    if(a.lock){
      fill(c,ink,-7,-7,14,16)
      fill(c,gold,-6,-6,12,14)
      if(a.lock==='triangle')polygon(c,ink,[0,-5,5,4,-5,4])
      else if(a.lock==='square')fill(c,ink,-4,-4,8,8)
      else{dot(c,ink,0,-2,3);fill(c,ink,-2,0,4,5)}
    }
    S.tileDetail?.(c,a,g,t)
    c.restore()
  }
  function wedge(c,x,y,color){
    polygon(c,ink,[x-9,y-10,x+6,y,x-9,y+10,x-9,y+5,x-3,y,x-9,y-5])
    polygon(c,color,[x-7,y-7,x+3,y,x-7,y+7,x-7,y+4,x-1,y,x-7,y-4])
  }
  function paintItem(c,o,t){
    if(o.kind==='bomb'){
      dot(c,ink,0,0,17);dot(c,gold,0,0,15)
      S.fuseIcon(c,'bomb',0,0)
    }else if(o.kind==='carbon'){
      for(const [a,col] of [[0,light],[-4,'#348bff']]){
        fill(c,ink,-10+a,-12+a,24,26)
        fill(c,col,-8+a,-10+a,20,22)
        for(let y=0;y<4;y++)dot(c,ink,-6+a,-7+a+y*5,1.4)
        for(let y=0;y<3;y++)fill(c,'#cefaff',a-2,a-6+y*5,11,2)
      }
    }else if(o.kind==='stud'){
      c.rotate(.52)
      fill(c,ink,-6,-7,12,21);fill(c,'#e78a04',-4,-7,8,19)
      for(let i=0;i<5;i++)line(c,light,[-4,1+i*2,4,3+i*2],1.3)
      fill(c,ink,-12,-13,24,13);fill(c,gold,-10,-11,20,9)
      fill(c,'#fffebb',-10,-11,17,3);fill(c,'#75420b',-2,-11,4,5)
    }else if(o.kind==='needle'){
      c.rotate(.65)
      line(c,ink,[1,-10,-1,16],5);line(c,light,[1,-10,-1,15],2)
      dot(c,ink,1,-9,7);dot(c,gold,1,-9,5.5);dot(c,ink,1,-9,3)
      line(c,'#f44b55',[1,-9,11,-8,15,0,12,8],2.5)
    }else S.puzzleItemArt?.(c,o,t)
    shine(c,7,-7,t)
  }
  const rollerInks={
    return:['#005450','#03a587','#70ffda'],
    drill:['#7c3b09','#e28b0c','#ffe930'],
    dash:['#93102e','#de163e','#ff7560']
  }
  // Keep the insignia upright relative to travel while the outer belt spins.
  // The chutes carry the same three marks before a shot is on the floor.
  function insignia(c,kind,age=100){
    if(kind==='return'){
      line(c,ink,[7,6,7,-2,4,-6,-4,-6,-7,-2,-7,3],6)
      line(c,'white',[7,6,7,-2,4,-6,-4,-6,-7,-2,-7,3],3)
      polygon(c,ink,[-14,0,0,0,-7,10])
      polygon(c,'white',[-11,2,-3,2,-7,7])
    }else if(kind==='drill'){
      polygon(c,ink,[-7,-11,15,0,-7,11])
      polygon(c,'#fffbc6',[-5,-8,11,0,-5,8])
      line(c,'#743211',[-2,-7,1,6],2)
      line(c,'#743211',[4,-4,6,3],2)
    }else if(kind==='dash'){
      for(let i=0;i<2;i++){
        const x=i*8-8,shape=[x,-7,x+6,0,x,7]
        line(c,ink,shape,7);line(c,age<(i+1)*30?'#ffa684':'white',shape,3)
      }
    }
  }
  function feeder(c,p,t){
    c.save()
    const a={left:0,right:pi,up:pi/2,down:-pi/2}[p.side]
    c.rotate(a)
    fill(c,ink,-16,-16,33,32)
    fill(c,'#a73719',-16,-14,30,28)
    fill(c,'#eb711b',-16,-12,29,24)
    for(let i=0;i<3;i++)fill(c,ink,-11+i*6,-10,4,20)
    for(let y of [-14,11]){
      fill(c,'#9af0ff',-16,y,28,3)
      fill(c,'#fafeff',-16,y,20,1)
    }
    const dial=p.warn?Math.round(p.left/p.lead*10):0
    fill(c,'#301439',6-dial,-11,9,22)
    fill(c,'#879aff',7-dial,-9,7,18)
    if(p.warn){
      pool(c,2,0,33,'#ffe567d9')
      wedge(c,8,0,light)
      fill(c,ink,-15,-11,6,22)
      const length=Math.ceil((1-p.left/p.lead)*20)
      fill(c,'#fff872',-14,10-length,4,length)
    }
    if(p.roller){
      c.translate(-5,0);c.scale(.8,.8)
      dot(c,ink,0,0,13);dot(c,rollerInks[p.roller][1],0,0,11)
      insignia(c,p.roller)
    }
    c.restore()
  }
  function gear(c,x,y,r,a){
    c.save();c.translate(x,y);c.rotate(a)
    for(let i=0;i<12;i++){
      fill(c,'#182030',-3,-r-3,7,11)
      fill(c,'#b4bad3',-2,-r-2,5,9)
      c.rotate(pi/6)
    }
    dot(c,ink,0,0,r);dot(c,'#b6bed1',0,0,r-2);dot(c,'#7484a4',0,0,r-5)
    dot(c,ink,0,0,6);dot(c,gold,0,0,4)
    for(let i=0;i<5;i++){
      dot(c,'#162745',0,-r*.62,3)
      c.rotate(pi*.4)
    }
    c.restore()
  }
  function gearbox(c,g,t){
    const remaining=2000-g.elapsed
    const u=Math.min(g.elapsed,1900)
    c.save();c.translate(352,160)
    fill(c,ink,0,0,128,96)
    fill(c,'#ac3317',2,2,124,92)
    fill(c,'#e7771d',3,3,121,87)
    fill(c,'#ffbf38',4,4,119,3)
    for(let i=0;i<4;i++){
      fill(c,'#672509',i*30+5,14,27,48)
      fill(c,'#331b23',i*30+6,15,25,45)
    }
    fill(c,'#0a2b6b',7,37,114,17)
    if(remaining>100)for(let i=0;i<12;i++)fill(c,'#3a9de3',7+(i*9+u/3)%108,39,5,12)
    gear(c,38,38,23,u*.033);gear(c,75,24,12,-u*.066)
    gear(c,97,46,14,u*.057)
    for(let x of [6,117])for(let y of [7,60])bolt(c,x,y)
    fill(c,ink,6,66,116,25);label(c,'TARG',35,78,15,light,null)
    label(c,(Math.ceil(remaining/6)/10).toFixed(1),94,78,15,remaining>100?on:'#ffd92a',null)
    c.restore()
  }
  function weight(c,w){
    c.save();c.translate(Math.round(w.x),Math.round(w.y))
    if(w.roller){
      const [dark,mid,pale]=rollerInks[w.roller]
      c.rotate(Math.atan2(w.vy,w.vx))
      if(w.wait){
        c.save();c.setLineDash([6,5])
        line(c,ink,[10,0,108,0],5);line(c,pale,[10,0,108,0],2)
        c.restore()
        wedge(c,24,0,pale)
      }
      if(w.roller==='dash'&&w.age>60)
        for(const i of [-1,0,1])line(c,pale,[-11,i*6,-38+Math.abs(i)*9,i*6],3)
      dot(c,ink,0,0,15);dot(c,dark,0,0,13);dot(c,mid,-1,-1,11)
      c.save();c.rotate(w.angle)
      for(let i=0;i<6;i++){
        if(w.roller==='drill'&&!w.drilled){
          polygon(c,ink,[-6,-11,-3,-18,5,-12])
          polygon(c,pale,[-3,-11,-2,-15,2,-12])
        }else fill(c,pale,-3,-13,6,3)
        c.rotate(pi/3)
      }
      c.restore()
      if(w.wait){
        c.strokeStyle=light;c.lineWidth=2.5;c.beginPath()
        c.arc(0,0,17,-pi*.5,pi*(1.5-w.wait/21));c.stroke()
      }
      insignia(c,w.roller,w.age)
      c.restore()
      return
    }
    c.rotate(w.angle)
    dot(c,ink,1,2,14.5)
    dot(c,'#3d1d68',0,0,13);dot(c,'#7734b6',-1,-1,11.7)
    dot(c,'#af55ee',-2,-2,9);dot(c,'#faadff',-3,-5,5)
    fill(c,'#fff9c6',-6,-8,5,3)
    for(let x of [-10,5]){
      fill(c,ink,x,-10,5,22);fill(c,'#ab8add',x+1,-9,2,20)
    }
    c.restore()
  }
  function device(c,p,g,t){
    c.save();c.translate(p.x,p.y)
    const lit=g.flags[p.flag]
    switch(p.kind){
      case 'feed':feeder(c,p,t);break
      case 'switch':
        dot(c,ink,0,0,18);dot(c,'#f5efaa',0,0,16)
        dot(c,lit?'#2bb36b':'#2f4acd',0,0,13)
        label(c,lit?'✓':p.text||'!',0,1,20,'white');break
      case 'bell':
        dot(c,ink,0,-1,13);dot(c,lit?on:gold,0,-1,11)
        fill(c,ink,-14,3,28,7);fill(c,lit?on:'#fc9b0e',-13,5,26,3)
        fill(c,light,-7,-6,3,8);dot(c,'#7a4318',0,10,3)
        break
      case 'eye':case 'hoop':{
        const active=p.kind==='eye'?!g.net:g.elapsed>=p.from&&g.elapsed<p.until&&!p.hit
        if(active)pool(c,0,0,42,'#ffee56bb')
        dot(c,ink,0,0,17)
        dot(c,active?gold:p.hit?on:'#8087a2',0,0,15)
        dot(c,ink,0,0,10)
        if(p.kind==='hoop')label(c,p.hit?'✓':String(p.order||1+p.from/480),0,1,14,active?'#ffe929':'#fff')
        else dot(c,'#244593',0,0,8)
        if(active)shine(c,-9,-10,t)
        break
      }
      case 'warp':
        fill(c,ink,-16,-16,32,32);fill(c,'#fb5b30',-15,-15,30,30)
        fill(c,!p.requires||g.flags[p.requires]?'#eb2412':'#652939',-13,-13,26,26)
        c.rotate(({up:-.5,right:0,down:.5,left:1})[p.dir||'right']*pi)
        wedge(c,-2,0,light);wedge(c,7,0,light)
        break
      case 'ladder':
        for(const i of [-13,11]){fill(c,ink,i-1,-15,6,30);fill(c,light,i,-14,3,28)}
        for(const i of [-10,0,10]){fill(c,ink,-12,i-1,24,6);fill(c,p.touched?on:light,-12,i,24,3)}
        break
      default:S.puzzlePad?.(c,p,g,t)
    }
    c.restore()
  }
  function dropArt(c,m,{edge,start,end}){
    // Local y points into the court. Leave the black lip visible against
    // dark floors and bracket it with two snapped, striped rail ends.
    const [x,y]=[[start,0],[m.w*32,start],[end,m.h*32],[0,end]][edge],len=end-start
    c.save();c.translate(x,y);c.rotate(edge*pi/2)
    fill(c,'#080722',0,0,len,12)
    for(let i=0;i<len;i+=32){
      polygon(c,'#080722',[i,7,i,16,i+8,13,i+15,22,i+21,15,i+26,17,i+32,12,i+32,7])
      line(c,'#faf1cd',[i,16,i+8,13,i+15,22,i+21,15,i+26,17,i+32,12],2)
      polygon(c,'#4f416f',[i+8,12,i+15,19,i+19,14,i+16,7,i+14,12])
      polygon(c,'#ffcd32',[i+10,6,i+16,1,i+22,6,i+22,10,i+16,6,i+10,10])
    }
    for(const i of [-6,len-5]){
      fill(c,ink,i,0,11,20);fill(c,gold,i+2,0,7,18)
      for(const j of [5,13])line(c,ink,[i+2,j,i+9,j-4],4)
    }
    c.restore()
  }
  function carbonPath(c,g,t){
    const tiles=g.map.tiles.filter(a=>a.pair&&!a.gone)
    if(tiles.length!==2)return
    const [a,b]=tiles,points=[a.x+16,a.y+16,b.x+16,b.y+16]
    c.save();c.setLineDash([5,6])
    c.lineDashOffset=S.db.data.options.motion?0:-t/3
    line(c,'#0d2451c0',points,5);line(c,'#9efcff',points,2)
    c.setLineDash([])
    for(const v of tiles){
      c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(v.x-2,v.y-2,36,36)
      c.strokeStyle='#83ffff';c.lineWidth=2.5;c.strokeRect(v.x-2,v.y-2,36,36)
    }
    c.restore()
  }
  function floorArt(c,g,t){
    const m=g.map
    if(m.rules.targ){
      // Last Belt starts on top of a recessed gearbox. The warning lanes
      // and targets must remain unbroken across this part of the floor.
      c.save();c.globalAlpha=.45;gearbox(c,g,t);c.restore()
    }
    if(S.seamReady(g)){
      const {x,y,w,h}=m.seam
      c.save();c.setLineDash([6,5])
      c.strokeStyle='#fcffe4';c.lineWidth=3;c.strokeRect(x,y,w,h);c.restore()
      label(c,'SAVE',x+w/2,y+h/2,12,light)
    }
    for(const p of m.devices)if(p.kind==='feed'&&p.warn){
      c.save();c.setLineDash([12,8])
      const [x,y]=S.axes[p.direction]
      const ray={x:p.x,y:p.y,vx:x,vy:y}
      const reach=(x?m.w:m.h)*32-16
      // Show cover. A brass roller passes exactly one ordinary panel.
      let wall=!p.guide&&S.firstContact(ray,m.tiles,reach,13)
      const face=wall&&wall.hits[0].tile
      if(p.roller==='drill'&&face?.type==='chip'&&!face.pin&&!face.pinned&&
         !(face.pair&&m.exit?.flags?.includes('copied'))){
        wall=S.firstContact(ray,m.tiles.filter(tile=>tile!==face),reach,13)
      }
      const len=wall?Math.min(reach,wall.distance+13):reach
      line(c,'#200a2e88',[p.x,p.y,p.x+x*len,p.y+y*len],5)
      line(c,rollerInks[p.roller]?.[2]||'#ffed7a',[p.x,p.y,p.x+x*len,p.y+y*len],2)
      c.restore()
    }
    S.puzzleFloor?.(c,g,t)
    for(const d of m.rules.drops||[])dropArt(c,m,d)
  }
  function overlayArt(c,g,t){
    if(g.kit==='carbon')carbonPath(c,g,t)
    if(g.level.id==='main.targ')gearbox(c,g,t)
    for(const p of g.map.devices)device(c,p,g,t)
    if(g.thread)line(c,light,[g.thread.x,g.thread.y,g.ball.x,g.ball.y],2)
    if(g.net){
      const {x,y,w,h}=g.net
      fill(c,'#e9f8ff94',x,y,w,h)
      for(let a=0;a<Math.max(w,h)-5;a+=8){
        if(w>h)line(c,'white',[x+a,y-2,x+a+4,y+h+2],2)
        else line(c,'white',[x-2,y+a,x+w+2,y+a+4],2)
      }
    }
    S.puzzleOverlay?.(c,g,t)
    if(g.kit==='bomb')S.bombArt(c,g)
    for(const w of g.weights)weight(c,w)
    if(g.ball.held)dot(c,light,g.ball.x,g.ball.y-18,2.5)
  }
  function topArt(c,g,t,v){
    if(g.level.id==='main.targ'||g.map.rules.targ){
      const time=Math.min(g.elapsed,2000)
      fill(c,ink,v.x,v.y,W-2*v.x,8)
      const w=(W-2*v.x)/2000
      fill(c,gold,v.x+time*w,v.y+1,w*(2000-time),6)
      for(let i of [480,960,1440,1900])fill(c,'#fff',v.x+i*w,v.y,3,9)
    }
    S.cardFrame?.(c,g,t,v)
    S.puzzleHUD?.(c,g,t,v)
  }
  Object.assign(S,{shutter,grate,detail,paintItem,feeder,gear,weight,device,floorArt,overlayArt,topArt,wedge,rollerInks})
})()
