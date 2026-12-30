// Fuseball's exits are cut before we deal out the breakable panels.
// A half-turn of the court always gives the same cover and the same loot.
(() => {
  'use strict'
  const S=globalThis.SB
  const prizes={
    bomb:{name:'Bomb bag',stat:'capacity',max:3,hint:'One more A bomb at a time, up to 3.'},
    basic:{name:'Basic bag',stat:'basicCapacity',max:4,hint:'One more B bomb at a time, up to 4.'},
    reach:{name:'Blast boost',stat:'range',max:6,hint:'A reaches one square farther, up to 6.'},
    wheel:{name:'Speed wheel',stat:'wheels',max:3,hint:'Roll 10% faster per wheel, up to 30%.'},
    brake:{name:'Air Brake',hint:'Hold A to aim. Release to launch. Three uses.'},
    speed:{name:'Speed tonic',hint:'Roll faster for seven seconds.'},
    curse:{name:'Tar curse',hint:'Slows you down for four seconds.'}
  }
  function makeFuseCourt(n,style,seed,plain){
    const size=n<=3?0:n<=5?1:2
    const w=[19,23,29][size],h=11+size*2,cx=(w-1)/2,cy=(h-1)/2
    const m=new S.Floor(w,h).set({noPoints:true}).finish()
    const random=S.rng(seed^Math.imul(style+1,0x9843b17))
    const index=(x,y)=>x+w*y
    const starts=[],blocks=Array(w*h).fill(null),clear=new Set(),gifts=new Map()
    const spot=(x,y,dir)=>{
      const reverse={right:'left',left:'right',up:'down',down:'up'}
      starts.push({x,y,direction:dir},{x:w-1-x,y:h-1-y,direction:reverse[dir]})
    }
    spot(0,0,'right');spot(w-1,0,'down')
    spot(cx-cx%2,0,'down');spot(0,cy-cy%2,'right')
    const inBounds=(x,y)=>x>=0&&x<w&&y>=0&&y<h
    const gift=(x,y,kind)=>{
      if(plain)return
      const i=index(x,y)
      for(const cell of [i,w*h-1-i]){
        clear.add(cell)
        if(!gifts.has(cell))gifts.set(cell,kind)
      }
    }
    for(const s of starts.slice(0,Math.ceil(n/2)*2)){
      for(const [dx,dy]of Object.values(S.axes)){
        // Two full escapes from a bomb dropped right on the serve.
        for(let j=0;j<=4;j++){
          const x=s.x+dx*j,y=s.y+dy*j
          if(!inBounds(x,y))break
          clear.add(index(x,y))
          if(j===2)for(const side of [-1,1]){
            const a=x+dy*side,b=y+dx*side
            if(inBounds(a,b))clear.add(index(a,b))
          }
        }
      }
      const [u,v]=S.axes[s.direction]
      gift(s.x+u*3,s.y+v*3,'brake')
    }
    gift(2,2,'bomb');gift(w-3,2,'bomb')
    gift(2,4,'basic');gift(w-3,4,'basic')
    gift(4,2,'reach');gift(w-5,2,'reach')
    gift(cx-1,cy-1,'wheel')
    gift(cx-3,cy,'speed')
    gift(cx,cy-2,'curse')
    const bags=['brake','bomb','basic','wheel','reach','speed','curse']
    const gap=[.39,.43,.46,.46,.4,.49][style]
    for(let i=0;i<=Math.floor(w*h/2);i++){
      const x=i%w,y=Math.floor(i/w),a=Math.abs(x-cx),b=Math.abs(y-cy)
      if(clear.has(i)||a<=1&&b<=1)continue
      // Fixed posts on an odd lattice, with long lanes down the rink,
      // transverse aisles at the terminal and diagonal pockets on the roof.
      const post=(x%2&&y%2)&&[true,a!==2,b!==a,a>2||b>2,a>1,b>1][style]
      if(!post&&random()>gap)continue
      const loot=!post&&!plain&&random()<.43?bags[Math.floor(random()*bags.length)]:null
      for(const cell of [i,w*h-1-i]){
        m.wall(cell%w,Math.floor(cell/w),1,1,post?'steel':'chip')
        const t=m.tiles.at(-1)
        blocks[cell]=t
        if(!post){t.cover=S.tables[style].cover;t.loot=loot}
      }
    }
    const loose=Array.from(gifts,([cell,kind])=>({cell,kind,x:S.center(cell%w),y:S.center(Math.floor(cell/w)),at:0}))
    return Object.assign(m,S.tables[style],{fuse:true,style,size,starts,blocks,loose})
  }
  Object.assign(S,{makeFuseCourt,prizes})
})()
