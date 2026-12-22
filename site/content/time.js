(() => {
  'use strict'
  const {card}=globalThis.SB
  const time=(...data)=>card('time',...data)
  time('first-flight','First Flight','Knock out the yellow tile and go through to the door.','sky',[12,7,4.8],f=>f
    .layout([2,5],[15,5]).wall(8,0,1,5).chip(8,5).wall(8,6,1,5)
    .wall(0,0,4).wall(14,10,4).wall(0,1,1,2).wall(17,8,1,2),{w:18,h:11})
  time('car-wash','Car Wash','Slip past both rollers before they come round again.','pool',[19,13,8.5],f=>f
    .layout([2,9],[18,2]).lane('up',7,1.3,3.1,2.2).lane('down',14,2.3,3.1,2.2)
    .line(0,6,'#####+').wall(10,0,1,7).line(15,5,'+#####'),{w:21,h:12,trim:'sea'})
  time('last-bus','Last Bus','Catch the shutter on the striped ball’s first lap.','laundry',[18,12,8],f=>f
    .layout([2,9],[21,8]).help(6,4,{offset:250})
    .wall(12,0,1,8).gate(12,8,1,3,'roll').wall(12,11,1,2)
    .line(16,4,'#++####').wall(17,8,1,5),{w:24,trim:'china'})
  time('tramlines','Tramlines','Reach the door at the top of the stairs.','carpet',[21,15,11],f=>f
    .layout([2,10],[22,2])
    .line(4,7,'####++###').line(11,4,'#####++##')
    .wall(9,8,1,5).wall(16,5,1,8).wall(19,5,1,5))
  time('brownout','Brownout','Turn on both lamps and find the door.','locker',[23,16,11],f=>f
    .layout([3,8],[3,2]).lamp(12,8,'right').lamp(12,2,'up').dark()
    .line(2,5,'##+++####').wall(9,0,1,3).chip(9,3)
    .need({flags:['right','up']}),{w:16,h:11})
  time('nonstop','Nonstop','Take the express plate past the broken stair.','dusk',[16,10,7],f=>f
    .layout([2,2],[23,10]).wall(7,0,1,9).wall(16,4,1,9)
    .pad('warp',4,7,{to:[19,2],dir:'right'}).line(20,6,'##+###')
    .vent(10,3,3,1,2.8,2).lane('up',22,2.4,3.4,2.3))
  time('time-clock','Time Clock','Hit both switches between the moving gates.','works',[22,15,9],f=>f
    .layout([2,5],[21,7]).wall(7,0,1,2).slide(7,2,4,3,276,35).wall(7,9,1,3)
    .pad('switch',11,3,{flag:'slot'}).pad('switch',12,7,{flag:'half'}).need({flags:['slot','half']})
    .wall(15,0,1,2).slide(15,2,4,3,276,162).wall(15,9,1,3),{w:24,h:12})
  time('night-train','Night Train','Fetch the key on the other side of the train.','roses',[30,22,16],f=>f
    .layout([2,9],[3,3]).line(0,5,'#######++#######').key(19,3)
    .lane('right',7,2.2,3.9,2.7).lane('left',3,3.6,4.2,2.7)
    .ghost(11,2,1,3).need({keys:1}),{w:22,h:12})
  time('layover','Layover','Press both switches, then come back for the door.','gym',[34,23,19],f=>f
    .layout([12,10],[12,2]).pad('switch',3,3,{flag:'L'}).pad('switch',21,3,{flag:'R'})
    .line(7,6,'###+--+###').wall(7,0,1,4).wall(17,0,1,4)
    .lane('down',10,3.7,4,2.6).lane('up',15,1.4,4,2.6).need({flags:['L','R']}))
  time('check-in','Check In','Head for the numbered switches in order.','mint',[32,22,17],f=>f
    .layout([2,9],[16,2]).pad('register',4,2,{n:1}).pad('register',9,8,{n:2})
    .pad('register',14,4,{n:3}).pad('register',18,9,{n:4}).set({register:true})
    .line(0,5,'##+---###').wall(11,0,1,7)
    .vent(12,6,4,1,3,1.5).need({flags:['punched']}),{w:21,h:12})
  time('odd-jobs','Odd Jobs','Grab the stud, ring the bell and cross the grates.','slate',[24,16,12],f=>f
    .layout([2,8],[22,3]).item('stud',5,8).pin(8,8).pad('bell',8,6,{flag:'bell'})
    .wall(8,0,1,7).wall(8,9,1,4).vent(11,5,3,3,3.2,2.6,1)
    .wall(16,5,1,8).gate(16,0,1,5,'bell').lane('up',19,2.9,4.1,2.3)
    .need({flags:['bell']}))
  time('lunch-hour','Lunch Hour','Hit 1 to 4 in order through the clock gates.','celestial',[33,22,14],f=>f
    .layout([2,9],[23,3]).slide(6,2,5,4,252,170).wall(6,0,1,2).wall(6,11,1,2)
    .slide(12,2,5,4,252,48).wall(12,0,1,2).wall(12,11,1,2)
    .slide(18,2,5,4,252,176).wall(18,0,1,2).wall(18,11,1,2)
    .pad('register',4,9,{n:1}).pad('register',9,3,{n:2})
    .pad('register',15,9,{n:3}).pad('register',21,3,{n:4})
    .lane('up',9,4.35,4,2.7).lane('down',15,3.5,5.5,2.6)
    .lane('right',5,11.9,4.5,2.8).set({register:true}).need({flags:['punched']}),{trim:'iron'})
})()
