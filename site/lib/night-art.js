(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,polygon,gradient,bolt,shine,pool,label,center}=S
  const ink='#070e2b',aqua='#5bfbf7',gold='#ffb31a',light='#fffca6'
  function locker(c,w,h){
    fill(c,'#35454e',0,0,w,h)
    const rand=S.rng(3107)
    for(let y=-34;y<h;y+=132)for(let x=-9;x<w;x+=56){
      const swap=rand()<.13
      const colors=swap?['#606683','#3d526f','#48576e']:['#6a768d','#3f6977','#3d5568']
      fill(c,gradient(c,x,y,54,30,colors),x+2,y,52,130)
      line(c,'#919ba0',[x+2,y+130,x+2,y,x+54,y],2)
      for(let j=0;j<5;j++){
        fill(c,'#314051',x+11,y+8+j*4,33,3)
        fill(c,'#70818c',x+11,y+8+j*4,33,1)
      }
      fill(c,'#182340',x+6,y+69,11,22)
      fill(c,'#838996',x+7,y+70,8,19)
      fill(c,'#4d576a',x+10,y+72,3,9)
      dot(c,'#121f3a',x+11,y+85,2)
      for(const j of [8,112])fill(c,'#213345',x+50,y+j,5,10)
      if(rand()>.72)for(let j=0;j<7;j++)fill(c,'#28313d75',x+4+rand()*40,y+110+rand()*14,7,2)
    }
    fill(c,gradient(c,0,0,0,h,['#0d153c33','#1a122a70','#11153699']),0,0,w,h)
    for(let x=75;x<w;x+=328)pool(c,x,0,224,'#c1ebda73')
  }
  function nightFloor(c,g,t){
    const m=g.map
    if(m.rules.night){
      const b=g.ball,amount=S.db.data.options.contrast?.24:.53
      fill(c,'rgba(4,6,36,'+amount+')',0,0,m.w*32,m.h*32)
      for(const p of m.devices)if(p.kind==='lamp'){
        pool(c,p.x,p.y,p.lit?208:61,p.lit?'#38ffdda4':'#382bff8f')
        if(p.lit){
          c.save()
          c.globalAlpha=.15
          for(let i=0;i<7;i++){
            polygon(c,'#bfefff',[p.x-22-i*4,p.y+30,p.x+12,p.y+8,p.x-40,p.y-160,p.x-54-i*7,p.y-155])
          }
          c.restore()
        }
      }
      pool(c,b.x,b.y,96,'#b7e8ff88')
      for(const t of m.tiles){
        if(t.gone||t.open||t.type!=='steel')continue
        fill(c,'#92ebff',t.x-1,t.y-1,34,34)
      }
    }
    if(m.rules.goal){
      const x=m.exit.x
      const active=!!g.deadline
      fill(c,'#151020',24,10,292,15)
      fill(c,'#c37f37',24,12,292,10)
      for(let a=27;a<312;a+=9)fill(c,'#312440',a,14,6,6)
      for(let a of [-30,30]){
        fill(c,ink,x+a,18,7,72)
        for(let i=0;i<64;i+=8)fill(c,'#bea795',x+a+2,19+i,3,6)
      }
      const y=active?66:36
      fill(c,ink,x-39,y,84,64)
      fill(c,active?'#205579':'#233957',x-34,y+4,74,56)
      for(let j=0;j<7;j++){
        line(c,'#d5f9ff',[x-33,y+4+8*j,x+40,y+4+8*j])
        line(c,'#d5f9ff',[x-32+11*j,y+2,x-32+11*j,y+60])
      }
      for(let a of [-39,38])fill(c,'#eab06f',x+a,y,6,64)
      fill(c,active?aqua:'#b66c32',x-39,y,83,6)
      if(!active){
        fill(c,'#282133',x-39,y+14,83,27);S.keyBow(c,'square',x-13,y+27);S.keyBow(c,'triangle',x+17,y+27)
      }else{
        const d=g.deadline-g.elapsed
        fill(c,ink,x-39,39,84,17)
        fill(c,d<360?'#ff7865':aqua,x-37,41,80*d/2000,13)
        for(const mark of [60,180,360])if(d>=mark)fill(c,light,x-38+80*mark/2000,37,2,21)
      }
    }
    S.organFloor?.(c,g,t)
    S.doublesFloor?.(c,g,t)
    S.finaleFloor?.(c,g,t)
    S.cardFloor?.(c,g,t)
  }
  function nightPad(c,p,g,t){
    if(p.kind==='lamp'){
      dot(c,ink,0,0,18)
      dot(c,p.lit?light:aqua,0,0,16)
      dot(c,p.lit?'#e59c17':'#1940d3',0,0,12)
      if(p.lit)dot(c,light,-1,-1,7)
      else{
        dot(c,'#aed9ff',0,-3,6)
        fill(c,ink,-3,3,7,5);fill(c,light,-2,4,5,2)
        shine(c,-5,-6,t)
      }
    }else if(p.kind==='plunger'){
      fill(c,ink,-27,-19,54,38);fill(c,g.deadline?'#59aaaf':'#94192f',-25,-17,50,34)
      S.keyBow(c,'triangle',-12,0);S.keyBow(c,'square',12,0)
      if(g.keys>=2)S.wedge(c,-38,0,light)
    }else{
      S.organPad?.(c,p,g,t)
      S.doublesPad?.(c,p,g,t)
      S.finalePad?.(c,p,g,t)
      S.cardPad?.(c,p,g,t)
    }
  }
  function nightOverlay(c,g,t){
    S.organOverlay?.(c,g,t)
    S.doublesOverlay?.(c,g,t)
    S.finaleOverlay?.(c,g,t)
    S.cardOverlay?.(c,g,t)
  }
  function specialDoor(c,g,t){
    if(g.map.rules.last)return S.sign(c,g)
    if(g.map.rules.goal)return true
    if(g.map.rules.home)return S.homeDoor(c,g,t)
    return S.cardDoor?.(c,g,t)
  }
  function puzzleHUD(c,g,t,v){
    S.organHUD?.(c,g,t,v);S.finaleHUD?.(c,g,t,v)
    if(g.deadline){
      const w=532,x=S.W/2-w/2
      fill(c,ink,x,0,w,15)
      fill(c,g.deadline-g.elapsed>360?aqua:gold,x+3,3,(w-6)*Math.max(0,g.deadline-g.elapsed)/2000,9)
    }
    if(g.ring.length||g.kit==='bomb'){
      const {x,y,w,h}=S.keyPocket(g,v)
      fill(c,'#061438dc',x,y,w,h)
      for(const [i,k]of g.ring.entries())S.keyFace(c,k,x+24+40*i,y+22)
      if(g.kit==='bomb'){
        const cx=x+30+g.ring.length*40
        dot(c,g.bomb?'#736a83':gold,cx,y+23,18)
        S.fuseIcon(c,'bomb',cx,y+23,1.08)
      }
    }
  }
  S.materials.locker=locker
  Object.assign(S,{nightFloor,nightPad,nightOverlay,specialDoor,puzzleHUD})
})()
