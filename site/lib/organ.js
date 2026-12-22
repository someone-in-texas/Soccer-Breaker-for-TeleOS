(() => {
  'use strict'
  const S=globalThis.SB
  const {raise,direct,center}=S
  // The visible score is a transcript of emitted beats. It never looks ahead.
  const BEAT=36
  S.Floor.prototype.organ=function(phrase,stations,listen,answer){
    if(!/^[123][0123]*[123]$/.test(phrase))throw Error('Check organ roll')
    for(const [i,[x,y]] of stations.entries())this.pad('tune',x,y,{note:i+1,range:22})
    this.pad('listen',...listen).pad('answer',...answer)
    return this.set({organ:{phrase,elbow:center(answer[1])}})
  }
  function setupMusicBox(g){
    const organ=g.map.rules.organ
    if(!organ)return
    g.musicBox={phase:'play',heard:[],index:0,next:12,repeats:0,
      hit:0,miss:-100,flash:0,repeat:false,wrong:0,beat:BEAT}
  }
  function action(g,press,event){
    if(!press)return
    if(g.musicBox&&g.started)repeat(g)
    else S.cardAction?.(g,event)
  }
  function repeat(g){
    const b=g.musicBox
    if(b.phase==='play'||b.phase==='done')return
    b.phase='play';b.index=0;b.next=g.elapsed+6;b.repeat=true;b.hit=0;b.heard=[]
  }
  function sound(g,n){
    const b=g.musicBox
    b.flash=g.elapsed+25;b.note=n
    g.events.push({kind:'note',note:n,length:n===3?.37:.24})
  }
  function turnOrgan(g){
    const box=g.musicBox
    if(!box)return
    const organ=g.map.rules.organ
    if(box.divert){
      // A whisk sends the missed ball down into the safe cross lane. Any
      // steering is respected, even in the first tick after the miss.
      const b=g.ball
      if(b.vy!==1)box.divert=false
      else if(b.y>=organ.elbow-.75){
        direct(b,'left');box.divert=false
      }
    }
    if(box.phase!=='play'||g.elapsed<box.next)return
    if(box.index===organ.phrase.length){
      if(box.repeat)box.repeats++
      box.phase='ready';return
    }
    const n=+organ.phrase[box.index++]
    box.heard.push(n)
    sound(g,n)
    box.next+=BEAT
  }
  function pressOrgan(g,p,event){
    const b=g.musicBox
    if(!b||b.phase==='play'||b.phase==='done')return
    if(p.kind==='listen'&&b.phase==='ready')repeat(g)
    if(p.kind==='answer'&&b.phase==='ready'){
      b.phase='answer';b.hit=0
      event('pin');return
    }
    if(p.kind!=='tune'||b.phase!=='answer')return
    const notes=b.heard.filter(Boolean)
    if(p.note!==notes[b.hit]){
      b.phase='ready';b.hit=0;b.wrong++;b.repeats=0;b.miss=g.elapsed
      b.divert=true;direct(g.ball,'down')
      event('thud');return
    }
    sound(g,p.note)
    if(++b.hit===notes.length){
      b.phase='done'
      g.stats.firstPhrase=b.wrong===0
      g.stats.encore=b.repeats>=3
      raise(g,'phrase',event,p)
    }else if(g.map.rules.duet&&b.hit===notes.length-1)b.phase='partner'
  }
  function organHint(g){
    const b=g.musicBox
    if(!g.started)return g.hint
    if(b.phase==='done')return S.ready(g)?'That’s the tune! The door is open.':g.map.rules.afterMusic
    if(b.phase==='partner')return 'Cross the brass ring in time with the striped ball.'
    if(b.phase==='play')return 'Listen for the tune. Visual note cues are in Settings.'
    if(b.phase==='answer')return 'Notes  '+b.hit+' / '+b.heard.filter(Boolean).length+'   ·   Space or pad A starts the tune over.'
    if(g.elapsed-b.miss<100)return 'Off key! Roll over PLAY to have another go.'
    return 'Roll over PLAY to answer or REPLAY to hear it again.'
  }
  Object.assign(S,{setupMusicBox,turnOrgan,pressOrgan,organHint,action})
})()
