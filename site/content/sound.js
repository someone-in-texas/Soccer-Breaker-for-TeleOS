(() => {
  'use strict'
  const S=globalThis.SB
  const test=(id,title,goal,theme,plan,opts={})=>S.card('sound',id,title,goal,theme,[3,1,0],f=>
    plan(f).need({flags:['phrase']}),opts)
  test('tap-test','Tap Test','Listen for two notes. Roll over PLAY to try them.','organ',f=>f
    .layout([2,9],[13,3]).organ('12',[[7,5],[13,5]],[2,5],[7,9])
    .wall(4,0,1,5).wall(9,7,7),{w:18,h:12,trim:'mint'})
  test('tone','Room Tone','Skip the silent beat when you play the tune.','locker',f=>f
    .layout([2,9],[3,2]).organ('201',[[6,5],[13,5]],[2,6],[13,9])
    .line(6,2,'##++#').wall(9,7,1,5),{w:18,h:12})
  test('bell-hop','Bell Hop','Play the three bells and make for the door.','organ',f=>f
    .layout([2,10],[22,3]).organ('213',[[7,6],[12,6],[17,6]],[3,5],[12,10])
    .line(9,8,'##---##').wall(20,0,1,6),{w:25,trim:'sea'})
  test('out-of-order','Out of Order','The pedals are connected to different pipes this time.','roses',f=>f
    .layout([2,10],[22,10]).organ('312',[[12,6],[17,6],[7,6]],[3,6],[10,10])
    .line(12,8,'##++##').wall(19,6,1,7).chip(19,5))
  test('rocking','Rocking Chair','Finish on the same pipe you started on.','dusk',f=>f
    .layout([2,10],[22,4]).organ('2302',[[6,5],[12,7],[18,5]],[3,7],[12,10])
    .line(5,3,'####----##').wall(15,0,1,5).line(16,8,'##++##'))
  test('overdub','Overdub','Leave the pad and come back to play the same note twice.','organ',f=>f
    .layout([2,10],[2,2]).organ('1331',[[6,6],[12,6],[18,6]],[3,5],[12,10])
    .line(8,9,'###---##').line(9,3,'#+---+#')
    .lane('up',21,1.8,4.3,2.4),{w:24,trim:'violet'})
  test('three-chairs','Three Chairs','Try the middle pipe from either side.','laundry',f=>f
    .layout([3,10],[22,9]).organ('2312',[[7,6],[13,5],[19,6]],[3,6],[13,10])
    .line(8,8,'####---####').wall(15,0,1,5)
    .vent(20,8,2,1,3.3,1.9,1),{trim:'china'})
  test('short-wave','Short Wave','Mind the spray below the middle pipe.','pool',f=>f
    .layout([2,10],[2,2]).organ('303212',[[6,5],[12,5],[18,5]],[3,5],[18,10])
    .vent(10,7,4,1,4,2.5).line(2,8,'##++###').wall(20,4,1,6)
    .dark(),{trim:'mint'})
  test('organ-trio','Organ Trio','Try the keys while the lights are out.','organ',f=>f
    .layout([2,10],[23,3]).organ('1021302',[[7,6],[13,6],[19,6]],[3,6],[16,10])
    .line(11,8,'##----##').line(10,3,'##++###').wall(21,5,1,8)
    .dark(),{trim:'sea'})
  test('chorus','Second Chorus','Ring the changes on the high and low pipes.','celestial',f=>f
    .layout([2,10],[23,8]).organ('313021',[[7,6],[13,6],[19,6]],[3,4],[19,10])
    .wall(10,0,1,6).wall(16,0,1,6).line(13,9,'###++#')
    .lane('up',22,2.5,4.8,2.3),{trim:'violet'})
  test('off-beat','Off Beat','Go for a clean take. Time only counts in a tie.','slate',f=>f
    .layout([2,10],[12,2]).organ('22031302',[[7,5],[12,6],[17,5]],[3,6],[18,10])
    .line(8,8,'###---###').line(9,3,'##+--##').wall(19,5,1,5)
    .lane('left',2,2.3,5,2.75))
  test('last-chord','Last Chord','Save the last note for the striped ball. Meet it at the rings.','organ',f=>f
    .layout([2,10],[22,10]).organ('213012',[[5,6],[10,6],[15,6]],[2,5],[15,10])
    .help(19,5,{offset:114,eye:[19,9]}).set({duet:true})
    .line(7,8,'##---##').wall(17,0,1,7).chip(17,7),{trim:'violet'})
})()
