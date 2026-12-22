// One short accent per pad, taken from the events that player caused.
// A missing or unavailable motor must never interrupt play.
(() => {
  'use strict'
  const S=globalThis.SB,U=S.ui
  const live=new Map()
  const thump={
    bank:[34,.08,.21],knock:[47,.14,.27],thread:[50,0,.31],
    pickup:[40,.08,.24],plant:[45,.15,.24],launch:[56,.17,.34],copy:[72,.29,.43],
    crack:[63,.28,.42],door:[78,.33,.14],goal:[94,.38,.27],
    boom:[82,.42,.25],loss:[118,.55,.16],out:[118,.55,.16]
  }
  function stopRumble(id){
    for(const [device,pulse] of live){
      if(id&&device!==id)continue
      live.delete(device)
      try{
        const result=pulse.motor.reset?pulse.motor.reset():pulse.motor.pulse?.(0,0)
        result?.catch?.(()=>{})
      }catch{}
    }
  }
  function rumble(id,events,number){
    const strength=S.db.data.options.rumble
    if(!strength||!events.length||U.suspended||!U.motors[id])return
    let hit
    for(const e of events){
      if(number!==undefined&&e.owner!==number&&!e.owners?.includes(number))continue
      const accent=thump[e.kind]
      if(accent&&(!hit||accent[0]>hit[0]))hit=accent
    }
    if(!hit)return
    const [duration,strong,weak]=hit,prior=live.get(id)
    if(prior&&U.clock<prior.until&&duration<=prior.duration)return
    try{
      const motor=U.motors[id]
      if(!motor.playEffect&&!motor.pulse)return
      const steps=window.TeleOS?.getRumbleCapabilities?.(Number(id.slice(3)))?.magnitudeLevels
      const level=v=>{
        const amount=strength===1?v*.52:v
        if(!amount)return 0
        return steps?.find(n=>n>=amount)??amount
      }
      const work=motor.playEffect?motor.playEffect('dual-rumble',{
        startDelay:0,duration,strongMagnitude:level(strong),weakMagnitude:level(weak)
      }):motor.pulse(level(Math.max(strong,weak)),duration)
      work?.catch?.(()=>{})
      // Give consecutive wall contacts some space. A stronger hit may
      // interrupt a lighter one immediately, including on a corner.
      live.set(id,{motor,duration,until:U.clock+Math.ceil(duration*.06)+4})
    }catch{}
  }
  Object.assign(S,{rumble,stopRumble})
})()
