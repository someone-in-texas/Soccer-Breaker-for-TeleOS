(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,label,polygon,bolt,shine,pool,center}=S
  const ink='#101638',ice='#99fff3',gold='#ffc321',light='#fff7ae',ok='#54ff92'
  const red='#f03e21',blue='#215ee2',white='#fbfdff'
  const angle=Math.PI/180
  function stripe(c,x,y,w,h,col){
    fill(c,ink,x,y,w,h)
    fill(c,col,x+2,y+2,w-4,h-4)
    for(let v=y+4;v<y+h-8;v+=10)line(c,ink,[x+1,v,x+w-1,v+5],2)
  }
  function track(c,x,y,a,color){
    c.save();c.translate(x,y);c.rotate(a)
    S.wedge(c,-6,0,color);S.wedge(c,3,0,color)
    c.restore()
  }
  function level(c){
    // Spirit level, with the bubble jammed against the high end.
    c.save();c.translate(277,51);c.rotate(.092)
    fill(c,ink,-65,-15,130,30);fill(c,'#eea216',-63,-13,126,26)
    fill(c,light,-62,-12,124,3);fill(c,ink,-51,-9,102,18)
    fill(c,'#c2ef54',-49,-7,98,14);fill(c,'#e7ff9a',-48,-7,97,3)
    for(let x of [-10,9])fill(c,ink,x,-7,2,14)
    dot(c,'#77a235',-38,0,7);dot(c,'#fffbd4',-39,-1,5)
    for(const x of [-60,55])bolt(c,x,-2)
    track(c,82,0,0,gold)
    c.restore()
  }
  function pull(c,g){
    const m=g.map,w=m.w*32,h=m.h*32
    if(m.rules.lab==='tilt'){
      level(c)
      for(let y=52;y<h;y+=74)for(let x=y<60?419:74;x<w;x+=115)track(c,x,y,0,'#aff4e7')
      // The path on the tiles is integrated by the very same bend as the ball.
      if(!g.started){
        const a={x:g.ball.x,y:g.ball.y,vx:0,vy:-1}
        for(let j=0;j<117;j++){
          S.bend(a,0);a.x+=S.SPEED*a.vx;a.y+=S.SPEED*a.vy
          if(!(j%8)){dot(c,ink,a.x,a.y,3);dot(c,light,a.x,a.y,2)}
        }
      }
    }else{
      for(let i=0;i<2;i++){
        fill(c,i?'#b9271775':'#0359c774',i*w/2,0,w/2,h)
        for(let y=44;y<h;y+=103)for(let x=38;x<w/2;x+=83)track(c,i*w/2+x,y,(i-.5)*Math.PI,i?'#ff9a65':'#7ac9ff')
      }
      for(let i=2;i<h;i+=10){
        fill(c,ink,w/2-3,i-1,6,9);fill(c,light,w/2-1,i,2,7)
      }
    }
  }
  function labFloor(c,g,t){
    const {rules:r,tiles,w,h}=g.map
    if(r.lab==='tilt'||r.lab==='wells')pull(c,g)
    if(r.lab==='blinds')for(const a of tiles)if(a.lock&&a.open){
      const col=a.lock==='sun'?gold:ice
      fill(c,ink+'9c',a.x+7,a.y,18,32)
      for(const x of [a.x+5,a.x+25])fill(c,col,x,a.y,2,32)
      track(c,a.x+15,a.y+16,0,col)
    }
    if(r.lab==='negative'||r.lab==='sheet'){
      const pairs=tiles.filter(v=>v.pair)
      for(const p of pairs){
        const q=pairs.find(v=>v!==p&&v.pair===p.pair)
        if(!q||p.x>q.x||p.gone||q.gone)continue
        c.save();c.setLineDash([4,8])
        const pts=[p.x+16,p.y+16,q.x+16,q.y+16]
        line(c,'#091137cb',pts,4);line(c,ice,pts,2)
        c.restore()
      }
    }
    if(r.lab==='fold')for(const a of g.folds)if(!a.done){
      const x=a.seam,y=a.y
      for(let j=0;j<a.h;j+=12){
        fill(c,ink,x-3,y+j,6,8);fill(c,white,x-1,y+j,2,8)
      }
      for(const u of [y,y+a.h]){
        dot(c,ink,x,u,8);dot(c,a.pending?white:gold,x,u,6);dot(c,ink,x,u,3)
      }
    }
    if(r.lab==='throw'){
      for(const y of r.ends.map(center)){
        for(const [x,mul]of [[0,1],[w*32,-1]]){
          fill(c,'#008ea7a6',x,y-38,21*mul,76)
          for(let k=-1;k<=1;k++)track(c,x+9*mul,y+23*k,mul>0?Math.PI:0,ice)
          for(const u of [y-38,y+38]){
            fill(c,ink,x,u-2,mul*26,5)
            polygon(c,red,[x+2*mul,u-19,x+26*mul,u-2,x+2*mul,u-2])
            fill(c,white,x+2*mul,u-19,2*mul,19)
          }
        }
      }
    }
  }
  function labTile(c,a,g){
    if(a.type==='fold')stripe(c,-16,-16,8,a.h,light)
    if(a.pair&&['sheet','negative'].includes(g.map.rules.lab)){
      dot(c,ink,0,0,10)
      label(c,a.stamped?'✓':a.pair,0,1,15,a.stamped?ok:white,null)
    }
    if(a.lock&&g.map.rules.lab==='blinds'){
      const col=a.lock==='sun'?gold:ice
      fill(c,ink,-12,-12,24,24)
      dot(c,col,0,0,8)
      if(a.lock==='moon')dot(c,ink,4,-3,7)
      else for(let i=0;i<8;i++){fill(c,col,-1,-12,2,3);c.rotate(Math.PI/4)}
    }
  }
  function labPad(c,p,g,t){
    if(p.kind==='index'){
      const next=p.n===g.index+1
      if(next)pool(c,0,0,52,'#ffda35b4')
      dot(c,ink,0,0,19);dot(c,p.lit?ok:next?gold:'#b1bccd',0,0,17)
      dot(c,ink,0,0,12)
      label(c,p.lit?'✓':String(p.n),0,1,16,next?light:white,null)
      if(next)shine(c,-10,-12,t)
    }
    if(p.kind==='plate'){
      fill(c,ink,-23,-23,46,46)
      fill(c,g.flags.proof?ok:p.copy?blue:red,-21,-21,42,42)
      for(let i of [-19,15])for(let j of [-19,15])bolt(c,i,j)
      dot(c,ink,0,0,13);dot(c,p.copy?ice:gold,0,0,10)
      label(c,p.copy?'2s':'0',0,1,15,ink,null)
    }
  }
  function print(c,g){
    if(g.copy){
      c.save();c.globalAlpha=.64
      pool(c,g.copy.x,g.copy.y,28,'#99eeffbb')
      S.ball(c,{...g.copy,skin:g.ball.skin})
      c.restore()
    }
    for(let i=g.photos.length-1;i>=0;i-=7){
      const p=g.photos[i]
      dot(c,ink,p.x,p.y,3);dot(c,ice,p.x,p.y,2)
    }
  }
  function lines(c,g){
    const {w,h,rules:r}=g.map,b=g.ball
    const [x,y]=r.targets[g.index]||[]
    for(const [v,k,span,goal]of [[b.x,0,w,center(x)],[b.y,1,h,center(y)]]){
      c.save()
      if(k)c.transform(0,1,1,0,0,0)
      fill(c,ink,0,0,span*32,25)
      fill(c,'#354265',0,3,span*32,18)
      for(let i=0;i<span*32;i+=8)fill(c,ice,i,4,1,i%32?4:9)
      for(const [i,p] of r.targets.entries()){
        const a=center(p[k])
        const hot=g.index===i
        fill(c,ink,a-19,0,38,25)
        fill(c,g.index>i?ok:hot?gold:'#a4afbd',a-17,2,34,21)
        c.save();c.translate(a,12)
        if(k)c.transform(0,1,1,0,0,0)
        label(c,g.index>i?'✓':String(i+1),0,1,17,ink,null)
        c.restore()
      }
      const col=Math.abs(v-goal)<=19?ok:'#ff563b'
      polygon(c,ink,[v-12,39,v,19,v+12,39]);polygon(c,col,[v-8,37,v,23,v+8,37])
      c.restore()
    }
  }
  function labOverlay(c,g,t){
    const r=g.map.rules
    if(r.lab==='print')print(c,g)
    if(r.lab==='judge')lines(c,g)
  }
  function labFrame(c,g,t,v){
    if(!S.canAim(g)||!g.dial.show)return
    const b=g.ball,d=g.dial
    const x=b.x*v.zoom+v.x,y=b.y*v.zoom+v.y
    const a=d.angle*angle
    c.save();c.translate(x,y)
    for(let i=0;i<24;i++){
      const len=i%3?6:13
      line(c,'#16243d',[0,-53,0,-53+len],6)
      line(c,i%3?'#e2e8f2':ice,[0,-52,0,-52+len],3)
      c.rotate(Math.PI/12)
    }
    c.rotate(a)
    line(c,ink,[27,0,120,0],7);line(c,light,[27,0,120,0],3)
    polygon(c,ink,[101,-15,136,0,101,15]);polygon(c,gold,[105,-10,129,0,105,10])
    c.restore()
  }
  Object.assign(S,{labFrame,labOverlay,labFloor,labPad,labTile})
})()
