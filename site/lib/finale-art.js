(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,polygon,pool,label,shine,gradient,center,bolt,clamp}=S
  const light='#fff8ae',ink='#090921',gold='#ffaf23',aqua='#52ffee'
  function celestial(c,w,h){
    const stars=S.rng(888)
    fill(c,gradient(c,0,0,0,h,['#05092f','#25216a','#0f1350','#562d73','#bd5869']),0,0,w,h)
    pool(c,w*.38,h*.43,390,'#6136c183')
    for(let x=0;x<w;x+=3){
      const top=h*.59-Math.sin(x*.018)*17-x*.103+Math.cos(x/122)*42
      const amp=22+stars()*35+Math.cos(x*.024)*34
      fill(c,gradient(c,x,top-amp,0,amp+78,['#0d207300','#414af69a','#c04faba5','#654de26a','#0d207300']),x,top-amp,3,amp+78)
      for(let k=0;k<8;k++)fill(c,'#ffaecc48',x,Math.round(top-28+stars()*47),2,2)
    }
    for(let i=0;i<w*h/360;i++){
      const x=~~(stars()*w),y=~~(stars()*h),color=['#6b7ecf','#ffd6e5','#64bfda','#b28aff'][i%4]
      fill(c,color,x,y,1.6,1.6)
      if(i%55===1){
        pool(c,x,y,24,'#c197ff88')
        line(c,'#eddcff',[x-4,y,x+5,y],1.1);line(c,'#eddcff',[x,y-7,x,y+7],1.1)
      }
    }
    const orb=(x,y,r)=>{
      c.save();c.translate(x,y);c.rotate(-.24)
      const ring=(a,b,col,shift,weight)=>{
        c.beginPath();c.ellipse(0,0,r*1.78+shift,r*.26+shift*.22,0,a,b)
        c.strokeStyle=col;c.lineWidth=weight;c.stroke()
      }
      const arc=(a,b)=>{
        for(const [j,col,weight]of [[-9,'#dfa29082',9],[-4,'#ffd295bc',3],[1,'#f6786a9a',5],[7,'#a9f6f9c7',1],[11,'#efaca7',1]])ring(a,b,col,j,weight)
      }
      pool(c,0,0,r*1.66,'#ff517dd6')
      arc(Math.PI,2*Math.PI)
      dot(c,'#fcedaf',0,-1,r+1)
      dot(c,gradient(c,0,-r,0,r*2,['#ffeaa2','#e49fa0','#a7538f','#6a2d78','#301461']),0,0,r)
      c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip()
      for(let j=-r;j<r;j+=3)if(stars()>.4)fill(c,stars()>.5?'#ffdc9d4d':'#69276341',-r,j,2*r,3)
      fill(c,gradient(c,-r,0,r*1.6,0,['#f8bb8455','#7d407733','#141147b0']),-r,-r,2*r,r*2)
      c.restore()
      arc(0,Math.PI);c.restore()
    }
    orb(w*.64,h>600?152:120,85)
    for(let x=0;x<w;x+=4){
      const top=h-40-14*Math.sin(x/50)-stars()*5-32*Math.sin(x/121)
      fill(c,'#2d1d53',x,top,4,h-top)
      fill(c,'#ed8b87',x,top,4,2)
      if(stars()>.74)fill(c,'#ffef9e',x+2,top+14+stars()*40,1,3)
    }
    for(let x=0;x<w;x+=92){
      fill(c,'#0d1436',x,h-53,4,53)
      fill(c,'#c1b9e2',x,h-53,1,53)
      fill(c,'#131034',x,h-51,92,4)
      fill(c,'#6260d1',x,h-51,92,1)
      fill(c,'#1e1539',x,h-27,92,2)
      dot(c,'#fffef9',x+2,h-54,2.2)
      pool(c,x+2,h-54,16,'#ff639f94')
    }
  }
  function finaleFloor(c,g,t){
    const {rules:r}=g.map
    if(r.slides)for(const s of r.slides){
      const y=s.y,h=s.height+s.travel
      for(const a of [s.x+6,s.x+23]){
        fill(c,ink,a-2,y,9,h)
        fill(c,'#ff9d66',a,y,5,h)
        for(let b=y;b<y+h;b+=9)fill(c,ink,a,b,5,6)
      }
      const dir=s.progress<s.period/2?1:-1
      c.save();c.translate(s.x+16,s.y+s.offset+s.height/2)
      c.rotate(dir*Math.PI/2);S.wedge(c,0,0,aqua);c.restore()
    }
    if(r.home){
      const o=g.home
      if(!o.step&&g.stats.banks>=4)pool(c,816,400,42,'#ffff9adf')
      if(o.step>=4){
        for(const [x,y]of [[136,175],[187,193],[159,206]])shine(c,x,y,t)
      }
    }
    if(r.carriage)S.carriageFloor(c,g,t)
  }
  function finalePad(c,p,g,t){
    if(p.kind==='portal'){
      const on=g.home.step===p.step
      if(on)pool(c,0,0,46,'#ffe27fab')
      fill(c,ink,-19,-14,39,30)
      fill(c,'#abbdcb',-17,-13,35,26)
      fill(c,'#433258',-15,-10,31,21)
      fill(c,on?'#fb2f28':'#833c46',-13,-8,27,17)
      fill(c,on?'#ffdc82':'#a37773',-12,-7,24,2)
      if(on){
        fill(c,ink,-15,-20,31,10);fill(c,'white',-13,-18,27,6)
        c.rotate([0,Math.PI,-Math.PI/2,Math.PI/2][p.step])
        S.wedge(c,0,0,light)
      }else bolt(c,-2,-2)
    }
    if(p.kind==='register'){
      const lit=g.stamps>=p.n,next=p.n===(g.stamps||0)+1
      if(next)pool(c,0,0,48,'#ffcf3788')
      fill(c,ink,-17,-17,34,34);fill(c,lit?aqua:next?gold:'#616595',-15,-15,30,30)
      label(c,String(p.n),0,1,22,lit?ink:'white',lit?null:ink)
      if(next)S.wedge(c,-25,0,light)
    }
    if(p.kind==='spring'){
      fill(c,ink,-16,-16,32,32)
      fill(c,g.armed?aqua:gold,-13,-13,26,26)
      line(c,ink,[-8,9,-8,4,8,1,-8,-2,8,-5,8,-10],3)
    }
    S.carriagePad?.(c,p,g,t)
  }
  function lastItem(c,o,t){
    if(o.kind==='whistle'){
      c.rotate(-.38)
      fill(c,ink,-9,-10,25,14);fill(c,gold,-9,-8,23,10)
      dot(c,ink,-4,1,11);dot(c,gold,-4,1,9)
      dot(c,'#ce5019',-4,1,6);dot(c,light,-5,-1,4)
      fill(c,ink,5,-9,4,5);fill(c,'#fffaaa',10,-8,4,2)
    }
  }
  function lastDetail(c,v,g,t){
    if(v.detail==='reed'){
      fill(c,ink,-14,-14,28,28)
      for(let j=-12;j<=8;j+=7)polygon(c,g.flags.blown?aqua:gold,[-12,j,-12,j+4,12,j,12,j-4])
    }
    if(v.detail==='contact'){
      const horizontal=v.y===384
      const lit=!!g.home.step
      if(horizontal){fill(c,ink,-16,-16,32,9);fill(c,lit?aqua:gold,-16,-15,32,6)}
      if(!horizontal||v.x===800){fill(c,ink,-16,-16,9,32);fill(c,lit?aqua:gold,-15,-16,6,32)}
      if(v.x===800&&v.y===384){
        dot(c,ink,0,0,15);dot(c,lit?light:'#faf4d9',0,0,12);dot(c,'#c88943',0,0,10)
        c.rotate(g.home.angle*Math.PI/2+.42)
        fill(c,ink,-9,-2,18,4);fill(c,light,-5,-9,5,3)
        if(g.stats.banks>=4&&!lit)shine(c,7,-7,t)
      }
    }
    if(v.detail==='slide'){
      fill(c,'#1a2040',-13,-15,26,30)
      for(let y=-13;y<=8;y+=5)fill(c,'#d5dbea',-11,y,22,2)
      c.rotate((g.map.rules.slides.find(s=>s.ids.includes(v.id)).progress<
        g.map.rules.slides.find(s=>s.ids.includes(v.id)).period/2?1:-1)*Math.PI/2)
      S.wedge(c,0,0,light)
    }
    S.carriageDetail?.(c,v,g,t)
    S.specialTile?.(c,v,g,t)
  }
  function finaleOverlay(c,g,t){
    if(g.armed){
      const b=g.ball
      c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));S.wedge(c,23,0,light);c.restore()
    }
    S.carriageOverlay?.(c,g,t)
  }
  S.materials.celestial=celestial
  Object.assign(S,{finaleFloor,finalePad,finaleOverlay,lastDetail,lastItem,homeDoor:()=>true})
})()
