// A chalk stroke is an oriented 16-pixel strip, not a row of map cells.
// Use the incoming velocity, before the wall has changed the ball's course.
(() => {
  'use strict'
  const S=globalThis.SB
  const {clamp,R}=S,half=8,max=4*S.TILE
  const patience=72,duration=9
  // Intersect the moving cross section with a box. The separating axes are
  // x, y and the two axes of the pen. Ignore the face under the nib.
  function clip(lane,tile){
    const {x,y,u,v}=lane
    const w=tile.w*.5,h=tile.h*.5
    const dx=tile.x+w-x,dy=tile.y+h-y
    const ax=Math.abs(u),ay=Math.abs(v)
    if(Math.abs(dx*v-dy*u)>=w*ay+h*ax+half-1e-7)return max
    let low=dx*u+dy*v-w*ax-h*ay,high=low+2*(w*ax+h*ay)
    if(ax>1e-7){
      const middle=dx/u,r=(w+half*ay)/ax
      low=Math.max(low,middle-r);high=Math.min(high,middle+r)
    }
    if(ay>1e-7){
      const middle=dy/v,r=(h+half*ax)/ay
      low=Math.max(low,middle-r);high=Math.min(high,middle+r)
    }
    return high>1e-6&&high>low+1e-7?Math.max(low,0):max
  }
  function engrave(ball,hits,owner,walls,time,id){
    const {nx,ny}=hits[0]
    const lane={x:ball.x-R*nx,y:ball.y-R*ny,u:-ball.vx,v:-ball.vy,
      owner,id,born:time,fire:time+patience,end:time+patience+duration,
      length:max,slots:[],pieces:[],escaped:false}
    for(const wall of walls){
      if(wall.gone||wall.open||hits.some(h=>h.tile===wall))continue
      lane.length=Math.min(lane.length,clip(lane,wall))
    }
    lane.pieces.push([0,lane.length])
    return lane
  }
  function cut(lane,at){
    const a=Math.max(0,at-24),b=Math.min(lane.length,at+24),pieces=[]
    for(const [x,y] of lane.pieces){
      if(x<a)pieces.push([x,Math.min(a,y)])
      if(y>b)pieces.push([Math.max(x,b),y])
    }
    lane.slots.push([a,b])
    lane.pieces=pieces
  }
  const along=(l,x,y)=>(x-l.x)*l.u+(y-l.y)*l.v
  const side=(l,x,y)=>(y-l.y)*l.u-(x-l.x)*l.v
  function crossing(l,from,to){
    const a=side(l,from.x,from.y),b=side(l,to.x,to.y)
    if(Math.abs(a)<1e-8||Math.abs(b-a)<1e-8||a*b>0)return
    const time=a/(a-b)
    const at=along(l,from.x+(to.x-from.x)*time,from.y+(to.y-from.y)*time)
    if(at>=0&&at<=l.length)return {time,at}
  }
  function hitsEnd(x,y,a,b,r){
    const dx=x<a?a-x:x>b?x-b:0,dy=Math.max(0,Math.abs(y)-half)
    return dx*dx+dy*dy<=r*r+1e-7
  }
  function atRisk(l,p,r=R){
    const y=side(l,p.x,p.y)
    if(Math.abs(y)>r+half)return false
    const x=along(l,p.x,p.y)
    for(const [a,b]of l.pieces)if(hitsEnd(x,y,a,b,r))return true
    return false
  }
  // The minimum distance to a bar is at a path endpoint, a corner
  // projection or a crossing of one of the four flats.
  function strikes(l,p,q,r=R){
    const y=side(l,p.x,p.y),v=side(l,q.x,q.y)
    if(Math.min(y,v)>half+r||Math.max(y,v)<-half-r)return false
    const x=along(l,p.x,p.y),u=along(l,q.x,q.y)
    const dx=u-x,dy=v-y,d2=dx*dx+dy*dy
    for(const [a,b]of l.pieces){
      if(Math.min(x,u)>b+r||Math.max(x,u)<a-r)continue
      if(hitsEnd(x,y,a,b,r)||hitsEnd(u,v,a,b,r))return true
      if(d2<1e-12)continue
      for(const k of [-half,half]){
        if(dy){
          const t=(k-y)/dy
          if(t>0&&t<1&&x+t*dx>=a&&x+t*dx<=b)return true
        }
        for(const j of [a,b]){
          const t=clamp(((j-x)*dx+(k-y)*dy)/d2,0,1)
          if((x+dx*t-j)**2+(y+dy*t-k)**2<=r*r+1e-7)return true
        }
      }
      if(dx)for(const j of [a,b]){
        const t=(j-x)/dx
        if(t>0&&t<1&&Math.abs(y+t*dy)<=half)return true
      }
    }
    return false
  }
  Object.assign(S,{chalk:{half,max,patience,duration,clip,engrave,cut,along,side,atRisk,strikes,crossing}})
})()
