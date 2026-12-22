// The bomb bag in Campaign and Courses has one reusable charge. A missed
// shot costs time, never the only way through a room.
(() => {
  'use strict'
  const S=globalThis.SB,F=S.fuse
  const solid={type:'steel'}
  function footprint(g){
    const m=g.map,blocks=[]
    for(const t of m.tiles.slice(4)){
      if(t.gone||t.open)continue
      blocks[F.cell(m,t)]=t.type==='crate'||t.type==='chip'&&!t.pair&&!t.pin?t:solid
    }
    const cell=F.cell(m,g.ball)
    const cells=F.cross({w:m.w,h:m.h,blocks},cell)
    return {cell,cells}
  }
  function dropBomb(g,event){
    if(g.bomb||!g.started)return
    const {cell,cells}=footprint(g)
    const b=g.bomb={cell,cells,...F.point(g.map,cell),born:g.elapsed,fire:g.elapsed+F.fuse}
    event('plant',b.x,b.y)
  }
  function tickBomb(g,event){
    const b=g.bomb,left=b.fire-g.elapsed
    if(left<=-F.fire){delete g.bomb;return}
    if(left===60||left===24||left===9)event('tick',b.x,b.y)
    if(left>0)return
    if(!left){
      event('boom',b.x,b.y)
      for(const t of g.map.tiles){
        if(t.gone||t.pair||t.pin||t.type!=='crate'&&t.type!=='chip'||!b.cells.includes(F.cell(g.map,t)))continue
        S.crack(g,t,event)
        if(t.type==='crate')S.raise(g,'blast',event,b)
      }
    }
    if(b.cells.includes(F.cell(g.map,g.ball)))S.loss(g,event,'blast')
  }
  function bombHint(g){
    if(g.bomb)return g.map.rules.stitches?'Turn off the marked cross!':'Get clear of the cross!'
    if(!g.flags.blast&&S.ready(g))return 'Door open! Blast a crate for a shortcut.'
    if(!g.flags.blast)return 'Tap A or Space when a crate lights up. Dodge the cross!'
    if(g.keys<(g.map.exit.keys||0))return g.map.exit.keys-g.keys===1?'Find the key to the door.':'Find both keys.'
    return 'The door is open!'
  }
  function validBomb(g){
    const b=g.bomb,m=g.map,inBounds=k=>Number.isInteger(k)&&k>=0&&k<m.w*m.h
    if(!inBounds(b.cell)||!Number.isInteger(b.born)||b.born<0||b.born>g.elapsed||
      b.fire!==b.born+F.fuse||b.fire+F.fire<=g.elapsed)return false
    const p=F.point(m,b.cell)
    // A chip can disappear after a bomb is put down. Its cross is fixed.
    const reach=F.cross({w:m.w,h:m.h,blocks:[]},b.cell)
    return p.x===b.x&&p.y===b.y&&Array.isArray(b.cells)&&b.cells[0]===b.cell&&
      b.cells.length<=reach.length&&new Set(b.cells).size===b.cells.length&&b.cells.every(i=>reach.includes(i))
  }
  Object.assign(S,{dropBomb,tickBomb,bombHint,validBomb,footprint})
})()
