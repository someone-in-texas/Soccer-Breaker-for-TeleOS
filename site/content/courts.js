(() => {
  'use strict'
  const S=globalThis.SB
  const {center}=S
  const tables=[
    {name:'Parquet Works',theme:'gym',trim:'iron',short:'Parquet',cover:'chip'},
    {name:'Coin Laundry',theme:'laundry',trim:'china',short:'Laundry',cover:'glass'},
    {name:'Roof Garden',theme:'dusk',trim:'sea',short:'Roof',cover:'brick'},
    {name:'Garnet Hall',theme:'garnet',trim:'iron',short:'Garnet',cover:'crate'},
    {name:'Rink Night',theme:'rink',trim:'violet',short:'Rink',cover:'glass'},
    {name:'Terminal B',theme:'concourse',trim:'mint',short:'Terminal',cover:'parcel'}
  ]
  const partyGames={
    return:{title:'Return Match',track:27},
    ground:{title:'Ground Rules',track:28},
    fuse:{title:'Fuseball',track:20}
  }
  const equipment={
    rip:{name:'Seam Ripper',hint:'Go straight through one breakable tile.'},
    roll:{name:'Roller',hint:'Cross a warning stripe to cut a safe gap.'},
    stud:{name:'Spare Stud',hint:'Give a breakable tile an extra hit.'}
  }
  const cpuNames=['Novice','Club','Pro','Expert']
  const inks=['#ff4b3b','#3898ff','#5ee366','#ffcf26','#fc73cb','#32eced','#c9a0ff','#ff9638']
  // Return Match and Ground Rules share the same architecture. Keep a
  // gutter on each side, even when the outer two rails have come inward.
  function makeCourt(n,style=0,ground=false){
    const size=n<=3?0:n<=5?1:2
    const w=[15,19,25][size],h=9+size*2,cx=(w-1)/2,cy=(h-1)/2
    const f=new S.Floor(w,h)
    const mirror=(x,y)=>[w-1-x,h-1-y]
    const pair=(x,y,kind)=>{
      for(const [a,b] of [[x,y],mirror(x,y)]){
        f.wall(a,b,1,1,kind)
        const t=f.tiles.at(-1)
        if(kind==='chip'){t.drilled=true;t.cover=tables[style].cover}
        if(kind==='gate')t.door=true
      }
    }
    const four=(x,y,kind)=>{pair(x,y,kind);pair(x,h-1-y,kind)}
    if(style===0){
      four(3,2,'steel');four(4,2,'chip')
      if(size){four(5,2,'chip');four(cx-2,cy-2,'steel')}
      if(size===2){four(7,2,'steel');four(8,2,'chip');four(3,3,'chip');four(9,cy-2,'chip')}
      pair(cx-3-size*2,cy,'gate')
    }else if(style===1){
      four(3,2,'chip')
      four(cx-2,2,'steel')
      if(size){
        four(3,3,'steel');four(cx-2,3,'chip')
        four(5,cy-2,'chip')
      }
      if(size===2){four(7,2,'chip');four(7,3,'steel');four(5,2,'steel')}
      pair(cx-3-size,cy,'gate')
    }else if(style===2){
      four(3,cy-2,'chip');pair(cx-2,cy-2,'gate')
      pair(cx-2,cy+2,'chip')
      if(size){four(3,1,'steel');four(4,1,'chip');four(5,cy-2,'steel')}
      if(size===2){
        four(cx-4,2,'chip');four(cx-4,3,'steel')
        four(6,cy-2,'steel');four(7,cy-2,'chip');four(4,cy-2,'steel')
      }
      pair(cx-3,cy,'steel')
    }else if(style===3){
      // Two staircases on each side of the shutters.
      four(3,2,'chip');four(4,cy-1,'steel');pair(cx-1,cy,'gate')
      if(size){four(4,3,'chip');four(cx-1,2,'steel');four(cx-2,cy-2,'chip')}
      if(size===2){four(6,2,'chip');four(7,3,'steel');four(8,4,'chip')}
    }else if(style===4){
      // Skate round a pair of low islands or split the glass in the middle.
      four(3,cy-1,'steel');four(cx-2,cy-2,'chip');pair(cx-1,cy-1,'gate')
      if(size){four(4,cy-1,'chip');four(cx-1,2,'chip');four(3,2,'steel')}
      if(size===2){four(6,cy-1,'steel');four(6,cy-2,'chip');four(cx-3,2,'chip')}
    }else{
      // Diagonal baggage lanes across the departures hall.
      pair(3,2,'steel');pair(4,cy-1,'chip');pair(cx-1,cy-2,'gate')
      pair(3,cy+1,'chip');pair(cx-2,cy+2,'chip')
      if(size){pair(4,2,'steel');pair(5,cy-1,'chip');pair(cx-3,cy+1,'steel')}
      if(size===2){pair(7,3,'chip');pair(8,3,'steel');pair(cx-3,cy-1,'chip');pair(6,cy+2,'chip')}
    }
    const spot=(x,y,data={})=>({x:center(x),y:center(y),...data})
    const starts=[]
    const place=(x,y,direction)=>{
      const opp={down:'up',up:'down',right:'left',left:'right'}
      starts.push({x,y,direction},{x:w-1-x,y:h-1-y,direction:opp[direction]})
    }
    place(1,1,'down')
    place(w-2,1,'down')
    place(cx-2,1,'right')
    place(cx+2,1,'left')
    const rollers=[spot(cx-2,cy-1,{dir:'up'}),spot(cx+2,cy+1,{dir:'down'})]
    const hatches=[]
    // Every wave has two identical tools at points related by a half turn.
    for(const [x,y] of [[cx-2,cy],[2,cy-1],[cx-2,1]]){
      hatches.push([spot(x,y),spot(...mirror(x,y))])
    }
    const nets=[spot(0,cy),spot(w-1,cy)]
    const gates=[-1,0,1].map(j=>spot(cx,cy+j*(size===2?4:3)))
    const chutes=[spot(2,cy),spot(w-3,cy)]
    const margins=ground?[1,size?3:2]:[[2,3],[2,4],[3,5]][size]
    return Object.assign(f,{...tables[style],style,size,starts,rollers,hatches,nets,gates,chutes,
      margins,edge:{x:0,y:0,w:w*32,h:h*32},second:size===0?25:30})
  }
  Object.assign(S,{tables,partyGames,equipment,cpuNames,inks,makeCourt})
})()
