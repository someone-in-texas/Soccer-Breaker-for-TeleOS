(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,polygon,pool,gradient,bolt,shine,label,trackSpan:w,trackRise:h}=S
  const ink='#12112c',lit='#ffedaf',gold='#ffaf28',aqua='#67fbe6'
  function wash(c,width,height){
    const rand=S.rng(290)
    fill(c,'#27486c',0,0,width,height)
    const n=Math.floor(height/219)||1
    for(let row=0;row<n;row++){
      const y=height*row/n-32,size=height/n
      for(let i=0;i<size+64;i+=32)for(let j=-8;j<width;j+=32){
        const pink=((i+j+8)%64)
        fill(c,pink?'#306795':'#477692',j+1,y+i+1,31,31)
        fill(c,pink?'#4389a9':'#669399',j+1,y+i+1,31,2)
      }
      for(let x=-51;x<width;x+=130){
        const cap=rand()<.28?'#ad5c7f':'#529caa'
        fill(c,ink,x,y+12,129,158)
        fill(c,'#98b7c4',x+2,y+14,124,150)
        fill(c,gradient(c,x,y,18,140,[cap,'#9bb2b1','#445177']),x+4,y+16,121,145)
        fill(c,'#2b385b',x+11,y+36,106,22)
        for(let j=0;j<7;j++)fill(c,j%3===0?'#ffdd80':'#7fdfbb',x+18+j*6,y+41,4,11)
        dot(c,'#77928f',x+103,y+47,8);dot(c,'#decdac',x+101,y+46,6)
        for(let j of [0,1]){
          const base=j?y+226:y+110
          c.save();c.translate(x+64,base)
          if(j){c.globalAlpha=.15;c.scale(1,.6)}
          dot(c,'#27395f',0,0,45);dot(c,'#8dabc3',0,0,41);dot(c,'#396283',0,0,38);dot(c,'#122a50',0,0,34)
          dot(c,gradient(c,0,-24,0,51,['#1d3656','#3369a2',cap]),0,0,29)
          c.rotate(-.55)
          for(const i of [-20,-10,8])fill(c,'#aae5fc44',i,-22,6,39)
          c.restore()
        }
      }
      fill(c,gradient(c,0,y,0,size,['#05134988','#0c10499d','#112353c4','#151641ad']),0,y,width,size)
      for(let x=24;x<width;x+=164){
        pool(c,x+60,y+28,110,'#68fff970')
        fill(c,'#e5fdff',x,y+32,127,2)
        polygon(c,'#baffff0e',[x,y+34,x+121,y+34,x+192,y+size,x-81,y+size])
        for(let j=0;j<8;j++)fill(c,'#9fd7fb22',x+rand()*120,y+200+rand()*90,3,56)
      }
    }
  }
  function ring(c,x,y,active,seconds=0){
    if(active)pool(c,x,y,42,'#ffdb4b99')
    dot(c,ink,x,y,18);dot(c,active?lit:gold,x,y,16);dot(c,ink,x,y,11)
    dot(c,active?aqua:'#395798',x,y,9)
    if(seconds){
      c.beginPath();c.arc(x,y,20,-Math.PI/2,Math.PI*seconds*2-Math.PI/2)
      c.lineWidth=3;c.strokeStyle='#ffffb3';c.stroke()
    }
  }
  function rail(c,points,live){
    line(c,'#10223e',points,17);line(c,live?'#b9ecec':'#65567a',points,14)
    line(c,'#395481',points,11)
    c.save();c.setLineDash([3,4])
    line(c,live?'#ffedc0':'#9f92bf',points,5);c.restore()
    line(c,ink,points,2)
  }
  function doublesFloor(c,g,t){
    if(!g.helper)return
    const r=g.map.rules.helper,a=g.helper
    if(r.second){
      const {x,y}=r.origin
      rail(c,[x+w,y,r.second.x,y,r.second.x,r.second.y],a.shift)
      for(let i=x+w+30;i<r.second.x-25;i+=45)S.wedge(c,i,y,a.shift?lit:'#817994')
    }
    for(const [i,k]of [r.origin,r.second].entries()){
      if(!k)continue
      const {x,y}=k,live=i===0?!a.shift||a.stage===1:a.shift
      fill(c,'#b1f9ff32',x-14,y-h-15,w+28,h+30)
      rail(c,[x,y-10,x,y-h,x+w,y-h,x+w,y,x,y,x,y-15],live)
      S.wedge(c,x+42,y,live?lit:'#6b739a')
      polygon(c,'#d0ffff2f',[x-7,y+11,x+29,y-h-12,x+53,y-h-12,x+19,y+11])
      if(i===1||r.eye){
        const f=Math.max(0,a.far-g.elapsed)
        ring(c,x+w,y,!!g.flags.join||!!f,f/72)
        const near=g.map.devices.find(p=>p.kind==='join')
        if(near){
          c.save();c.setLineDash([3,4])
          line(c,'#ffedaec0',[x+w,y+12,x+w,near.y,near.x,near.y],2)
          c.restore()
        }
      }else if(a.gates){
        const k=a.open||g.flags.roll
        fill(c,ink,x+w-19,y-7,39,18)
        fill(c,k?aqua:a.lit?gold:'#655878',x+w-16,y+(k?0:-4),33,8)
        if(a.lit)fill(c,lit,x+w-15,y+(k?1:-3),30,2)
      }
      if(a.stage===i+1){
        const rem=a.q<=w?w-a.q:360-a.q+w
        fill(c,ink,x+12,y-h+19,w-24,17)
        fill(c,a.lit?aqua:'#544763',x+14,y-h+21,(w-28)*(1-rem/360),13)
        for(let j=1;j<4;j++)fill(c,'#193753',x+14+(w-28)*j/4,y-h+21,2,13)
        if(!a.lit)label(c,'×',x+w/2,y-h+28,19,lit)
      }
    }
    if(g.writing){
      const p=g.writing
      c.save();c.setLineDash([7,2])
      line(c,'#ffffe2',[p.x,p.y,g.ball.x,g.ball.y],4);c.restore()
    }
    if(g.stripe){
      const {x,y,w,h}=g.stripe
      fill(c,ink,x-2,y-2,w+4,h+4)
      fill(c,g.flags.line?aqua:'#fffef0',x-1,y-1,w+2,h+2)
    }
  }
  function doublesOverlay(c,g,t){
    const a=g.helper
    if(!a)return
    const r=g.map.rules.helper
    if(r.cover&&!a.lit){
      const tile=g.map.tiles.find(k=>k.id===r.cover)
      S.wedge(c,tile.x-9,tile.y+16,aqua)
    }
    if(a.open&&!g.flags.roll){
      for(const tile of g.map.tiles)if(tile.lock==='roll'){
        const left=Math.max(0,a.until-g.elapsed)
        fill(c,ink,tile.x+11,tile.y,9,32)
        fill(c,left<27?gold:aqua,tile.x+13,tile.y+1,5,30*left/96)
      }
    }
    c.save();c.translate(a.x,a.y)
    pool(c,0,0,29,'#78e7ffe3')
    dot(c,'#09153666',4,7,13)
    dot(c,ink,0,0,14)
    dot(c,gradient(c,-4,-8,11,18,['#ffffff','#e0faf9','#82bbd9']),0,0,12)
    c.save();c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.clip();c.rotate(a.angle*.3)
    for(let j of [-5,1])fill(c,'#1b55bd',-13,j,26,4)
    c.restore();dot(c,'#f8ffff',-4,-7,3)
    c.restore()
  }
  function tileDetail(c,a,g,t){
    if(a.detail==='lever'){
      const lit=g.helper.shift
      fill(c,ink,-13,-13,26,26)
      line(c,lit?aqua:gold,[-8,8,-8,0,-3,-6,5,-6],5)
      S.wedge(c,6,-6,lit?aqua:gold)
    }
    if(a.lock==='roll'){
      fill(c,ink,-12,-12,24,24)
      for(let x of [-8,3])fill(c,aqua,x,-8,5,16)
    }
    if(a.lock==='join')ringIcon(c)
    S.lastDetail?.(c,a,g,t)
  }
  function ringIcon(c){
    dot(c,ink,0,0,14);dot(c,gold,0,0,11);dot(c,ink,0,0,7)
  }
  function doublesPad(c,p,g,t){
    if(p.kind==='join'){
      const n=Math.max(0,g.helper.near-g.elapsed)
      ring(c,0,0,!!g.flags.join||!!n,n/72)
      if(g.flags.join)label(c,'✓',0,1,20)
    }
    if(p.kind==='wipe'){
      fill(c,ink,-28,-12,56,25)
      fill(c,'#b8474c',-26,-10,52,21)
      label(c,'ERASE',0,1,13)
    }
    if(p.kind==='lever')S.wedge(c,0,0,aqua)
  }
  function nightItem(c,o,t){
    if(o.kind==='wheel'){
      line(c,ink,[-8,8,2,8,6,-10,13,-10],7)
      line(c,lit,[-8,8,2,8,6,-10,13,-10],4)
      dot(c,ink,-4,5,11);dot(c,'#fffce3',-4,5,9);dot(c,'#8693b3',-4,5,6)
      dot(c,'#29355a',-4,5,3)
    }else S.lastItem?.(c,o,t)
  }
  S.materials.laundry=wash
  Object.assign(S,{doublesFloor,doublesOverlay,tileDetail,doublesPad,nightItem})
})()
