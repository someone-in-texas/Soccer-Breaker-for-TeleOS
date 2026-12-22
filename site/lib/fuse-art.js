(() => {
  'use strict'
  const S=globalThis.SB,F=S.fuse
  const {fill,polygon,dot,line,label,inks,clamp}=S
  const ink='#080f2a',white='#fffef0',gold='#ffdf46',mint='#65fcef'
  const chip={brake:mint,bomb:gold,curse:'#d294ff',speed:'#89fc71'}
  function icon(c,kind,x,y,size=1){
    c.save();c.translate(x,y);c.scale(size,size)
    if(kind==='bomb'){
      line(c,ink,[1,-7,4,-12,9,-12,11,-8],5)
      line(c,'#db8544',[1,-7,4,-12,9,-12,11,-8],2)
      dot(c,gold,11,-8,3);dot(c,white,11,-8,1.6)
      dot(c,ink,-1,2,11);dot(c,'#4c5278',-2,1,8.1);dot(c,'#1a2146',0,3,7)
      fill(c,white,-7,-3,4,3);fill(c,'#8996c7',-7,1,2,2)
      line(c,gold,[2,0,2,7],2.2);line(c,gold,[-1.5,3.5,5.5,3.5],2.2)
    }else if(kind==='brake'){
      // An aqua brake disc with two deep slots and a release arrow.
      dot(c,ink,0,0,13);dot(c,white,0,0,11);dot(c,'#10bbb7',0,1,10)
      dot(c,mint,0,-1,9)
      for(const a of [-6,1])fill(c,ink,a,-6,5,12)
      line(c,white,[6,9,11,4,7,2],2)
    }else if(kind==='speed'){
      fill(c,ink,-6,-14,12,12);fill(c,'#feab55',-4,-12,8,6)
      dot(c,ink,0,3,11);dot(c,white,0,3,9)
      fill(c,white,-6,-9,12,2);fill(c,'#58b584',-3,-7,6,4)
      dot(c,'#0e925d',0,4,8);dot(c,'#69dc45',0,2,7)
      polygon(c,'#ffff9c',[0,-4,-5,4,-1,4,-2,10,6,1,2,1,4,-4])
      dot(c,white,-6,-1,2)
    }else if(kind==='curse'){
      for(const a of [1,-1]){
        line(c,ink,[-10,a*10,10,-a*6],6)
        line(c,'#edbcff',[-10,a*10,10,-a*6],2.5)
      }
      dot(c,ink,0,-2,11);fill(c,ink,-7,2,14,10)
      dot(c,'#d28fff',0,-3,9);fill(c,'#ecb4ff',-5,3,10,6)
      for(const a of [1,-1]){
        dot(c,ink,4*a,-2,3.2);fill(c,ink,a*2-1,6,2,4)
      }
      polygon(c,ink,[0,1,2,4,-2,4])
    }
    c.restore()
  }
  function rail(c,p,g,x,y){
    const n=F.available(g,p),hot=p.fast>g.t||p.slow>g.t
    fill(c,ink,x-43,y+77,86,47)
    icon(c,'bomb',x-31,y+90,.72)
    label(c,String(n),x-12,y+91,19,n?gold:white,null)
    icon(c,'brake',x+11,y+90,.69)
    label(c,String(p.brakes),x+30,y+91,19,p.brakes?mint:white,null)
    label(c,'×',x-32,y+113,23,'#ff8876',null)
    label(c,String(p.hits),x-12,y+113,18,white,null)
    c.drawImage(S.house.covers[g.map.cover],x+1,y+104,16,16)
    label(c,String(p.cleared),x+30,y+113,17,white,null)
    if(hot)icon(c,p.fast>g.t?'speed':'curse',x+31,y+60,.85)
  }
  function signs(g){
    const marks=g.bombs.map(b=>({...b,w:15,h:15,teeth:true}))
    for(const p of g.players)if(p.press){
      const [x,y]=p.press.aim
      marks.push({x:p.ball.x+x*36,y:p.ball.y+y*36,w:15,h:15,teeth:true})
    }
    return marks
  }
  function ring(c,x,y,r,color,f=1,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    c.arc(x,y,r,-Math.PI/2,(2*f-.5)*Math.PI);c.stroke()
  }
  function placed(c,g,b){
    const left=b.fire-g.t,f=left/(b.fire-b.born)
    const col=left>45?gold:left>20?'#ff963e':'#ff4024'
    dot(c,ink,b.x,b.y,15)
    ring(c,b.x,b.y,12.5,col,f,3)
    if(b.owner){
      dot(c,inks[b.owner-1],b.x,b.y,9.5)
      label(c,String(b.owner),b.x,b.y+1,15,ink,null)
    }else{
      dot(c,gold,b.x,b.y,9.5)
      icon(c,'bomb',b.x,b.y,.64)
    }
    const u=2*Math.PI*(1-f)
    dot(c,white,b.x-Math.sin(u)*12.5,b.y-Math.cos(u)*12.5,2)
    line(c,ink,[b.x+6,b.y-9,b.x+10,b.y-15,b.x+14,b.y-13],3.5)
    line(c,gold,[b.x+6,b.y-9,b.x+10,b.y-15,b.x+14,b.y-13],1.7)
    dot(c,'#f35423',b.x+14,b.y-13,3)
    dot(c,white,b.x+14,b.y-13,1.7)
  }
  function danger(c,g,b){
    const left=b.fire-g.t
    for(const k of b.cells){
      const {x,y}=F.point(g.map,k)
      const w=left<=24?14:12
      fill(c,left>45?'#421d18a6':'#960929bf',x-w,y-w,w*2,w*2)
      const col=left>45?gold:light
      if(k===b.cell)continue
      for(const a of [-1,1]){
        const points=[x-6,y-6*a,x+6,y+6*a]
        line(c,ink,points,5);line(c,col,points,2.7)
      }
      const edge=b.x===x?0:1
      for(const d of [-1,1]){
        if(edge)fill(c,col,x-9,y+d*w-1,18,2)
        else fill(c,col,x+d*w-1,y-9,2,18)
      }
    }
  }
  const light='#fffbbb'
  function flame(c,g,b){
    const v=(g.t-b.fire)/F.fire,still=S.db.data.options.motion
    const r=still?12:15-Math.round(v*v*6)
    for(const i of b.cells){
      const {x,y}=F.point(g.map,i)
      fill(c,'#b12122',x-16,y-16,32,32)
      fill(c,'#ff6d0c',x-r,y-r,2*r,2*r)
      fill(c,gold,x-5,y-r,10,2*r);fill(c,gold,x-r,y-5,2*r,10)
      polygon(c,white,[x,y-r,x+4,y-3,x+r,y,x+3,y+4,x,y+r,x-3,y+4,x-r,y,x-4,y-3])
      if(!still)for(const dir of [-1,1]){
        fill(c,white,x+14*dir,y-dir*24*v,3,3)
        fill(c,gold,x+9*dir,y+dir*30*v,3,3)
      }
    }
  }
  function border(c,m,stage,hot){
    const {x,y}=stage,w=m.w*32,h=m.h*32,dx=x*32,dy=y*32
    c.save();c.beginPath()
    c.rect(0,0,w,h);c.rect(dx,dy,w-2*dx,h-2*dy);c.clip('evenodd')
    fill(c,hot?'#350c21f2':'#ae26263f',0,0,w,h)
    for(let i=-h;i<w;i+=25)line(c,hot?'#a22230':'#fea71f66',[i,0,i+h,h],8)
    c.lineWidth=hot?9:6;c.strokeStyle=hot?'#ff5222':gold
    c.strokeRect(dx,dy,w-2*dx,h-2*dy)
    c.restore()
    if(!hot){
      for(let u=dx+16;u<w-dx;u+=96)for(const a of [dy-15,h-dy+15])label(c,'!',u,a,23,gold)
      for(let v=dy+16;v<h-dy;v+=96)for(const a of [dx-15,w-dx+15])label(c,'!',a,v,23,gold)
    }
  }
  function art(c,g){
    const m=g.map,now=m.borders[g.stage-1],next=m.borders[g.stage]
    if(next&&next.at-g.t<=F.warning)border(c,m,next,false)
    if(now)border(c,m,now,true)
    for(const a of g.loose)if(a.at<=g.t){
      dot(c,ink,a.x,a.y+1,15);dot(c,chip[a.kind],a.x,a.y,14)
      dot(c,'#141832',a.x,a.y,12);icon(c,a.kind,a.x,a.y,.85)
    }
    for(const b of g.bombs)danger(c,g,b)
    for(const b of g.bombs)placed(c,g,b)
    for(const b of g.flames)flame(c,g,b)
    S.house.splinters(c,g)
    for(const p of g.players)if(p.alive){
      const b=p.ball
      if(p.fast>g.t||p.slow>g.t){
        ring(c,b.x,b.y,15,ink,1,4.5)
        ring(c,b.x,b.y,15,p.fast>g.t?chip.speed:chip.curse,clamp((Math.max(p.fast,p.slow)-g.t)/(p.fast>g.t?420:240),0,1))
      }
      if(p.press&&g.t-p.press.start>=F.hold){
        const [dx,dy]=p.press.aim
        ring(c,b.x,b.y,18,ink,1,5)
        ring(c,b.x,b.y,18,mint,1-(g.t-p.press.start)/F.stop,3)
        c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(dy,dx))
        S.wedge(c,29,0,white);S.wedge(c,40,0,mint)
        c.restore()
      }
    }
  }
  function bombArt(c,g){
    const b=g.bomb,m=g.map
    if(b){
      const scene={map:m,t:g.elapsed}
      if(g.elapsed>=b.fire)flame(c,scene,b)
      else{danger(c,scene,b);placed(c,scene,b)}
      return
    }
    // Mark a crate only when a bomb dropped here would actually reach it.
    const {cells}=S.footprint(g)
    for(const t of m.tiles){
      if(t.type!=='crate'||t.gone||!cells.includes(F.cell(m,t)))continue
      for(const i of [-1,1])for(const j of [-1,1]){
        const x=t.x+16+i*14,y=t.y+16+j*14
        const corner=[x-i*8,y,x,y,x,y-j*8]
        line(c,ink,corner,6);line(c,mint,corner,3)
      }
    }
  }
  Object.assign(S,{fuseIcon:icon,fuseArt:art,fuseRail:rail,fuseSigns:signs,bombArt})
})()
