(() => {
  'use strict'
  const S=globalThis.SB
  const audio={master:0.68,music:.45,effects:.85,cues:.85,muted:false,paused:false}
  const files={door:'latch.wav',thread:'thread.wav',net:'net.wav',thunk:'targ.wav',mark:'chalk.wav',go:'clack.wav'}
  const variations={crack:4,bank:3,wood:3,metal:3,china:3,felt:3,boom:2}
  const next={}
  const sounds={},voices=new Map()
  let music,context,track=0,awake=false,duck=1,timer,album=null
  const takes={5:.76,21:.61,30:.59}
  function make(src){
    const el=new Audio('sound/'+src)
    // A muted cabinet still changes tracks. Wait for Play before asking
    // the browser to load a record that may never be heard.
    el.preload=audio.muted?'none':'auto'
    return el
  }
  function start(){
    // A browser can refuse Web Audio even when it plays local recordings.
    // Keep input working and let the organ draw the notes in that case.
    if(!awake&&window.AudioContext){
      try{context=new AudioContext()}catch{context=null}
    }
    if(context?.state==='suspended'&&!audio.paused)context.resume().catch(()=>{})
    if(!awake){
      awake=true
      for(const [name,file] of Object.entries(files))sounds[name]=[make(file)]
      for(const [name,count] of Object.entries(variations)){
        sounds[name]=Array.from({length:count},(_,i)=>make(name+(i||'')+'.wav'))
        next[name]=0
      }
    }
    if(!audio.paused&&!audio.muted&&track&&(!music||music.paused))theme(track,album)
  }
  function quiet(channel){
    for(const [osc,v]of voices)if(v.channel===channel){
      v.gain.disconnect();osc.stop();voices.delete(osc)
    }
    if(channel==='effects'){
      for(const list of Object.values(sounds))for(const sound of list)sound.pause()
    }else{
      clearTimeout(timer);duck=1
    }
  }
  function volume(){
    const silence=audio.muted||!audio.master||audio.paused
    if(silence||!audio.effects)quiet('effects')
    if(silence||!audio.cues)quiet('cues')
    if(music&&music._mono!==audio.mono){theme(track,album);return}
    if(music)music.volume=audio.muted?0:audio.master*audio.music*(takes[track]||1)*duck*(album?.79:1)
  }
  function duckFor(ms){
    if(!context||!audio.cues||!audio.master||audio.muted||audio.paused)return
    duck=.32;volume()
    clearTimeout(timer)
    timer=setTimeout(()=>{duck=1;volume()},ms)
  }
  function theme(id,rotation=null){
    album=rotation
    track=id
    if(!id){music?.pause();music=null;return}
    if(!awake&&!album&&id!==30)return
    if(!music||music._track!==track||music._mono!==audio.mono){
      const saved=music?._track===track?music.currentTime:0
      if(music){music.onended=null;music.pause()}
      const song=make((audio.mono?'mono/':'')+S.tracks[id].file)
      music=song;music._track=id;music._mono=audio.mono
      if(saved)song.addEventListener('loadedmetadata',()=>{if(song===music)song.currentTime=Math.min(saved,song.duration-.1)},{once:true})
      song.addEventListener('canplaythrough',()=>{
        if(song===music&&song.paused&&!audio.muted&&!audio.paused)song.play().catch(()=>{})
      },{once:true})
      volume()
    }
    music.loop=!album
    music.onended=album?()=>{
      if(album&&track===id)theme(album[(album.indexOf(id)+1)%album.length],album)
    }:null
    if(!audio.muted&&!audio.paused&&music.paused)music.play().catch(()=>{})
  }
  function stop(){
    theme(0)
    quiet('effects');quiet('cues')
  }
  function pause(flag){
    audio.paused=flag
    if(flag){
      music?.pause()
      // A double knock scheduled before suspension must not sound on resume.
      volume()
      context?.suspend().catch(()=>{})
    }else{
      context?.resume().catch(()=>{})
      theme(track,album)
    }
  }
  function tone(frequency,ms=.08,kind='sine',level=.12,delay=0,channel='effects'){
    if(!context||audio.paused||audio.muted||!audio.master||!audio[channel])return
    const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime+delay
    osc.type=kind;osc.frequency.value=frequency
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(level*audio.master*audio[channel],t+.004)
    gain.gain.exponentialRampToValueAtTime(.00001,t+ms)
    osc.connect(gain); gain.connect(context.destination)
    voices.set(osc,{gain,channel})
    osc.onended=()=>voices.delete(osc)
    osc.start(t);osc.stop(t+ms+.015)
  }
  const stamps={}
  function fx(name,info={}){
    if(audio.paused||audio.muted||!audio.master)return
    const now=performance.now()
    if(now-(stamps[name]??-1000)<(name==='bank'?67:24))return
    stamps[name]=now
    const take=name==='bank'?info.material||'bank':name==='impact'?'metal':name
    if(sounds[take]&&audio.effects){
      const list=sounds[take],el=list[next[take]||0]
      if(list.length>1)next[take]=(next[take]+1)%list.length
      el.currentTime=0
      el.volume=audio.master*audio.effects*({bank:.55,crack:.78,impact:.36,boom:.8,go:.42,mark:.56,thunk:.64,thread:.77}[name]||1)
      el.play().catch(()=>{})
    }
    switch(name){
      case 'pickup': tone(660,.18,'triangle',.2);tone(990,.15,'sine',.11,.05);break
      case 'pin':case 'switch':tone(1200,.13,'triangle',.2);tone(604,.21,'sine',.2,.037);break
      case 'warp': [330,495,660,990,1320].forEach((f,i)=>tone(f,.16,'triangle',.17,i*.025));break
      case 'save':case 'thread':tone(690,.11,'sine',.15);tone(1035,.2,'sine',.16,.095);break
      case 'feed':tone(440,.28,'triangle',.17,0,'cues');tone(660,.21,'sine',.16,.165,'cues');break
      case 'mark':tone(348,.14,'triangle',.22,0,'cues');break
      case 'whistle':tone(1820,.155,'sine',.15,0,'cues');tone(1814,.125,'sine',.13,.014,'cues');break
      case 'thud':tone(185,.18,'triangle',.26,0,'cues');tone(130,.2,'triangle',.22,.105,'cues');break
      case 'knock': tone(285,.09,'triangle',.35,0,'cues');tone(852,.05,'square',.06,0,'cues');break
      case 'stamp': tone(123,.14,'sawtooth',.11,0,'cues');tone(82,.23,'sine',.24,.02,'cues');break
      case 'out': [393,292,195,132].forEach((v,i)=>tone(v,.17,'triangle',.23,i*.055,'cues'));break
      case 'goal': [523,660,784,1046,1568].forEach((v,i)=>tone(v,.28,'triangle',.19,i*.056));break
      case 'strike':tone(115,.13,'square',.1,0,'cues');tone(196,.2,'triangle',.16,.04,'cues');break
      case 'note':cue(info.note,info.length);break
      case 'threshold':[523,784,880,659].slice(info.note,info.note+1).forEach(f=>{tone(f,.38,'triangle',.28,0,'cues');tone(f*2,.22,'sine',.12,.014,'cues')});break
      case 'tick': tone(815,.055,'square',.04);break
      case 'go':tone(520,.12,'triangle',.2);tone(780,.16,'triangle',.2,.05);break
      case 'kick':tone(145,.09,'sine',.16);break
      case 'crack':tone(1230,.068,'triangle',.105);tone(860,.059,'sine',.06,.025);break
      case 'plant':tone(139,.13,'triangle',.25);tone(311,.08,'square',.05,.036);break
      case 'launch':tone(245,.09,'triangle',.19);tone(490,.10,'triangle',.10,.035);break
      case 'curse':tone(238,.23,'triangle',.22);tone(146,.28,'triangle',.21,.084);break
      case 'pip':case 'key':case 'rainbow':case 'star':{
        const f=({star:880,pip:1046,key:740,rainbow:660})[name]
        tone(f,.24,'triangle',.25);tone(f*1.5,.32,'sine',.16,.075)
        break
      }
      case 'door': [523,659,784,1046].forEach((v,i)=>tone(v,.36,'triangle',.25,i*.08));break
      case 'loss':[350,260,220,147].forEach((v,i)=>tone(v,.2,'square',.05,i*.065));break
    }
  }
  function cue(note,length=.28){
    if(!note)return
    const hz=[0,330,494,659,880][note]
    if(!hz)return
    duckFor(660)
    if(note===1){
      tone(hz,.18,'triangle',.46,0,'cues')
      tone(186,.09,'sine',.34,.004,'cues')
      tone(982,.04,'triangle',.16,.002,'cues')
    }else if(note===2){
      for(const t of [0,.146]){
        tone(hz,.14,'triangle',.37,t,'cues')
        tone(hz*.72,.13,'sine',.21,t+.005,'cues')
      }
    }else{
      tone(hz,length,'sine',.36,0,'cues')
      tone(hz*2.56,.21,'sine',.12,.002,'cues')
      tone(hz*3.86,.13,'sine',.05,.004,'cues')
    }
  }
  Object.assign(audio,{start,stop,pause,theme,fx,volume,tone,duckFor,cue,playing:()=>track,current:()=>music,
    needsNotes:()=>awake&&context?.state!=='running'})
  S.audio=audio
})()
