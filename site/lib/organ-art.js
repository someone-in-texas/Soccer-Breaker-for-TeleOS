(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,polygon,dot,gradient,pool,label,bolt}=S
  const ink='#050c26',brass='#b87731',light='#fff0b2',mint='#50ffe0'
  const enamel=['', '#ff9c53','#58ffdf','#dca0ff']
  const cues=()=>{const s=S.db.data.options;return s.visuals||s.mute||!s.master||!s.cues||S.audio.needsNotes()}
  function theatre(c,w,h){
    fill(c,'#090d26',0,0,w,h)
    const random=S.rng(1919)
    for(let x=-4;x<w;x+=38){
      const k=15+random()*100
      fill(c,gradient(c,x,0,36,0,['#0f1431','#3d2c61','#685993','#2e2251','#070d2a']),x,0,36,h)
      for(let i=-k;i<h;i+=154){
        fill(c,'#131941',x,i,37,19)
        fill(c,'#7c6395',x,i+1,36,3)
        fill(c,'#473066',x,i+7,36,7)
        for(let n=6;n<33;n+=6)fill(c,'#654a7f',x+n,i+18,1,126)
      }
    }
    fill(c,gradient(c,0,0,0,h,['#12072a7a','#100828ba','#1d2339','#1c1a47']),0,0,w,h)
    for(let y=h*.46;y<h;y+=32)for(let x=-30;x<w;x+=32){
      line(c,'#453a60',[x+30,y,x,y,x,y+30])
      line(c,'#120c37',[x+3,y+28,x+28,y+28,x+28,y+3])
      dot(c,'#494974',x+5,y+6,1.5)
    }
    for(let x=24;x<w+32;x+=176){
      fill(c,'#120e2f',x-9,h-140,44,160)
      fill(c,gradient(c,x-9,h-140,44,0,['#38204e','#63496d','#1d143c']),x-7,h-139,39,139)
      for(let i=0;i<5;i++){
        line(c,'#110929',[x-4+i*8,h-22,x-4+i*8,h-133],4)
        line(c,'#45b6cd',[x-4+i*8,h-22,x-4+i*8,h-25-random()*97],2)
      }
      pool(c,x+7,h-38,120,'#6a4fff77')
    }
  }
  function slot(c,x,y,n,col,a=1){
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*10*a+x
      const h=(n===2?6:n===3?15-j*2:17)*a
      fill(c,col,u-3*a,y-h/2,6*a,h)
    }
  }
  function organFloor(c,g){
    const b=g.musicBox
    if(!b)return
    const m=g.map
    for(const p of m.devices){
      if(p.kind!=='tune')continue
      const {x,y,note:n}=p,on=cues()&&b.flash>g.elapsed&&b.note===n
      const length=96+27*(3-n)
      const col=enamel[n],z=y-55
      pool(c,x,y,on?166:98,col+(on?'b3':'70'))
      if(m.rules.night)pool(c,x,y-70,138,'#747ce833')
      // Bevel the caps in strips so the water glass keeps its pixel steps.
      c.save()
      c.translate(Math.round(x),Math.round(z))
      const a=gradient(c,-36,0,72,0,['#231130','#77542f','#f2d680','#723631','#151532','#773f35','#201430'])
      const glass=gradient(c,-28,0,56,0,['#132234','#295985','#91d2d3','#2b567d','#0d2146','#327a9e','#1a2555'])
      for(let j of [-37,37]){
        fill(c,ink,j-5,-length-12,9,length+31)
        fill(c,a,j-4,-length-11,7,length+28)
      }
      fill(c,ink,-30,-length-25,60,length+30);fill(c,glass,-28,-length-22,56,length+20)
      fill(c,col+(on?'c8':'45'),-27,-length-20,54,length+17)
      for(const j of [-23,-21,13,24])fill(c,'#fffbe46f',j,-length-19,1,length+15)
      for(const i of [-length-10,-length-1,-31,-6,6]){
        fill(c,ink,-35,i,70,10);fill(c,a,-34,i+1,68,7)
        fill(c,light,-22,i+1,12,2)
        bolt(c,-29,i+3);bolt(c,24,i+3)
      }
      fill(c,ink,-27,-21,54,15);slot(c,0,-14,n,col,.7)
      fill(c,col,-23,-5,46,2)
      const amp=on?1:.4
      c.globalAlpha=amp
      polygon(c,gradient(c,0,14,0,86,[col+'df',col+'11']),[-28,14,28,14,54,80,-54,80])
      c.globalAlpha=1
      if(on){pool(c,0,-53,89,col+'b0');slot(c,0,-61,n,'#ffffcc',1.29)}
      else for(let k=0;k<5;k++)fill(c,col+'aa',-14,-44-7*k,7+k*4,2)
      c.restore()
    }
  }
  function organPad(c,p,g,t){
    const b=g.musicBox
    if(!b)return
    if(p.kind==='tune'){
      const active=b.phase==='answer',on=cues()&&b.note===p.note&&b.flash>g.elapsed
      dot(c,ink,0,0,22)
      dot(c,on?'#ffffaf':enamel[p.note],0,0,20);dot(c,'#1d143e',0,0,16)
      label(c,''+p.note,0,1,23,on?'#fffbae':'white',null)
      if(active){
        fill(c,ink,-17,16,34,8)
        fill(c,'white',-15,17,30,5)
      }
      if(g.elapsed-b.miss<28&&p.over)label(c,'×',0,-28,22,'#ff996a')
    }
    if(p.kind==='answer'||p.kind==='listen'){
      const play=p.kind==='answer',lit=b.phase==='ready'
      const col=play?mint:light
      if(lit)pool(c,0,0,36,col+'88')
      fill(c,ink,-34,-18,68,36)
      fill(c,lit?col:brass,-32,-16,64,32)
      fill(c,lit?'#272043':'#231839',-30,-13,60,24)
      label(c,play?'PLAY':'REPLAY',0,0,play?16:13,lit?col:'#d6c5c8',null)
      if(play&&lit)S.wedge(c,-43,0,mint)
    }
  }
  function organOverlay(c,g,t){
    if(!g.map.rules.outerStar||g.stats.circuit)return
    const star=g.map.items.find(i=>i.outer)
    const {x,y}=star
    fill(c,ink,x-15,y-2,30,18)
    label(c,'↻',x,y+7,18,light)
    const lamps=g.outer||[]
    for(const [i,dx,dy] of [[0,0,-24],[1,24,0],[2,0,23],[3,-24,0]]){
      dot(c,ink,x+dx,y+dy,5)
      dot(c,lamps.includes(i)?mint:brass,x+dx,y+dy,3.7)
    }
  }
  // Edge pointers use this same rectangle, including automatic captions
  // when volume is at zero. Never reserve space for an unheard bar.
  function organStrip(g,v){
    const b=g.musicBox
    if(!b?.heard.length||!g.started||!cues())return null
    const y=(g.ball.y-v.oy)*v.zoom+v.y
    const top=y<100?S.H-v.y-57:v.y+3
    const w=46*b.heard.length+18
    return {x:Math.round((S.W-w)/2),y:top,w,h:54}
  }
  function organHUD(c,g,t,v){
    const rect=organStrip(g,v)
    if(!rect)return
    const b=g.musicBox,x=rect.x+9,top=rect.y
    fill(c,'#020b28ef',rect.x,top,rect.w,rect.h)
    let hits=b.hit
    for(const [i,n]of b.heard.entries()){
      const x0=x+i*46
      const lit=b.phase==='play'&&b.flash>g.elapsed&&i===b.heard.length-1
      fill(c,lit?'#6562a7':'#161b46',x0,top+5,42,43)
      if(n){
        label(c,String(n),x0+21,top+25,29,enamel[n])
        if(hits-->0)fill(c,mint,x0,top+45,42,5)
      }else{
        fill(c,light,x0+6,top+21,30,10)
        fill(c,ink,x0+8,top+23,26,6)
      }
    }
  }
  S.materials.organ=theatre
  Object.assign(S,{organFloor,organPad,organOverlay,organStrip,organHUD})
})()
