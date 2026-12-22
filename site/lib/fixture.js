(() => {
  'use strict'
  const S=globalThis.SB
  function bankFixture(g,hits,event){
    if(!g.map.rules.fixture||g.test||g.flags.fast||g.flags.slow)return
    const name=hits.find(h=>h.tile.detail)?.tile.detail
    const list=g.order??=[]
    if(name&&!list.includes(name)){
      list.push(name);g.latches++;event('pin')
    }
  }
  function pressFixture(g,p,event){
    if(!g.map.rules.fixture||g.test||g.flags.fast||g.flags.slow)return
    if(p.kind==='shred'&&g.order?.length){
      g.latches++
      g.order=[];event('thud')
    }
    if(p.kind==='platen'&&g.order?.length===2){
      const fast=g.order[0]==='north'
      g.test={x:p.x,y:p.y,start:g.elapsed,dy:fast?-1:1,flag:fast?'fast':'slow'}
      event('go')
    }
  }
  function clockFixture(g,event){
    const w=g.test
    if(!w)return
    const age=g.elapsed-w.start
    if(age<=40)w.y+=2*w.dy
    else w.x+=2
    if(age>=90){
      S.raise(g,w.flag,event,w)
      g.test=null
    }
  }
  function cardHint(g){
    if(g.map.rules.fixture){
      if(g.flags.fast)return 'The high gate is up.'
      if(g.flags.slow)return 'Take the low gate and find the last key.'
      if(g.test)return 'There goes the test weight!'
      if(g.order?.length===2)return 'Roll over RUN, or clear the slip with CUT.'
      if(g.order?.length)return 'Now bank off the other striped rail.'
    }
    if(g.map.rules.aim)return S.aimHint?.(g)
    if(g.map.rules.lab)return S.labHint?.(g)
  }
  Object.assign(S,{bankFixture,pressFixture,clockFixture,cardHint})
})()
