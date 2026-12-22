// Motion samples belong to a drawing of a ball, never to a save or replay.
(() => {
  'use strict'
  const S=globalThis.SB,{fill,line,polygon,dot,clamp}=S
  const tails=new WeakMap()
  function streak(c,b,frame,color){
    const still=S.db?.data.options.motion
    if(!(b.vx||b.vy)||still){
      tails.delete(b)
      if(still&&(b.vx||b.vy))line(c,'#ffffebcc',[-b.vx*15,-b.vy*15,-b.vx*24,-b.vy*24],2)
      return
    }
    let samples=tails.get(b)
    if(!samples||frame<samples[0].at||S.dist(b,samples[0])>26){
      samples=[]
      tails.set(b,samples)
    }
    if(!samples.length||frame>samples[0].at){
      samples.unshift({x:b.x,y:b.y,at:frame})
      while(frame-samples.at(-1).at>24)samples.pop()
    }
    // Follow the actual turn instead of flipping a line through the wall.
    // The narrow outer streaks separate, shorten and trade places as it rolls.
    const phase=frame*.16+b.skin*1.7
    const high=S.db?.data.options.contrast
    const fade=color?.69:.84
    c.save()
    c.lineCap='round'
    for(let k=-1;k<=1;k++){
      const wave=Math.sin(phase+2*k)
      const start=k===0?9:10+wave*2
      const end=(color?29:36)+wave*5-Math.abs(k)*6
      let length=0
      for(let i=1;i<samples.length&&length<end;i++){
        const a=samples[i-1],z=samples[i],d=S.dist(a,z)
        if(d<.1)continue
        const q=length+d
        if(q>start){
          const nx=(z.y-a.y)/d,ny=(a.x-z.x)/d
          const curve=k*(6+wave+1.6*Math.sin(q*.09+phase*.56))
          const x=nx*curve-b.x,y=ny*curve-b.y
          const f=1-clamp((q-start)/(end-start),0,1)
          c.globalAlpha=fade*f
          const points=[a.x+x,a.y+y,z.x+x,z.y+y]
          if(high)line(c,'#091837',points,5)
          line(c,k===0?(color||'#94f4ff'):'#fff9d6',points,(k?1.8:3.1)*f+1)
          if(k!==0&&i%17===0&&wave>.35)dot(c,'#fff7cb',z.x+x,z.y+y,1.7)
        }
        length=q
      }
    }
    c.restore()
  }
  function burst(c,e,f,still){
    c.save()
    c.translate(e.x,e.y)
    if(e.kind==='copy'){
      if(!still){
        c.setLineDash([6,5])
        c.lineDashOffset=-f*30
        line(c,'#0c2b55',[0,0,e.dx,e.dy],5)
        line(c,'#85faff',[0,0,e.dx,e.dy],2.5)
        dot(c,'white',e.dx*f,e.dy*f,4)
      }
      for(const [x,y] of [[0,0],[e.dx,e.dy]]){
        const r=still?17:12+13*f
        c.strokeStyle='#71faff';c.lineWidth=3;c.strokeRect(x-r,y-r,2*r,2*r)
      }
    }else{
      // A flattened spark at the contact point and chips thrown back into play.
      c.rotate(Math.atan2(e.dy,e.dx))
      const u=still?.36:f
      const palette=S.rollerInks[e.roller]||['#34144f','#b171f7','#ebbdff']
      if(u<.43)polygon(c,'#fffbce',[-10,0,-4,-5,-5,-15,1,-6,7,-9,3,0,7,9,1,6,-5,15,-4,5])
      for(let j=-2;j<=2;j++){
        const y=j*(3+u*15),x=-(5+u*(34-6*Math.abs(j))*(j===1?.7:1))
        const r=4-2*u
        fill(c,palette[0],x-r,y-r,r*2+1,r*2+1)
        fill(c,palette[j%2?2:1],x-r+1,y-r,r*2-1,r*2-1)
        if(!still)line(c,'#fff2aa',[x+3,y,x+8,y-j*3],1.6)
      }
    }
    c.restore()
  }
  function effects(g,still){
    const fx=g.fx??=[]
    while(fx.length&&g.elapsed-fx[0].start>30)fx.shift()
    for(const e of g.events){
      if(!still&&(e.points||e.kind==='crack')||e.kind==='impact'||e.kind==='copy')
        fx.push({...e,start:g.elapsed})
    }
  }
  Object.assign(S,{streak,burst,effects})
})()
