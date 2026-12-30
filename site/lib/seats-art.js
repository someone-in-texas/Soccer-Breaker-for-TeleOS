(() => {
  'use strict'
  const S=globalThis.SB
  const {W,H,fill,line,dot,label,ball,polygon,gradient,clamp,inks,tool,trophy}=S
  const navy='#08112c',paper='#fffefa',gold='#ffdc35',mint='#54ffbe'
  function badge(c,n,bot,x,y,k=1,off=false){
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k)
    const col=off?'#8795a4':inks[n-1]
    fill(c,navy,-19,-16,38,31)
    if(!bot)polygon(c,navy,[-11,14,11,14,0,24])
    fill(c,paper,-16,-13,32,25)
    fill(c,col,-14,-11,28,21)
    if(!bot){
      polygon(c,paper,[-8,11,8,11,0,20])
      polygon(c,col,[-6,10,6,10,0,17])
    }
    label(c,String(n),0,1,21,navy,null)
    c.restore()
  }
  function knockout(c,a,g,m,x,y){
    const by=a.causes
    const compact=g.exhibition||by.length>2
    const top=y+(compact?56:63)
    label(c,'OUT',x,top+23,20,'#ffac9f',null)
    // Keep names within the 100px rail, including wide player-file names.
    c.font='900 17px Tahoma, Arial, sans-serif'
    c.fillStyle=paper
    c.fillText(S.matchName(m,a.num),x,top,92)
    const start=top+45
    if(!by.length)return c.fillText('Edge',x,start)
    if(by.length===1&&by[0]===a.num)return c.fillText(g.mode==='fuse'?'Own bomb':'Own stripe',x,start,92)
    const lines=g.exhibition?2:3
    for(let i=0;i<Math.min(by.length,lines);i++){
      const more=i===lines-1&&by.length>lines
      const text=more?'+'+(by.length-i)+' more':(i?'+ ':'By ')+S.matchName(m,by[i])
      c.fillStyle=more?paper:inks[by[i]-1]
      c.fillText(text,x,start+19*i,92)
    }
  }
  function rail(c,players,x,g,m){
    // A stand-alone demonstration has no match trophies. Leave room
    // below all four score panels for the corner badge.
    const tall=g.exhibition?130:H/4
    fill(c,gradient(c,x,0,S.house.width,0,['#142f40','#103240','#162e3d']),x,0,S.house.width,H)
    for(let i=0;i<4;i++){
      const y=tall*i,a=players[i]
      fill(c,'#030d24',x,y,100,4)
      fill(c,'#477385',x+1,y+4,98,2)
      if(!a){
        fill(c,'#061a2e68',x,y+6,99,tall-5)
        for(let j=0;j<6;j++){
          fill(c,'#071726',x+24,y+55+j*12,52,6)
          fill(c,'#435669',x+24,y+61+j*12,52,2)
        }
        continue
      }
      const cx=x+50
      const trophies=m?.rows.find(v=>v.num===a.num)?.trophies||0
      if(!a.alive)fill(c,'#0b1520c0',x,y+6,100,tall-6)
      const fuse=g.mode==='fuse'
      const small=fuse||!a.alive
      badge(c,a.num,a.cpu,cx,y+(small?27:43),small?1.08:1.43,!a.alive)
      if(!a.alive)knockout(c,a,g,m,cx,y)
      else if(fuse)S.fuseRail(c,a,g,cx,y)
      else if(g.ground){
        fill(c,navy,x+12,y+78,76,38)
        label(c,String(a.goals),cx,y+97,30,a.stamp?gold:paper,null)
        if(a.stamp)label(c,'★',cx-24,y+94,18,gold,null)
      }else if(a.kit)tool(c,a.kit,cx,y+95,1.14)
      else if(a.armed>g.t)label(c,'ARMED',cx,y+95,18,gold,null)
      else if(a.ready>g.t||g.t<180||g.t>=3480){
        fill(c,navy,cx-32,y+93,64,9)
        const n=a.ready>g.t?1-(a.ready-g.t)/180:g.t<180?g.t/180:0
        fill(c,mint,cx-31,y+94,62*n,7)
      }else label(c,'READY',cx,y+95,17,mint,null)
      if(!g.exhibition){
        const ty=y+(small?159:141)
        trophy(c,cx-17,ty,small?.78:.96);label(c,String(trophies),cx+17,ty+1,small?21:24,paper,null)
      }
    }
    if(g.exhibition)fill(c,'#030d24',x,4*tall,100,4)
    fill(c,'#030d24',x,H-4,100,4)
  }
  function reentry(c,p,g){
    const b=p.back,t=clamp(1-(b.until-g.t)/60,0,1)
    dot(c,navy,b.x,b.y,18);dot(c,mint,b.x,b.y,16);dot(c,navy,b.x,b.y,13)
    label(c,String(p.num),b.x,b.y,18,inks[p.num-1],null)
    c.save()
    c.globalAlpha=.62
    const y=(b.side?g.map.edge.y+g.map.edge.h-13:g.map.edge.y+13)
    const slide=clamp((t-.2)/.6,0,1)
    const x=b.startX+(b.x-b.startX)*slide
    const py=t<.2?b.startY+(y-b.startY)*t*5:t>.8?y+(b.y-y)*(t-.8)*5:y
    ball(c,{...p.ball,x,y:py,angle:t*20},g.t,.76)
    c.restore()
  }
  function disks(c,g,launch){
    for(const p of g.players){
      if(!p.alive||p.back)continue
      const b=p.ball,col=inks[p.num-1]
      if(!g.t){
        const a=S.axes[launch?.[p.num]||p.launch]
        c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(a[1],a[0]))
        S.wedge(c,23,0,paper);S.wedge(c,35,0,col)
        c.restore()
      }
      if(p.stamp){
        S.pool(c,b.x,b.y,33,'#ffeb5491')
        dot(c,navy,b.x,b.y,18);dot(c,gold,b.x,b.y,16)
      }
      if(p.armed){
        c.strokeStyle=navy;c.lineWidth=5;c.beginPath()
        c.arc(b.x,b.y,17,0,Math.PI*2);c.stroke()
        c.strokeStyle=gold;c.lineWidth=3;c.beginPath()
        c.arc(b.x,b.y,17,-Math.PI/2,Math.PI*2*((p.armed-g.t)/120-.25));c.stroke()
      }
      if(!S.db.data.options.motion&&p.push&&g.t-p.push.t<16)
        line(c,col,[p.push.x,p.push.y,b.x,b.y],1.5)
    }
    // Balls may share a path. Keep the couch player above a CPU sprite.
    const order=g.players.slice().sort((a,b)=>Number(!a.cpu)-Number(!b.cpu))
    for(const p of order){
      const b=p.ball
      if(!p.alive){
        if(g.t-p.out<38){
          for(const s of [-1,1]){
            line(c,navy,[b.x-11,b.y-s*11,b.x+11,b.y+s*11],7)
            line(c,paper,[b.x-11,b.y-s*11,b.x+11,b.y+s*11],3)
          }
        }
      }else if(p.back)reentry(c,p,g)
      else if(p.press&&g.t-p.press.start>=S.fuse.hold){
        ball(c,{...b,vx:0,vy:0},g.t,1,inks[p.num-1])
        // Keep the aim visible even with the nose against the outside rim.
        const [x,y]=p.press.aim
        c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(y,x))
        polygon(c,navy,[-6,-9,12,0,-6,9])
        polygon(c,'#62fff5',[-3,-5,7,0,-3,5])
        c.restore()
      }else{
        ball(c,b,g.t,1,inks[p.num-1])
        // Show a pending turn on the ball itself, clear of the next aisle.
        if(g.mode==='fuse'&&!p.cpu&&p.buffer){
          const [x,y]=S.axes[p.buffer.dir]
          c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(y,x))
          S.wedge(c,13,0,inks[p.num-1])
          c.restore()
        }
      }
    }
    const live=order.filter(p=>p.alive&&!p.back)
    for(const p of live){
      const b=p.ball
      const group=live.filter(a=>S.dist(b,a.ball)<10)
      if(group.length<2||group.at(-1)!==p)continue
      // A short arc for each number, drawn only for nearly coincident balls.
      for(const [j,a] of group.entries()){
        const da=2*Math.PI/group.length,start=da*j-Math.PI/2
        c.beginPath();c.arc(b.x,b.y,14.8,start+.04,start+da-.04)
        c.lineWidth=4;c.strokeStyle=navy;c.stroke()
        c.lineWidth=2.5;c.strokeStyle=inks[a.num-1];c.stroke()
      }
    }
  }
  // Reserve the whole disk for each player. Eight coincident players can
  // still fan out, and a label can never be cropped by the frame.
  function seats(g,v,launch,signs=g.mode==='fuse'?S.fuseSigns(g):S.chalkSigns(g)){
    const live=g.players.filter(a=>a.alive&&!a.back)
    const list=live.map(p=>({p,x:p.ball.x*v.zoom+v.x,y:p.ball.y*v.zoom+v.y}))
    const occupied=[]
    const radius=14*v.zoom
    const spots=[[0,-1],[1,-1],[-1,-1],[1,0],[-1,0],[0,1],[1,1],[-1,1]]
    const marks=[]
    const reserve=(p,w,h,cost)=>marks.push({x:p.x*v.zoom+v.x,y:p.y*v.zoom+v.y,w:w*v.zoom,h:h*v.zoom,cost})
    for(const p of signs)reserve(p,p.w,p.h,p.teeth?1900:550)
    for(const p of g.loose)reserve(p,16,16,1100)
    if(g.coming)for(const p of g.coming.spots)reserve(p,16,16,420)
    if(g.ground)for(const p of g.map.gates)if(p===S.courtClock.gate(g)||!g.stage)reserve(p,24,24,p===S.courtClock.gate(g)?1250:45)
    for(const tile of g.map.tiles)if(!tile.gone&&!tile.open&&(tile.drilled||tile.door))reserve({x:tile.x+16,y:tile.y+16},13,13,19)
    if(!g.t)for(const p of live){
      const [x,y]=S.axes[launch?.[p.num]||p.launch]
      reserve({x:p.ball.x+x*28,y:p.ball.y+y*28},x?14:10,y?14:10,3000)
    }
    for(const rec of list){
      let best=1e8,chosen
      const pad=(rec.p.kit?15:0)+(rec.p.stamp?11:0),wide=21+pad
      const shift=(rec.p.stamp?11:0)-(rec.p.kit?15:0)
      for(const f of [0,1,2,3]){
        for(let i=0;i<spots.length;i++){
          const [dx,dy]=spots[i]
          const x=clamp(rec.x+dx*(radius+27+pad+50*f),v.x+wide,v.x+v.w-wide)
          const y=clamp(rec.y+dy*(radius+27+46*f),v.y+25,v.y+v.h-25)
          let cost=f*25+i*1.7
          for(const b of occupied)if(Math.abs(b.x-x)<wide+b.wide+1&&Math.abs(b.y-y)<49)cost+=50000
          const u=x-rec.x,w=y-rec.y
          for(const b of list){
            if(Math.abs(b.x-x)<wide+radius&&Math.abs(b.y-y)<radius+25)cost+=30000
            if(b===rec)continue
            const proj=clamp(((b.x-rec.x)*u+(b.y-rec.y)*w)/(u*u+w*w||1),0,1)
            if(proj>0&&Math.hypot(b.x-rec.x-u*proj,b.y-rec.y-w*proj)<radius)cost+=90
          }
          for(const b of marks)if(Math.abs(b.x-x)<wide+b.w+1&&Math.abs(b.y-y)<b.h+25)cost+=b.cost
          if(cost<best){best=cost;chosen={x,y,wide,shift}}
          if(!cost)break
        }
        if(best<23)break
      }
      rec.tag=chosen;occupied.push(chosen)
    }
    return list
  }
  function leaders(c,layout,v){
    for(const {p,x,y,tag:b}of layout){
      if(Math.hypot(x-b.x,y-b.y)<13*v.zoom+28&&Math.abs(x-b.x)<5)continue
      const a=Math.atan2(y-b.y,x-b.x)
      const points=[b.x,b.y,x-Math.cos(a)*13*v.zoom,y-Math.sin(a)*13*v.zoom]
      line(c,navy,points,5);line(c,inks[p.num-1],points,2)
    }
  }
  function tags(c,layout,g){
    const coords={}
    for(const {p,tag:b,x:bx,y:by} of layout){
      coords[p.num]={x:bx,y:by}
      const x=b.x+b.shift,y=b.y
      badge(c,p.num,p.cpu,x,y)
      if(g.mode==='fuse'&&p.brakes){
        fill(c,navy,x-17,y-20,34,7)
        for(let j=0;j<p.brakes;j++)fill(c,'#75fff0',x-15+j*11,y-19,8,4)
      }
      if(p.kit){
        fill(c,navy,x+17,y-16,32,31)
        fill(c,paper,x+19,y-13,27,25)
        tool(c,p.kit,x+32,y,.84)
      }
      if(p.armed||p.ready>g.t){
        const a=p.armed?(p.armed-g.t)/120:1-(p.ready-g.t)/180
        fill(c,navy,x-19,y-23,38,8)
        fill(c,p.armed?gold:mint,x-17,y-21,Math.max(0,34*a),4)
      }
      if(p.stamp){
        dot(c,navy,x-29,y,11)
        label(c,'★',x-29,y+1,18,gold,null)
      }
    }
    return coords
  }
  function arena(c,g,m,launch){
    const v=S.house.camera(g.map)
    S.house.field(c,g,v)
    const n=Math.ceil(g.players.length/2)
    rail(c,g.players.slice(0,n),0,g,m);rail(c,g.players.slice(n),W-100,g,m)
    c.save();c.translate(v.x,v.y)
    c.beginPath();c.rect(0,0,v.w,v.h);c.clip()
    c.scale(v.zoom,v.zoom)
    const signs=g.mode==='fuse'?S.fuseSigns(g):S.chalkSigns(g)
    const layout=seats(g,v,launch,signs)
    if(g.mode==='fuse')S.fuseArt(c,g)
    else S.chalkArt(c,g,signs)
    c.restore()
    leaders(c,layout,v)
    c.save();c.translate(v.x,v.y)
    c.beginPath();c.rect(0,0,v.w,v.h);c.clip()
    c.scale(v.zoom,v.zoom)
    disks(c,g,launch)
    c.restore()
    return tags(c,layout,g)
  }
  Object.assign(S,{arena,seatBadge:badge,layoutTags:seats})
})()
