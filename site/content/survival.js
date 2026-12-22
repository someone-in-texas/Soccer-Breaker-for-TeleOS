(() => {
  'use strict'
  const S=globalThis.SB
  function match(key,name,goal,theme,seconds,start,rings,plan,opts={}){
    const n=rings.length,bronze=Math.max(1,n-2)
    const minRings=seconds<=15?0:bronze
    S.card('survival',key,name,goal,theme,[bronze,n-1,n],f=>{
      f.layout(start,null).set({survive:seconds*60,cutoff:(seconds-.85)*60,phaseCount:n,minRings})
      let from=0
      for(const [i,[x,y,end]]of rings.entries()){
        f.pad('hoop',x,y,{from,until:60*end,order:i+1})
        from=60*end
      }
      return plan(f)
    },opts)
  }
  const volley=(f,list,speed=2.6)=>{
    for(const [side,lane,at]of list)f.lane(side,lane,at,0,speed,{once:true})
    return f
  }
  match('sprinkler','Sprinkler','Dodge the two sweeps and catch the rings.','pool',12,[2,8],
    [[6,8,4],[14,3,8],[6,3,12]],f=>f.lane('left',6,2.3,0,2.25,{once:true})
      .lane('down',10,6.6,0,2.3,{once:true}).wall(0,0,3).wall(15,11,3),{w:18,h:12,trim:'sea'})
  match('dry-cycle','Dry Cycle','Catch the three rings as the laundry starts up.','laundry',15,[10,6],
    [[3,6,5],[10,2,10],[17,9,15]],f=>f
      .line(8,4,'##++##').wall(0,9,5).lane('up',6,3.4,5,2.3)
      .lane('right',7,4.2,5.4,2.45).lane('down',14,2.4,4.5,2.6),{w:21,trim:'china'})
  match('out-of-service','Out of Service','Take the high road round the broken conveyor.','works',18,[3,9],
    [[6,3,5],[21,3,12],[21,9,18]],f=>f
      .line(7,5,'#+#########').line(7,7,'#########+#').wall(7,6,11)
      .lane('left',9,1.8,5).lane('down',11,3,5)
      .lane('right',3,6.5,5.7).lane('up',19,2.9,4.3))
  match('drip','Slow Drip','Catch two rings on each side of the partition.','locker',20,[9,10],
    [[3,9,5],[3,2,10],[15,2,15],[15,9,20]],f=>f
      .wall(9,3,1,5).chip(9,2).chip(9,8).lane('down',9,8.3,6,2.4)
      .lane('up',4,2.1,3.8,2).lane('down',15,1.8,4.8,2.3)
      .lane('left',6,5,4.3,2.4).lane('right',5,9,4.5,2.7),{w:19,h:12})
  match('dive','Diving Bell','Watch the water line for a flash from the grate.','reservoir',22,[2,2],
    [[8,2,5],[18,6,11],[12,10,17],[3,6,22]],f=>f
      .dark().line(7,4,'##++####').wall(16,7,1,6)
      .lane('up',11,3,4.5,2.6).lane('right',9,3.3,4.3,2.6)
      .lane('left',3,6.5,5).lane('right',2,12,5,2.5).vent(5,7,4,1,3.6,1.7),{w:23,trim:'sea'})
  match('the-wing','On the Wing','Stay close to the edge and watch the holes in the wall.','gym',24,[12,6],
    [[5,6,5],[12,2,11],[20,6,17],[12,10,24]],f=>f
      .wall(9,4,1,5).wall(15,4,1,5).chip(9,9).chip(15,3)
      .lane('left',6,3.8,5,2.6).lane('right',6,5.7,5,2.6)
      .lane('up',4,3.5,4,2.3).lane('down',21,5.5,4,2.3)
      .lane('up',12,7.1,3.2,2.7).lane('down',13,9.2,3.2,2.6)
      .lane('left',9,2.9,6).lane('right',3,5.6,6))
  match('late-show','The Late Show','The chutes come on in pairs.','dusk',26,[2,10],
    [[9,10,6],[15,3,12],[22,9,19],[12,6,26]],f=>f
      .line(0,5,'##+++##').wall(18,0,1,6).line(8,8,'##+----##')
      .lane('up',9,3,6).lane('down',16,3,6)
      .lane('left',2,6.5,6).lane('right',10,6.5,6)
      .lane('down',22,12,7,2.3).lane('up',4,12,7,2.3))
  match('washout','Washout','The gate slides between two rings. Watch for the next gap.','slate',28,[2,9],
    [[6,2,6],[13,3,12],[20,9,18],[13,10,23],[6,8,28]],f=>f
      .wall(9,0,1,2).slide(9,2,4,4,300).wall(9,10,1,3)
      .lane('up',4,2.9,4.9,2.4).lane('down',16,3.9,5.4,2.8)
      .lane('left',6,2.7,4.4,2.5).lane('right',8,6.4,4.8,2.5).lane('up',2,18.2,6.3,2.4),{w:23})
  match('dinner','Dinner Bell','Find the rings in the dark before the bell goes.','roses',30,[12,6],
    [[3,6,6],[10,2,12],[21,6,18],[13,10,24],[4,6,30]],f=>f
      .line(7,4,'######----##').line(7,8,'##----######').dark()
      .lane('left',6,4.6,5.4,3).lane('right',9,7.2,5.5,2.5)
      .lane('up',6,3.3,5,2.9).lane('down',20,4.2,4.9,2.4)
      .lane('right',2,8.6,6,2.7).lane('down',14,14,5.6,2.7).lane('left',5,8.1,5.7,2.8))
  match('crossfire','Crossfire','Work across the court and back through the lower bank.','mint',36,[2,2],
    [[12,2,7],[21,6,14],[13,10,21],[3,6,28],[12,6,36]],f=>f
      .line(7,4,'###++++###').line(7,8,'###+--+###')
      .lane('left',6,3.6,5.7,3.1).lane('right',5,3,6.2,2.9)
      .lane('left',9,7,6,2.8).lane('right',2,6.4,6,2.8)
      .lane('up',5,1.7,4.9,2.8).lane('down',19,3.7,5.3,2.5))
  match('stoppage','Stoppage Time','Catch all six rings as they light up.','celestial',45,[12,10],
    [[4,10,7],[4,2,14],[12,6,22],[21,2,29],[21,10,36],[12,9,45]],f=>f
      .wall(8,0,1,4).wall(16,0,1,4).line(6,8,'##++-----++##')
      .vent(11,4,3,1,3.9,2.2).lane('left',3,2,6).lane('right',6,4.3,6)
      .lane('left',10,1.8,6).lane('up',6,3.7,4.2,2.2).lane('down',19,4.2,5,2.3)
      .lane('left',9,21.3,5.3).lane('right',1,19.8,6),{trim:'violet'})
  match('overtime','Overtime','Survive one minute. Catch all six rings for gold.','works',60,[3,6],
    [[4,2,9],[13,6,18],[22,2,27],[22,10,36],[4,10,48],[4,3,60]],f=>volley(f
      .line(7,4,'##++###--####').line(7,8,'####--###++##')
      .lane('left',6,1.8,5.5,2.7).lane('right',10,2.4,6,2.7)
      .lane('up',6,3.4,5,2.5).lane('down',19,4.7,5.4,2.5)
      .lane('right',2,3,6.6,2.7).lane('left',8,6.9,5.5,2.7)
      .lane('down',3,14,7.2,2.6).lane('up',22,16.3,6.8,2.65),[
        ['up',11,42],['down',16,43],['left',3,44],['right',7,45],['left',10,46.5],
        ['down',4,48],['right',6,49.5],['up',21,51],['right',2,52.2],
        ['left',9,53.5],['down',5,55.2],['left',5,56.3],['up',15,57.9],['left',6,59]
      ],3.05))
})()
