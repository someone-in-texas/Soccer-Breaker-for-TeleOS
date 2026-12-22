(() => {
  'use strict'
  const S=globalThis.SB,room=S.workshop
  room('freight-elevator','Freight Elevator','works',41,'Take both keys downstairs. The bomb bag opens a shortcut.',f=>f
    .layout([3,2],[22,22],[[13,8],[5,22],[11,19],[20,16]])
    .wall(0,6,5).wall(8,6,10).wall(21,6,5)
    .key(12,3,'triangle').gate(5,6,3,1,'triangle').gate(18,6,3,1,'triangle')
    .wall(12,7,1,7)
    .wall(0,14,5).wall(7,14,11).wall(22,14,4)
    .lane('left',9,2.4,4.5,2.8).lane('right',10,1.6,4,2,{roller:'dash'})
    .key(4,17,'square').wall(9,15,1,4).crate(9,19,1,2).wall(9,21,1,4)
    .item('bomb',4,21)
    .seam(15,15,1,10).wall(16,19,1,6).gate(16,15,1,4,'square')
    .vent(10,21,4,1,3.7,1.8).lane('right',20,3.5,4.4,2.9)
    .need({keys:2}),{h:25})
  room('punch-clock','Punch Clock','satin',46,'Clock in at the four numbered switches in order. Start at 1.',f=>f
    .layout([12,10],[12,6],[[6,6],[19,6],[12,2],[16,10]])
    .pad('register',3,10,{n:1}).pad('register',3,2,{n:2})
    .pad('register',22,2,{n:3}).pad('register',22,10,{n:4})
    .line(9,4,'###++###').line(9,8,'###++###')
    .wall(9,5,1,3).wall(16,5,1,3)
    .lane('up',6,2.3,4,2.6).lane('down',18,4,4.6,2.4)
    .lane('right',6,3,4.5,2.8).chip(5,4).lane('left',4,5.7,3.9,2.3,{roller:'drill'})
    .set({register:true}).need({flags:['punched']}))
  room('interlock','Interlock','locker',72,'Hit the switch at each end to open both shutters in the middle.',f=>f
    .layout([22,10],[22,3],[[9,2],[40,2],[21,7],[11,10]])
    .wall(18,0,1,6).wall(26,0,1,6).wall(18,6,3).wall(24,6,3)
    .gate(21,6,3,1,'west').gate(21,5,3,1,'east')
    .pad('switch',3,4,{flag:'west'}).pad('switch',42,4,{flag:'east'})
    .wall(13,4,1,9).chip(13,3).wall(7,0,1,8).chip(7,8)
    .wall(32,4,1,9).chip(32,3).wall(38,0,1,8).chip(38,8)
    .lane('up',10,2.4,4.7,2.6).lane('down',35,3,4.7,2.6)
    .lane('right',10,4,5.1,2.5).vent(14,5,4,1,3.7,1.6)
    .vent(28,6,4,1,4,1.9,1.5).seam(28,7.5,1,5.5)
    .need({flags:['west','east']}),{w:46})
  room('second-wind','Second Wind','rink',30,'Catch a roller in the net and pick up both stars.',f=>f
    .layout([3,10],[22,6],[[4,2],[15,10],[12,2],[22,2]])
    .item('needle',6,10).pad('eye',10,10).pad('eye',10,3)
    .lane('left',6,3.3,4.4,2.6,{load:true})
    .lane('up',7,2.8,5.4,2.6).lane('down',14,4.5,4,2.4)
    .line(12,6,'##+++##').wall(19,0,1,4).gate(19,4,1,5,'caught')
    .wall(19,9,1,4).vent(4,4,3,1,3.4,1.5,.3)
    .vent(16,8,3,1,3.8,1.9,.7).need({flags:['caught'],stars:2}))
  room('house-lights','House Lights','organ',69,'One last tune before we put the organ away.',f=>f
    .layout([2,10],[41,2],[[6,2],[28,10],[20,10],[39,10]])
    .organ('230121',[[7,6],[13,6],[19,6]],[4,5],[15,10])
    .line(8,8,'##--------##').line(10,3,'##+++##')
    .gate(22,0,1,13,'phrase').seam(23,0,1,13)
    .dark().lamp(26,3,'near').lamp(36,10,'far')
    .wall(30,0,1,8).gate(30,8,1,5,'near')
    .wall(38,4,1,9).gate(38,0,1,4,'far')
    .lane('down',28,3.1,4.7,2.3).lane('right',3,4.1,5.5,2.75,{roller:'return'})
    .vent(32,6,4,1,3.5,2.1,.4).set({afterMusic:'Light the two lamps beyond the pipes.'})
    .need({flags:['phrase','near','far']}),{w:45,trim:'iron'})
  room('penthouse','Penthouse','dusk',48,'The top floor takes both keys. Try the fruit machine first.',f=>f
    .layout([2,21],[23,2],[[22,20],[3,2],[6,12],[19,3]])
    .item('orange',6,21).orange(10,21,15)
    .wall(15,14,1,5).gate(15,19,1,5,'juice').key(21,15,'square')
    .wall(0,13,18).gate(18,13,5,1,'square').wall(23,13,3)
    .wall(13,6,1,4).chip(13,10).wall(13,11,1,2)
    .key(4,8,'triangle').seam(18,12,5,1)
    .wall(0,5,6).gate(6,5,3,1,'triangle').wall(9,5,17)
    .lane('left',9,3.3,5.4,2.3).lane('right',11,2.8,4.8,2.4)
    .lane('up',12,2.1,4.1,3).lane('up',20,1.8,4.9,3.1)
    .vent(16,1,2,4,3.6,2,.75).need({keys:2,flags:['juice']}),{h:24})
  room('last-belt','Last Belt','cogs',34,'Catch two lit rings and survive the belt.',f=>{
    f.layout([12,6],null,[[3,3],[22,9],[3,9],[22,3]])
      .set({survive:2000,cutoff:1900,targ:true,minRings:2})
      .pad('hoop',12,2,{from:0,until:480}).pad('hoop',4,6,{from:480,until:960})
      .pad('hoop',12,10,{from:960,until:1440}).pad('hoop',21,6,{from:1440,until:1900})
      .line(5,4,'##++###----####+').line(5,8,'#+###----####++#')
      .wall(0,0,3).wall(23,0,3).wall(0,12,3).wall(23,12,3)
    for(const [side,pos,t]of [
      ['left',6,2],['up',12,3],['right',3,3.5],['down',21,4.5],['left',10,5],['right',2,6],
      ['up',8,7],['left',5,7.75],['down',3,8.25],['right',7,9],['up',5,10],['down',19,10.5],
      ['left',6,11],['up',4,12],['right',1,13],['down',11,14],['left',9,15],['up',15,15.75],
      ['right',10,16.5],['down',22,17.25],['right',6,18],['down',8,18.5],['left',2,19],['up',7,19.35],
      ['up',4,19.75],['right',5,20.5],['down',12,21.25],['left',11,22],['left',10,23],
      ['right',8,24],['down',21,24.25],['right',6,25],['down',6,25.4],['up',13,25.5],['left',2,26],['down',18,26.25],
      ['left',4,27],['down',22,27.6],['left',7,28.25],['right',6,29.1],['up',16,30],
      ['up',3,30.5],['right',9,31],['down',5,31.6]
    ])f.lane(side,pos,t,0,2.9,{once:true})
    return f
  },{track:21})
  room('last-bus','Last Ride Down','concourse',39,'Use the silver rails to line up the narrow turns.',f=>f
    .layout([2,9],[44,3],[[17,10],[26,3],[33,3],[41,10]])
    .wall(7,0,1,8).wall(7,9.5,1,3.5).key(12,3,'square')
    .wall(15,0,1,3).gate(15,3,1,2,'square').wall(15,5,1,8)
    .wall(21,0,1,8).wall(21,9.5,1,3.5).line(23,6,'##+++##')
    .wall(30,0,1,3).wall(30,4.5,1,8.5).seam(32,0,1,13)
    .wall(37,0,1,3).slide(37,3,4,3,330).wall(37,10,1,3)
    .vent(10,6,4,1,3.6,2,.8).lane('down',18,3.9,4.6,2.5)
    .lane('up',25,2.4,4.5,1.95,{roller:'dash'}).lane('up',35,2.8,5.5,2.6,{roller:'return'})
    .drop('up',22,3).drop('down',42,3)
    .lane('down',41,2.8,4.1,2.7).need({keys:1}),{w:47})

  room('return-works','The Return Works','traces',87,'Take both keys to the switch. You’ll have 35 seconds to get back.',f=>f
    .layout([7,9],[2,4],[[13,3],[36,13],[28,10],[51,4]])
    .wall(5,0,1,3).gate(5,3,1,4,'blackout').wall(5,7,1,10)
    .wall(11,0,1,7).wall(11,10,1,7)
    .wall(16,0,1,7).wall(16,8.5,1,5.5).chip(16,14).wall(16,15,1,2)
    .chip(15,8.5).line(17,12,'###++#######++###')
    .wall(19,5,15).wall(37,0,1,6).chip(37,6)
    .wall(37,10,1,7).line(38,11,'##++###')
    .vent(39,7,3,1,3.7,1.9,.5)
    .key(45,3,'triangle').key(45,14,'square')
    .wall(48,0,1,6).wall(48,12,1,5).gate(48,6,1,3,'triangle').gate(48,9,1,3,'square')
    .pad('alarm',53,8).seam(47,6,1,6)
    .set({carriage:{stops:[22,31,26],cycle:288},seamKeys:2,alarm:true,wide:true})
    .lane('up',9,4.8,5.7,2.5).lane('up',43,3.8,4.9,2.4)
    .need({keys:2,flags:['blackout']}),{w:57,h:17,track:20})

  room('full-stop','Full Stop','works',54,'Bank off the arrow to change tracks. Look for the brass ring.',f=>{
    f.layout([2,10],[65,10],[[3,2],[39,3],[35,10],[42,3]])
      .help(4,6,{offset:135}).turnout(10,10,25,6,29,10)
      .wall(10,7,1,3).line(0,8,'##---##').wall(13,0,1,9)
      .gate(13,9,1,4,'roll').wall(13,13,1,3)
      .wall(14,4,10).wall(14,13,14)
      .lane('down',31,3.8,5,2.3).chip(23,10)
      .wall(33,0,1,8).gate(33,8,1,4,'join').wall(33,12,1,4)
      .seam(34,8,1,4).key(41,3,'triangle').gate(44,7,1,6,'triangle')
      .line(37,6,'#########').wall(45,0,1,6).wall(45,7,1,2)
      .gate(45,9,1,3,'quiet').wall(45,12,1,4).wall(34,13,11)
      .vent(37,0,1,6,3.4,2,.3).lane('up',40,2.9,4.4,2.7)
      .set({carriage:{stops:[19,24,17,22],cycle:242},last:true,wide:true}).need({keys:1,flags:['join','stop'],contact:51})
    const sign=[
      '###-#---#-###--#',
      '#---##--#-#--#-#',
      '##--#-#-#-#--#-#',
      '#---#--##-#--#--',
      '###-#---#-###--#'
    ]
    for(const [row,strip]of sign.entries()){
      for(const [col,code]of [...strip].entries())if(code==='#'){
        f.wall(49+col,4+row)
        f.tiles.at(-1).detail='end'
      }
    }
    return f
  },{w:69,h:16,track:20})
})()
