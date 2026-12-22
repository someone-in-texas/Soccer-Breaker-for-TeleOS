(() => {
  'use strict'
  const S=globalThis.SB
  const {fill,line,dot,polygon}=S
  const navy='#101432',red='#ec2e13',gold='#ffcb18',sun='#fff983',silver='#95b2dc',mint='#60ffbf',blue='#2169de'
  function emblem(el,id){
    const c=el.getContext('2d')
    c.save();c.scale(2,2);c.lineJoin='round'
    const box=(x,y,w,h,col)=>fill(c,col,x,y,w,h)
    const ring=(x,y,r,col)=>{dot(c,navy,x,y,r+1.6);dot(c,col,x,y,r)}
    const pipe=(pts,color,width)=>{line(c,navy,pts,width+3);line(c,color,pts,width)}
    switch(id){
      case 'time':
        box(14,1,8,8,navy);box(15,2,6,3,gold)
        pipe([26,9,29,6],red,4);ring(18,18,12,silver);ring(18,18,9,'white')
        line(c,red,[18,18,23,12],2.4)
        for(let i=-1;i<=1;i+=2){
          box(17,17+i*7,2,2,navy);box(17+i*7,17,2,2,navy)
        }
        dot(c,navy,18,18,2);break
      case 'points':
        for(const x of [4,18])for(let j=0;j<(x===4?3:5);j++){
          const y=23-j*5
          box(x-1,y-1,16,8,navy);box(x,y,14,5,gold)
          box(x,y,14,1,sun);box(x+4,y,2,5,sun);box(x+11,y+1,3,4,'#be5c07')
        }
        S.shine(c,10,6,22);break
      case 'turns':
        pipe([5,26,15,26,15,8,23,8],gold,6)
        polygon(c,navy,[20,0,34,8,20,17]);polygon(c,gold,[22,3,30,8,22,14])
        line(c,sun,[13,16,13,6,24,6],1.5);ring(6,26,3,red);break
      case 'courses':
        pipe([8,29,8,4],silver,2)
        polygon(c,navy,[9,2,32,6,32,23,9,19]);polygon(c,red,[10,4,30,8,30,21,10,18])
        for(let j=0;j<2;j++)for(let i=0;i<4;i++)if((i+j)%2)box(10+i*5,5+i+j*6,5,6,'white')
        ring(8,4,2,gold);break
      case 'locks':
        pipe([15,19,6,28],gold,4);pipe([10,23,14,27],gold,3)
        ring(21,12,10,gold);ring(23,10,3,sun)
        line(c,sun,[13,12,15,7,19,4],2);break
      case 'sound':
        pipe([12,22,12,8,28,4,28,19],mint,3)
        pipe([12,10,28,6],mint,3);ring(8,24,5,mint);ring(24,20,5,mint)
        dot(c,'white',6,22,1.5);dot(c,'white',22,18,1.5);break
      case 'survival':
        ring(20,18,11,'#8250e7');ring(20,18,6,navy)
        box(13,11,4,4,'#eed6ff');line(c,mint,[2,17,7,17],2)
        line(c,gold,[6,4,11,9],3);line(c,red,[2,10,9,12],3);break
      case 'lab':
        polygon(c,navy,[11,2,25,2,25,7,23,7,23,13,33,28,30,30,6,30,3,28,13,13,13,7,11,7])
        polygon(c,'white',[13,4,23,4,21,6,21,14,30,28,6,28,15,14,15,6])
        polygon(c,blue,[12,21,22,18,28,27,8,27])
        for(let [x,y]of [[18,10],[14,17],[20,24]])dot(c,mint,x,y,2)
        break
    }
    c.restore()
  }
  S.emblem=emblem
})()
