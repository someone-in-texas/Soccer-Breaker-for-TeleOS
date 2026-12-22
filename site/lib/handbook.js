(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const {box,button,key,panel,strip,pad,$}=U
  const {dot,line,polygon,fill,label}=S
  // The Help window has its own ball and clock. It can run over a paused
  // game without touching that game, the score book or the audio mixer.
  const pages=[
    ['Kickoff','How do I get through?','demo',
     'Tap a direction to get rolling. Once you’re under way, the ball won’t stop. You can let go and tap again whenever you want to turn.',
     'When you knock out a <b>yellow tile</b>, you’ll bounce back. Tap toward the hole to go through. You can bank off steel all day.'],
    ['Controls','Which way did it go?','controls',
     'Tap an <b>arrow</b> or use W, A, S and D. You can also click to one side of the ball to send it that way.',
     'On a controller, tap the <b>D-pad</b> or flick the left stick. Let go between taps. Holding a direction won’t spoil your bank shot.',
     'Press <b>Escape</b> or <b>Menu</b> for a time out. Pick <b>Change keys</b> in Settings to add keyboard shortcuts.'],
    ['Points','A million to one','marks',
     'A clear earns <b>5,000</b>. For a <b>clean sweep</b>, take all 3,000 points in finds and the full 2,000 bonus in one try. Finish by par, or take all four rings on survival floors.',
     'Room value rises from 60% to 140%. Each retry reduces it for that room. Hunt for sweeps in Practice without risking your score.'],
    ['Tools','What’s in the toolbox?','tools',
     '<b>Carbon Paper</b> breaks two punched tiles at once. Hit a <b>Stud</b> into the drilled tile, then hit it again.',
     'Run the <b>Needle</b> straight through both rings to make a net.',
     'Got a <b>Bomb Bag</b>? Tap A or Space near a crate. Dodge the cross! Your bag refills after the blast.'],
    ['Odd jobs','Who brought the orange?','odd',
     'Put one half of the <b>Orange</b> in each socket. If the roller runs off the track, reverse the order.',
     'With the <b>Chalk Wheel</b>, roll from wall to wall across the other ball’s track without turning. Missed? Roll over ERASE.',
     'Take the <b>Whistle</b> over the spring, then hit the striped metal. You get one bank to blow it.'],
    ['Watch out!','Mind the machinery','works',
     'A lit <b>chute</b> warns of a roller. Purple stops on a tile. Mint turns back once. Brass drills through one tile. Red picks up speed.',
     'Cross grates on silver. Get clear at the <b>!</b> Broken rails mark a drop.',
     'Cross a <b>SAVE</b> line to restart there, keys and all.'],
    ['Music','Play it by ear','pipes',
     'Listen to the tune, then roll over <b>PLAY</b>. Hit the numbered pads in the order you heard them. Two quick knocks mean one trip over pad 2. Skip the rests.',
     'Press Space or pad A to start the tune and your answer over. For a written copy as it plays, turn on <b>Visual note cues</b> in Settings.'],
    ['Arcade','Take a card, any card','cards',
     'Each drawer starts with three cards. Clear an unmarked card under your own name to open the next one for everybody.',
     'Look over the rules before you start. Some cards count turns. A few in the <b>Lab</b> even let you aim in any direction. Pick Records on the card to see who’s ahead.'],
    ['Party','Move over a little','party',
     'To join, press A on a free controller or Enter on the keyboard. Up to four people can play. Add computer players for a full house of eight.',
     'Tap Space or pad A to arm a stripe or drop a <b>Fuseball</b> bomb. Get clear before it goes off! See <b>How to play</b> in Match Setup for each game.'],
    ['The club','Whose ball is it, anyway?','club',
     'Every ball in the rack is fair game. They’re all the same size and they all roll alike. Pick the <b>?</b> for a clue.',
     'Your player file keeps your place in Campaign and your best Arcade scores. Guests can set records, too.',
     'Check the <b>Patch Board</b> for names and dates.']
  ]
  const items={
    marks:[['chip','10'],['rainbow','100'],['pip','500'],['star','Remainder']],
    tools:[['carbon','Carbon Paper'],['stud','Stud'],['needle','Needle'],['bomb','Bomb Bag']],
    odd:[['orange','Orange'],['wheel','Chalk Wheel'],['whistle','Whistle']],
    works:[['feed','Chute'],['weight','Roller'],['vent','Grate']],
    pipes:[['one','Low note'],['two','Double knock'],['three','High note']],
    party:[['rip','Seam Ripper'],['roll','Roller'],['studKit','Spare Stud']]
  }
  const mini={theme:'sky',w:18,h:4,
    plan:f=>f.layout([2,1.5],[15,1.5],[[12,1.5]])
      .wall(8,0,1,1.5).chip(8,1.5).wall(8,2.5,1,1.5).set({noPoints:true})}
  function sample(){
    let g=S.createGame(mini),last=0
    return (c,clock)=>{
      const t=clock%431
      if(t<last){last=0;g=S.createGame(mini)}
      while(last<t&&!g.done){
        S.tick(g,last===26||last===179?'right':null)
        g.events.length=0
        last++
      }
      last=t
      c.save()
      const scale=c.canvas.width/S.W
      c.translate(0,c.canvas.height/2-S.H*scale/2)
      c.scale(scale,scale)
      S.scene(c,g,t)
      c.restore()
      const down=t>=26&&t<57||t>=179&&t<210
      drawKey(c,19,15,96,42,'→',down)
    }
  }
  const ink='#10142f'
  function drawKey(c,x,y,w,h,text,down=false){
    fill(c,ink,x-2,y-2,w+6,h+7)
    fill(c,down?'#6e4419':'#596687',x,y,w,h)
    fill(c,down?'#ffcb31':'#dadee4',x+4,y+3,w-9,h-10)
    line(c,down?'#be7b0c':'#fff',[x,y+h-2,x,y,x+w,y],4)
    label(c,text,x+w/2,y+h/2+(down?0:-3),32,ink,null)
  }
  function controls(c,t){
    const dir=Math.floor(t/65)%4
    const keys=[[1,0,'↑'],[2,1,'→'],[1,1,'↓'],[0,1,'←']]
    for(const [i,[x,y,a]] of keys.entries()){
      drawKey(c,68+x*61,42+y*57,50,48,a,dir===i)
      drawKey(c,351+x*61,42+y*57,50,48,'WDSA'[i],dir===i)
    }
    c.save();c.translate(727,96)
    dot(c,ink,0,0,84);dot(c,'#aeb2c7',0,0,78)
    dot(c,'#313456',0,0,68)
    for(let i=0;i<4;i++){
      fill(c,ink,-24,-62,48,64)
      fill(c,dir===i?'#ffc338':'#444e73',-19,-56,38,42)
      polygon(c,dir===i?ink:'#dadeee',[0,-50,13,-31,-13,-31])
      c.rotate(Math.PI/2)
    }
    dot(c,ink,0,0,24);dot(c,'#24284b',0,0,16)
    c.restore()
  }
  function paintItem(c,id,t,type){
    const p={x:0,y:0,kind:id}
    if(id==='chip')c.drawImage(S.faces.chip,-16,-16)
    else if(id==='feed')S.feeder(c,{side:'left',lead:72,left:72-t%72,warn:true},t)
    else if(id==='weight')S.weight(c,{x:0,y:0,angle:t/22})
    else if(id==='vent')S.grate(c,{x:-16,y:-16,w:32,h:32,warning:true,left:60-t%60},t)
    else if(type==='party')S.tool(c,id==='studKit'?'stud':id,0,0)
    else if(type==='pipes'){
      const n=['one','two','three'].indexOf(id)
      const col=['#ffce44','#50ffff','#fd7fce'][n]
      S.pool(c,0,0,33,col+'72')
      dot(c,ink,0,0,18);dot(c,col,0,0,16);dot(c,'#312447',0,0,13)
      label(c,n+1+'',0,1,19,'white',null)
    }else S.item(c,p,t)
  }
  function shelf(c,type,t){
    const {width:w,height:h}=c.canvas
    fill(c,S.gradient(c,0,0,w,h,['#22375d','#121436','#0c1733']),0,0,w,h)
    for(let x=0;x<w;x+=32)for(let y=0;y<h;y+=32){
      line(c,'#c2e9ff13',[x+32,y,x,y,x,y+32])
      fill(c,'#7fb7ec36',x-2,y-2,5,5)
    }
    if(type==='controls')return controls(c,t)
    if(type==='club'||type==='cards'){
      const rack=type==='club',cols=rack?6:4
      for(let n=0;n<cols*2;n++){
        const x=(n%cols+.5)*w/cols,y=(Math.floor(n/cols)+.5)*h/2
        const img=rack?S.sample(n+1):tabs[n]
        if(img)c.drawImage(img,x-41,y-39,82,78)
      }
      return
    }
    const list=items[type]
    for(const [i,[id,title]] of list.entries()){
      const x=Math.floor((i+.5)*w/list.length)
      c.save();c.translate(x,78);c.scale(3.1,3.1)
      S.pool(c,0,0,30,'#429fee56')
      paintItem(c,id,t,type)
      c.restore()
      label(c,title,x,162,30,'#fff5ad',null)
    }
  }
  const tabs=S.cabinetSet.drawers.map(d=>{
    const icon=S.surface(72,64,()=>{})
    S.emblem(icon,d.id)
    return icon
  })
  function instructions(back=()=>S.title(),start=0){
    S.desktop('How to Play')
    let draw,selected=start,begin=0,prev=-1
    const still=S.db.data.options.motion
    const change=i=>{
      if(i>=pages.length)return
      selected=i
      const [,name,type,...copy]=pages[i]
      const demo=type==='demo'
      $('topic').innerHTML='<h1>'+name+'</h1><canvas id="example" aria-hidden="true" width="864" height="192"></canvas>'+
        copy.map(text=>'<p>'+text+'</p>').join('')
      const c=$('example').getContext('2d')
      c.imageSmoothingEnabled=false
      const paint=demo?sample():(ctx,t)=>shelf(ctx,type,t)
      draw=()=>{
        const tick=still?0:U.clock-begin
        if(tick===prev&&(!still||U.clock-begin>60))return
        prev=tick;paint(c,tick)
      }
      begin=U.clock;prev=-1;draw()
      U.heading('Soccer Breaker: Rebound','How to Play','<small>Page</small>'+pad(i+1)+' / '+pages.length)
    }
    const flip=d=>U.select((selected+pages.length+d)%pages.length)
    panel('help',()=>box('How to Play','<div class="manual"><div class="contents">'+
      pages.map(([name],i)=>button('<span>'+pad(i+1)+'</span>'+name,()=>change(i),'btn topic')).join('')+
      button('Close',()=>back())+'</div><article class="paper" id="topic" aria-live="polite"></article></div>'),{
      back:()=>back(),index:start,focus:change,key(a){
        if(a==='left'||a==='lb'){flip(-1);return true}
        if(a==='right'||a==='rb'){flip(1);return true}
      }
    })
    const base=U.draw
    U.draw=()=>{base();draw?.()}
    strip('Pick a subject on the left.',key('Q')+' '+key('E')+' Turn page',key('Esc')+' Close')
  }
  S.instructions=instructions
})()
