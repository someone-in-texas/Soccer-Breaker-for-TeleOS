(() => {
  'use strict'
  const {rooms,workshop:room}=globalThis.SB
  rooms[1].theme='gym'
  rooms[2].theme='mint'
  room('porch','Front Porch','garnet',38,'You can turn back as soon as you hear the tile crack.',f=>f
    .layout([3,10],[22,9],[[3,2],[22,2],[13,8],[12,3]])
    .line(7,0,'##++#########',true).line(17,0,'#######++####',true)
    .line(0,6,'##----#').line(10,5,'##+++##').wall(12,0,2,1)
    .wall(19,9,1,3).line(20,6,'#+--+#').wall(20,12,6))
  room('starboard','Starboard','rink',45,'Pick up both stars to slide the bolt on the door.',f=>f
    .layout([12,10],[12,3],[[2,3],[23,3],[5,10],[20,10]]).need({stars:2})
    .line(6,3,'##++######',true).line(19,3,'##++######',true)
    .line(9,6,'######++').wall(9,2,1,4).wall(16,2,1,4)
    .wall(0,6,3).wall(23,6,3).chip(12,7,2))
  room('twin','Two for One','satin',32,'Take the blue sheet, then hit a punched tile.',f=>f
    .layout([2,6],[23,6],[[3,2],[22,10],[12,4],[13,10]])
    .item('carbon',3,3).need({flags:['copied']})
    .wall(8,0,1,5.5).pair(8,6,17,6).wall(8,7.5,1,5.5).wall(17,0,1,5.5).wall(17,7.5,1,5.5)
    .wall(11,0,4,2).line(11,8,'#++#').wall(11,12,4)
    .chip(3,10).chip(22,2))
  room('skybox','Skybox','celestial',34,'The door is up top. Watch for the drop at the broken rail!',f=>f
    .layout([13,6],[13,1.5],[[1,6],[24,6],[6,10],[20,2]])
    .line(9,3,'#########').line(9,9,'####+####')
    .line(9,4,'##+##',true).line(17,4,'##+##',true)
    .line(4,0,'###-##++###',true).line(21,2,'###++##-###',true)
    .wall(10,11,2,2).wall(15,11,2,2).drop('down',18,3))
  room('bell','Last Bell','slate',44,'Take the brass stud to the drilled tile. Hit the tile twice.',f=>f
    .layout([2,8],[22,4],[[3,2],[15,10],[11,3],[24,10]])
    .item('stud',5,8).pin(9,8).wall(9,5,1,3).wall(9,9,1,4)
    .wall(18,0,1,3).gate(18,3,1,3,'bell').wall(18,6,1,7)
    .line(0,5,'####++').wall(13,2,1,5).chip(14,6,2)
    .wall(21,7,5).chip(20,7).pad('bell',9,4,{flag:'bell'}))
  room('inspection','Inspection','concourse',34,'Cross when the grate is silver. Get clear when the ! lights up.',f=>f
    .layout([2,6],[23,6],[[7,2],[19,10],[12,6],[17,2]])
    .wall(4,0,1,4).wall(4,9,1,4).wall(21,0,1,4).wall(21,9,1,4)
    .wall(10,0,1,5).wall(10,8,1,5).vent(10,5,1,3,4,2)
    .wall(15,3,1,7).chip(15,2).chip(15,10).chip(5,10,2))
  room('see-through','Through the Glass','lagoon',40,'Break all the yellow tiles to open the door.',f=>f
    .layout([3,6],[22,6],[[8,2],[17,10],[12,6],[22,1.7]]).need({all:true})
    .line(6,0,'##+##---##+##',true).line(19,0,'##+##---##+##',true)
    .line(10,4,'##++##').line(10,8,'##++##')
    .wall(12,0,2,2).wall(12,11,2,2).wall(0,4,3).wall(23,8,3)
    .drop('left',8,3).drop('up',17,2))
  // The first shot hits a sacrificial tile before it can cross the whole floor.
  room('varnish','Fresh Varnish','gym',31,'The chute lights up before a varnish roller comes out.',f=>f
    .layout([2,9],[23,3],[[4,2],[20,11],[12,6],[13,2]])
    .lane('left',4,2,5,2.3).lane('right',8,4,5,2.3)
    .wall(7,0,1,4).chip(7,4).wall(7,5,1,2)
    .wall(18,6,1,2).chip(18,8).wall(18,9,1,4)
    .wall(10,5,6).wall(10,7,6))
  room('lane','On the Line','traces',34,'You can leave a yellow tile standing to stop a roller.',f=>f
    .layout([2,2],[23,10],[[15,2],[8,10],[5,6],[23,3]])
    .lane('down',10,2.5,4,2.2).lane('up',16,1.8,5,2.5)
    .wall(0,4,6).chip(6,4).line(9,4,'#+####')
    .line(12,8,'####+#').wall(20,8,6).chip(19,8)
    .wall(12,0,2,2).wall(12,11,2,2))
  room('reprint','Carbon Copy','mint',39,'Find the sheet. One hit opens both passages.',f=>f
    .layout([3,10],[22,2],[[2,2],[22,10],[13,6],[13,2]])
    .item('carbon',1,4).need({flags:['copied']}).line(0,6,'##++')
    .wall(6,0,1,3).wall(6,4,1,9)
    .wall(19,0,1,9).wall(19,10,1,3).pair(6,3,19,9)
    .line(9,4,'###-++###').line(8,8,'###++-###')
    .vent(12,5,2,1,3,2).vent(12,7,2,1,3,2,2))
  room('freight','Delivery Only','marquee',35,'A red plate takes you through the floor and out the other end.',f=>f
    .layout([3,3],[23,3],[[3,10],[16,6],[12,2],[22,10]])
    .wall(8,0,1,13).wall(18,0,1,13)
    .line(0,6,'##++####').line(9,4,'####++###').line(19,7,'####++#')
    .pad('warp',6,10,{to:[10,10],dir:'right'}).pad('warp',10,11.5,{to:[5,10],dir:'left'})
    .pad('warp',16,2,{to:[21,10],dir:'up'}).pad('warp',19.5,10,{to:[15,2],dir:'left'}))
  room('cotton','Thread the Net','plaid',38,'Take the needle through both rings without hitting a wall.',f=>f
    .layout([3,10],[23,6],[[3,2],[14,10],[9,7],[22,2]])
    .item('needle',6,10).pad('eye',9,9).pad('eye',9,4)
    .lane('left',6,3,4,2.1,{load:true})
    .wall(18,0,1,5).gate(18,5,1,3,'caught').wall(18,8,1,5)
    .wall(7,0,1,4).line(11,8,'##++##').wall(13,1,1,4).chip(21,8,2))
  room('basement','Basement Tiles','opal',35,'Watch for the ! and cross when the grate is silver.',f=>f
    .layout([2,2],[23,10],[[2,10],[23,2],[13,6],[11,2]])
    .line(6,0,'#####---#####',true).line(19,0,'#####---#####',true)
    .vent(6,5,1,3,3,2,1).vent(19,5,1,3,3,2,3)
    .wall(9,4,7).chip(16,4).chip(9,8).wall(10,8,7)
    .hot(12,0,2,2).hot(12,11,2,2))
  room('change','Change Ends','rink',32,'Light the blue plate at the far end, then come back for the door.',f=>f
    .layout([7,6],[2,6],[[5,2],[22,10],[15,3],[12,11]]).need({flags:['blue']})
    .pad('switch',23,6,{flag:'blue'}).line(9,0,'##+####----##',true)
    .line(16,0,'##----####+##',true).line(0,8,'###++')
    .lane('right',3,3.5,5).lane('left',9,2,5).wall(12,5,2,3))
  room('doubles','Twin Chutes','slate',47,'Grab both stars between volleys.',f=>f
    .layout([12,11],[12,1.5],[[3,6],[22,6],[9,3],[16,10]])
    .need({stars:2}).lane('left',8,1.5,4,3.1).lane('right',4,3.5,4,3.1)
    .wall(7,0,1,4).wall(7,5,1,3).wall(18,5,1,3).wall(18,9,1,4)
    .line(10,6,'#++++#').line(22,8,'#+##').line(0,4,'##+#')
    .vent(7,8,1,3,4,2,1).vent(18,2,1,3,4,2,4))
  room('bench','Off the Bench','garnet',44,'Ring the bell and slip between the two striped lanes.',f=>f
    .layout([1.5,10],[23,2],[[3,2],[21,10],[12,3],[16,6]])
    .wall(6,4,1,4).pin(6,8).wall(6,9,1,4).item('stud',3,8).pad('bell',6,3,{flag:'bell'})
    .wall(19,0,1,5).gate(19,5,1,3,'bell').wall(19,8,1,5)
    .line(9,4,'###++##').line(11,8,'##++###').lane('left',2,2,4,2.8)
    .lane('right',10,4,4,2.8).vent(13,5,1,3,3.5,2))
  room('targ','Targ Battle','works',34,'Dodge the purple rollers until the belt runs out. The rings are a bonus.',f=>{
    f.layout([3,6],null,[[2,2],[23,10],[2,10],[23,2]])
      .set({survive:2000,cutoff:1900})
      .pad('hoop',4,2,{from:0,until:480}).pad('hoop',21,2,{from:480,until:960})
      .pad('hoop',21,10,{from:960,until:1440}).pad('hoop',4,10,{from:1440,until:2000})
      .line(7,4,'+###########').line(7,8,'###########+')
      .wall(11,5,4,3).chip(6,6).chip(19,6)
      .wall(0,0,2).wall(24,0,2).wall(0,12,2).wall(24,12,2)
    for(const [side,pos,t] of [
      ['left',4,2],['right',2,4.5],['down',5,6.5],['up',3,7.5],['left',10,8],
      ['up',20,9.5],['right',3,11],['left',7,12.5],['down',4,14],
      ['up',22,15],['right',9,16.5],['left',1,18],['down',14,19.5],
      ['up',17,20.5],['left',6,21.5],['right',5,22.5],['down',7,24],
      ['up',2,25],['up',23,26],['left',2,27],['right',10,28],
      ['down',11,29],['down',19,30],['right',7,31],['left',11,31.65]
    ])f.lane(side,pos,t,0,2.6,{once:true})
    return f
  },{track:21})
})()
