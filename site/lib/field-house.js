// The Party rooms share a riveted frame. All fixed detail is drawn
// once per court, including the parquet, brass lamps and recessed pipes.
(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,polygon,dot,bolt,gradient,pool,gear,duct,W,H,paintBase,surface}=S
  const black='#050e22',silver='#b4c4cf',aqua='#81fccd',light='#fff5a1'
  const width=100
  function camera(m){
    const zoom=(m.fuse?[1.75,1.5,1.25]:[1.94,1.66,1.42])[m.size],w=m.w*32*zoom,h=m.h*32*zoom
    return {zoom,x:(W-w)*.5,y:(H-h)*.5,w,h}
  }
  function frame(c,x,y,w,h,weight,base,raised,shadow){
    for(const v of [[x,y,w,weight],[x,y,weight,h],[x+w-weight,y,weight,h],[x,y+h-weight,w,weight]])fill(c,base,...v)
    line(c,raised,[x,y+h-1,x,y,x+w-1,y],2)
    line(c,shadow,[x+w-1,y,x+w-1,y+h-1,x,y+h-1],2)
    line(c,shadow,[x+weight,y+h-weight,x+weight,y+weight,x+w-weight,y+weight],2)
    line(c,raised,[x+weight,y+h-weight,x+w-weight,y+h-weight,x+w-weight,y+weight],2)
  }
  function pill(c,x,y,r=4){
    dot(c,black,x+1,y+1,r+1);dot(c,'#243646',x,y,r)
    dot(c,'#7a8894',x-.5,y-.7,r*.81);dot(c,'#e0eff4',x-1,y-1.6,r*.45)
  }
  function vent(c,x,y){
    fill(c,black,x-30,y-15,60,30)
    frame(c,x-29,y-14,58,28,4,'#627789','#9cacba','#203548')
    for(let j=0;j<5;j++)for(const i of [-22,2]){
      fill(c,'#99b1bd',x+i,y-9+j*4,20,2);fill(c,'#465368',x+i,y-7+j*4,20,1)
    }
  }
  function lamp(c,x,y,on){
    fill(c,black,x-16,y-16,32,32)
    frame(c,x-15,y-15,30,30,5,'#55637a','#adbfca','#101e35')
    dot(c,black,x,y,10)
    dot(c,on?'#ed300b':'#8e3611',x,y,8)
    dot(c,on?'#ffe55e':'#fc960d',x-1,y-1,6.3)
    fill(c,on?'#fffdeb':light,x-4,y-5,5,4)
    if(on)pool(c,x,y,35,'#ffc8426a')
  }
  function tank(c,v){
    const rand=S.rng(256)
    fill(c,'#081628',0,0,W,H)
    c.save();c.beginPath();c.rect(width,0,W-2*width,H);c.clip()
    for(let y=-42;y<H;y+=94)for(let x=width-21;x<W-width;x+=105){
      fill(c,'#186863',x+1,y+2,102,90)
      fill(c,'#074749',x+2,y+4,99,86)
      frame(c,x+6,y+10,92,66,4,'#0b464a','#03232f','#1a6462')
      for(const [a,b]of [[4,4],[4,84],[95,4],[95,84]])bolt(c,x+a,y+b)
      for(let i=0;i<90;i++)fill(c,i%2?'#63d7c310':'#07112222',x+~~(rand()*99),y+~~(rand()*90),1,3)
    }
    for(const [a,b,flip]of [[width,0,1],[W-width,H,-1]]){
      c.save();c.translate(a,b);c.scale(flip,flip)
      const length=W-width*2
      for(const y of [12,27,40])duct(c,0,y,length,y===12?12:7)
      for(let x=45;x<length;x+=268){
        vent(c,x,18)
        for(let i=0;i<3;i++){
          const px=x+77+21*i
          fill(c,black,px-7,3,15,45)
          for(let j=0;j<6;j++)fill(c,j===0?'#c68962':'#698f85',px-5,4+j*7,12,4)
        }
      }
      c.rotate(-Math.PI/2)
      const gap=v.x-width
      for(let j=8;j<gap-9;j+=23)duct(c,-H-20,j,H+25,16,j%2?'copper':'silver')
      for(let j=0;j<3;j++)vent(c,-H/2+(j-1)*202,18)
      if(gap>85){
        for(let j=0;j<4;j++)gear(c,-H/2+(j-1.5)*149,gap*.55,Math.min(31,gap*.3),.7)
      }
      c.restore()
    }
    const {x,y,w,h}=v
    frame(c,x-20,y-20,w+40,h+40,20,'#344958','#74888d','#000d1e')
    frame(c,x-24,y-24,w+48,h+48,4,'#152431','#4e767d','#040c20')
    frame(c,x-6,y-6,w+12,h+12,5,'#132438','#465a6c','#020b1e')
    for(const side of [-1,1]){
      for(let i=-10;i<=10;i++)pill(c,W/2+i*(w-56)/20,H/2+side*(h/2+12),3.1)
      for(let i=-5;i<=5;i++)pill(c,W/2+side*(w/2+12),H/2+i*(h-58)/10,3.1)
    }
    c.restore()
  }
  function frameLamps(c,v,warning){
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j)
      lamp(c,W/2+i*(v.w/2+12),H/2+j*(v.h/2+12),warning)
  }
  function parquet(c,w,h){
    const rand=S.rng(504)
    const block=surface(128,128,p=>{
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
        p.save()
        p.translate(16+i*32,16+j*32)
        if((i+j)%2)p.rotate(Math.PI/2)
        fill(p,'#8b3910',-16,-16,32,32)
        for(let k=-16;k<16;k+=8){
          const col=['#c96316','#cb701f','#d37a21','#cd631a','#ba591b','#d47b25'][~~(rand()*6)]
          fill(p,col,-16,k,31,7)
          fill(p,'#ffec9040',-15,k,30,1)
          for(let l=0;l<5;l++){
            fill(p,l%2?'#51110e21':'#ffde7028',-14+~~(rand()*21),k+1+~~(5*rand()),2+~~(rand()*8),1)
          }
        }
        p.restore()
      }
    })
    const pattern=c.createPattern(block,'repeat')
    c.save();c.rotate(Math.PI/4)
    fill(c,pattern,0,-w,w+h,h+w)
    c.restore()
    const chalk='#2b3f2b9c'
    c.strokeStyle=chalk;c.lineWidth=2
    c.strokeRect(13,13,w-26,h-26)
    for(const x of [13,w-109])c.strokeRect(x,h/2-63,96,126)
    line(c,chalk,[w/2,14,w/2,h-14],2)
    c.beginPath();c.arc(w/2,h/2,61,0,Math.PI*2);c.stroke()
    for(let i=0;i<4;i++){
      const x=12+(i%2)*(w-24),y=12+Math.floor(i/2)*(h-24)
      c.save();c.beginPath();c.rect(13,13,w-26,h-26);c.clip()
      c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.stroke();c.restore()
    }
    for(let i=48;i<w;i+=178)pool(c,i,0,155,'#fff18646')
    fill(c,gradient(c,0,0,0,h,['#4d0b0310','#703b0300','#7b150431']),0,0,w,h)
  }
  const grass=surface(32,32,c=>{
    const rand=S.rng(191)
    fill(c,black,0,0,32,32);fill(c,'#142f48',1,1,30,30)
    for(let j=1;j<28;j+=3)for(let i=1;i<28;i+=3){
      const v=~~(rand()*3)+(j<7?2:j>21?0:1)
      fill(c,['#091e32','#085147','#067455','#209956','#81c54a','#c0ee72'][v],i,j,3+~~(rand()*3),5)
    }
    fill(c,'#8ef597',2,1,28,1);fill(c,'#2c3655',2,28,28,2)
    for(const x of [5,19,26]){
      fill(c,'#971c44',x,11+x%8,4,3);fill(c,'#ffe09e',x,10+x%8,3,2)
    }
  })
  const dark=surface(32,32,c=>S.square(c,['#edfcff','#7aa2ca','#28539d','#103f86','#092656','#051033']))
  const covers={
    chip:S.faces.chip,
    glass:surface(32,32,c=>{
      S.square(c,['#ffffff','#c2fcff','#46e7f4','#23aacd','#138198','#0b3e70'],true)
      for(const x of [6,11])line(c,'#ffffffbf',[x,14,x+6,6],2)
      fill(c,'#a8fffe',21,23,5,2)
    }),
    brick:surface(32,32,c=>{
      fill(c,black,0,0,32,32);fill(c,'#441a29',1,1,30,30)
      for(let j=0;j<3;j++){
        const y=1+j*10
        for(const [x,w]of j===1?[[1,6],[8,15],[24,7]]:[[1,14],[16,15]]){
          fill(c,'#9f3123',x,y,w,9);fill(c,'#ec6442',x,y,w-1,7)
          fill(c,'#ffbc83',x,y,w-1,1);fill(c,'#ff9663',x,y,1,7)
          fill(c,'#cd472b',x+w-4,y+4,3,2)
        }
        if(j<2)fill(c,'#f7cfab',1,y+9,30,1)
      }
      line(c,'#661b20',[25,1,20,9,21,12,15,15,16,19,10,22,9,29],2)
    }),
    crate:surface(32,32,c=>{
      S.square(c,['#fff4ae','#ffcf79','#e79742','#bb632f','#ae5123','#73311e'])
      fill(c,'#5d2a1c',4,4,24,24)
      for(let x=5;x<=20;x+=5){
        fill(c,'#be7137',x,5,4,21);fill(c,'#d99550',x,5,1,21)
      }
      polygon(c,'#682b1d',[3,25,24,4,28,7,8,28,3,28])
      polygon(c,'#ffbf62',[3,24,24,3,28,6,7,27,3,27])
      line(c,'#ffed9f',[3,25,25,3],1.5)
      for(const x of [2,27])for(const y of [2,27])fill(c,'#60281d',x,y,2,2)
    }),
    parcel:surface(32,32,c=>{
      S.square(c,['#fffce0','#ffe2ae','#f2b76f','#e2934f','#c66a42','#79323b'])
      for(const [x,y,w,h] of [[12,1,7,30],[1,12,30,7]]){
        fill(c,'#122b60',x,y,w,h);fill(c,'#e54660',x,y,w-1,h-1)
        fill(c,'#ff94a3',x,y,w===7?2:w,h===7?2:h)
      }
      fill(c,black,17,4,12,9);fill(c,'#fff7dc',17,4,11,8)
      for(const x of [18,19,21,24,26])fill(c,black,x,6,1,4)
    })
  }
  const shards={chip:['#ffe126','#fff5a1'],glass:['#30ddeb','#edffff'],brick:['#af4029','#ff9663'],
    crate:['#c87623','#ffd17d'],parcel:['#e54660','#ffda9b']}
  function splinters(c,g){
    if(S.db.data.options.motion)return
    for(const p of g.debris){
      const u=(g.t-p.t)/22
      for(let i=-2;i<=2;i++){
        const x=p.x+u*i*16,y=p.y-u*47+u*u*57+(i%2)*6
        fill(c,black,x-1,y-1,7,6)
        fill(c,shards[p.cover||'chip'][i%2?0:1],x,y,5,4)
      }
    }
  }
  function field(c,g,v){
    const m=g.map,{x,y,w,h,zoom}=v
    const key=w+'x'+h
    c.drawImage(paintBase('tank'+key,W,H,ctx=>tank(ctx,v)),0,0)
    const warn=m.fuse?g.t>=m.borders[g.stage]?.at-S.fuse.warning:
      g.t>=g.foldAt-120||(!g.plain&&g.t>=g.show.at-72&&g.t<g.show.at)
    frameLamps(c,v,warn)
    c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    if(m.style===0){
      const surf=paintBase('parquet'+key,m.w*32,m.h*32,ctx=>parquet(ctx,m.w*32,m.h*32))
      c.imageSmoothingEnabled=false;c.drawImage(surf,0,0,w,h)
    }else{
      S.backdrop(c,{map:m,level:m},v,g.t,0,0)
      if(m.style===2)fill(c,'#19174a73',0,0,w,h)
    }
    if(S.db.data.options.contrast)fill(c,'#09133266',0,0,w,h)
    if(m.fuse)fill(c,'#0713323f',0,0,w,h)
    c.scale(zoom,zoom)
    c.imageSmoothingEnabled=false
    S.tileShadows(c,m.tiles,'#1910326e',2,5)
    for(const a of m.tiles.slice(4)){
      if(a.gone||a.open)continue
      const steel=m.style===2?grass:m.style===0?dark:S.tileSkin(a,{level:m})
      const pic=a.door?S.shutter:a.cover?covers[a.cover]:steel
      c.drawImage(pic,a.x,a.y,32,32)
      if(m.fuse&&!a.cover)for(const j of [5,22])bolt(c,a.x+j,a.y+j)
      if(a.drilled){
        const px=a.x+16,py=a.y+16
        dot(c,black,px,py,5)
        dot(c,a.pinned?'#ff8b1d':'#7b4216',px,py,3.5)
        if(a.pinned){
          dot(c,black,px,py,10);dot(c,light,px,py,8)
          line(c,'#833130',[px-4,py+4,px+4,py-4],2)
        }
      }
    }
    c.restore()
  }
  Object.assign(S,{house:{camera,width,field,frame,lamp,pill,dark,covers,splinters}})
})()
