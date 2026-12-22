// Attract mode uses the regular engines in a private game. It cannot reach
// profiles, clocks, match results, the sound effects queue or award logic.
(() => {
  'use strict'
  const S=globalThis.SB
  const shows=[
    {court:0,mode:'return',count:6},
    {room:'sky',steps:'R18 L7 U3 L4 D10 R12 U'},
    {court:2,mode:'ground',count:4},
    {room:'twin',steps:'R3 U2 D6 R'},
    {court:4,mode:'fuse',count:8},
    {room:'varnish',steps:'R9 U3 R17 D5 R21 U3 R'},
    {court:3,mode:'return',count:4},
    {room:'keepers',steps:'L9 U2 L5 D6 L'},
    {court:5,mode:'ground',count:6},
    {room:'porch',steps:'U2 R14 D8 R22 D'},
    {court:1,mode:'return',count:3},
    {room:'reprint',steps:'U4 L1 U3 R7 D9 R22 U'}
  ]
  // A club player knows a few of the early courses. Each instruction
  // specifies a turn at a landmark, never a position to put the ball at.
  function drill(g,steps){
    const moves=steps.split(' ').map(mark=>{
      const dir={L:'left',D:'down',U:'up',R:'right'}[mark[0]]
      const [x,y]=S.axes[dir]
      return {dir,axis:x?'x':'y',sign:x||y,at:mark.length>1?S.center(+mark.slice(1)):null}
    })
    let aimed,retap=-1
    const b=g.ball
    return ()=>{
      const pressed=aimed&&aimed.at!==null&&(b[aimed.axis]-aimed.at)*aimed.sign>=-.75
      let tap=null
      if(!aimed||pressed){
        aimed=moves.shift()
        tap=aimed.dir
        retap=-1
      }else if(g.elapsed===retap&&b['v'+aimed.axis]*aimed.sign<0)tap=aimed.dir
      const before=g.split
      S.tick(g,tap)
      if(before<g.split&&b['v'+aimed.axis]*aimed.sign<0)retap=g.elapsed+S.cpuClasses[2].lag
    }
  }
  function exhibition(index,seed=1645){
    const plan=shows[index%shows.length]
    const turn=Math.floor(index/shows.length),first=(index+turn*3)%12
    const skin=i=>1+(first+i*5)%12
    if(plan.room){
      const level=S.main.rooms.find(l=>l.id==='main.'+plan.room)
      const g=S.createGame(level,{skin:skin(0)}),move=drill(g,plan.steps)
      return {g,solo:true,mode:'Campaign',name:level.name,
        tick(){
          move()
          S.effects?.(g,S.db?.data.options.motion)
          g.events.length=0
        }}
    }
    const seats=Array.from({length:plan.count},(_,i)=>({num:i+1,cpu:2,skin:skin(i)}))
    const g=S.openPlay(seats,{mode:plan.mode,court:plan.court,round:turn,seed})
    g.exhibition=true
    return {g,solo:false,mode:S.partyGames[plan.mode].title,name:g.map.name,
      tick(){S.stepPlay(g);g.events.length=0}}
  }
  Object.assign(S,{exhibition,exhibitionCount:shows.length})
})()
