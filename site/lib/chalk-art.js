(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,label,polygon,pool,bolt,gradient,wedge,inks,clamp}=S
  const ink='#08112c',paper='#fffbea',gold='#ffc422',red='#f33a29',mint='#64ffcf',lit='#fffca0'
  const tau=2*Math.PI
  function trophy(c,x,y,k=1){
    c.save();c.translate(x,y);c.scale(k,k)
    line(c,ink,[-7,-9,-16,-9,-13,-1,-5,1,5,1,13,-1,16,-9,7,-9],5)
    line(c,gold,[-7,-9,-14,-9,-12,-2,-6,0,6,0,12,-2,14,-9,7,-9],2)
    fill(c,ink,-5,1,10,9);fill(c,ink,-11,9,22,6)
    fill(c,'#95542c',-9,10,18,3);fill(c,lit,-5,10,10,3)
    fill(c,gold,-2,2,4,8)
    polygon(c,ink,[-11,-14,11,-14,9,0,4,5,-4,5,-9,0])
    polygon(c,gold,[-9,-12,9,-12,7,-1,3,3,-3,3,-7,-1])
    fill(c,'#c96019',4,-10,3,9);fill(c,paper,-6,-10,3,9);fill(c,lit,-8,-12,16,2)
    c.restore()
  }
  function tool(c,kind,x,y,k=1){
    c.save();c.translate(x,y);c.scale(k,k)
    const pen=(coords,col,w)=>{line(c,ink,coords,w+3);line(c,col,coords,w)}
    if(kind==='rip'){
      c.rotate(.72);pen([0,13,0,-5,5,-11],paper,3)
      pen([0,-4,-5,-7,-5,-12],paper,2)
      dot(c,red,-5,-12,3)
      fill(c,ink,-5,-2,10,16);fill(c,'#fe5126',-3,0,6,12);fill(c,lit,-2,1,2,9)
    }else if(kind==='stud'){
      c.rotate(-.48)
      fill(c,ink,-6,-10,12,23);fill(c,'#f58e0f',-4,-10,8,21)
      for(let i=-2;i<12;i+=4)line(c,lit,[-4,i,4,i-3],1.5)
      fill(c,ink,-11,-13,22,11);fill(c,gold,-9,-11,18,7);fill(c,lit,-8,-11,16,2)
    }else{
      pen([0,12,0,3,10,3,10,-7,4,-7],paper,2)
      fill(c,ink,-11,-13,20,12);fill(c,'#06cbe0',-9,-11,16,8)
      fill(c,paper,-8,-10,13,2);fill(c,ink,-4,5,8,9);fill(c,gold,-2,6,4,7)
    }
    c.restore()
  }
  function hatch(c,a,t,hidden){
    c.save();c.translate(a.x,a.y)
    if(!hidden)pool(c,0,0,42,'#77f5ffbf')
    fill(c,ink,-16,-16,32,32)
    fill(c,hidden?'#658293':mint,-14,-14,28,28)
    fill(c,hidden?'#234052':'#154c66',-12,-12,24,24)
    tool(c,a.kind,0,0,.83)
    if(hidden){
      for(let k=-9;k<=9;k+=6)fill(c,'#0e173da8',k,-13,3,26)
      if(a.back>t)label(c,'!',0,0,22)
    }else S.shine(c,11,-10,t)
    c.restore()
  }
  function net(c,v,sw){
    c.save();c.translate(v.x,v.y)
    if(sw)c.scale(-1,1)
    fill(c,ink,-16,-46,34,92)
    fill(c,'#113350',-16,-42,29,84)
    for(let i=-12;i<12;i+=8)fill(c,'#92c5db',i,-42,1.5,84)
    for(let i=-38;i<42;i+=8)fill(c,'#81c1d6',-16,i,29,1.5)
    fill(c,mint,12,-45,4,90)
    for(const y of [-43,43]){
      fill(c,ink,-16,y-3,36,6);fill(c,paper,-16,y-2,33,4)
      dot(c,ink,17,y,6);dot(c,paper,17,y,4)
    }
    c.rotate(Math.PI)
    wedge(c,-4,0,gold);wedge(c,4,0,gold)
    c.restore()
  }
  function gateMarks(c,g){
    g.map.nets.forEach((p,j)=>net(c,p,j))
    const current=S.courtClock.gate(g),left=360-g.t%360
    for(const [i,p]of g.map.gates.entries()){
      if(g.stage&&i!==1)continue
      const on=p===current
      c.save();c.translate(p.x,p.y)
      if(on)pool(c,0,0,64,'#81ff9f96')
      dot(c,ink,0,0,25);dot(c,on?mint:'#8c99af',0,0,22)
      dot(c,ink,0,0,19)
      if(on){
        c.beginPath();c.arc(0,0,16,-tau/4,(g.stage?1:left/360)*tau-tau/4)
        c.lineWidth=4;c.strokeStyle=left<60&&!g.stage?gold:mint;c.stroke()
        for(const j of [-1,1]){
          fill(c,ink,-8,j*24-3,16,6);fill(c,lit,-6,j*24-2,12,4)
        }
      }
      label(c,String(i+1),0,1,18,on?paper:'#b4becc',null)
      if(on&&!g.stage&&left<60)label(c,'→'+(1+(i+1)%3),0,34,15,lit)
      c.restore()
    }
    for(const a of g.map.chutes){
      c.save();c.translate(a.x,a.y)
      if(a.x>g.map.w*16)c.rotate(Math.PI)
      for(let i=0;i<2;i++)wedge(c,i*10-4,0,'#71b5d8')
      c.restore()
    }
  }
  function stroke(c,l,t){
    const live=t>=l.fire,col=inks[l.owner-1]
    if(!l.pieces.length)return
    c.save();c.translate(l.x,l.y);c.rotate(Math.atan2(l.v,l.u))
    for(const [a,b]of l.pieces){
      const len=b-a
      fill(c,ink,a,-10,len,20)
      fill(c,paper,a,-8,len,16)
      if(len>2){
        c.save();c.beginPath();c.rect(a+1,-7,len-2,14);c.clip()
        if(live){
          fill(c,red,a,-7,len,14)
          for(let i=a+3;i<b;i+=13)fill(c,lit,i,-7,5,14)
        }else{
          fill(c,col,a,-7,len,14)
          for(let i=a-14;i<b;i+=12)line(c,ink,[i,-8,i+10,8],5)
        }
        c.restore()
      }
    }
    c.restore()
  }
  // Reserve the marker and count separately from the stripe. The court can
  // close in while a shot is pending. The dots must stay inside the new rail.
  function chalkSigns(g){
    const signs=[],edge=g.map.edge
    const bound=(x,y,w,h)=>({
      x:clamp(x,edge.x+w+1,edge.x+edge.w-w-1),
      y:clamp(y,edge.y+h+1,edge.y+edge.h-h-1),w,h
    })
    const visible=g.lanes.filter(l=>l.pieces.length)
    for(const l of visible){
      const d=Math.min(13,l.length/2)
      signs.push({...bound(l.x+d*l.u,l.y+d*l.v,10,10),owner:l.owner})
    }
    for(const l of visible){
      if(l.fire<=g.t)continue
      const across=Math.abs(l.v)>Math.abs(l.u)
      const dx=across?25*Math.sign(l.v):0,dy=across?0:18*Math.sign(l.u)
      let choice,best=Infinity
      for(const back of [17,37,57,77]){
        const d=Math.max(0,l.length-back)
        for(const side of [1,-1]){
          const x=l.x+l.u*d+dx*side,y=l.y+l.v*d+dy*side
          const pt=bound(x,y,15,6)
          let cost=back*.05+Math.abs(pt.x-x)+Math.abs(pt.y-y)
          for(const b of signs)if(Math.abs(b.x-pt.x)<b.w+16&&Math.abs(b.y-pt.y)<b.h+7)cost+=300
          for(const a of g.loose)if(Math.abs(a.x-pt.x)<31&&Math.abs(a.y-pt.y)<22)cost+=120
          if(g.ground&&S.dist(S.courtClock.gate(g),pt)<36)cost+=90
          if(cost<best){best=cost;choice=pt}
        }
      }
      signs.push({...choice,teeth:Math.ceil((l.fire-g.t)/24)})
    }
    return signs
  }
  function drawSign(c,{x,y,owner,teeth}){
    if(owner){
      fill(c,ink,x-10,y-10,20,20);fill(c,inks[owner-1],x-8,y-8,16,16)
      label(c,String(owner),x,y+1,15,ink,null)
    }else{
      fill(c,ink,x-15,y-6,30,12)
      for(let j=0;j<3;j++)fill(c,j<teeth?paper:'#424c78',x-12+j*9,y-3,6,6)
    }
  }
  function roller(c,p,live){
    c.save();c.translate(p.x,p.y)
    if(p.dir==='up')c.rotate(Math.PI)
    fill(c,ink,-24,-16,48,32);fill(c,live?'#1bb477':'#da561e',-22,-14,44,28)
    for(let j=-20;j<19;j+=6)fill(c,ink,j,-13,3,26)
    c.rotate(Math.PI/2)
    wedge(c,1,0,live?mint:paper)
    c.restore()
  }
  function show(c,g){
    const m=g.map,e=g.show,t=g.t
    if(!g.plain&&!g.last&&t>=e.at-72&&(t<e.end||e.live)){
      if(e.kind==='change'){
        for(const p of m.rollers)roller(c,p,e.live)
      }else for(const a of m.tiles)if(a.door){
        if(!e.live||!e.wait){
          for(const x of [a.x+2,a.x+26])fill(c,e.live?mint:gold,x,a.y+3,4,25)
          if(!e.live)label(c,'↑',a.x+16,a.y+17,21,lit)
        }else{
          c.save();c.globalAlpha=.54;c.drawImage(S.shutter,a.x,a.y,32,16);c.restore()
        }
      }
    }
    if(g.coming)for(const p of g.coming.spots)hatch(c,{...p,kind:g.coming.kind},t,true)
    for(const p of g.loose)hatch(c,p,t,p.back>t)
    if(g.lanes.length<4)S.house.splinters(c,g)
  }
  function warning(c,g){
    const {w,h,edge}=g.map
    const time=g.foldAt-g.t
    const strips=(box,full)=>{
      const {x,y,w:across,h:down}=box
      for(const [a,b,u,v] of [[0,0,w*32,y],[0,y,x,down],[x+across,y,x,down],[0,y+down,w*32,y]]){
        if(u<=0||v<=0)continue
        c.save();c.beginPath();c.rect(a,b,u,v);c.clip()
        fill(c,full?'#08182cd4':'#a72d284f',a,b,u,v)
        for(let i=a-v;i<a+u;i+=24)line(c,full?'#5b718332':'#ffb534ad',[i,b,i+v,b+v],8)
        c.restore()
      }
      c.strokeStyle=full?'#cadbeb':gold;c.lineWidth=2;c.strokeRect(x+1,y+1,across-2,down-2)
      if(!full){
        const d=clamp(1-time/120,0,1)
        for(let j=-1;j<=1;j+=2)for(let i=-2;i<=2;i++){
          c.save();c.translate(w*16+i*across/5,h*16+j*(down/2+Math.min(y-10,12+(1-d)*19)));c.rotate(-j*Math.PI/2)
          wedge(c,0,0,lit);c.restore()
          if(x){
            c.save();c.translate(w*16+j*(across/2+Math.min(x-10,12+(1-d)*19)),h*16+i*down/5);c.rotate(j===-1?0:Math.PI)
            wedge(c,0,0,lit);c.restore()
          }
        }
      }
    }
    if(g.stage)strips(edge,true)
    if(time<=120&&!g.last)strips(S.courtClock.nextEdge(g),false)
  }
  function paint(c,g,signs=chalkSigns(g)){
    warning(c,g)
    if(g.ground)gateMarks(c,g)
    show(c,g)
    for(const l of g.lanes)if(l.fire>g.t)stroke(c,l,g.t)
    for(const l of g.lanes)if(l.fire<=g.t)stroke(c,l,g.t)
    for(const sign of signs)drawSign(c,sign)
  }
  Object.assign(S,{trophy,tool,chalkSigns,chalkArt:paint})
})()
