(() => {
  'use strict'
  const S=globalThis.SB
  const cabinetSet={key:'core.cabinet',edition:1,drawers:[],cards:[]}
  S.catalog.trees.push(cabinetSet)
  for(const [id,name,rule,unit,track,color]of [
    ['time','Time','Race the clock.','time',23,'#004ca0'],
    ['points','Points','Take as much as you can and still get out.','points',24,'#a13900'],
    ['turns','Turns','Let the walls do the steering.','turns',24,'#026749'],
    ['courses','Courses','Play the whole course on one ticket.','time',23,'#873681'],
    ['locks','Locks','Open the door in the fewest moves.','locks',23,'#963045'],
    ['sound','Sound','Play the tune with the fewest mistakes.','misses',13,'#205290'],
    ['survival','Survival','Catch the rings and last until the bell.','rings',21,'#714411'],
    ['lab','Lab','Try a new rule on each floor.','turns',25,'#454197']
  ])cabinetSet.drawers.push({id,name,rule,unit,track,color,cards:[]})

  function docket(drawer,key,title,goal,targets,stages,opts){
    const shelf=cabinetSet.drawers.find(d=>d.id===drawer)
    const number=shelf.cards.length+1
    const unit=opts.unit||shelf.unit
    const id=cabinetSet.key+'.'+drawer+'.'+key
    const ticket={key:id,short:key,drawer,number,title,goal,unit,stages,
      edition:opts.edition||cabinetSet.edition,limit:Math.round((opts.limit||0)*60),
      targets:targets.map(n=>unit==='time'?Math.round(n*60):n),
      canOpen(clears){
        return number<=3+shelf.cards.reduce((n,v)=>n+Number(clears.includes(v.key)),0)
      }}
    // Keep the first eight cards open to unranked clears. The final
    // singles in these drawers ask for at least the bronze result.
    if(number>=9&&stages.length===1){
      if(unit==='time')ticket.limit=ticket.targets[0]
      if(['turns','locks','misses'].includes(unit))ticket.cap=ticket.targets[0]
    }
    for(const [i,stage] of stages.entries()){
      Object.assign(stage,{order:i+1,track:opts.track||shelf.track,id:id+'.'+(i+1),challenge:id,weight:10,par:0})
      if(stage.w>26||stage.h>13)throw Error('This route must fit on one screen: '+id)
    }
    shelf.cards.push(ticket)
    cabinetSet.cards.push(ticket)
    return ticket
  }
  function card(drawer,key,title,goal,theme,targets,plan,opts={}){
    const layout=f=>plan(f).set({noPoints:drawer!=='points'})
    const stage={name:title,hint:goal,theme,plan:layout,trim:opts.trim,w:opts.w||26,h:opts.h||13}
    return docket(drawer,key,title,goal,targets,[stage],opts)
  }
  function course(key,title,goal,targets,stages){
    return docket('courses',key,title,goal,targets,stages,{})
  }
  Object.assign(S,{cabinetSet,card,course})
})()
