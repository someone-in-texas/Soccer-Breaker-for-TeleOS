(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,label,bolt,gradient,polygon,pool,W,H,center}=S
  const ink='#0a1333',lit='#fff2b3',aqua='#62ffe9',gold='#ffc522'
  function cardFloor(c,g,t){
    if(!g.trial)return
    if(g.map.rules.bowling){
      c.save();c.globalAlpha=.68
      for(const i of [4,12,20,22]){
        const x=center(i)
        fill(c,'#220e39',x-21,0,42,416)
        for(const u of [-10,10])for(let j=0;j<416;j+=24){
          fill(c,'#e5c08e',x+u,j,2,13)
        }
      }
      c.restore()
    }
    S.fixtureFloor?.(c,g,t);S.labFloor?.(c,g,t)
  }
  function cardPad(c,p,g,t){
    if(p.kind==='cushion'){
      const on=p.target&&g.flags.rail
      c.rotate(p.slope*Math.PI/4)
      const col=on?aqua:p.target?'#fa4c39':'#ffae17'
      fill(c,ink,-23,-8,46,16)
      fill(c,col,-21,-6,42,12);fill(c,'#fffcdf',-20,-5,39,3)
      for(let i=-14;i<=14;i+=7)line(c,'#66213d',[i,-1,i-4,5],2)
      for(let x of [-23,21]){dot(c,ink,x,0,6);bolt(c,x-2,-2)}
      if(p.target){
        c.rotate(-p.slope*Math.PI/4)
        label(c,Math.min(p.target,p.hits)+'/'+p.target,0,-31,15,lit)
      }
    }else{
      S.fixturePad?.(c,p,g,t)
      S.labPad?.(c,p,g,t)
    }
  }
  function cardDoor(c,g,t){
    if(!g.trial)return
    if(g.map.rules.bowling){
      const {x,y}=g.map.exit
      c.save();c.translate(x,y)
      fill(c,ink,-37,-32,74,53);fill(c,'#f2331b',-35,-30,70,49)
      fill(c,lit,-33,-28,66,3);fill(c,'#a51d23',-31,-24,62,19)
      label(c,'RETURN',0,-14,13,'#fff',null)
      fill(c,ink,-28,-3,56,20)
      if(S.ready(g)){
        c.rotate(-Math.PI/2);S.wedge(c,-7,0,aqua)
      }else for(let j=0;j<3-g.split;j++)fill(c,gold,-18+13*j,1,10,11)
      c.restore()
      return true
    }
  }
  function cardOverlay(c,g,t){
    if(!g.trial)return
    S.fixtureOverlay?.(c,g,t);S.labOverlay?.(c,g,t)
  }
  function cardFrame(c,g,t,v){
    // The wider Campaign view can also leave space beside a tall room
    // or above a long one. Keep the frame outside the playable area.
    const {x,y}=v
    if(x>=20||y>=20){
      const wing=(u,v,w,h)=>{
        if(!w||!h)return
        c.save();c.beginPath();c.rect(u,v,w,h);c.clip()
        fill(c,'#1c284b',u,v,w,h)
        for(let j=-25;j<h;j+=32)for(let i=-15;i<w;i+=32){
          const a=u+i,b=v+j
          line(c,'#354467',[a-7,b,a,b+7,a+24,b+7,a+24,b-13],3)
          line(c,'#101932',[a-7,b+4,a-1,b+11,a+28,b+11,a+28,b-13],2)
        }
        if(w<h){
          for(const a of [u+4,u+w-6]){
            fill(c,'#586282',a,v,2,h)
            for(let b=v+10;b<h;b+=98)bolt(c,a-1,b)
          }
          if(w>127&&g.trial){
            fill(c,ink,u+14,H*.5-56,w-28,112)
            const left=!u
            label(c,left?'TURNS':'TIME',u+w/2,H*.5-26,21,aqua,null)
            label(c,left?String(g.turns):(g.elapsed/60).toFixed(1),u+w/2,H*.5+16,35,lit,null)
          }
        }
        c.restore()
      }
      wing(0,0,x,H);wing(W-x,0,x,H);wing(x,0,W-x*2,y);wing(x,H-y,W-x*2,y)
    }
    if(g.trial)S.labFrame?.(c,g,t,v)
  }
  function specialTile(c,a,g,t){
    if(a.detail==='north'||a.detail==='south'){
      fill(c,ink,-14,-14,28,28)
      const col=a.detail==='north'?aqua:gold
      for(let j=-11;j<10;j+=8)polygon(c,col,[-13,j,-13,j+5,13,j,13,j-5])
      const spot=g.order?.indexOf(a.detail)
      if(spot>=0)label(c,String(spot+1),0,1,20,'white')
    }
    S.labTile?.(c,a,g,t)
  }
  function fixtureFloor(c,g){
    if(!g.map.rules.fixture)return
    for(const d of [-1,1]){
      line(c,ink,[464,208,464,208+d*80,576,208+d*80],11)
      line(c,d===-1?aqua:gold,[464,208,464,208+d*80,576,208+d*80],5)
      S.wedge(c,547,208+d*80,lit)
    }
    for(let i=0;i<2;i++){
      const name=g.order?.[i]
      fill(c,ink,371+i*36,177,34,60)
      fill(c,name==='north'?aqua:name==='south'?gold:'#fffdef',373+i*36,179,30,56)
      label(c,name?(name==='north'?'↑':'↓'):'?',388+i*36,209,25,ink,null)
    }
    if(g.test)S.weight(c,{...g.test,angle:g.elapsed/8})
  }
  function fixturePad(c,p,g){
    if(!['platen','shred'].includes(p.kind))return
    const on=g.order?.length===2&&!g.test
    fill(c,ink,-26,-20,52,40);fill(c,p.kind==='shred'?'#9f1434':on?'#267147':'#463d50',-24,-18,48,36)
    label(c,p.kind==='shred'?'CUT':'RUN',0,1,16,lit)
  }
  Object.assign(S,{specialTile,fixtureFloor,fixturePad,cardFloor,cardPad,cardDoor,cardOverlay,cardFrame})
})()
