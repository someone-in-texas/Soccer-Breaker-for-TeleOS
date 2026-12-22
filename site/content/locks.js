(() => {
  'use strict'
  const S=globalThis.SB
  const locks=(id,name,hint,theme,par,layout,opts={})=>S.card('locks',id,name,hint,theme,[par+2,par+1,par],layout,opts)
  locks('spare-key','Spare Key','The square key fits the door. Do you need the other one?','locker',1,f=>f
    .layout([2,8],[16,3]).key(4,2,'square').key(8,8,'triangle').wall(8,0,1,6)
    .gate(8,6,1,2,'triangle').wall(13,5,1,6).gate(13,0,1,5,'square')
    .need({flags:['square']}),{w:19,h:11})
  locks('wrong-drawer','Wrong Drawer','Choose a key and take the matching passage home.','mint',1,f=>f
    .layout([3,6],[18,6]).key(7,2,'triangle').key(7,10,'square')
    .wall(11,0,1,2).gate(11,2,1,2,'triangle').wall(11,4,1,5)
    .gate(11,9,1,2,'square').wall(11,11,1,2)
    .wall(15,4,1,5).line(3,4,'##+####').line(3,8,'####+##'),{w:22})
  locks('two-receipts','Two Receipts','One switch opens both lower shutters. Can you beat the heat?','carpet',1,f=>f
    .layout([2,9],[22,3]).pad('switch',5,3,{flag:'first'}).key(12,3,'square')
    .wall(9,0,1,2).gate(9,2,1,3,'first').wall(9,5,1,5).gate(9,10,1,3,'long')
    .wall(16,0,1,2).gate(16,2,1,3,'square').wall(16,5,1,5)
    .gate(16,10,1,3,'long').pad('switch',3,10,{flag:'long'})
    .vent(12,9,2,4,3.3,1.6))
  locks('dormer','Dormer Window','Look for the key in the dark. The lamps count as moves.','pool',1,f=>f
    .layout([3,9],[16,3]).lamp(7,9,'near').lamp(4,4,'lower').dark()
    .key(12,9).wall(9,5,1,8).ghost(3,6,4).gate(14,0,1,6,'clover')
    .wall(14,6,1,7),{w:19,trim:'mint'})
  locks('stamp-pad','Stamp Pad','Try the two floor switches before you go for the key.','slate',2,f=>f
    .layout([2,6],[22,6]).pad('switch',10,2,{flag:'upper'}).pad('switch',14,10,{flag:'lower'})
    .wall(7,3,1,7).wall(17,0,1,5).wall(17,8,1,5)
    .gate(17,5,1,3,'upper').gate(18,5,1,3,'lower')
    .key(5,10).gate(7,10,1,3,'clover').need({flags:['upper','lower']}))
  locks('luggage','Left at the Station','The square key on the left opens two shutters.','dusk',1,f=>f
    .layout([11,6],[21,6]).key(2,6,'square').key(14,2,'triangle').key(19,2)
    .wall(7,3,1,7).line(2,10,'#+###')
    .gate(16,0,1,4,'triangle').gate(16,4,1,9,'square')
    .gate(20,0,1,4,'clover').gate(20,4,1,9,'square').wall(17,4,3),{w:24})
  locks('coin-slot','Coin Slot','Take the stud to the bell. Leave the side shutters alone if you can.','gym',1,f=>f
    .layout([2,8],[21,4]).item('stud',5,8).pin(10,8).pad('bell',10,6,{flag:'bell'})
    .wall(10,0,1,7).wall(10,9,1,4).wall(16,0,1,3).gate(16,3,1,3,'bell')
    .wall(16,6,1,7).key(13,8,'triangle').gate(13,3,1,3,'triangle')
    .key(13,11,'square').gate(13,9,1,2,'square').need({flags:['bell']}))
  locks('night-key','Night Key','Find the blue lamp and the right key on the first trip.','roses',2,f=>f
    .layout([2,2],[23,10]).lamp(3,10,'wake').key(13,2,'triangle').key(13,10,'square')
    .wall(7,0,1,8).gate(7,8,1,5,'wake').dark().ghost(11,6,5)
    .wall(18,0,1,6).gate(18,6,1,5,'triangle').wall(18,11,1,2)
    .gate(15,8,1,3,'square').need({flags:['triangle','wake']}))
  locks('hold-open','Hold It Open','Take the square key. The pedal costs no moves.','laundry',2,f=>f
    .layout([2,10],[23,6]).help(5,5,{offset:245}).pad('switch',8,8,{flag:'fuse'})
    .gate(11,0,1,6,'fuse').gate(11,6,1,7,'roll').pad('switch',16,3,{flag:'electric'})
    .gate(20,0,1,13,'electric').lane('down',14,2.9,4.2,2.4)
    .key(7,1,'square').need({flags:['electric'],keys:1}),{trim:'china'})
  locks('chain','Chain Reaction','Break the pair and grab the square key. Can you skip the switch?','celestial',2,f=>f
    .layout([2,2],[22,10]).pair(7,8,18,3).item('carbon',3,8)
    .wall(7,0,1,8).wall(7,9,1,4).wall(18,0,1,3).wall(18,4,1,9)
    .pad('switch',11,8,{flag:'spare'}).gate(13,6,1,5,'spare')
    .key(15,3,'square').gate(21,0,1,13,'square').need({flags:['copied','square']}),{trim:'iron'})
  locks('overhead','Overhead','Pass the rollers and open the two locks above the return.','slate',2,f=>f
    .layout([12,10],[12,2]).key(2,3,'triangle').key(22,3,'square')
    .pad('switch',7,8,{flag:'west'}).pad('switch',17,8,{flag:'east'})
    .gate(7,0,1,5,'west').gate(17,0,1,5,'east').wall(9,0,1,6).wall(15,0,1,6)
    .gate(10,5,5,1,'square').gate(10,4,5,1,'triangle')
    .lane('left',7,3,4.8,2.5).lane('right',9,3.7,5.2,2.5).need({keys:2}))
  locks('fixture','Fixture List','Bank off both striped rails, then roll over RUN.','works',3,f=>{
    f.layout([6,6],[22,6]).wall(2,1,7).wall(9,11,5)
    for(const v of f.tiles.slice(4))v.detail=v.y===32?'north':'south'
    return f.pad('platen',14,6).pad('shred',14,10)
      .wall(18,0,1,3).gate(18,3,1,3,'fast').wall(18,6,1,2)
      .gate(18,8,1,3,'slow').wall(18,11,1,2).gate(19,7,7,1,'clover')
      .key(22,10).set({fixture:true})
  })
})()
