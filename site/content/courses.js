(() => {
  'use strict'
  const S=globalThis.SB
  const cut=(i,side,theme,missing)=>{
    const design=S.rooms[i-1]
    if(design.w>26||design.h>13||design.id==='main.home')throw Error('Course must be self contained')
    const plan=f=>{
      const m=design.plan(f)
      m.seam=null
      delete m.rules.outerStar
      delete m.rules.circuit
      m.set({noPoints:true})
      // A course is a time trial. Keep only the stars needed for a door.
      m.items=m.items.filter(v=>!['pip','rainbow'].includes(v.kind)&&(v.kind!=='star'||m.exit.stars))
      if(missing){
        const tile=m.tiles.findIndex(t=>t.id==='tile.'+missing.join('.'))
        if(tile<4)throw Error('Check mirrored bank')
        m.tiles.splice(tile,1)
        const reflect=x=>m.w*32-x
        m.start[0]=m.w-1-m.start[0]
        for(const d of m.rules.drops||[]){
          if(d.edge%2)d.edge=4-d.edge
          else [d.start,d.end]=[reflect(d.end),reflect(d.start)]
        }
        for(const v of [...m.tiles,...m.hazards,...m.items,...m.devices,m.exit]){
          v.x=reflect(v.x)-(v.w||0)
          if(v.side==='left')v.side='right'
          else if(v.side==='right')v.side='left'
        }
      }
      return m
    }
    const instructions={2:'Slip around the crossbar and head for the door.',3:'Break through the yellow tiles guarding the door.'}
    return {plan,name:design.name,serve:side,hint:instructions[i]||design.hint,theme:theme||design.theme,
      trim:theme?null:design.trim,w:design.w||26,h:design.h||13}
  }
  const set=(id,title,goal,targets,items)=>S.course(id,title,goal,targets,items.map(args=>cut(...args)))
  set('weather','Indoor Weather','Make it through three opening courts on one clock.',[43,29,19],[
    [1,'up','dusk'],[2,'right','sky'],[3,'left','mint']])
  set('league','League Night','Run the pool, the gym and the bowling alley.',[64,49,39],[
    [49,'right'],[11,'right'],[6,'right','carpet']])
  set('night-school','Night School','Play three late shifts with the lights down.',[80,60,49],[
    [41,'right'],[43,'up'],[46,'down']])
  set('punch','Punch and Peel','One sheet, one bell and a little fruit to finish.',[59,45,37],[
    [22,'right','roses'],[8,'right','gym'],[34,'right','mint']])
  set('coast','Coast to Coast','Catch every ride across the water.',[81,61,48],[
    [26,'down'],[56,'up','pool'],[29,'up','dusk']])
  set('party-line','Party Line','Find your way around the pool and the laundry.',[128,104,86],[
    [24,'left'],[28,'left'],[71,'up'],[74,'up']])
  set('sheets','Clean Sheets','Play through three patterned rooms and a wash cycle.',[105,83,66],[
    [33,'up'],[34,'right','carpet'],[39,'left'],[76,'right']])
  set('transfer','Bus Transfer','Ride the plates through all four stations.',[99,76,60],[
    [14,'down','slate'],[26,'down','mint'],[56,'up','locker'],[29,'up']])
  set('rehearsal','Dress Rehearsal','Play four tunes without a break.',[92,71,56],[
    [61,'right'],[62,'right'],[64,'right'],[68,'right']])
  set('double-time','Double Time','Complete five errands after the whistle.',[107,85,69],[
    [81,'right'],[15,'right','slate'],[58,'right'],[84,'down'],[9,'right','dusk']])
  set('showers','Hit the Showers','Come out of all five courts in one piece.',[148,116,97],[
    [17,'down'],[18,'up'],[19,'up'],[94,'up'],[79,'right']])
  set('away','Away Fixtures','Play five familiar courts backwards. A bank is missing from each.',[90,70,59],[
    [2,'left','dusk',[9,3]],[6,'left','pool',[8,5]],[8,'left','mint',[13,2]],
    [11,'left','roses',[7,6]],[13,'up','celestial',[9,4]]])
})()
