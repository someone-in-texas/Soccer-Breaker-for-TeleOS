(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,pool,label,bolt,shine,polygon,gradient,center}=S
  const ink='#110d24',paper='#fffae3',gold='#ffc840',signal='#ff4c25'
  const metal=(c,x,y,w)=>gradient(c,x,y,w,0,['#252947','#7282a1','#e7e9da','#8696ae','#2b3553'])
  function carriageFloor(c,g,t){
    const {map:m,car:a}=g,r=m.rules,last=r.last
    if(g.alarm){
      fill(c,'#7d061f75',0,0,m.w*32,m.h*32)
      for(let x=76;x<m.w*32;x+=247){
        fill(c,ink,x-19,14,38,21)
        fill(c,'#ffc968',x-12,18,24,10)
        pool(c,x,24,172,'#ff691299')
        polygon(c,'#ff460d18',[x-13,24,x+13,24,x+156,489,x-156,489])
      }
      pool(c,g.ball.x,g.ball.y,146,'#ffc978aa')
    }
    if(!last){
      fill(c,'#fb962488',449,224,98,48)
      line(c,ink,[425,247,543,247],5)
      for(let x=429;x<544;x+=23){c.save();c.translate(x,247);c.rotate(g.alarm?Math.PI:0);S.wedge(c,0,0,gold);c.restore()}
    }
    const x0=(Math.min(...r.carriage.stops)-3)*32,x1=(Math.max(...r.carriage.stops)+3)*32
    fill(c,'#0d0c20aa',x0,0,x1-x0,390)
    for(let i=0;i<2;i++){
      const y=12+i*16
      fill(c,ink,x0,y,x1-x0,16);fill(c,'#6b758b',x0,y+2,x1-x0,6)
      fill(c,paper,x0,y+3,x1-x0,1)
      for(let x=x0;x<x1;x+=12)fill(c,'#39445f',x,y+8,5,6)
    }
    if(a.warn){
      for(const d of S.carriagePins){
        c.save();c.setLineDash([6,5])
        line(c,'#1f102c',[a.x+d,160,a.x+d,383],7)
        line(c,gold,[a.x+d,160,a.x+d,383],3)
        c.restore()
        pool(c,a.x+d,197,38,'#ff492bc4')
        label(c,'!',a.x+d,194,23,paper)
      }
    }
    if(last)quietHall(c,g)
  }
  function quietHall(c,g){
    const x=46*32,h=g.map.h*32,w=g.map.w*32-x
    fill(c,gradient(c,x,0,0,h,['#04071e','#070934','#19224d','#343969','#171731']),x,0,w,h)
    const rng=S.rng(100)
    for(let i=0;i<190;i++){
      const u=x+rng()*w,v=rng()*284
      fill(c,i%3?'#aba1c7':'#6a90c5',u,v,1.4,1.5)
      if(i%27===0)pool(c,u,v,23,'#7885fa55')
    }
    for(let i=0;i<w;i+=34){
      const dy=280+Math.sin(i/86)*18+rng()*8
      fill(c,'#131c41',x+i,dy,35,h-dy);fill(c,'#454d80',x+i,dy,35,1)
      fill(c,'#293360',x+i,298,34,h-298)
      fill(c,'#1e2341',x+i,298,2,h-298)
    }
    for(let y=298;y<h;y+=34){
      fill(c,'#1b253e',x,y,w,2);fill(c,'#3d4d7f',x,y+2,w,1)
    }
    fill(c,gradient(c,x,0,0,h,['#10153500','#0c193564','#07092198']),x,0,w,h)
    pool(c,g.map.exit.x,g.map.exit.y,152,'#ffd49f4a')
    for(let i=5;i<=11;i++){
      fill(c,'#fff2b7',x+50+(i-5)*71,334,29,4)
    }
    const u=45*32
    if(!g.silent){
      fill(c,ink,u-14,319,46,31)
      S.wedge(c,u-4,334,paper);S.wedge(c,u+12,334,paper)
    }
  }
  function sign(c,g){
    c.save()
    const d=g.map.exit
    c.translate(d.x,d.y)
    fill(c,ink,-7,0,14,74);fill(c,metal(c,-5,0,10),-5,0,10,72)
    for(let j=38;j<69;j+=8)dot(c,ink,0,j,2)
    const corners=[-16,-38,16,-38,38,-16,38,16,16,38,-16,38,-38,16,-38,-16]
    polygon(c,ink,corners.map(x=>x*1.08))
    polygon(c,'#fffdf0',corners)
    polygon(c,'#da2f18',corners.map(x=>x*.91))
    label(c,'STOP',0,1,22,'white',null)
    for(const y of [-28,28])dot(c,paper,0,y,2)
    c.restore()
    return true
  }
  function carriagePad(c,p,g,t){
    if(p.kind!=='alarm')return
    fill(c,ink,-26,-26,52,52);fill(c,'#8b8499',-24,-24,48,48)
    for(const x of [-22,17])for(const y of [-22,17])bolt(c,x,y)
    dot(c,ink,0,0,19);dot(c,g.alarm?'#53ebad':'#da2111',0,0,16)
    dot(c,g.alarm?'#189179':'#ff5438',0,-3,13)
    label(c,g.alarm?'✓':'!',0,-1,21)
    if(!g.alarm&&g.keys===2)shine(c,-8,-11,t)
  }
  function carriageDetail(c,t,g){
    if(t.detail!=='end')return
    const seed=S.rng(t.y*732+t.x*1721)
    fill(c,ink,-16,-16,32,32)
    fill(c,'#726275',-15,-15,30,30)
    fill(c,gradient(c,-16,-16,27,29,['#fff4cc','#d4b99a','#aea398']),-15,-15,27,27)
    line(c,paper,[-15,13,-15,-15,12,-15],1.7)
    for(let i=0;i<17;i++)fill(c,i%2?'#957e7665':'#fff9da88',-13+seed()*23,-13+seed()*23,1.7,1.8)
    if(seed()>.61)line(c,'#765d78',[2,-16,0,-9,2,-7,-2,-3])
  }
  function carriageOverlay(c,g,t){
    if(!g.car||g.silent)return
    const a=g.car
    c.save();c.translate(a.x,a.y)
    for(let x of [-72,38]){
      fill(c,ink,x-6,-140,13,155)
      for(let y=-130;y<0;y+=9){
        fill(c,'#c4ad87',x-4,y,8,7)
        fill(c,'#6c5e63',x-2,y+2,4,3)
      }
    }
    fill(c,ink,-101,-30,184,61);fill(c,'#733741',-98,-27,178,53)
    fill(c,'#aa4a28',-95,-25,171,46);fill(c,'#ffac55',-84,-25,143,4)
    for(let i=-87;i<=71;i+=13){
      polygon(c,'#312137',[i,-17,i+5,-17,i-1,-6,i-6,-6])
      bolt(c,i,10)
    }
    fill(c,ink,-39,-39,65,68)
    fill(c,metal(c,-35,0,53),-35,-36,58,60)
    for(let i=-29;i<23;i+=7)fill(c,'#32304c',-32,i,52,4)
    const rot=S.db.data.options.motion?0:a.t*.036
    S.gear(c,-77,-9,23,rot);S.gear(c,47,4,17,-rot)
    fill(c,ink,-98,25,204,17);fill(c,'#928f9b',-98,28,202,7);fill(c,'#ebe9ce',-98,28,202,2)
    for(let i=-95;i<106;i+=16)bolt(c,i,30)
    for(const [j,x]of S.carriagePins.entries()){
      const bottom=[62,54,65][j],y=-a.y+bottom+75
      fill(c,ink,x-8,36,16,y-22)
      fill(c,metal(c,x-6,0,11),x-6,36,12,Math.max(y-22,8))
      dot(c,ink,x,y,18);dot(c,'#87769b',x,y,16)
      dot(c,a.warn?gold:'#e3dce8',x-1,y-1,13)
      dot(c,a.warn?'#ff6935':'#fff8d6',x-4,y-5,7)
      line(c,'#3a315f',[x-12,y+4,x+12,y+4],3)
    }
    if(a.warn){
      fill(c,ink,-32,-15,54,16)
      fill(c,signal,-30,-13,50,12);fill(c,'#fff39d',-30,-13,50*a.left/76,12)
    }
    c.restore()
  }
  function finaleHUD(c,g,t,v){
    if(!g.alarm)return
    const x=S.W/2-265
    fill(c,ink,x,0,530,18);fill(c,'#a81121',x+3,3,524,12)
    fill(c,g.alarm-g.elapsed<360?gold:'#61ffe7',x+3,3,524*Math.max(0,g.alarm-g.elapsed)/2100,12)
  }
  Object.assign(S,{carriageFloor,carriageDetail,carriagePad,carriageOverlay,finaleHUD,sign})
})()
