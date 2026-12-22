// Each test has its own rules. The instrument panel belongs to the card.
(() => {
  'use strict'
  const S=globalThis.SB
  const test=(...args)=>S.card('lab',...args)
  function number(f,points){
    points.forEach(([x,y],i)=>f.pad('index',x,y,{n:i+1}))
    return f.need({flags:['sequence']})
  }
  test('tilt','Bad Level','The floor slopes to the right. Roll through the numbered rings in order.','pool',[10,5,2],f=>number(f
    .layout([3,9],[17,6]).wall(0,0,4).wall(0,11,4).wall(7,8,3)
    .wall(11,0,4).wall(15,8,5).set({lab:'tilt'}),[[7,6],[12,3]]),
    {w:20,h:12,trim:'sea'})
  test('sheet','Contact Sheet','The first tile you break takes its twin with it. Get through both walls.','laundry',[11,6,3],f=>f
    .layout([2,9],[20,3]).set({lab:'sheet'}).pair(6,9,16,3,'1')
    .pair(6,3,16,9,'2').wall(6,0,1,3).wall(6,4,1,5).wall(6,10,1,3)
    .wall(16,0,1,3).wall(16,4,1,5).wall(16,10,1,3)
    .wall(9,5,5,3).wall(0,6,3).wall(20,6,3).need({flags:['printed']}),
    {w:23,trim:'china'})
  test('plan','Floor Plan','Pick up the wheel. Bank from wall to wall to chalk a line across the striped ball’s path.','gym',[12,6,3],f=>f
    .layout([2,9],[20,4]).set({lab:'chalk'})
    .help(9,7,{offset:80}).chalk(6,9,5,3)
    .wall(0,0,7).wall(0,12,7).wall(8,2,6).wall(8,11,6)
    .wall(16,0,1,3).gate(16,3,1,4,'line').wall(16,7,1,6)
    .need({flags:['line']}),{w:23})
  test('blinds','Venetian Blinds','A bank off the outside wall opens one set of blinds and closes the other.','mint',[16,10,6],f=>f
    .layout([2,9],[23,3]).set({lab:'blinds'})
    .wall(7,0,1,8).gate(7,8,1,3,'sun').wall(7,11,1,2)
    .wall(13,0,1,2).gate(13,2,1,3,'moon').wall(13,5,1,8)
    .wall(19,0,1,8).gate(19,8,1,3,'sun').wall(19,11,1,2)
    .wall(2,5,4).wall(22,6,4))
  test('stairs','Downstairs Upstairs','Blue pulls you up and red pulls you down. Hit 1 and 2 on the way to the door.','works',[30,20,13],f=>number(f
    .layout([2,10],[21,10]).set({lab:'wells'}).wall(5,6,5)
    .wall(12,5,1,8).wall(16,9,2,4).wall(20,0,4)
    .rail(2,2).rail(21,3,false),[[5,2],[10,2]]),{w:24,unit:'time'})
  test('free','Free Agent','Aim your launch and bank once before the door.','dusk',[19,12,9],f=>f
    .layout([3,9],[21,3]).set({lab:'bank',aim:'launch'})
    .wall(12,0,1,2).wall(12,5,1,8).rail(9,9).wall(1,0,4)
    .wall(16,6,6).wall(21,10,3).need({flags:['bank']}),{unit:'time',w:24})
  test('negative','Carbon Negative','Hit one tile in each pair. Only its twin will break.','locker',[17,11,7],f=>f
    .layout([2,6],[20,6]).set({lab:'negative'})
    .pair(6,2,16,10,'1').pair(6,6,16,6,'2').pair(6,10,16,2,'3')
    .wall(6,3,1,3).wall(6,7,1,3).wall(16,3,1,3).wall(16,7,1,3)
    .wall(9,4,5).wall(9,8,5).need({chips:3}),{w:23})
  test('perforation','Cut Here','Each dotted line turns into a wall as you cross it. Leave yourself a way back!','slate',[20,13,7],f=>f
    .layout([2,6],[2,2]).set({lab:'fold',folds:[[6,4,5],[12,2,6],[18,5,6]]})
    .wall(0,3,5).wall(8,8,3,5).wall(14,0,3,4).wall(21,6,5)
    .need({flags:['folded']}))
  test('throw','Throw-in','Go out between the flags. You’ll roll in on the far side. Take the rings in order.','gym',[32,25,20],f=>number(f
    .layout([5,9],[5,3]).set({lab:'throw',ends:[3,9]})
    .wall(11,0,3,13).wall(0,6,11).wall(14,6,6)
    .wall(17,8,1,3).wall(22,0,1,4),[[15,10],[20,3],[8,2]]),{unit:'time'})
  test('compass','Compass Rose','Aim freely through the three rings in order.','celestial',[15,10,7],f=>number(f
    .layout([3,10],[22,1]).set({lab:'compass',aim:'full'})
    .wall(7,0,1,2).wall(7,5,1,8).wall(13,0,1,8).wall(13,11,1,2)
    .wall(18,0,1,2).wall(18,5,1,8)
    .rail(3,3).rail(10,9,false).rail(16,9).rail(16,3),
    [[5,6],[13,9],[20,6]]),{trim:'violet'})
  test('exposure','Double Exposure','Leave your print on blue. Reach red two seconds later.','roses',[14,9,6],f=>f
    .layout([2,9],[21,3]).set({lab:'print'}).pad('plate',4,1,{copy:true}).pad('plate',7,4)
    .wall(8,0,1,6).wall(8,7,1,2).wall(14,5,1,8).wall(15,5,7)
    .gate(14,0,1,5,'proof').need({flags:['proof']}),{w:24})
  test('linesman','Line Judge','Line up both arrows with the 1s, then the 2s and 3s.','reservoir',[24,16,10],f=>f
    .layout([2,10],[23,2]).set({lab:'judge',targets:[[6,3],[19,9],[12,5]]})
    .wall(4,5,6).wall(9,6,1,5).wall(14,0,1,5).wall(14,7,6)
    .wall(6,8,2).wall(18,4,5).wall(12,10,4)
    .need({flags:['ruled']}),{trim:'violet'})
})()
