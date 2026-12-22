(() => {
  'use strict'
  const S=globalThis.SB
  const {clamp,fill,polygon,dot,line,label,gradient}=S
  function follow(state,pos,vel,span,end,ticks,quiet){
    if(end<=0)return 0
    const edge=span*.36
    if(!Number.isFinite(state.origin)||Math.abs(pos-state.origin-span/2)>span*.49){
      state.origin=clamp(pos-span/2,0,end)
      state.travel=0
    }
    if(quiet){
      if(pos-state.origin>span*.74)state.origin=clamp(pos-span*.31,0,end)
      if(pos-state.origin<span*.26)state.origin=clamp(pos-span*.69,0,end)
      return state.origin
    }
    for(let j=0;j<ticks;j++){
      if(state.sign!==Math.sign(vel)){state.sign=Math.sign(vel);state.travel=0}
      if(Math.abs(vel)>.25)state.travel++
      else state.travel=0
      const aiming=state.travel>12
      const mid=pos-state.origin
      const bias=(aiming?.095:0)*vel
      const aim=mid-clamp(mid,(.376-bias)*span,(.604-bias)*span)
      state.origin=clamp(state.origin+clamp(aim*.092,-3,3),0,end)
      state.origin=clamp(state.origin,Math.min(end,pos-span+edge),Math.max(0,pos-edge))
    }
    return clamp(state.origin,0,end)
  }
  function camera(g,v){
    const {map:m,ball:b}=g,quiet=S.db.data.options.motion
    const sw=(S.W-2*v.x)/v.zoom,sh=(S.H-2*v.y)/v.zoom
    const a=g.camera??={x:{},y:{},at:0,warps:0}
    if(a.warps!==g.warps){a.x={};a.y={};a.warps=g.warps}
    const ticks=clamp(g.elapsed-a.at,0,9)
    a.at=g.elapsed
    const ox=follow(a.x,b.x,b.vx,sw,m.w*32-sw,ticks,quiet)
    const oy=follow(a.y,b.y,b.vy,sh,m.h*32-sh,ticks,quiet)
    // Preserve subpixel inertia in the camera. Snap only the view used by
    // the floor, walls, moving objects and pointer hit tests.
    const pixels=v.zoom*(v.density||1)
    const snap=x=>Math.round(x*pixels)/pixels
    return {ox:snap(ox),oy:snap(oy),sw,sh}
  }
  function keyPocket(g,v){
    const slots=g.ring.length+Number(g.kit==='bomb')
    if(!slots)return null
    const w=20+40*slots,h=47
    const right=S.W-v.x-w
    let best=Infinity,chosen
    for(const bottom of [false,true])for(const inset of [0,36,72,108]){
      const x=right-Math.round(inset*v.zoom),y=bottom?S.H-v.y-h:v.y
      const overlaps=p=>p&&!p.gone&&Math.abs((p.x-v.ox)*v.zoom+v.x-x-w/2)<w/2+37&&
        Math.abs((p.y-v.oy)*v.zoom+v.y-y-h/2)<h/2+37
      let cost=inset+(bottom?130:0)
      if(overlaps(g.ball))cost+=50000
      if(overlaps(g.bomb)||g.weights.some(overlaps))cost+=6000
      if(overlaps(g.helper)||overlaps(g.map.exit)||g.map.items.some(overlaps))cost+=5000
      if(g.map.devices.some(overlaps))cost+=2000
      if(cost<best){best=cost;chosen={x,y,w,h}}
      if(!cost)return chosen
    }
    return chosen
  }
  // Positions here are in room pixels relative to the glass, before zoom.
  // Reserve gameplay objects and the score strip before choosing an edge slot.
  function pointers(g,v){
    const m=g.map
    if(m.w<=26&&m.h<=13)return []
    const {ox,oy,sw,sh,zoom:z}=v,areas=[],spots=[]
    const reserve=(x,y,w,h,weight)=>areas.push({x,y,w,h,weight})
    const mark=(p,w,h,weight)=>{if(p&&!p.gone)reserve(p.x-ox,p.y-oy,w,h,weight)}
    const screen=({x,y,w,h})=>reserve((x+w/2-v.x)/z,(y+h/2-v.y)/z,w/(2*z),h/(2*z),16000)
    const pocket=keyPocket(g,v)
    if(pocket)screen(pocket)
    const music=S.organStrip?.(g,v)
    if(music)screen(music)
    if(g.alarm||g.deadline)screen({x:S.W/2-266,y:0,w:532,h:18})
    mark(g.ball,18,18,50000);mark(g.helper,15,15,10000);mark(m.exit,21,30,8000)
    for(const o of m.items)mark(o,14,14,9000)
    for(const p of m.devices)mark(p,15,15,5000)
    for(const p of g.weights)mark(p,14,14,3000)
    for(const a of m.tiles)if(!a.gone&&!a.open&&a.type!=='edge'&&a.type!=='ghost')
      reserve(a.x+a.w/2-ox,a.y+a.h/2-oy,a.w/2,a.h/2,a.type==='crate'?4000:a.type==='chip'?88:9)
    const goals=[]
    if(m.exit)goals.push([m.exit,S.ready(g)?'#fff198':'#ffc055',S.ready(g)?'■':'!'])
    for(const p of m.items)if(p.kind==='key'&&!p.gone)goals.push([p,'#5cf3f9','K'])
    for(const [o,color,symbol]of goals){
      const tx=o.x-ox,ty=o.y-oy
      if(tx>=0&&tx<=sw&&ty>=0&&ty<=sh)continue
      const px=clamp(tx,19,sw-19),py=clamp(ty,19,sh-19)
      const slideY=tx<0||tx>sw
      let best=Infinity,x=px,y=py
      // Start at the projection. Move one tile at a time along the same side.
      for(let i=0;i<=14;i++){
        const d=(i%2?-1:1)*Math.ceil(i/2)*32
        const ax=px+(slideY?0:d),ay=py+(slideY?d:0)
        if(ax<18||ay<18||ax>sw-18||ay>sh-18)continue
        let cost=Math.abs(d)
        for(const p of areas)if(Math.abs(ax-p.x)<p.w+17&&Math.abs(ay-p.y)<p.h+17)cost+=p.weight
        if(cost<best){x=ax;y=ay;best=cost}
        if(best<Math.abs(d)+1)break
      }
      reserve(x,y,17,17,20000)
      spots.push({x,y,a:Math.atan2(ty-y,tx-x),color,symbol})
    }
    return spots
  }
  function direction(c,g,v){
    for(const {x,y,a,color,symbol} of pointers(g,v)){
      c.save()
      c.translate(x+v.ox,y+v.oy)
      c.rotate(a)
      polygon(c,'#061337',[-12,-12,3,-12,16,0,3,12,-12,12])
      polygon(c,color,[-10,-10,2,-10,13,0,2,10,-10,10])
      c.rotate(-a);label(c,symbol,0,1,14,'#101337',null)
      c.restore()
    }
  }
  function gallery(c,v,ox,oy){
    const dx=S.db.data.options.motion?0:-ox*.27
    const dy=S.db.data.options.motion?0:-oy*.12
    const y=v.sh-58+dy
    c.save();c.scale(v.zoom,v.zoom);c.translate(dx,y);c.globalAlpha=.78
    for(let x=0;x<v.sw-dx+125;x+=128){
      fill(c,'#692d67',x,0,128,6)
      fill(c,'#e89c89',x,0,128,2)
      for(let i=0;i<8;i++){
        fill(c,'#5f345e',x+i*16,5,2,80)
        fill(c,'#ffd798',x+i*16,5,1,76)
      }
      fill(c,gradient(c,x-5,-14,14,0,['#ffebaf','#bd7d84','#683366']),x-5,-15,14,102)
      fill(c,'#61285c',x-8,-18,20,6)
      fill(c,'#ffdf90',x-8,-18,20,2)
      dot(c,'#712e5b',x+2,-23,6);dot(c,'#ffbf69',x+1,-24,5)
    }
    c.restore()
  }
  Object.assign(S,{follow,camera,keyPocket,pointers,direction,gallery})
})()
