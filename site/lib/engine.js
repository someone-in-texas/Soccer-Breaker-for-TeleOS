// Distances are in room pixels. At 60 Hz the ball crosses three 32-pixel squares per second.
(() => {
  'use strict'
  const SB = globalThis.SB ??= {}
  const TILE=32, R=12.5, SPEED=1.6, EPS=1e-7
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
  const center=n=>(n+.5)*TILE
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  const axes={up:[0,-1], right:[1,0], down:[0,1], left:[-1,0]}
  const unit=(x,y)=>{ const m=Math.hypot(x,y)||1; return [x/m,y/m] }
  const body=(x,y,id=1)=>({x:center(x),y:center(y),vx:0,vy:0,spin:0,skin:id,held:null,angle:0})
  function rect(x,y,w=1,h=1,type='steel'){
    return {x:TILE*x,y:TILE*y,w:TILE*w,h:TILE*h,type}
  }
  function overlaps(ball,r,radius=R) {
    return Math.hypot(ball.x-clamp(ball.x,r.x,r.x+r.w),ball.y-clamp(ball.y,r.y,r.y+r.h)) < radius-EPS
  }
  function bounds(w,h) {
    return [rect(-1,-1,w+2,1,'edge'),rect(w,-1,1,h+2,'edge'),rect(-1,h,w+2,1,'edge'),rect(-1,-1,1,h+2,'edge')]
  }
  // Sweep the centre against the flat portions of a box expanded by R and four
  // quarter circles. An internal seam never supplies a diagonal collision normal.
  function firstContact(b,tiles,travel,radius=R){
    let first=travel+EPS, hits=[]
    const {x,y,vx,vy}=b
    function consider(t,nx,ny,tile) {
      if(t < -EPS || t > first+EPS || t > travel+EPS || vx*nx+vy*ny >= -EPS) return
      if(t < first-EPS) hits=[]
      first=Math.min(t,first)
      if(!hits.some(h=>h.tile===tile)) hits.push({nx,ny,tile})
    }
    for(const tile of tiles){
      if(tile.gone || tile.open)continue
      const l=tile.x,r=l+tile.w,t=tile.y,bottom=t+tile.h, margin=radius+travel+EPS
      if(x<l-margin||x>r+margin||y<t-margin||y>bottom+margin)continue
      if(vx) {
        const sign=vx>0?-1:1, d=((vx>0?l:r)+sign*radius-x)/vx, q=y+d*vy
        if(q>=t-EPS&&q<=bottom+EPS) consider(d,sign,0,tile)
      }
      if(vy) {
        const sign=vy>0?-1:1,d=((vy>0?t:bottom)+sign*radius-y)/vy,q=x+d*vx
        if(q>=l-EPS&&q<=r+EPS) consider(d,0,sign,tile)
      }
      for(const sx of [-1,1])for(const sy of [-1,1]){
        const a=x-(sx<0?l:r), c=y-(sy<0?t:bottom)
        if(a*sx < -travel-EPS || c*sy < -travel-EPS)continue
        const approach=a*vx+c*vy
        if(approach>=0)continue
        const discriminant=approach*approach-a*a-c*c+radius*radius
        if(discriminant<0)continue
        const d=-approach-Math.sqrt(discriminant)
        if(d < -EPS || d > first+EPS)continue
        const u=a+d*vx,v=c+d*vy
        if(sx*u>=-EPS && sy*v>=-EPS)consider(d,u/radius,v/radius,tile)
      }
    }
    return hits.length?{distance:clamp(first,0,travel),hits}:null
  }
  function canTurn(b,tiles,dir) {
    const [vx,vy]=axes[dir]
    return !firstContact({...b,vx,vy},tiles,SPEED)
  }
  function steer(b,heading) {
    const [x,y]=typeof heading==='string'?axes[heading]:unit(heading[0],heading[1])
    if(x===0&&y===0)return false
    b.held=null
    const changed=(b.vx||b.vy) && (Math.abs(b.vx-x)>EPS || Math.abs(b.vy-y)>EPS)
    b.vx=x;b.vy=y
    return !!changed
  }
  function direct(b,dir,walls) {
    b.held=null
    if(!Array.isArray(dir)&&walls){
      const [vx,vy]=axes[dir]
      if(Math.abs(b.vx*vy-b.vy*vx)>.999 && !canTurn(b,walls,dir)){
        for(let i=1;i<=4;i++){
          const p={...b,x:b.x+b.vx*SPEED*i,y:b.y+b.vy*SPEED*i}
          if(canTurn(p,walls,dir)){
            b.held={dir,ticks:4}
            return false
          }
        }
      }
    }
    return steer(b,dir)
  }
  function applyTurn(b,walls) {
    if(!b.held)return false
    if(canTurn(b,walls,b.held.dir))return steer(b,b.held.dir)
    if(!--b.held.ticks)b.held=null
    return false
  }
  // A callback can mark a face passable (Seam Ripper) before reflection.
  function advance(b,walls,onBank,distance=SPEED,radius=R) {
    if(!b.vx&&!b.vy)return
    let left=distance
    for(let step=0;step<6&&left>EPS;step++){
      const contact=firstContact(b,walls,left,radius)
      const d=contact?contact.distance:left
      b.x+=b.vx*d;b.y+=b.vy*d
      b.angle+=(b.vx+b.vy>=0?1:-1)*d/radius
      if(!contact)break
      left-=d
      const hits=contact.hits
      b.held=null
      if(onBank?.(b,hits)===false) continue
      const {nx,ny}=hits[0], dot=b.vx*nx+b.vy*ny
      if(hits.some(h=>Math.abs(h.nx*ny-h.ny*nx)>EPS)){
        b.vx=-b.vx;b.vy=-b.vy
      }else{
        const [vx,vy]=unit(b.vx-2*dot*nx,b.vy-2*dot*ny)
        b.vx=vx;b.vy=vy
      }
    }
  }
  const rates=[100,80,65,50,40,30,25]
  const rate=losses=>rates[clamp(losses,0,rates.length-1)]
  function payout({par,elapsed,weight,marks,failures,phase=null}){
    const p=par*60
    const pace=phase==null?2000*clamp(2*p-elapsed,0,p):p*phase*500
    const value=rate(failures)
    return {marks,pace:Math.floor(pace/p),value,weight,
      total:Math.floor(((5000+marks)*p+pace)*weight*value/(1000*p))}
  }
  function rng(seed){
    let n=seed>>>0
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  }
  function surfaceSound(tile,room){
    const kind=tile.type
    if(tile.cover)return ({glass:'china',brick:'china',crate:'wood',parcel:'felt',chip:'bank'})[tile.cover]
    if(kind==='gate'||tile.pin)return 'metal'
    if(kind==='ghost')return 'felt'
    if(kind==='crate')return 'wood'
    if(kind==='edge'){
      if(['carpet','roses','plaid','concourse','rink','marquee','confetti','garden','velvet'].includes(room.theme))return 'felt'
      if(['gym','dusk','foyer','doorway'].includes(room.theme))return 'wood'
      if(['pool','mint','laundry','lagoon','opal'].includes(room.theme))return 'china'
      if(['works','slate','traces','locker','cogs'].includes(room.theme))return 'metal'
      return 'bank'
    }
    const material=tile.material||room.trim
    return ['china','mint','sea'].includes(material)||['gym','mint','pool','garden','opal'].includes(room.theme)?'china':'metal'
  }
  Object.assign(SB,{TILE,R,SPEED,clamp,center,dist,axes,unit,body,rect,overlaps,bounds,firstContact,direct,applyTurn,advance,payout,rate,rng,surfaceSound})
})()
