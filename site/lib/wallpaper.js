// Original repeating desktop tiles. Draw one swatch, including its neighbours
// at each seam, then stamp the same pixels across the entire court.
(() => {
  'use strict'
  const S=globalThis.SB
  const {surface,fill,line,dot,polygon,gradient}=S
  function repeat(width,height,bg,paint,cloth=false){
    let swatch
    return (c,w,h)=>{
      swatch??=surface(width,height,p=>{
        fill(p,bg,0,0,width,height)
        for(let y=-height;y<=height;y+=height)for(let x=-width;x<=width;x+=width){
          p.save();p.translate(x,y);paint(p);p.restore()
        }
        if(cloth){
          const rand=S.rng(width*1024+height)
          for(let i=0;i<width*height*.35;i++){
            const x=~~(rand()*width),y=~~(rand()*height)
            fill(p,i%2?'#fdedff16':'#0405262b',x,y,1+(y%2),2)
          }
        }
      })
      for(let y=0;y<h;y+=height)for(let x=0;x<w;x+=width)c.drawImage(swatch,x,y)
      fill(c,gradient(c,0,0,0,h,['#09082232','#17183808','#0a09352e']),0,0,w,h)
    }
  }

  // A relief of interlocking steps, with one light above the left corner.
  const garnet=repeat(96,96,'#4b112c',c=>{
    for(let j=0;j<4;j++)for(let i=0;i<2;i++){
      const x=i*48+(j%2)*24,y=j*24
      c.save();c.translate(x,y)
      const high=(i*2+j)%4<2
      polygon(c,high?'#ac2a36':'#832036',[0,0,24,12,24,36,0,24])
      polygon(c,high?'#6b1530':'#55162e',[24,12,48,0,48,24,24,36])
      polygon(c,high?'#e15245':'#c13a39',[0,0,24,-12,48,0,24,12])
      line(c,'#f97457',[1,0,24,-11,47,0],1.4)
      line(c,'#781732',[0,0,24,12,48,0],1)
      line(c,'#ff775055',[1,1,1,23,23,34],2)
      if(high){
        polygon(c,'#8d1c2b',[6,0,24,-9,42,0,24,9])
        polygon(c,'#511227',[8,0,24,-8,24,1,16,4])
        polygon(c,'#b01f2c',[24,-8,40,0,32,4,24,1])
        polygon(c,'#d6463c',[16,4,24,0,32,4,24,8])
        line(c,'#f9774c',[6,0,24,9,42,0],1.4)
      }
      c.restore()
    }
  })

  const rink=repeat(248,172,'#1d164c',c=>{
    // Planets, boomerangs and comet tails woven into a long-pile carpet.
    c.save();c.translate(42,38);c.rotate(-.38)
    dot(c,'#682f80',0,0,21);dot(c,'#884688',-3,-3,17)
    for(const [y,w]of [[-9,28],[-3,36],[3,32],[9,24]])fill(c,'#482363',-w/2,y,w,2)
    c.beginPath();c.ellipse(0,0,38,8,0,-.39,Math.PI+.36)
    c.lineWidth=4;c.strokeStyle='#2298ab';c.stroke();c.restore()
    for(const [x,y,a] of [[155,108,.4],[207,16,-.9],[45,143,2.5]]){
      c.save();c.translate(x,y);c.rotate(a)
      polygon(c,'#aa437d',[-29,7,0,-14,29,11,1,0])
      polygon(c,'#2e78a2',[-21,14,0,4,23,16,0,11])
      c.restore()
    }
    for(const [x,y,s]of [[113,13,1],[199,73,.72],[12,91,.63],[217,154,1]]){
      c.save();c.translate(x,y);c.scale(s,s)
      polygon(c,'#a58a50',[0,-14,3,-3,13,0,3,3,0,14,-3,3,-13,0,-3,-3]);c.restore()
    }
    for(const [x,y]of [[92,83],[236,49],[121,159]]){
      line(c,'#4a50a4',[x-32,y-2,x-10,y-8,x-19,y+9,x+4,y+5],5)
      line(c,'#30918d',[x-31,y-11,x+1,y-18],3)
    }
    const rand=S.rng(4887)
    for(let j=0;j<54;j++)fill(c,['#a45090','#6969ac','#277897'][j%3],~~(rand()*248),~~(rand()*172),2,4)
  },true)

  const concourse=repeat(144,144,'#2c7d7e',c=>{
    for(const [x,y,side]of [[0,0,1],[72,72,-1]]){
      c.save();c.translate(x,y);c.scale(side,1)
      line(c,'#194565',[-50,23,-28,1,8,1,45,-36],9)
      line(c,'#569596',[-53,15,-31,-7,4,-7,39,-42],3)
      line(c,'#17305c',[-26,-32,29,23,29,43],5)
      line(c,'#772e62',[20,-25,-21,16,-21,35],5)
      line(c,'#c5835e',[-10,-23,16,3],4)
      for(let j=0;j<4;j++)fill(c,'#406774',-45+j*7,32-j*4,4,12)
      polygon(c,'#926d81',[32,5,41,14,32,23,23,14])
      c.restore()
    }
  },true)

  const satin=repeat(96,96,'#12254e',c=>{
    for(let k=0;k<4;k++){
      c.save();c.translate(48,48);c.rotate(k*Math.PI/2)
      polygon(c,'#285597',[-48,-48,0,-48,0,0,-15,-15,-15,-33,-48,-33])
      polygon(c,'#4275ac',[-48,-48,-15,-48,0,-33,-33,-33])
      polygon(c,'#203776',[-15,-33,0,-18,0,0,-15,-15])
      line(c,'#5792c2',[-48,-48,-15,-48,0,-33],2)
      line(c,'#315488',[-44,-28,-20,-28,-20,-7],3)
      c.restore()
    }
  })
  const lagoon=repeat(80,40,'#11476b',c=>{
    for(let row=0;row<2;row++){
      c.save();c.translate(row*40,row*20)
      for(let i=0;i<6;i++){
        c.beginPath();c.arc(0,0,39-i*6,Math.PI,2*Math.PI)
        c.lineWidth=4;c.strokeStyle=['#277b91','#106184','#35828d'][i%3];c.stroke()
      }
      c.restore()
    }
  })
  const traces=repeat(152,112,'#143842',c=>{
    for(let i=0;i<2;i++){
      c.save();c.translate(76,56);c.rotate(i*Math.PI)
      for(let j=0;j<4;j++){
        const x=15+j*7,y=-16-j*6
        line(c,j===1?'#42877d':'#256763',[-76,y,-39,y,-22,y+17,x,y+17,x,12,x+15,27,76,27],3)
        dot(c,'#4d8673',x+15,27,4);dot(c,'#0e3642',x+15,27,2)
        fill(c,'#3a7572',-65+j*8,-51,4,11)
      }
      fill(c,'#102f40',-68,-43,35,26)
      fill(c,'#1b4e52',-65,-40,29,20)
      line(c,'#325561',[-65,-22,-63,-40,-36,-40],2)
      dot(c,'#826650',-59,-34,2)
      c.restore()
    }
  })
  const marquee=repeat(120,96,'#2e1945',c=>{
    for(const [x,y] of [[0,0],[60,48]]){
      c.save();c.translate(x,y)
      for(let i=-4;i<=4;i++){
        line(c,i%2?'#774467':'#6b355b',[0,0,i*7,-33+Math.abs(i)*4],3)
      }
      for(const s of [-1,1]){
        c.save();c.scale(s,1)
        line(c,'#a76a55',[0,-42,9,-34,9,-30,20,-23,20,-18,32,-12,32,0],2)
        line(c,'#684054',[0,-48,14,-38,14,-34,25,-27,25,-22,39,-15,39,-9],2)
        polygon(c,'#513058',[0,-13,14,-5,0,20])
        c.restore()
      }
      polygon(c,'#865a58',[0,-10,6,-2,0,9,-6,-2])
      c.restore()
    }
  },true)
  const plaid=repeat(88,88,'#21506a',c=>{
    for(let i=0;i<2;i++){
      c.save()
      if(i)c.transform(0,1,1,0,0,0)
      for(const [x,w,col] of [[0,27,'#121e44ab'],[37,3,'#9a625e'],[50,15,'#643960a6'],[57,2,'#af8257'],[72,3,'#519591']]){
        fill(c,col,x,0,w,88)
      }
      c.restore()
    }
    for(let x=-88;x<88;x+=4)line(c,'#a4d1cb1c',[x,0,x+88,88])
  },true)
  // A blue glass desktop. The bevel and the little white reflection on
  // each inset stay in the same corner when the pane turns.
  const opal=repeat(104,104,'#0b4565',c=>{
    for(const [x,y]of [[0,0],[52,52]]){
      const pane=[x,y-49,x+49,y,x,y+49,x-49,y]
      polygon(c,'#2677a2',pane)
      line(c,'#112e59',[x+50,y,x,y+50,x-50,y],5)
      line(c,'#569eba',[x-49,y,x,y-49,x+49,y],3)
      polygon(c,'#145e8d',[x,y-32,x+32,y,x,y+32,x-32,y])
      for(const [dx,dy,r]of [[-2,1,15],[19,-18,5],[-22,11,4]]){
        const a=x+dx,b=y+dy
        dot(c,'#11365e',a+1,b+2,r)
        const glass=c.createRadialGradient(a-r*.35,b-r*.45,0,a,b,r)
        glass.addColorStop(0,'#519ab9');glass.addColorStop(.72,'#12507f');glass.addColorStop(1,'#4197a7')
        dot(c,glass,a,b,r)
        dot(c,'#a7d0d8b3',a-r*.36,b-r*.47,r*.17)
      }
    }
  })
  // Spliced strips of ribbon and fat, off-register strokes in the pile.
  const confetti=repeat(244,184,'#21153d',c=>{
    for(const [x,y,a]of [[51,45,-.25],[181,134,2.75]]){
      c.save();c.translate(x,y);c.rotate(a)
      polygon(c,'#82316f',[-46,-29,34,-17,-13,36])
      polygon(c,'#371e59',[-32,-22,21,-13,-12,23])
      line(c,'#2a8198',[-43,9,-29,-4,-16,9,-3,-4,10,9,23,-4,35,9],6)
      line(c,'#3d478a',[-26,29,5,17,47,20],5)
      for(let k=0;k<6;k++)line(c,'#be755a',[k*6,-13,k*6+10,-30],2.3)
      c.restore()
    }
    for(const [x,y,a]of [[169,42,.42],[14,117,-.82],[84,152,.8],[225,76,.21]]){
      c.save();c.translate(x,y);c.rotate(a)
      for(let k=0;k<2;k++){
        c.beginPath();c.arc(k*6,0,24,-.3,3.7)
        c.strokeStyle=k?'#954479':'#53549d';c.lineWidth=5;c.stroke()
      }
      fill(c,'#4ca899',-6,-15,18,7)
      c.restore()
    }
    const rand=S.rng(1995)
    for(let j=0;j<45;j++){
      c.save();c.translate(rand()*244,rand()*184);c.rotate(rand()*3)
      fill(c,['#7363a8','#b05d92','#286f8f'][j%3],0,0,3,j%4?4:10)
      c.restore()
    }
  },true)
  const garden=repeat(120,128,'#0a3939',c=>{
    for(const [x,y]of [[0,0],[60,64]]){
      c.save();c.translate(x,y)
      for(const s of [1,-1]){
        c.save();c.scale(s,1)
        line(c,'#287263',[0,52,0,28,18,3,34,-3],4)
        for(const [a,b,k]of [[0,36,.75],[0,14,.42],[19,9,1.1]]){
          c.save();c.translate(a,b);c.rotate(k)
          polygon(c,'#236855',[0,0,-8,-14,-6,-22,0,-31,6,-23,8,-12])
          polygon(c,'#538164',[0,0,0,-31,7,-17,5,-9])
          c.restore()
        }
        polygon(c,'#80516a',[0,1,6,-17,24,-28,22,-11,10,-1])
        line(c,'#b57e58',[0,2,16,-14],2)
        c.restore()
      }
      polygon(c,'#ba6a59',[0,-6,-8,-21,0,-36,8,-21])
      dot(c,'#b99463',0,2,4)
      c.restore()
    }
  },true)
  const cogs=repeat(132,132,'#18243d',c=>{
    for(const [x,y,r]of [[0,0,46],[66,66,34]]){
      for(const [shift,col]of [[3,'#101a34'],[-1,'#424e6a'],[0,'#263856']]){
        c.save();c.translate(x,y+shift)
        for(let i=0;i<12;i++){
          c.rotate(Math.PI/6)
          fill(c,col,-6,-r-6,12,14)
        }
        dot(c,col,0,0,r-4)
        c.restore()
      }
      dot(c,'#152038',x,y,r-10);dot(c,'#303e58',x,y,r-13)
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,d=r*.48
        dot(c,'#17213e',x+Math.cos(a)*d,y+Math.sin(a)*d,Math.floor(r*.17))
      }
      dot(c,'#142036',x,y,9);dot(c,'#626079',x,y,6)
      line(c,'#212743',[x-4,y+4,x+4,y-4],3)
    }
  })
  const velvet=repeat(144,120,'#411530',c=>{
    for(const [x,y]of [[0,0],[72,60]]){
      c.save();c.translate(x,y)
      for(const s of [-1,1]){
        c.save();c.scale(s,1)
        line(c,'#823356',[0,-56,10,-29,34,-20,55,0,34,20,10,29,0,56],4)
        line(c,'#a0624f',[0,-45,8,-25,32,-16,48,0,32,16,8,25,0,45],1.6)
        polygon(c,'#893351',[31,0,42,-5,48,0,42,5])
        c.restore()
      }
      dot(c,'#251633',0,0,24)
      for(const r of [21,18,14]){
        c.beginPath();c.arc(0,0,r,-.7,1.5*Math.PI)
        c.strokeStyle='#613054';c.lineWidth=1.6;c.stroke()
      }
      polygon(c,'#79445e',[-21,-6,-9,-4,-6,-9,-15,-16])
      dot(c,'#995651',0,0,8);dot(c,'#422041',0,0,3)
      c.restore()
    }
  },true)
  Object.assign(S.materials,{garnet,rink,concourse,satin,lagoon,traces,marquee,plaid,
    opal,confetti,garden,cogs,velvet})
})()
