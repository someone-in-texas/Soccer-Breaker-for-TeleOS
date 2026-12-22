// Everything in a running machine is JSON data in room coordinates. There are
// no wall timers. Suspending between a warning and its impact is uneventful.
(() => {
  'use strict'
  const S=globalThis.SB
  const {axes,dist,overlaps,crack,clamp,center}=S
  const tools=['carbon','stud','needle','orange','wheel','whistle','bomb']
  const opposite={left:'right',right:'left',up:'down',down:'up'}
  function loss(g,event,reason){
    if(g.done)return
    event('loss');g.done='lost';g.reason=reason
  }
  function raise(g,flag,event,p=g.ball){
    if(g.flags[flag])return
    g.flags[flag]=true
    if(g.trial?.unit==='locks')g.latches++
    for(const a of g.map.tiles)if(a.lock===flag)a.open=true
    event('switch',p.x,p.y)
  }
  function setup(g){
    const {rules:r,devices}=g.map
    if(r.survive)g.phase=0
    for(const p of devices){
      if(p.kind==='feed'){
        p.next=p.first;p.lead=p.lead||72
        p.direction=opposite[p.side]
      }
    }
    S.startPuzzle?.(g)
  }
  function beforeMove(g,event,turn){
    const {elapsed:t,map:m}=g,r=m.rules
    for(const h of m.hazards)if(h.type==='vent'){
      const q=(t+h.shift)%(h.idle+h.live)
      h.off=q<h.idle
      h.left=h.off?h.idle-q:h.live+h.idle-q
      h.warning=h.off&&h.left<=Math.min(60,h.idle*.65)
    }
    for(const p of m.devices){
      if(p.kind!=='feed'||p.stop)continue
      if((r.cutoff&&p.next>r.cutoff)||p.once&&p.next>p.first){
        p.stop=true;p.warn=false;continue
      }
      p.left=p.next-t
      p.warn=p.left<=p.lead&&p.left>=0
      if(p.left===p.lead)event('feed',p.x,p.y)
      if(p.left<=0){
        const [x,y]=axes[p.direction]
        g.weights.push({x:p.x-x*24,y:p.y-y*24,vx:x*p.speed,vy:y*p.speed,
          load:p.load,round:p.round,guide:p.guide,roller:p.roller,soft:!!p.soft,angle:0,age:0})
        p.next+=p.period||100000
        p.warn=false
        event('thunk',p.x,p.y)
      }
    }
    S.tickPuzzle?.(g,event,turn)
  }
  function onBank(g,hits,event){
    const m=g.map
    if(m.rules.drops)for(const {tile,nx,ny} of hits){
      if(tile.type!=='edge')continue
      const edge=m.tiles.indexOf(tile),along=edge%2?g.ball.y:g.ball.x
      if(m.rules.drops.some(d=>edge===d.edge&&along>=d.start&&along<d.end)){
        g.fall={x:-nx,y:-ny,frames:0}
        g.ball.vx=0;g.ball.vy=0
        loss(g,event,'fall')
        return
      }
    }
    g.stats.banks=(g.stats.banks||0)+1
    if(g.thread&&!g.net)g.thread=null
    for(const {tile} of hits){
      if(tile.gone)continue
      if(tile.pair&&g.kit!=='carbon'&&m.exit?.flags?.includes('copied'))tile.skip=g.elapsed
      if(tile.pair&&g.kit==='carbon'){
        const twin=m.tiles.find(t=>t!==tile&&!t.gone&&t.pair===tile.pair)
        if(twin){
          g.events.push({kind:'copy',x:tile.x+16,y:tile.y+16,dx:twin.x-tile.x,dy:twin.y-tile.y})
          crack(g,twin,event);g.kit=null;g.stats.copy=true
          raise(g,'copied',event)
        }
      }
      if(tile.pin&&!g.flags[tile.pin]){
        if(tile.pinned){
          tile.pinned=false;tile.skip=g.elapsed
          raise(g,tile.pin,event)
        }else if(g.kit==='stud'){g.kit=null;tile.pinned=true;event('pin')}
        else tile.skip=g.elapsed
      }
      if(tile.type==='edge'&&m.rules.circuit){
        const index=m.tiles.indexOf(tile)
        const order=g.outer??=[]
        if(order.at(-1)===index)continue
        if(order.length&&(order.at(-1)+1)%4!==index)order.length=0
        order.push(index)
        if(order.length>=4){g.stats.circuit=true;order.length=0;event('switch')}
      }
    }
    S.bankPuzzle?.(g,hits,event)
  }
  function scatter(g,w){
    w.gone=true
    const x=clamp(w.x,8,g.map.w*32-8),y=clamp(w.y,8,g.map.h*32-8)
    g.events.push({kind:'impact',x,y,dx:w.vx,dy:w.vy,roller:w.roller})
  }
  function stopRoller(g,w,event){
    if(w.roller==='return'&&!w.returned){
      // Stop just short of the surface for the visible wind-up. The
      // return trip ends at the next obstruction, including its own rim.
      w.x-=w.vx;w.y-=w.vy
      if(w.vx)w.vx=-w.vx
      if(w.vy)w.vy=-w.vy
      w.wait=42;w.returned=true
      event('feed',w.x,w.y)
    }else scatter(g,w)
  }
  function impact(g,w,event){
    if(w.gone)return
    if(g.net&&w.load&&overlaps(w,g.net,13)){
      raise(g,'caught',event,w);scatter(g,w);g.net=null;event('net',w.x,w.y)
      return
    }
    if(S.hitPuzzle?.(g,w,event)){scatter(g,w);return}
    if(!w.guide){
      for(const t of g.map.tiles){
        if(t.type==='edge'||t.gone||t.open||!overlaps(w,t,13))continue
        if(t.type==='chip'&&!t.pinned&&!t.pin&&!(t.pair&&g.map.exit?.flags?.includes('copied'))){
          crack(g,t,event)
          if(w.roller==='drill'&&!w.drilled){w.drilled=true;continue}
        }
        stopRoller(g,w,event);return
      }
    }
    if(!w.soft&&dist(w,g.ball)<24){
      const changed=w.drilled||w.returned&&!w.wait||w.roller==='dash'&&w.age>60
      loss(g,event,w.carriage?'drop':changed?w.roller:'roller')
    }
    // The same chutes spawn weights outside the court. Only retire an
    // outward-moving roller at its far rim, after checking the last hit.
    if(w.vx<0&&w.x<=13||w.vx>0&&w.x>=g.map.w*32-13||
       w.vy<0&&w.y<=13||w.vy>0&&w.y>=g.map.h*32-13)stopRoller(g,w,event)
    else if(w.age>1200)scatter(g,w)
  }
  function afterMove(g,event){
    if(g.bomb)S.tickBomb(g,event)
    if(g.done)return
    for(const w of g.weights){
      w.age++
      if(w.wait){
        if(!--w.wait)event('thunk',w.x,w.y)
      }else{
        // The paired chevrons fill over the first second, then snap shut.
        if(w.roller==='dash'&&w.age===61){
          w.vx*=1.85;w.vy*=1.85;event('thunk',w.x,w.y)
        }
        w.x+=w.vx;w.y+=w.vy
        w.angle+=(w.vx+w.vy)/14
      }
      impact(g,w,event)
    }
    if(g.weights.some(w=>w.gone))g.weights=g.weights.filter(w=>!w.gone)
    const {map:m,ball:b}=g
    for(const p of m.devices){
      if(p.kind==='feed')continue
      const touching=dist(b,p)<(p.range||24)
      const enter=touching&&!p.over
      p.over=touching
      if(!enter&&!(touching&&p.kind==='hoop'))continue
      switch(p.kind){
        case 'switch':
          if(g.trial?.unit==='locks'&&g.trial.cap!=null&&g.flags[p.flag]){
            g.latches++;event('switch',p.x,p.y)
          }else raise(g,p.flag,event,p)
          break
        case 'hoop':
          if(!p.hit&&g.elapsed>p.from&&g.elapsed<=p.until){
            p.hit=true;g.phase++;event('star',p.x,p.y)
          }
          break
        case 'ladder':p.touched=true;break
        case 'eye':
          if(g.kit!=='needle')break
          if(!g.thread){g.thread={x:p.x,y:p.y};event('pin');break}
          if(dist(p,g.thread)<1)break
          g.net={x:Math.min(p.x,g.thread.x)-3,y:Math.min(p.y,g.thread.y)-3,
            w:Math.abs(p.x-g.thread.x)+6,h:Math.abs(p.y-g.thread.y)+6}
          g.thread=null;g.kit=null;event('net');break
        case 'return':
          if(g.kit){
            const tool=m.items.find(v=>v.kind===g.kit)
            if(tool)tool.gone=false
            g.kit=null;g.thread=null
          }
          break
        case 'warp':
          if(!p.requires||g.flags[p.requires]){
            b.x=center(p.to[0]);b.y=center(p.to[1]);b.held=null
            if(p.dir)S.direct(b,p.dir)
            p.used=true;g.warps++;event('warp',p.x,p.y)
            if(p.opens)raise(g,p.opens,event,p)
          }
          break
      }
      S.enterPuzzle?.(g,p,event)
    }
  }
  function pickup(g,item,event){
    if(item.outer&&!g.stats.circuit)return false
    if(tools.includes(item.kind)){
      if(g.kit)return false
      g.kit=item.kind
      event('pickup')
    }
    if(item.kind==='key'){
      const shape=item.shape||'clover'
      g.ring.push(shape)
      const ladder=g.map.devices.filter(p=>p.kind==='ladder')
      if(ladder.length&&ladder.every(p=>p.touched))g.stats.bothLadders=true
      raise(g,shape,event,item)
    }
    return S.puzzlePickup?.(g,item,event)
  }
  function seamReady(g){
    return g.map.seam&&!g.sealed&&g.keys>=(g.map.rules.seamKeys||0)
  }
  function safeStart(g){
    if(g.bomb)return false
    const b=g.ball
    if(g.map.hazards.some(h=>overlaps(b,h,S.R+1)))return false
    // Wait for an imminent shot to pass. The player may have been moving
    // across its path, but a retry starts from rest in any direction.
    return !g.weights.some(w=>{
      if(w.soft)return false
      const dx=b.x-w.x,dy=b.y-w.y
      const t=clamp((dx*w.vx+dy*w.vy)/(w.vx*w.vx+w.vy*w.vy||1),0,36)
      return Math.hypot(dx-w.vx*t,dy-w.vy*t)<27
    })
  }
  function afterItems(g,event){
    const {map:m,elapsed:t}=g,r=m.rules
    S.settlePuzzle?.(g,event)
    if(g.done)return
    if(r.minRings&&g.phase<r.minRings){
      const left=m.devices.filter(p=>p.kind==='hoop'&&!p.hit&&t<p.until).length
      if(g.phase+left<r.minRings){loss(g,event,'rings');return}
    }
    if(r.survive&&t>=r.survive){
      if(g.phase<r.minRings){loss(g,event,'rings');return}
      g.done='won';event('door');return
    }
    if(seamReady(g)&&(g.pendingSeam||overlaps(g.ball,m.seam,1))){
      if(!safeStart(g)){g.pendingSeam=true;return}
      delete g.pendingSeam
      g.sealed=true;g.saveSeam=true;event('save')
    }
  }
  function hint(g){
    const {map:m,kit,elapsed:t}=g,r=m.rules
    if(r.survive){
      const seconds=Math.ceil((r.survive-t)/6)/10
      if(!t)return g.hint
      const target=g.phase<r.minRings?'Catch '+(r.minRings-g.phase)+' more! ':t>=r.cutoff?'Watch the last roller! ':'Dodge the rollers. '
      return target+seconds.toFixed(1)+' s left · Rings '+g.phase+'/'+(r.phaseCount||4)
    }
    if(r.register&&g.stamps&&!g.flags.punched)return 'Now roll over switch '+(g.stamps+1)+'.'
    if(r.home)return S.finaleHint(g)
    if(kit==='bomb')return S.bombHint(g)
    if(kit==='whistle')return g.armed?'Bank off the striped metal. Mind the other walls!':'Run over the spring marked with a coil.'
    if(g.badCall&&t-g.badCall<165)return 'The whistle went off too soon. Pick it up for another go.'
    if(kit)return ({carbon:'Hit either punched tile to break both.',stud:'Bank off the drilled tile to drive the stud in.',needle:g.thread?'Find the other eyelet before you hit a wall.':'Thread both eyelets without banking between them.',
      wheel:'Bank from wall to wall across the striped ball’s track.',orange:g.half?'Fit the other half in the empty socket.':r.track?.dir===1?'Roll over the lower socket first.':'Roll over the upper socket first.'})[kit]||g.hint
    if(m.tiles.some(v=>v.pinned))return 'Hit the pinned tile again to ring the bell.'
    if(r.carriage)return S.finaleHint(g)
    const left=(m.exit?.stars||0)-(g.stats.star||0)
    if(left>0&&r.circuit&&t){
      const banks=g.stats.circuit?4:g.outer?.length
      return (left===1?'One star left':left+' stars left')+(banks?' · Clockwise banks '+banks+'/4':'')
    }
    const puzzle=S.puzzleHint?.(g)
    if(puzzle)return puzzle
    if(left>0&&t)return left===1?'One more star to go.':left+' stars left to find.'
    if(m.exit?.flags?.includes('caught')&&!g.flags.caught&&g.stats.star===m.exit.stars&&m.exit.stars)return 'Now catch a roller in the net.'
    if(m.exit?.all&&!S.ready(g))return 'Yellow tiles left to break  '+m.tiles.filter(v=>v.type==='chip'&&!v.gone).length
    if(S.ready(g)&&(g.keys||Object.keys(g.flags).length||m.exit?.stars||m.exit?.all))return 'The door is open!'
    return g.hint
  }
  Object.assign(S,{loss,raise,setup,beforeMove,onBank,afterMove,pickup,afterItems,hint,scatter,seamReady})
})()
