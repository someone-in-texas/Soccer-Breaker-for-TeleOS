(() => {
  'use strict'
  const S=globalThis.SB
  const turns=(...data)=>S.card('turns',...data)
  turns('corner-shop','Corner Shop','Let the three diagonal banks do the steering.','gym',[7,3,0],f=>f
    .layout([2,9],[17,9]).rail(7,9).rail(7,2).rail(17,2,false)
    .wall(11,5,1,7).line(12,5,'##++').wall(0,6,4),{w:21,h:12})
  turns('rubber-stamp','Rubber Stamp','Use the same red bank twice to open the door.','mint',[8,4,2],f=>f
    .layout([2,8],[2,3]).rail(11,8,true,2)
    .wall(0,5,2).gate(2,5,3,1,'rail').wall(5,5,4)
    .wall(14,1,1,10).wall(9,2,2).need({flags:['rail']}),{w:17,h:11})
  turns('lane-change','Lane Change','Split all three yellow tiles, then enter the red return.','carpet',[20,16,12],f=>f
    .layout([12,6],[12,2]).chip(4,2).chip(20,2).chip(20,10)
    .wall(6,0,1,5).wall(6,8,1,5).wall(18,0,1,5).wall(18,8,1,5)
    .wall(7,4,4).wall(14,4,4).wall(10,0,1,4).wall(14,0,1,4)
    .line(8,8,'#########').wall(20,5,1,3).wall(0,7,4)
    .rail(22,9).rail(22,3,false).need({all:true}).set({bowling:true}))
  turns('chicane','Chicane','Thread the three bends in as few turns as you can.','pool',[10,5,2],f=>f
    .layout([2,10],[22,2]).wall(6,0,1,9).wall(12,4,1,9)
    .wall(18,0,1,9).rail(9,10).rail(15,2,false).rail(22,10),{trim:'sea'})
  turns('shop-around','Shop Around','Pick up the key on the top shelf.','locker',[8,5,2],f=>f
    .layout([3,9],[3,3]).key(11,1,'square').line(0,6,'###++########')
    .rail(16,9).rail(16,3,false).need({keys:1}),{w:20,h:12})
  turns('rubber-room','Rubber Room','Hit the numbered switches in order.','roses',[9,4,1],f=>f
    .layout([2,10],[12,6]).pad('register',6,10,{n:1}).pad('register',10,3,{n:2})
    .pad('register',21,4,{n:3}).pad('register',18,10,{n:4})
    .rail(10,10).rail(10,2).rail(21,2,false).rail(21,10)
    .wall(0,7,7).wall(13,5,5).wall(14,8,6).set({register:true}).need({flags:['punched']}))
  turns('cut-price','Cut Price','Split all four corners and come back to the middle.','dusk',[18,13,8],f=>f
    .layout([10,5],[10,3]).chip(2,2).chip(18,2).chip(2,9).chip(18,9)
    .wall(6,5,3).wall(12,5,3).wall(10,7,1,2).need({all:true}),{w:21,h:12})
  turns('short-cut','Short Cut','Find a clean bank into the narrow aisle.','slate',[10,6,2],f=>f
    .layout([2,9],[22,3]).wall(8,4,1,9).wall(15,0,1,8).wall(15,9.5,1,3.5)
    .rail(5,9).rail(5,2).rail(11,2,false).rail(20,8.25))
  turns('upside','Upside Down','Get both keys, then take either gate to the door.','sky',[10,6,3],f=>f
    .layout([12,6],[12,10]).key(3,2,'triangle').key(21,2,'square')
    .wall(0,8,10).gate(10,8,3,1,'square').gate(13,8,3,1,'triangle').wall(16,8,10)
    .wall(12,0,1,4).rail(3,6,false).rail(21,6).need({keys:2}))
  turns('counter','Counter Service','Slip past the pedal and take both keys upstairs.','laundry',[12,9,6],f=>f
    .layout([2,9],[22,3]).help(6,5,{offset:235})
    .key(14,11,'square').key(23,10,'triangle').need({keys:2})
    .wall(12,0,1,8).gate(12,8,1,4,'roll').wall(12,12)
    .rail(17,9).wall(19,6,7).lane('up',20,3.2,4,2.1),{trim:'china'})
  turns('split-decision','Split Decision','Punch both panels and fetch the square key.','celestial',[15,11,8],f=>f
    .layout([2,2],[22,10]).item('carbon',4,8).pair(10,2,18,10)
    .wall(10,0).gate(10,1,1,1,'copied').gate(10,3,1,1,'copied').wall(10,4,1,9)
    .wall(18,0,1,9).gate(18,9,1,1,'copied').gate(18,11,1,1,'copied').wall(18,12)
    .rail(14,2,false).rail(14,10,false).key(12,6,'square').need({keys:1,flags:['copied']}),{trim:'mint'})
  turns('house-rules','House Rules','Light all three blue switches. The red plate is one way.','works',[11,8,5],f=>f
    .layout([2,10],[23,3]).wall(13,0,1,13).rail(5,10).rail(5,2)
    .pad('warp',10,2,{to:[15,9],dir:'right',requires:'lower'}).rail(18,9)
    .wall(14,5,3).wall(19,5,1,7).line(20,6,'##+###')
    .pad('switch',10,8,{flag:'lower'}).pad('switch',15,11,{flag:'upper'})
    .gate(16,0,1,5,'stamp').pad('switch',18,6,{flag:'stamp'}).need({flags:['stamp','lower','upper']}))
})()
