// Integer coordinates name tile centres. Walls use their top-left tile.
(() => {
  'use strict'
  const S=globalThis.SB
  const {center,rect,bounds}=S
  class Floor {
    constructor(w=26,h=13){
      this.w=w; this.h=h; this.tiles=bounds(w,h); this.items=[]; this.start=[12,10]
      this.hazards=[]; this.devices=[]; this.exit=null; this.rules={}
    }
    begin(x,y){this.start=[x,y];return this}
    wall(x,y,w=1,h=1,t='steel'){
      for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
        this.tiles.push({...rect(i,j,Math.min(1,x+w-i),Math.min(1,y+h-j),t),id:'tile.'+i+'.'+j})
      }
      return this
    }
    chip(x,y,w=1,h=1){return this.wall(x,y,w,h,'chip')}
    crate(x,y,w=1,h=1){return this.wall(x,y,w,h,'crate')}
    item(kind,x,y,data={}){
      this.items.push({id:kind+'.'+x+'.'+y,kind,x:center(x),y:center(y),...data})
      return this
    }
    door(x,y,needs={}){
      this.exit={x:center(x),y:center(y),...needs};return this
    }
    hot(x,y,w=1,h=1){
      this.hazards.push(rect(x,y,w,h,'heat')); return this
    }
    layout(start,goal,prizes=[]){
      this.begin(...start)
      if(goal)this.door(...goal)
      for(const [i,item] of prizes.entries()){
        if(item)this.item(['star','star','rainbow','pip','star'][i],...item)
      }
      return this
    }
    // line(ox,oy,"##--++",vertical) lays bolted steel, air and scored panels.
    line(x,y,pattern,vertical=false){
      for(const c of pattern){
        if(c==='#')this.wall(x,y)
        else if(c==='+')this.chip(x,y)
        else if(c!=='-')throw Error('Check the tile strip')
        if(vertical)y++;else x++
      }
      return this
    }
    set(data){Object.assign(this.rules,data);return this}
    need(data){Object.assign(this.exit,data);return this}
    pad(kind,x,y,data={}){
      this.devices.push({id:kind+'.'+x+'.'+y,kind,x:center(x),y:center(y),...data})
      return this
    }
    gate(x,y,w,h,lock){
      const n=this.tiles.length
      this.wall(x,y,w,h,'gate')
      for(let i=n;i<this.tiles.length;i++)this.tiles[i].lock=lock
      return this
    }
    pair(x,y,a,b,id='blue'){
      for(const [i,j] of [[x,y],[a,b]]){
        this.chip(i,j);this.tiles.at(-1).pair=id
      }
      return this
    }
    pin(x,y,name='bell'){
      this.chip(x,y);this.tiles.at(-1).pin=name
      return this
    }
    lane(side,pos,first,period,speed=3,opts={}){
      const [x,y]={left:[0,pos],right:[this.w-1,pos],up:[pos,0],down:[pos,this.h-1]}[side]
      return this.pad('feed',x,y,{side,first:Math.round(first*60),period:Math.round(period*60),speed,...opts})
    }
    // Each opening replaces a stretch of the outer rail. Use the same
    // clockwise side order as bounds() and the balcony circuit.
    drop(side,start,length){
      const edge=['up','right','down','left'].indexOf(side)
      if(edge<0||length<1||start<0||start+length>(edge%2?this.h:this.w))throw Error('Check the broken rail')
      const openings=this.rules.drops??=[]
      openings.push({edge,start:start*32,end:(start+length)*32})
      return this
    }
    vent(x,y,w,h,off,live,offset=0){
      this.hazards.push({...rect(x,y,w,h,'vent'),idle:Math.round(off*60),live:Math.round(live*60),
        shift:Math.round(offset*60),off:true})
      return this
    }
    key(x,y,shape='clover'){return this.item('key',x,y,{shape})}
    lamp(x,y,flag){return this.pad('lamp',x,y,{flag})}
    dark(){this.rules.night=true;return this}
    ghost(x,y,w=1,h=1){
      const n=this.tiles.length
      this.wall(x,y,w,h,'ghost')
      for(let i=n;i<this.tiles.length;i++)this.tiles[i].band='wall.'+x+'.'+y
      return this
    }
    orange(x,y,end,reverse=false){
      const dir=reverse?-1:1
      this.pad('socket',x,y,{position:1,dir})
      this.pad('socket',x,end,{position:2,dir})
      return this.set({track:{x:center(x),y:center(y),end:center(end),dir}})
    }
    seam(x,y,w,h){
      this.seam=rect(x,y,w,h,'seam')
      return this
    }
    finish(){
      if(typeof this.seam==='function')this.seam=null
      if(this.rules.noPoints){this.rules.budget=0;return this}
      // Every tile has its own claim. The two large stars divide what is left.
      let marks=0
      for(const o of [...this.items,...this.tiles]){
        if(o.type==='chip')o.points=10
        if(o.kind==='rainbow')o.points=100
        if(o.kind==='pip')o.points=500
        marks+=o.points||0
      }
      const stars=this.items.filter(item=>item.kind==='star'&&item.points==null)
      let remaining=(this.rules.budget??3000)-marks
      for(const [n,star] of stars.entries()) {
        star.points=Math.floor(remaining/(stars.length-n))
        remaining-=star.points
      }
      if(remaining!==0||stars.some(s=>s.points<0))throw new Error('Check the score allocation')
      return this
    }
  }
  const rooms=[]
  // The itinerary and room IDs are stable. Only a saved position on a
  // rebuilt floor needs replacing when a 0.9.5 book comes back into play.
  const rebuilt=new Set([
    'twin','skybox','see-through','reprint','doubles','copy','mirrors',
    'mezzanine','deep-end','lost-key','high-dive','diving-shadow','towels','ticket',
    'last-tram','sample-book','by-the-yard','pile','second-stair','maze','bolt',
    'bleachers','shallow','lights','locker','ring','courtyard','pairs',
    'hot-desk','goal','volume','encore','spin-cycle','high-water','groundskeeper',
    'softener','twin-tubs','late-call','sky-writing','carbon-copy','service-road','moving-day',
    'no-through-road','freight-elevator','punch-clock','interlock','house-lights','last-belt','last-bus',
    'return-works','full-stop'
  ])
  function room(id,name,par,hint,plan,options={}){
    const order=rooms.length+1
    rooms.push({id:'main.'+id,version:rebuilt.has(id)?2:1,name,order,par,hint,plan,
      weight:6+2*Math.floor((order-1)/20),theme:'sky',track:1+Math.floor((order-1)/5),...options})
  }
  room('sky','Sky',45,'Tap Up to break the yellow tile. Tap Up again to go through.',f=>f
    .begin(12,10).door(12,3)
    .wall(10,1,5).wall(10,2,1,3).wall(14,2,1,3).wall(10,5,2).chip(12,5).wall(13,5,2)
    .wall(0,8,3).chip(3,8,2).wall(0,9,1,4).wall(1,12,4).chip(5,12)
    .wall(20,12,6).wall(25,9,1,3).chip(21,8,2).wall(23,8,3)
    .wall(1,0,2).wall(0,0,1,3).chip(1,1).wall(23,0,3).wall(25,1,1,2).chip(24,1)
    .item('rainbow',7,10).item('pip',22,3).item('star',4,3).item('star',18,10))
  room('crossbar','Crossbar',36,'Follow the gold stars around the crossbar, or head straight for the door.',f=>f
    .begin(3,9).door(22,3)
    .wall(0,5,5).chip(5,5,2).wall(9,0,1,4).chip(9,5)
    .wall(9,6,6).wall(16,6,1,7).chip(15,6).wall(21,7,5)
    .item('star',3,2).item('star',19,10).item('rainbow',12,9).item('pip',23,10))
  room('keepers','Keepers',40,'Steel makes a handy backstop. See if you can collect both stars.',f=>f
    .begin(13,6).door(2,6)
    .wall(0,4,5).wall(0,8,5).chip(4,5,1,3)
    .wall(7,3,1,7).chip(7,2).chip(7,10)
    .wall(11,3,4).wall(11,9,4).wall(18,3,1,7)
    .wall(21,4,5).wall(21,8,5).chip(21,5,1,3)
    .item('star',3,1).item('star',23,11).item('rainbow',10,6).item('pip',24,6))
  // Workshop entries keep their itinerary order here. The key stays put if renamed.
  function workshop(id,name,theme,par,hint,plan,opts={}){
    room(id,name,par,hint,plan,{theme,...opts})
  }
  Object.assign(S,{Floor,rooms,room,workshop})
})()
