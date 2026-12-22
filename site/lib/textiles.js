(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,gradient,line,dot,polygon,pool,label,bolt,shine,W,H}=S
  const ink='#15122b',red='#d92231',gold='#ffcb2a',lit='#fff9bc',mint='#58f7e3'
  function carpet(c,w,h){
    const rand=S.rng(1436)
    fill(c,'#191944',0,0,w,h)
    for(let y=-30;y<h+90;y+=88)for(let x=-18;x<w+100;x+=117){
      c.save();c.translate(x+(y%176===-30?0:57),y);c.rotate(((x+y)%8)*.1)
      line(c,'#924686',[-12,2,6,8,-6,23,26,18,10,33],4)
      line(c,'#55286f',[-23,6,1,13,-14,32,17,26],2)
      polygon(c,'#286491',[6,-37,24,-6,48,-21])
      polygon(c,'#171742',[12,-33,24,-12,40,-21])
      for(let i=-1;i<=1;i++)line(c,'#916647',[-39,-23+i*6,-24,-21+i*6],2)
      dot(c,'#494aa7',-20,10,7);dot(c,'#171747',-20,10,4)
      for(let i=0;i<14;i++){
        const col=['#5a427c','#1f7784','#77326b','#675080'][i%4]
        fill(c,col,~~(rand()*104)-43,~~(rand()*72)-42,2+i%2,3)
      }
      c.restore()
    }
    for(let i=0;i<100;i++){
      const x=~~(w*rand()),y=~~(h*rand())
      fill(c,'#fff2ed12',x,y,12,1)
    }
    for(let x=0;x<w;x+=355)pool(c,x+185,50,340,'#b089e636')
    fill(c,gradient(c,0,0,0,h,['#11053211','#09204404','#17082468']),0,0,w,h)
  }
  function roses(c,w,h){
    fill(c,'#714261',0,0,w,h)
    for(let i=-h;i<w+h;i+=80){
      line(c,'#57284f',[i,0,i+h,h],2)
      line(c,'#895071',[i,0,i-h,h],2)
    }
    for(let y=0;y<h+50;y+=40)for(let x=0;x<w+90;x+=80){
      c.save();c.translate(x+(y%80?40:0),y)
      for(let d of [-1,1]){
        c.save();c.scale(d,1)
        line(c,'#af826d',[1,2,6,14,16,13,19,7,15,5,12,8],1.8)
        polygon(c,'#36444d',[0,0,10,-10,19,-9,13,-1])
        line(c,'#838164',[2,0,14,-7],1.6)
        c.restore()
      }
      for(let [x,y,r,col] of [[0,0,9,'#621438'],[-2,1,7,'#98284c'],[2,-2,5,'#bf5966'],[0,-1,3,'#711a36'],[-3,0,1.8,'#ffb797']])dot(c,col,x,y,r)
      c.restore()
    }
    fill(c,gradient(c,0,0,0,h,['#3f1026a1','#250b2126','#2e162884']),0,0,w,h)
  }
  function poolDeck(c,w,h){
    const rand=S.rng(884)
    fill(c,'#104971',0,0,w,h)
    for(let y=0;y<h;y+=23)for(let x=0;x<w;x+=23){
      const edge=x<46||y<46||x>w-55||y>h-52
      fill(c,edge?'#7db8c0':'#0886aa',x+1,y+1,22,22)
      fill(c,'#bef3f436',x+1,y+1,22,1);fill(c,'#bef3f436',x+1,y+1,1,22)
      fill(c,'rgba(12,40,93,'+(rand()*.26)+')',x+2,y+2,21,21)
    }
    fill(c,gradient(c,0,0,w,h,['#0d82a633','#0daac55e','#06346aa4']),0,0,w,h)
    for(let y=64;y<h-10;y+=96){
      for(let x=49;x<w-48;x+=13)fill(c,x%2?'#df4747aa':'#d7f0fc9e',x,y,11,4)
    }
    for(let x=72;x<w;x+=412)pool(c,x+20,h-66,204,'#54ffec77')
    for(let n=0;n<w*h/4200;n++){
      const a=rand()*w,b=rand()*h
      line(c,'#71fff132',[a,b,a+15,b-7,a+30,b+3,a+36,b+11,a+16,b+24,a-1,b+17,a,b],2)
      fill(c,'#bcffff3b',a+12,b-8,6,2)
    }
    polygon(c,'#07335c48',[w*.36,0,w*.49,0,w*.65,h*.38,w*.52,h*.38])
  }
  function keyBow(c,shape,x,y){
    c.save();c.translate(x,y)
    if(shape==='triangle'){
      polygon(c,ink,[-12,9,0,-13,12,9]);polygon(c,gold,[-9,7,0,-10,9,7])
      polygon(c,ink,[-4,4,0,-4,4,4])
    }else if(shape==='square'){
      fill(c,ink,-10,-10,20,20);fill(c,gold,-8,-8,16,16);fill(c,ink,-4,-4,8,8)
    }else{
      for(const r of [7,5.5])for(const [a,b] of [[0,-5],[-5,3],[5,3]])dot(c,r===7?ink:gold,a,b,r)
      for(const [a,b] of [[0,-5],[-5,3],[5,3]])dot(c,ink,a,b,2.9)
    }
    c.restore()
  }
  function keyFace(c,shape,x,y){
    c.save();c.translate(x,y)
    fill(c,ink,-4,0,8,17);fill(c,ink,-2,8,11,8)
    fill(c,gold,-2,0,4,15);fill(c,gold,0,10,7,4)
    keyBow(c,shape,0,-5);c.restore()
  }
  function ghostFace(c,t,g){
    const until=g.visible[t.band]
    if(!until&&!S.db.data.options.contrast){
      // In Deep Pile, the first encounter, the player can read a row of
      // stitches even before a bank reveals the hidden wall underneath.
      if(g.map.rules.stitches){
        fill(c,'#28112761',t.x+1,t.y,30,32)
        for(const x of [t.x+3,t.x+27])for(let y=t.y+2;y<t.y+32;y+=8){
          fill(c,'#22112f99',x+1,y+1,2,4)
          fill(c,'#f3ae8f96',x,y,2,4)
        }
      }
      return
    }
    c.save();c.globalAlpha=(until>g.elapsed||S.db.data.options.contrast)?.91:.32
    c.drawImage(S.faces.steel,t.x,t.y)
    fill(c,'#c49eff55',t.x+1,t.y+1,30,30)
    c.restore()
  }
  function orange(c,half='whole'){
    dot(c,ink,0,0,14);dot(c,'#b74611',0,0,12.5)
    dot(c,'#ff831f',-1,-1,11)
    if(half==='flesh'){
      dot(c,'#fff9b3',0,0,12);dot(c,'#ffc442',0,0,10)
      for(let i=0;i<8;i++){line(c,'#fff9d3',[0,0,0,10],1.6);c.rotate(Math.PI/4)}
    }else{
      for(const [x,y] of [[4,1],[7,-3],[1,6],[-3,3],[-4,8],[5,5]])dot(c,'#ca4f1d',x,y,1.3)
      if(half==='whole')polygon(c,'#4e9d43',[0,-10,7,-17,12,-16,8,-11])
      line(c,'#ffe780',[-8,-4,-6,-7,-2,-8],2.6)
    }
  }
  function puzzleItemArt(c,o,t){
    if(o.kind==='orange')orange(c)
    else S.nightItem?.(c,o,t)
  }
  function puzzlePad(c,p,g,t){
    if(p.kind==='socket'){
      dot(c,ink,0,0,17)
      dot(c,g.flags.juice?mint:'#ffd985',0,0,14);dot(c,'#603842',0,0,12)
      if(p.part)orange(c,p.part)
      else{
        c.rotate(p.position===1?p.dir*-Math.PI/2:p.dir===1?0:Math.PI)
        S.wedge(c,0,0,lit)
      }
    }else if(p.kind==='ticket'&&!p.used){
      c.rotate(-.27)
      fill(c,ink,-16,-11,32,22);fill(c,'#ffb119',-14,-9,28,18)
      line(c,'#832534',[-5,-8,-5,8],2)
      for(let i=-6;i<=6;i+=4)fill(c,'#fd6830',-13,i,4,2)
      S.wedge(c,5,0,'#fffabb')
    }else S.nightPad?.(c,p,g,t)
  }
  function puzzleFloor(c,g,t){
    const {map:m}=g
    if(m.rules.circuit){
      const marks=g.outer||[]
      for(const [i,x,y,w,h]of [[0,0,0,m.w*32,4],[1,m.w*32-4,0,4,m.h*32],[2,0,m.h*32-4,m.w*32,4],[3,0,0,4,m.h*32]]){
        fill(c,ink,x,y,w,h)
        fill(c,g.stats.circuit||marks.includes(i)?mint:gold,x+1,y+1,w-2,h-2)
      }
      if(m.rules.drift&&!m.rules.drift.shifted){
        line(c,ink,[928,302,1310,302],4)
        line(c,lit,[928,301,1310,301],2)
      }
    }
    const rail=m.rules.track
    if(rail){
      const {x,y,end,dir}=rail
      const pts=[x-96*dir,y,x,y,x,end,x+96*dir,end]
      line(c,'#14142d90',pts,12);line(c,'#93a1b8',pts,8);line(c,'#354464',pts,5)
      dot(c,ink,x+96*dir,end,11);dot(c,g.flags.juice?mint:red,x+96*dir,end,7)
    }
    S.nightFloor?.(c,g,t)
  }
  function puzzleOverlay(c,g,t){
    if(g.runner)S.weight(c,{...g.runner,angle:g.runner.t*.18})
    const d=g.map.exit
    if(d&&d.keys&&!S.ready(g)&&!g.map.rules.goal){
      const keys=g.map.items.filter(i=>i.kind==='key'&&!i.gone)
      keys.forEach((k,i)=>keyBow(c,k.shape,d.x+(i-(keys.length-1)/2)*19,d.y))
    }
    S.nightOverlay?.(c,g,t)
  }
  Object.assign(S.materials,{pool:poolDeck,carpet,roses})
  Object.assign(S,{keyBow,keyFace,ghostFace,puzzleItemArt,puzzlePad,puzzleFloor,puzzleOverlay})
})()
