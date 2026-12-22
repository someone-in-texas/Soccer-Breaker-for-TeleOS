(() => {
  'use strict'
  const S=globalThis.SB
  const {center,dist,raise,axes,overlaps}=S
  function startPuzzle(g){
    g.visible={}
    const track=g.map.rules.track
    if(track)g.halves=[]
    S.setupNight?.(g)
  }
  function bankPuzzle(g,hits,event){
    for(const {tile} of hits){
      if(tile.type==='ghost')g.visible[tile.band]=g.elapsed+120
    }
    S.bankNight?.(g,hits,event)
  }
  function tickPuzzle(g,event,turn){
    const r=g.map.rules
    if(g.runner){
      const a=g.runner,{x,y,end,dir}=r.track
      a.t++
      const h=Math.abs(end-y)
      const s=a.t*2.2
      a.x=s<=96?x+(s-96)*dir:s>96+h?x+(s-96-h)*dir:x
      a.y=y-Math.min(h,Math.max(0,s-96))*dir
      if(!a.right&&s>96){
        a.x=x;a.y=y+dir*(s-96)
        if(s>154){
          g.map.items.find(v=>v.kind==='orange').gone=false
          S.scatter(g,{...a,vx:0,vy:dir})
          g.runner=null;g.half=false;g.halves=[]
          for(const p of g.map.devices)if(p.kind==='socket')p.part=null
        }
      }else if(s>192+h){
        S.scatter(g,{...a,vx:dir,vy:0})
        g.runner=null;raise(g,'juice',event,a)
      }
    }
    if(r.drift&&g.elapsed>r.drift.start+48&&!r.drift.shifted){
      const row=g.map.tiles.filter(t=>t.y===256&&t.x>=29*32&&t.x<=40*32)
      if(!row.some(t=>overlaps(g.ball,{...t,y:t.y+32}))){
        for(const t of row)t.y+=32
        r.drift.shifted=true;event('thunk')
      }
    }
    S.clockNight?.(g,event,turn)
  }
  function enterPuzzle(g,p,event){
    switch(p.kind){
      case 'socket':
        if(g.kit!=='orange'||p.part)return
        p.part=g.half?'flesh':'peel'
        g.halves.push(p.position)
        event('pin')
        if(g.half){
          g.runner={x:p.x,y:p.y,t:0,right:g.halves[0]===1}
          g.kit=null;g.half=false
        }else g.half=true
        break
      case 'ticket':
        if(!p.used&&(!p.requires||g.flags[p.requires])){
          p.used=true;g.warps++
          g.ball.x=center(p.to[0]);g.ball.y=center(p.to[1])
          g.ball.held=null;S.direct(g.ball,p.dir||'right')
          event('warp')
        }
        break
      case 'drift':
        g.map.rules.drift??={start:g.elapsed}
        break
    }
    S.enterNight?.(g,p,event)
  }
  function puzzleHint(g){
    if(g.runner)return g.runner.right?'Watch the roller turn left, then right.':'The halves are backwards! Try the other socket first.'
    if(g.musicBox)return S.organHint(g)
    if(g.map.rules.circuit&&g.outer?.length)return 'Outer banks in clockwise order · '+g.outer.length+' of 4'
    if(g.map.rules.circuit&&g.stats.circuit)return 'A full turn around the balcony!'
    if(g.map.exit?.keys&&!S.ready(g)&&g.keys>0&&g.keys<g.map.exit.keys)return 'Keys on the ring · '+g.keys+' of '+g.map.exit.keys
    if(g.map.rules.track&&g.flags.juice&&!g.helper)return 'The roller has raised the shutter.'
    if(g.net)return 'Now let the net catch the next weight.'
    return S.nightHint?.(g)
  }
  function settlePuzzle(g,event){
    S.updateNight?.(g,event)
  }
  Object.assign(S,{startPuzzle,bankPuzzle,tickPuzzle,enterPuzzle,puzzleHint,settlePuzzle})
})()
