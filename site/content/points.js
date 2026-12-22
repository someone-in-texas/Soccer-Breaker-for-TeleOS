(() => {
  'use strict'
  const S=globalThis.SB
  const points=(id,title,goal,theme,limit,targets,plan,opts={})=>S.card('points',id,title,goal,theme,targets,
    f=>plan(f).need({points:targets[0]}),{limit,...opts})
  points('change','Exact Change','Grab the jewels and get out before the bell.','sky',18,[500,1500,3000],f=>f
    .layout([2,9],[15,9],[[2,2],[15,2],[8,2],[8,9]])
    .line(5,5,'########').chip(8,8).chip(8,3),{w:18,h:12})
  points('parts','Spare Parts','Ring the bell for a crack at the top shelf.','slate',28,[600,1680,2650],f=>f
    .layout([2,9],[21,9],[[2,3],[18,3],[13,9],[8,3]])
    .item('stud',5,9).pin(9,9).pad('bell',9,7,{flag:'bell'})
    .wall(0,6,7).gate(7,6,5,1,'bell').wall(12,6,12)
    .line(10,3,'##++##'),{w:24,h:12})
  points('receipts','Receipts','Grab the blue sheet and break both punched tiles in one shot.','locker',25,[700,1650,2600],f=>f
    .layout([2,9],[22,9],[[10,3],[20,3],[13,9],[2,3]])
    .item('carbon',5,9).pair(8,9,17,3).wall(8,0,1,9).wall(8,10,1,3)
    .wall(17,0,1,3).wall(17,4,1,9).wall(12,5,4).need({flags:['copied']}))
  points('sundries','Sundries','The brass star by the spring is worth twice as much.','gym',22,[700,1800,2600],f=>f
    .layout([3,6],[22,6],[null,null,[17,2],[10,10]])
    .item('star',4,2,{points:800}).item('star',15,10,{points:1600})
    .whistle(10,6,13,10,19,9,1,3).wall(7,3,1,6)
    .wall(15,4,1,4).gate(19,6,1,3,'blown').wall(19,0,1,6))
  points('window-seat','Window Seat','The high passage pays best. Mind the two chutes.','dusk',21,[800,1750,2400],f=>f
    .layout([2,9],[23,9],[[5,2],[20,2],[12,2],[12,10]])
    .line(0,6,'##+---######++######---###')
    .lane('up',9,1.6,3.8,2.4).lane('down',16,2.7,3.8,2.4))
  points('ticket-office','Ticket Office','Choose your last stop before using the express.','carpet',17,[800,1800,2450],f=>f
    .layout([2,2],[22,2],[[4,10],[14,2],[9,10],[21,10]])
    .wall(7,0,1,8).wall(17,5,1,8).chip(17,4)
    .pad('ticket',14,10,{to:[21,10],dir:'up'}).ghost(11,5,6))
  points('polish','Polish','Light the floor for a better look at the pink diamond.','mint',22,[900,2000,2700],f=>f
    .layout([2,9],[21,2],[[3,3],[15,9],[18,2],[10,2]]).lamp(3,6,'lamp').dark()
    .ghost(7,5,1,7).line(10,5,'###++##').wall(17,6,1,6)
    .vent(19,4,5,1,3.4,1.9),{w:24,h:12})
  points('clamshell','Clamshell','Break into the cabinet from both sides.','pool',21,[900,2000,2400],f=>f
    .layout([11,10],[11,2],[[4,6],[18,6],[11,6],[11,1]])
    .line(0,4,'#######++-----++#######').line(0,8,'#######++-----++#######')
    .chip(7,5,1,3).chip(15,5,1,3).lane('left',6,2.9,4,2.6)
    .lane('down',11,2,3.8,2.7),{w:23,trim:'sea'})
  points('toll','Toll Bridge','Take the key to reach the star behind the shutters.','works',22,[1000,2200,2750],f=>f
    .layout([2,6],[23,6],[[4,2],[16,3],[11,6],[22,10]])
    .wall(6,3,1,10).chip(6,2).key(10,10,'triangle')
    .wall(14,0,1,2).gate(14,2,1,4,'triangle').wall(14,7,1,6)
    .line(15,5,'###++###').vent(8,7,5,1,3.4,2.3))
  points('commission','Commission','Grab the stars at bottom right and top left.','roses',21,[1000,2200,2450],f=>f
    .layout([12,10],[12,2],[[2,2],[22,10],[12,6],[2,10]])
    .line(0,5,'####+------###------++####').line(6,7,'###+++#######')
    .ghost(16,0,1,6).lane('up',5,3.5,4.5,2.4)
    .lane('down',20,3,4.2,2.4))
  points('overdraft','Overdraft','Watch the clock at the far gate. It’s a long way back.', 'celestial',29,[1200,2400,2850],f=>f
    .layout([2,3],[2,9],[[22,3],[22,10],[10,9],[18,6]])
    .wall(0,6,16).wall(8,0,1,3).chip(8,3).wall(13,9,1,4)
    .wall(19,0,1,2).slide(19,2,5,4,324,211).wall(19,11,1,2)
    .lane('down',16,3.2,4,2.5),{trim:'violet'})
  points('short-drawer','Short Drawer','Take six stars. Pick the big ones!', 'locker',27,[1000,1550,2000],f=>{
    f.layout([2,6],[24.5,6]).set({shortDrawer:true}).need({stars:6})
    for(const [j,y]of [2,10].entries()){
      for(const [i,x]of [3,7,11,15,19,23].entries()){
        const points=[350,150,300,200,350,150][j?5-i:i]
        f.item('star',x,y,{points,print:true})
        if(i<5)f.wall(x+2,j?8:0,1,5)
      }
    }
    return f
  })
})()
