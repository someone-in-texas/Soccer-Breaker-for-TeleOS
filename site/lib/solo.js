(() => {
  'use strict'
  const S=globalThis.SB
  const {R,direct,advance,applyTurn,dist,overlaps,body,payout}=S
  function createGame(level,options={}){
    const {skin=1,failures=0}=options
    const map=level.plan(new S.Floor(level.w,level.h)).finish()
    const game={level,map,ball:body(...map.start,skin),elapsed:0,marks:0,failures,turns:0,keys:0,
      claimed:{},events:[],items:0,split:0,started:false,done:null,stats:{},hint:level.hint,
      flags:{},kit:null,weights:[],lights:[],ring:[],pins:[],warps:0}
    S.setup?.(game)
    return game
  }
  function award(g,token){
    if(g.claimed[token.id])return
    g.claimed[token.id]=true
    g.marks+=token.points||0
  }
  function result(g){
    return payout({par:g.level.par,elapsed:g.elapsed,weight:g.level.weight,
      marks:g.marks,failures:g.failures,phase:g.phase})
  }
  function crack(g,tile,event){
    if(tile.gone)return
    tile.gone=true;award(g,tile);g.split++;g.lastChip=tile.id
    event('crack',tile.x+16,tile.y+16,tile.points)
  }
  function ready(g){
    const {exit}=g.map
    return !!exit && (exit.points||0)<=g.marks&&(exit.keys||0)<=g.keys && (exit.chips||0)<=g.split&&
      (exit.stars||0)<=(g.stats.star||0)&&(exit.flags||[]).every(flag=>g.flags[flag])&&
      (!exit.all||g.map.tiles.every(t=>t.type!=='chip'||t.gone))
  }
  function tick(g,turn,action=false){
    if(g.done)return
    // A course serve belongs to the floor. A pause or a queued direction
    // between the arrow and tick one can't change or cancel the shot.
    if(!g.started&&g.trial?.stage>0)turn=g.level.serve
    const b=g.ball,m=g.map
    function event(kind,x=b.x,y=b.y,points=0){g.events.push({kind,x,y,points})}
    if(g.kit==='bomb'&&action)S.dropBomb(g,event)
    else S.action?.(g,action,event)
    if(turn){
      if(direct(b,turn,m.tiles))g.turns++
      g.started=true
      event('kick')
    }else if(applyTurn(b,m.tiles))g.turns++
    if(!g.started)return
    g.elapsed++
    S.beforeMove?.(g,event,turn)
    advance(b,m.tiles,(p,hits)=>{
      S.onBank?.(g,hits,event)
      if(g.done)return
      let broke=false
      for(const {tile} of hits){
        if(tile.type!=='chip'||tile.gone||tile.pinned||tile.skip===g.elapsed)continue
        crack(g,tile,event)
        broke=true
      }
      if(!broke)g.events.push({kind:'bank',x:b.x,y:b.y,material:S.surfaceSound(hits[0].tile,g.level)})
    })
    if(g.done)return
    S.afterMove?.(g,event)
    if(g.done)return
    if(m.hazards.some(h=>!h.off&&overlaps(b,h,R-2))){
      S.loss(g,event,'fire');return
    }
    for(const item of m.items){
      if(item.gone||dist(item,b)>22)continue
      if(S.pickup?.(g,item,event)===false)continue
      item.gone=true; g.items++
      award(g,item)
      if(item.kind==='key')g.keys++
      g.stats[item.kind]=(g.stats[item.kind]||0)+1
      if(item.points)g.last=item.kind
      event(item.kind,item.x,item.y,item.points)
    }
    S.afterItems?.(g,event)
    if(g.done)return
    if(m.exit&&dist(b,m.exit)<(m.exit.contact||25) && ready(g)){
      event('door',m.exit.x,m.exit.y);g.done='won'
    }
    S.afterGoal?.(g,event)
  }
  Object.assign(S,{createGame,result,ready,tick,award,crack})
})()
