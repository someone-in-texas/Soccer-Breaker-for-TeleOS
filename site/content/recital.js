(() => {
  'use strict'
  const S=globalThis.SB
  function piece(id,name,par,hint,plan,opts={}){
    S.workshop(id,name,opts.theme||'organ',par,hint,f=>{
      const sheet=plan(f)
      sheet.exit.flags??=['phrase']
      return sheet
    },{trim:'sea',...opts})
  }
  piece('scales','Up the Scale',40,'Roll over PLAY when the tune ends. Pipe 1 is the low note.',f=>f
    .layout([2,10],[23,6],[[2,3],[14,2],[14,10],[23,10]])
    .organ('123',[[9,6],[14,6],[19,6]],[4,6],[9,10])
    .line(0,8,'##+---+').wall(7,1,1,4).wall(11,8,6)
    .chip(17,8).chip(11,4).chip(16,4).wall(21,0,1,5)
    .gate(21,5,1,3,'phrase').wall(21,8,1,5),{theme:'velvet'})
  piece('falling','Down the Scale',44,'Pipe 2 makes two quick knocks. Roll over it just once.',f=>f
    .layout([3,10],[2,3],[[23,3],[9,2],[13,11],[6,10]])
    .organ('3021',[[6,6],[12,6],[18,6]],[22,8],[18,10])
    .line(9,8,'#+---+##').wall(20,0,1,6).chip(20,6)
    .wall(4,0,1,6).gate(4,6,1,2,'phrase').wall(1,8,4).chip(16,4),{theme:'marquee'})
  piece('antiphon','Call and Answer',51,'You can go around a pipe to skip a note.',f=>f
    .layout([2,15],[22,2],[[7,3],[17,15],[11,15],[23,11]])
    .organ('132',[[5,9],[12,9],[19,9]],[2,11],[5,13])
    .wall(4,0,1,7).line(7,5,'##++########')
    .wall(9,6,1,3).wall(15,6,1,4)
    .line(7,14,'##++####').wall(21,5,5).gate(19,5,2,1,'phrase')
    .lane('right',3,2,5,2.4),{theme:'plaid',h:18,trim:'violet'})
  piece('glass-organ','Glass Organ',72,'A silent beat leaves a gap. Go right on to the next note.',f=>f
    .layout([2,10],[23,6],[null,null,[6,10],[23,2]])
    .organ('2103',[[7,6],[13,6],[19,6]],[2,6],[13,10]).dark()
    .set({circuit:true,outerStar:true})
    .item('star',7,2,{points:1000}).item('star',2,2,{points:1140,outer:true})
    .item('star',19,2,{points:200})
    .line(5,4,'#+++#').wall(4,5,1,3)
    .line(17,4,'#+++#').gate(21,5,1,3,'phrase')
    .line(9,8,'##-----##').wall(21,8,3),{trim:'violet'})
  piece('long-play','Long Play',55,'A pipe can play twice. Leave the pad before you hit it again.',f=>f
    .layout([2,10],[37,2],[[6,2],[32,9],[22,10],[36,7]])
    .organ('1132',[[9,6],[14,6],[19,6]],[4,6],[11,10])
    .wall(6,5,1,4).line(11,3,'###++####').line(11,9,'##----#')
    .wall(24,0,1,8).gate(24,8,1,5,'phrase')
    .key(27,3,'square').wall(30,4,1,9).chip(30,3)
    .wall(34,0,1,7).gate(34,7,1,3,'square').wall(34,10,1,3)
    .vent(32,7,2,1,3,1.5).need({keys:1})
    .set({afterMusic:'The square key is just beyond the pipes.'}),{theme:'rink',w:40})
  piece('volume','Volume Control',46,'The striped grates cool off between blasts.',f=>f
    .layout([2,6],[36,10],[[7,10],[33,3],[14,10],[29,2]])
    .organ('2301',[[16,6],[22,6],[28,6]],[12,4],[22,10])
    .line(5,0,'########--+##',true).wall(10,5,1,8)
    .vent(8,4,2,1,3.7,2,1).line(17,8,'###-----###')
    .wall(31,0,1,4).gate(31,4,1,5,'phrase').wall(31,9,1,4)
    .lane('up',34,2.3,5.3,2.3,{roller:'return'}),{theme:'traces',w:39,trim:'iron'})
  piece('blue-note','Blue Note',58,'Keep the Carbon Paper until you see the two punched tiles.',f=>f
    .layout([2,10],[39,7],[[11,3],[31,2],[18,10],[39,2]])
    .organ('3123',[[7,6],[13,6],[19,6]],[3,6],[19,10])
    .wall(5,3,1,5).wall(9,8,8).item('carbon',23,6)
    .gate(21,0,1,13,'phrase').pair(26,6,35,6)
    .wall(26,0,1,6).wall(26,7,1,6).wall(30,0,1,8)
    .wall(35,0,1,6).wall(35,7,1,6).need({flags:['phrase','copied']})
    .lane('down',32,4.5,5,2.5)
    .set({afterMusic:'Roll over the blue sheet before you break either tile.'}),{theme:'satin',w:42})
  piece('turntable','Turntable',47,'Make a fresh pass over the pad for each note.',f=>f
    .layout([2,10],[23,3],[[12,2],[18,10],[3,3],[21,7]])
    .organ('22013',[[6,5],[12,7],[18,5]],[3,7],[12,10])
    .line(7,3,'++------#+').line(8,8,'##-----##')
    .wall(21,0,1,5).gate(21,5,1,2,'phrase').wall(21,8,1,5)
    .lane('down',23,4,6,2.3).dark(),{theme:'confetti',trim:'mint'})
  piece('low-tide','Low Water Mark',44,'Do the last two notes sound alike?',f=>f
    .layout([2,18],[22,2],[[3,3],[16,19],[11,13],[20,6]])
    .organ('31022',[[6,12],[12,12],[18,12]],[4,15],[18,16])
    .line(8,15,'###---###').wall(0,8,11).gate(11,8,3,1,'phrase').wall(14,8,12)
    .key(4,5,'triangle').line(9,0,'###-++##',true)
    .wall(16,3,1,5).gate(16,0,1,3,'triangle').need({keys:1})
    .lane('right',4,4.4,5.2,2.2).vent(12,5,3,1,3.8,2,1)
    .set({afterMusic:'The triangle key is upstairs.'}),{theme:'lagoon',h:22})
  piece('encore','One More Time',72,'You’ll need all three pipes and the switch above the lockers.',f=>f
    .layout([2,10],[45,2],[[4,2],[29,10],[16,10],[37,2]])
    .organ('131023',[[7,6],[13,6],[19,6]],[3,6],[14,10])
    .line(9,8,'#------##').line(8,3,'###+++###')
    .gate(23,0,1,13,'phrase').seam(24,0,1,13)
    .line(27,0,'#####+---####',true).wall(32,4,1,9)
    .wall(39,0,1,8).gate(39,8,1,5,'last')
    .pad('switch',34,2,{flag:'last'}).need({flags:['phrase','last']})
    .vent(29,5,3,1,3.9,2).lane('down',36,3.8,4.6,2.7)
    .chip(43,7).lane('right',7,32.1,4.9,3,{roller:'drill'}).set({wide:true,afterMusic:'Look for the switch marked !'}),{theme:'velvet',w:48,trim:'violet'})
})()
