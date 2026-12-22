(() => {
  'use strict'
  const S=globalThis.SB
  const {surface,fill,line,polygon,dot,label,bolt,gradient,square,picture}=S
  const {W,H}=S
  const palettes={
    china:['#fdfff4','#fcf8d6','#e9ddc3','#e2c7a6','#a58273','#493e5f'],
    sea:['#fffeeb','#97f6f0','#6ac5d8','#439aaa','#236787','#15315a'],
    iron:['#f9ffff','#b3c5d0','#8196b9','#536b93','#354466','#23243e'],
    violet:['#fff4fd','#f7caff','#b1a3df','#9580b6','#65508b','#262757'],
    mint:['#ffffff','#c6fff1','#95ddc2','#70c5a1','#376c81','#0c4767'],
    red:['#fffdeb','#ffb384','#ed5948','#bc302f','#8a2639','#5e1930']
  }
  const materials={}
  for(const [key,colors] of Object.entries(palettes))materials[key]=surface(32,32,c=>square(c,colors))
  const trim={gym:'china',mint:'sea',slate:'iron',works:'iron',dusk:'violet',opal:'sea',garden:'mint',cogs:'iron'}
  function tileSkin(a,g){
    if(a.type==='crate')return S.house.covers.crate
    if(a.type==='gate')return S.shutter
    if(a.type!=='steel')return null
    return materials[a.material||g.level.trim||trim[g.level.theme]]
  }
  function pool(c,x,y,size,bright,edge='#ffffff00'){
    const g=c.createRadialGradient(x,y,0,x,y,size)
    g.addColorStop(0,bright);g.addColorStop(1,edge)
    fill(c,g,x-size,y-size,size*2,size*2)
  }
  const floorCache=new Map()
  let area=0
  function paintBase(key,w,h,build){
    if(floorCache.has(key))return floorCache.get(key)
    while(floorCache.size&&(floorCache.size>=6||area+w*h>12000000)){
      const [old,img]=floorCache.entries().next().value
      area-=img.width*img.height
      floorCache.delete(old)
    }
    const p=surface(w,h,build)
    floorCache.set(key,p)
    area+=w*h
    return p
  }
  function wood(c,w,h){
    const rng=S.rng(2508)
    fill(c,'#9d5329',0,0,w,h)
    for(let y=0;y<h;y+=9)for(let x=-(y*61%134);x<w;x+=134){
      const color=['#de904b','#df9c5b','#d68841','#d08440','#e6a55c','#e09955'][Math.floor(rng()*6)]
      fill(c,color,x+1,y,133,8)
      fill(c,'#ffec9b88',x+2,y,131,1)
      for(let j=0;j<6;j++)fill(c,j%2?'#9c470928':'#fff4b740',x+Math.floor(rng()*97)+3,y+1+Math.floor(rng()*6),5+Math.floor(rng()*27),1)
      if(rng()<.3){
        const b=x+32+rng()*60
        line(c,'#8c442638',[b-18,y+3,b-6,y+5,b+5,y+5,b+21,y+1],1)
        fill(c,'#67311c55',b-2,y+3,6,2)
      }
    }
    c.save()
    c.strokeStyle='#fff4d7a6';c.lineWidth=4
    c.strokeRect(34,32,w-68,h-64)
    line(c,'#fdf3d391',[w/2,32,w/2,h-32],4)
    for(const [x,r] of [[w/2,68],[35,125],[w-35,125]]){
      c.beginPath();c.arc(x,h/2,r,0,Math.PI*2);c.stroke()
    }
    for(const x of [34,w-178]){
      fill(c,'#9a251e4a',x,h/2-60,144,120)
      c.strokeRect(x,h/2-60,144,120)
    }
    c.restore()
    for(let x=13;x<w;x+=275){
      for(let i=0;i<7;i++){
        const a=x+18*i
        polygon(c,'#fff6d025',[a,0,a+14,0,a+102,h,a+88,h])
      }
      pool(c,x+55,40,173,'#fff9c466')
    }
    fill(c,gradient(c,0,0,0,h,['#2e102b6b','#22203a00','#8e323100','#48122966']),0,0,w,h)
  }
  function china(c,w,h){
    const rng=S.rng(145)
    fill(c,'#10566d',0,0,w,h)
    for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
      const dark=(y%128===0||x%128===0)
      fill(c,dark?'#25818e':'#4eaba8',x+1,y+1,15,15)
      fill(c,'#a1ede48a',x+1,y+1,14,1)
      fill(c,'#bbfffa66',x+1,y+1,1,13)
      if(rng()>.56)fill(c,rng()>.5?'#d4f9e12d':'#0a31401c',x+1,y+1,15,15)
      if(x%128===0&&y%128===0){
        polygon(c,'#e4d282',[x+8,y+3,x+13,y+8,x+8,y+13,x+3,y+8])
        fill(c,'#205b6c',x+7,y+7,3,3)
      }
    }
    for(let x=0;x<w;x+=320)pool(c,x+78,60,198,'#82ffff8a')
    fill(c,gradient(c,0,0,0,h,['#0a4b6270','#03304c12','#04295678']),0,0,w,h)
  }
  function duct(c,x,y,width,d=10,col='silver'){
    fill(c,'#07122b',x,y+2,width,d+6)
    const shades=col==='silver'?['#465275','#a2afc2','#687a9a','#334367','#141634']:['#883317','#ffb340','#ce651f','#8b2d18','#451a24']
    fill(c,gradient(c,x,y,0,d,shades),x,y,width,d)
    for(let i=x+17;i<x+width-12;i+=89){
      fill(c,'#16192c',i,y-3,8,d+6)
      fill(c,gradient(c,x,y-2,0,d+4,shades),i+1,y-2,5,d+4)
      fill(c,'#fff4ae66',i+1,y+1,2,4)
    }
  }
  function metal(c,w,h,works=false){
    const rng=S.rng(155)
    fill(c,'#172039',0,0,w,h)
    for(let x=-12;x<w;x+=90)for(let y=-24;y<h;y+=89){
      fill(c,'#455370',x+2,y+2,87,87)
      fill(c,rng()>.5?'#334561':'#2b3b5a',x+4,y+4,85,85)
      fill(c,'#1b2844',x+8,y+7,72,71)
      fill(c,'#526183',x+8,y+76,72,2)
      for(const i of [10,75])for(const j of [5,84])bolt(c,x+i,y+j)
      if(rng()<.36){
        for(let a=0;a<9;a++){
          fill(c,'#090f26',x+16,y+12+7*a,55,5)
          fill(c,'#627591',x+16,y+12+7*a,55,1)
        }
      }else for(let i=0;i<150;i++)fill(c,'#98b7d817',x+8+~~(rng()*69),y+9+~~(rng()*65),1,1)
    }
    c.save();c.translate(w,0);c.rotate(Math.PI/2)
    for(let a=0;a<w;a+=235){
      duct(c,0,a+24,h,works?17:9)
      duct(c,0,a+45,h,9,works?'copper':'silver')
    }
    c.restore()
    for(let a=0;a<h;a+=225){
      duct(c,-2,a+46,w+4,12,'copper')
      duct(c,-2,a+63,w+4,8)
    }
    for(let a=0;a<w;a+=314){
      const x=a+47
      pool(c,x+33,0,180,'#80cfff9c')
      fill(c,'#010a1e',x,0,68,9)
      fill(c,'#e4ffff',x+2,2,64,4)
      polygon(c,'#aadaff0a',[x,7,x+68,7,x+175,h,x-100,h])
    }
    fill(c,'#09183963',0,0,w,h)
  }
  function base(c,zoom,ox,oy,pic){
    // Move a single raster by whole pixels. A fractional transform resamples
    // every grout line and carpet thread on every frame of a slow scroll.
    c.drawImage(pic,-Math.round(ox*zoom),-Math.round(oy*zoom))
  }
  function backdrop(c,g,v,t,ox,oy){
    const {theme}=g.level,m=g.map,w=m.w*32,h=m.h*32
    const sw=W-2*v.x,sh=H-2*v.y
    const builder={gym:wood,mint:china,slate:metal,works:metal,...S.materials}[theme]
    if(builder){
      const density=v.density||1,z=v.zoom*density,iw=Math.ceil(w*z),ih=Math.ceil(h*z)
      const img=paintBase([theme,w,h,iw,ih].join('/'),iw,ih,ctx=>{
        const art=surface(w,h,p=>builder(p,w,h,theme==='works'))
        ctx.imageSmoothingEnabled=true
        ctx.drawImage(art,0,0,iw,ih)
      })
      c.save()
      c.scale(1/density,1/density)
      base(c,z,ox,oy,img)
      c.restore()
    }else if(['sky','dusk','doorway','reservoir','foyer'].includes(theme)){
      const img=picture(theme)
      if(!img.naturalWidth){fill(c,'#197eda',0,0,sw,sh);return true}
      const fixed=S.db.data.options.motion
      const wide=!fixed&&w>sw/v.zoom+1?120:0,high=!fixed&&h>sh/v.zoom+1?90:0
      c.imageSmoothingEnabled=true
      c.drawImage(img,wide?-wide*ox/(w-sw/v.zoom):0,high?-high*oy/(h-sh/v.zoom):0,sw+wide,sh+high)
    }else return false
    if(S.db.data.options.contrast)fill(c,'#060e3499',0,0,sw,sh)
    return true
  }
  Object.assign(S,{pool,duct,wood,metal,china,tileSkin,backdrop,paintBase,materials:{}})
})()
