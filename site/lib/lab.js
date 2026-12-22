(() => {
  'use strict'
  const S=globalThis.SB
  const {raise,clamp,center,overlaps,dist}=S
  const deg=Math.PI/180
  function blinds(g){
    for(const a of g.map.tiles)if(a.lock)a.open=(a.lock==='moon')===g.blind
  }
  function startExperiment(g){
    const m=g.map,r=m.rules
    if(!r.lab)return
    g.index=0
    if(r.aim)g.dial={angle:0,show:true,held:0}
    if(r.lab==='blinds'){g.blind=false;blinds(g)}
    if(r.lab==='print')g.photos=[]
    if(r.folds)g.folds=r.folds.map(([x,y,n])=>({...S.rect(x+.375,y,.25,n,'fold'),seam:center(x),order:x}))
  }
  // Curve the heading, never the speed. Over one second the tangent turns
  // at most 55 degrees. A tap still gives you a fresh cardinal tangent.
  function bend(b,angle){
    const a=Math.atan2(b.vy,b.vx)
    const delta=Math.atan2(Math.sin(angle-a),Math.cos(angle-a))
    const limit=55*deg/60
    const s=a+clamp(delta,-limit,limit)
    b.vx=Math.cos(s);b.vy=Math.sin(s)
    if(Math.abs(b.vx)<1e-8)b.vx=0
    if(Math.abs(b.vy)<1e-8)b.vy=0
  }
  function labMove(g,turn,event){
    const r=g.map.rules
    if(!r.lab)return
    const b=g.ball
    if(r.aim&&turn){
      g.dial.angle=Math.atan2(b.vy,b.vx)/deg
      g.dial.show=false
    }
    if(g.toggle){
      const closing=g.map.tiles.filter(t=>t.lock&&t.open)
      if(!closing.some(t=>overlaps(b,t,14))){
        g.blind=!g.blind;blinds(g);g.toggle=false;event('pin')
      }
    }
    if(r.lab==='tilt')bend(b,0)
    if(r.lab==='wells')bend(b,(b.x<g.map.w*16?-90:90)*deg)
  }
  function chooseExperiment(g,p,event){
    if(p.kind!=='index'||p.n!==g.index+1)return
    g.index++;p.lit=true;event('star',p.x,p.y)
    if(g.index===g.map.devices.filter(d=>d.kind==='index').length)raise(g,'sequence',event,p)
  }
  function labBank(g,hits,event){
    const m=g.map,r=m.rules
    if(!r.lab)return
    const b=g.ball
    if(r.lab==='bank')raise(g,'bank',event)
    if(r.lab==='blinds'&&hits.some(h=>h.tile.type==='edge'))g.toggle=!g.toggle
    if(r.lab==='throw'&&hits.some(h=>Math.abs(h.nx)>.99&&h.tile.type==='edge')&&
       r.ends.some(lane=>Math.abs(b.y-center(lane))<38))g.thrown=true
    if(r.lab==='sheet'||r.lab==='negative'){
      for(const {tile:t} of hits){
        if(!t.pair||t.gone)continue
        if(r.lab==='negative')t.skip=g.elapsed
        if(r.lab==='sheet'&&g.flags.printed)continue
        const twin=m.tiles.find(v=>v!==t&&t.pair===v.pair&&!v.gone)
        if(twin){
          S.crack(g,twin,event)
          raise(g,'printed',event)
          t.stamped=true
        }
      }
    }
  }
  function fold(g,event){
    const b=g.ball,prev=g.previous
    for(const a of g.folds){
      if(a.done)continue
      const x=b.x-a.seam
      if(Math.sign(x)!==Math.sign(prev.x-a.seam)&&b.y>=a.y&&b.y<=a.y+a.h)a.pending=true
      if(a.pending&&!overlaps(b,a,S.R+1)){
        a.done=true;g.index++
        g.map.tiles.push({...a,id:'fold.'+a.order,detail:'paper'})
        event('mark')
      }
    }
    if(g.index===3)raise(g,'folded',event)
  }
  function labAfter(g,event){
    const m=g.map,r=m.rules
    if(!r.lab)return
    const b=g.ball
    if(r.lab==='bank'&&m.devices.some(p=>p.hits))raise(g,'bank',event)
    if(r.lab==='fold')fold(g,event)
    if(g.thrown){
      b.x=m.w*32-b.x;b.vx=-b.vx;g.thrown=false;g.warps++
      event('warp')
    }
    if(r.lab==='print'&&!g.flags.proof){
      g.photos.push({x:b.x,y:b.y,angle:b.angle})
      if(g.photos.length>120){
        g.copy=g.photos.shift()
        if(m.devices.every(p=>dist(p,p.copy?g.copy:b)<=23)){
          raise(g,'proof',event);g.photos=[];delete g.copy
        }
      }
    }
    if(r.lab==='judge'&&g.index<r.targets.length){
      const [x,y]=r.targets[g.index]
      if(Math.abs(center(x)-b.x)<=19&&Math.abs(center(y)-b.y)<=19){
        event('star');g.index++
        if(g.index===r.targets.length)raise(g,'ruled',event)
      }
    }
  }
  function labHint(g){
    const r=g.map.rules
    if(!r.lab||r.lab==='chalk')return
    if(r.lab==='blinds')return 'Outside banks switch the blinds. '+(g.blind?'The moons are open.':'The suns are open.')
    if(S.ready(g))return 'The door is open!'
    if(r.lab==='fold')return 'Folds left  '+(3-g.index)+'     Cross the dotted lines.'
    if(r.lab==='negative')return 'Pairs left  '+(3-g.split)+'     Bank off the numbered tiles.'
    if(r.lab==='judge')return 'Get both arrows on '+(g.index+1)+' at the same time.'
    return g.hint
  }
  Object.assign(S,{bend,startExperiment,labMove,labBank,chooseExperiment,labAfter,labHint})
})()
