// Original project illustrations. Coordinates use a 160 × 128 drawing plane.
const P=(d: string, c='')=>'<path class="'+c+'" d="'+d+'"/>'
const R=(x: number, y: number, w: number, h: number, r=0, c='paper')=>'<rect class="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'
const C=(x: number, y: number, r: number, c='paper')=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const E=(x: number, y: number, w: number, h: number, c='paper')=>'<ellipse class="'+c+'" cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"/>'
const G=(tr: string, body: string, c='')=>'<g class="'+c+'" transform="'+tr+'">'+body+'</g>'
const M=(body: string, c: string)=>G('translate(0 0)',body,c)
const run=(n: number, fn: (index: number) => string)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const lines=(x: number, y: number, widths: number[], dy=5, c='rule')=>widths.map((w,i)=>P('M'+x+' '+(y+dy*i)+'h'+w,c)).join('')
const pins=(x: number, y: number, count: number, space: number, r=1.25, c='ink')=>run(count,i=>C(x+i*space,y,r,c))
const plane=(x: number, y: number, body: string, dir=1)=>G('matrix(.91 '+(.42*dir)+' 0 1 '+x+' '+y+')',body)
const floor=(x: number, y: number, body: string)=>G('matrix(.89 .43 -.89 .43 '+x+' '+y+')',body)
function rim(w: number, h: number, r: number, dx: number, dy: number){
 const len=Math.hypot(dx,dy), nx=dy/len, ny=-dx/len
 const x=nx>0?w-r:r, y=ny>0?h-r:r
 const a=[x+nx*r,y+ny*r], b=[w-a[0],h-a[1]]
 const ca=[a[0]+dx,a[1]+dy], cb=[b[0]+dx,b[1]+dy]
 return R(dx,dy,w,h,r,'side')+P('M'+a+'L'+ca+'L'+cb+'L'+b+'Z','bridge')+P('M'+a+'L'+ca+'M'+b+'L'+cb)
}
function panel(x: number, y: number, w: number, h: number, d: number, body: string, dir=1, r=4, front='paper'){
  const dx=d*dir
  return plane(x,y,rim(w,h,r,dx,-.92*d)+R(0,0,w,h,r,front)+body,dir)
}
function slab(x: number, y: number, w: number, h: number, d: number, body: string, r=3){
  return floor(x,y,rim(w,h,r,d/.86,d/.86)+P('M'+(w-r*.3)+' '+(h-r*.3)+'l'+(d/.86)+' '+(d/.86),'fine')+R(0,0,w,h,r)+body)
}
const drum=(x: number, y: number, w: number, h: number, deep: number)=>P('M'+(x-w)+' '+y+'v'+deep+'a'+w+' '+h+' 0 0 0 '+2*w+' 0v-'+deep,'side')+E(x,y,w,h)
const tick=(x: number, y: number, s=1)=>G('translate('+x+' '+y+') scale('+s+')',P('M-6 0l4 4L7 -5','bold'))
const wifi=(x: number, y: number, scale=1)=>G('translate('+x+' '+y+') scale('+scale+')',run(3,i=>{const k=5+i*5;return M(P('M'+(-k)+' '+(-k*.72)+'Q0 '+(-k*1.68)+' '+k+' '+(-k*.72),'signal'),'wave w'+i)})+C(0,0,1.7,'blue'))
const scanCorners=(x: number, y: number, w: number, h: number)=>G('translate('+x+' '+y+')',P('M0 6V0h6M'+(w-6)+' 0h6v6M0 '+(h-6)+'v6h6M'+(w-6)+' '+h+'h6v-6','signal'))
const file=(x: number, y: number)=>plane(x,y,P('M1 0H37L50 13V61H1Z','paper')+P('M37 0V13H50','side')+R(8,10,15,3,1,'blue')+lines(8,21,[32,29,34,20,29,31],5.4,'rule')+P('M9 53h16','fine'))
function chatbot(){
 const sheets=file(44,13)+file(37,17)+file(30,21)
 const bubble=P('M7 0H52Q60 0 60 8V32Q60 40 52 40H25L11 50V40H7Q0 40 0 32V8Q0 0 7 0Z','paper')
 return sheets+plane(22,52,P('M0 0H18L24 7H59V38H0Z','tint')+R(7,12,16,4,1)+P('M7 22H35M7 27H29','fine'))+
 M(plane(78,60,G('translate(-3 -3)',R(0,0,59,40,7,'side'))+bubble+run(3,i=>M(C(16+i*14,20,3.6,'ink'),'typing t'+i)),-1),'float')+
 M(plane(34,41,R(2,0,36,6,1,'side')+P('M6 3H32','signal')),'source')
}
function ota(){
 const edge=run(7,i=>{const a=9+i*7;return P('M'+a+' 0v-7h3v7M'+a+' 62v7h3v-7M0 '+a+'h-7v3h7M62 '+a+'h7v3h-7','tint')})
 const top=R(0,0,62,62,4)+R(7,7,48,48,3,'tint')+C(51,51,1.7,'ink')+lines(13,43,[15,9],4,'fine')
 const pack=slab(80,51,62,62,10,'')+floor(80,51,edge+top)
 const arrow=P('M-8 -26H8V-5H19L0 14L-19 -5H-8Z','paper')
 return pack+P('M58 46V65M102 46V65','dashed')+M(G('translate(80 42)',P('M-8 -26L-3 -29H13V-8H24L19 -5L0 14Z','side')+arrow+P('M-4 -20v10','signal')),'download')+
 P('M63 71L80 79L97 71','bold')+P('M66 76L80 83L94 76','rule')
}
// The employee badge is on a shallower plane than the wall reader.
function nfc(){
 const screen=R(7,9,44,25,3,'tint')+M(R(15,15,28,3,1.5,'blue')+P('M20 25H38','rule'),'reader-led')+
   M(tick(29,21.5,1.25),'approval')
 const keys=R(10,39,38,9,4)+P('M29 39v9M16 43.5h6m14 0h6','fine')
 const zone=P('M13 60v-4h5m22 0h5v4m0 13v4h-5m-22 0h-5v-4','rule')+
   run(3,i=>P('M'+(23+5*i)+' '+(62-2*i)+'q'+(3+2*i)+' '+(4.5+2*i)+' 0 '+(9+4*i),'signal'))
 const reader=panel(94,34,58,86,9,screen+keys+zone,-1,8)
 const photo=R(6,10,21,23,2,'tint')+C(16.5,18,4.4)+P('M9 30Q9 24 16.5 24T24 30Z','side')
 const badge=G('matrix(.98 -.23 0 1 12 66)',rim(69,43,4,-1.7,-1.75)+R(0,0,69,43,4)+
   R(27,4,15,2.6,1.3,'side')+photo+R(33,14,24,3.3,1,'ink')+lines(33,23,[29,19],5,'rule')+
   P('M7 37H62','signal'))
 const waves=G('translate(59 40) rotate(-18)',run(3,i=>M(P('M'+(6*i)+' '+(-4-4*i)+'q'+(5+2.6*i)+' '+(4+4*i)+' 0 '+(8+8*i),'signal'),'field')))
 return G('translate(2 3) scale(.97)',reader+waves+M(badge,'approach'))
}
function kiosk(){
 const platform=slab(73,86,40,29,5,R(6,6,28,17,2,'tint'))
 const post=panel(55,57,33,33,7,lines(6,21,[15,15],4,'fine'),1,2)
 const screen=panel(43,12,49,69,9,R(5,6,39,40,2,'tint')+R(9,11,31,23,1)+tick(24,22,1.25)+R(9,38,19,3,1,'blue')+R(6,52,36,4,1,'ink')+pins(35,62,2,4,1),1,5)
 const slip=M(plane(51,70,P('M0 0H25L21 12L18 10L15 12L12 10L9 12L6 10L3 12L0 10Z','paper')+lines(4,3,[15,10],3,'fine')),'receipt')
 return platform+post+screen+slip+P('M94 62Q117 70 110 86Q109 96 118 95','wire')+panel(105,74,21,29,4,R(4,5,13,10,1,'tint')+pins(6,21,3,4,1,'blue'),-1,3)
}
function face(){
 const bracket=panel(64,21,27,13,4,R(5,3,17,7,1,'side'),-1,2)
 const camera=panel(58,18,40,15,5,C(20,7.5,5,'tint')+C(20,7.5,2.5,'ink')+C(32,7.5,1.25,'blue'),-1,3)
 const lens=R(5,6,50,12,3,'tint')+C(14,12,3.2)+C(14,12,1.6,'ink')+C(46,12,3.2)+C(46,12,1.6,'ink')+R(23,10.5,14,3,1,'blue')
 const person=P('M15 68Q15 62 25 59V54H35V59Q45 62 45 68Z','side')+
   P('M20 42Q20 32 30 32T40 42V48C40 54 34 58 30 58S20 54 20 48Z','paper')+
   P('M19.5 44Q16 31 30 31Q43 31 40.5 44Q36 43 34 38Q28 43 19.5 44Z','ink')+
   C(26,46.5,1.3,'ink')+C(34,46.5,1.3,'ink')+P('M28 52q2 1.5 4 0','fine')
 const screen=R(5,22,50,53,2,'tint')+person+scanCorners(10,27,40,43)+M(P('M12 49H48','laser'),'scan')
 return G('translate(10 7) scale(.94)',bracket+camera+panel(49,40,60,84,7,lens+screen+R(24,78,12,2.5,1,'blue'),-1,5))
}
function finger(){
 const display=R(6,8,32,22,2,'tint')+M(P('M12 16h20m-17 6h14','signal'),'reader-led')+M(tick(22,19,1.1),'approval')
 const keypad=run(4,row=>run(3,col=>R(7+col*10.8,36+row*8.5,7.6,5.2,1.3,row===3&&col===2?'side':'paper')))
 const housing=panel(36,11,84,73,11,display+keypad+R(48,8,25,4,2,'blue')+pins(51,66,5,4,1.1),1,6)
 // The ridges sit on the recessed lens, inside the raised finger guide.
 const ridges=P('M5 14C5 -1 31 -3 33 13M4 23C5 17 3 10 14 7C23 4 32 10 30 21Q29 28 33 31M7 29C11 23 6 11 18 10C25 9 28 15 26 23Q25 30 30 35M10 34C16 26 9 14 18 14C24 14 22 20 22 25Q21 32 26 37M14 37C20 29 15 19 18 18M19 33L20 38','finger-lines')
 const sensor=panel(69,47,37,42,8,R(2,2,33,38,5,'tint')+G('translate(1.5 .5) scale(.92 .96)',ridges)+M(P('M4 22H33','laser'),'touch-scan'),1,6)
 return G('translate(2 3) scale(.97)',housing+sensor)
}
function controller(){
 const frame=P('M30 32L98 6L103 9V93L97 96L30 117Z','side')+
   P('M30 117V32L98 6V92L92 95V15L36 36V115Z','paper')+
   P('M36 36L92 15V90L36 111Z','tint')+P('M87 17V87L92 90M36 106L87 87')+
   P('M14 123L30 117M98 92L141 76','rule')
 const lever=R(46,33,8,18,3,'tint')+C(50,38,2.3)+P('M50 38L45 41H31','bold')+C(50,46.5,1.4,'ink')
 const leaf=G('translate(36 36)',G('matrix(.64 .2 0 1 0 0)',P('M0 0L4 -2H64V73L60 75H0Z','side')+
   R(0,0,60,75,0)+P('M60 0L64 -2')+lever,'door-leaf'))
 const hinges=P('M36 44v9M36 92v9','bold')
 const reader=panel(113,43,23,31,4,R(4,5,15,3,1,'ink')+M(tick(11.5,18,.82),'admit')+pins(8,26,3,3.5,.85),-1,3)
 return G('translate(2 1) scale(.97)',frame+reader+leaf+hinges)
}
function rover(){
 const tire=(x: number,y: number)=>G('translate('+x+' '+y+')',G('translate(7 -4)',E(0,0,11,14,'side'))+P('M-6 -12L3 -17Q13 -18 17 -6L11 6Z','side')+E(0,0,11,14,'tint')+E(0,0,6,8)+E(0,0,2,3,'ink')+run(4,i=>P('M'+(2+i*3)+' '+(-14+i*2)+'l4 -2','fine')))
 return tire(78,72)+tire(121,84)+slab(79,47,58,54,16,R(7,6,44,40,3,'tint'))+
 plane(30,72,R(9,1,37,12,1,'paper')+lines(13,5,[27,27],4,'rule'))+tire(36,83)+tire(79,103)+
 plane(85,48,R(0,0,7,20,1,'side'))+drum(70,58,18,8,6)+drum(70,51,14,6,6)+E(70,51,7,3,'tint')+
 panel(78,22,37,18,8,C(8,9,4,'side')+C(8,9,1.5,'blue')+C(29,9,4,'side')+C(29,9,1.5,'blue')+R(15,7,7,4,1,'ink'),1,4)+
 wifi(53,34,1.1)+P('M101 93l21 -10','signal')+P('M99 99l16 -8','rule')
}
function navigation(){
 const tile=slab(79,42,72,66,4,run(5,i=>P('M'+(12+i*12)+' 0v66M0 '+(11+i*11)+'h72','grid'))+P('M7 52H29V37H46V15H55V9','route')+C(7,52,3.7,'blue'))
 const wall=(x: number,y: number,w: number,d: number)=>slab(x,y,w,d,10,'',.6)
 return tile+wall(78,32,40,4)+wall(78,32,4,33)+wall(68,49,17,4)+wall(85,50,4,15)+wall(122,60,4,19)+wall(74,75,22,4)+wall(48,70,4,14)+
 P('M37 58a14 7 0 0 0 17 10M32 55a20 11 0 0 0 21 17','rule')+drum(39,62,6,3,4)+
 M(G('translate(120 42)',P('M0 26C-3 20 -15 8 -15 -2A15 15 0 1 1 15 -2C15 8 3 20 0 26Z','paper')+C(0,-2,6,'blue')),'float')
}

function kernel(){
 const stand=slab(82,70,51,34,7,R(7,3,33,16,2,'tint'))
 const caseBody=panel(43,20,69,53,17,R(5,5,59,40,4,'tint')+R(9,9,51,32,3)+P('M16 17l8 5 -8 5','bold')+M(P('M29 28h12','bold'),'cursor')+pins(54,49,3,4,1),1,6)
 const vents=plane(107,49,run(4,i=>P('M'+(3+i*4)+' 6v21','fine')),-1)
 return stand+caseBody+vents+slab(44,73,70,22,4,run(3,j=>run(j===2?3:10,i=>R(4+i*6.3,3+j*5.8,4.3,3.3,.6,'tint')))+R(23,14.6,29,3.3,.5,'side')+R(54,14.6,11,3.3,.5,'tint'))
}
function convert(){
 const a=panel(24,40,61,37,2,R(0,6,61,6,0,'ink')+R(6,17,10,11,1,'tint')+run(11,i=>P('M'+(21+3*i)+' 18v'+(i%3?11:13),i%3?'fine':'signal')),-1,4)
 const b=panel(81,74,57,38,3,R(5,5,47,27,1)+R(5,5,47,7,1,'tint')+P('M5 18H52M5 25H52M20 5V32M36 5V32','fine'),-1,4)
 return a+b+M(P('M89 23Q119 22 122 43M113 38L122 44L129 36','bold'),'right')+M(P('M68 102Q40 104 39 85M32 92L39 84L47 90','signal'),'left')
}
function mudflat(){
 // Tide gauge, controller and beacon on the tidal flat.
 const sea=run(3,j=>M(P('M'+(j===1?19:10)+' '+(94+j*10)+'q8 -6 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0','signal'),'tide'))
 const gauge=panel(28,47,13,58,3,run(8,j=>P('M1 '+(5+j*6)+'h'+(j%2?5:9),'fine')),1,1)
 const pole=panel(88,52,10,54,5,lines(3,36,[4,4],5,'fine'),1,1)
 const beacon=G('translate(94 31)',P('M-11 0V-10A11 11 0 0 1 11 -10V0Z','side')+
    M(P('M-7 -2V-10A7 7 0 0 1 7 -10V-2Z','blue'),'beacon')+
    drum(0,0,14,4,5)+M(P('M-19 -17l-8 -5M-20 -8h-10M19 -17l8 -5M20 -8h10M0 -25v-4','signal'),'rays'))
 const display=panel(61,51,67,34,6,R(4,5,59,24,2,'tint')+
    P('M10 23L18 10L26 23Z','paper')+P('M18 15v3','signal')+C(18,21,.9,'ink')+
    P('M32 13v8m4 -8h5v4h-5v4h5m6 -8h5v8h-5zM55 13h5v8h-5z','fine')+C(44,15,.75,'ink')+C(44,19,.75,'ink'),-1,3)
 return sea+gauge+pole+beacon+display
}
function packets(){
 // Two hosts exchange a segmented packet above a capture list.
 const client=panel(14,13,29,21,3,R(4,4,21,13,1,'tint')+P('M8 8l4 2.5 -4 2.5m7 0h5','fine'),1,2)
   +slab(14,34,29,9,2,P('M6 4H23','rule'),1)
 const server=panel(117,23,29,31,8,run(3,j=>R(3,3+j*9,23,7,1,'tint')+C(7,6.5+j*9,1.3,'blue')+P('M13 '+(6.5+j*9)+'h9','fine')),-1,3)
 const traffic=P('M47 25H105l-5 -5M105 36H47l5 5','rule')+
   M(R(58,20,30,10,2)+R(58,20,8,10,1,'side')+P('M72 20v10M76 25h8','fine'),'tx')+
   M(R(74,32,16,8,1.5,'tint')+P('M80 32v8'),'rx')
 const capture=G('matrix(.96 .21 0 1 16 49)',rim(90,53,4,4,-4)+R(0,0,90,53,4)+
   P('M0 11H90')+pins(6,5.5,3,4,1.1)+P('M25 5.5h19','rule')+
   M(R(3,26,83,11,1,'side'),'selected-packet')+
   run(3,j=>G('translate(0 '+(20+j*11)+')',C(9,0,2,j===1?'blue':'ink')+
   P(j===1?'M16 0H36l-3 -3M36 0l-3 3':'M36 0H16l3 -3M16 0l3 3','rule')+
   R(41,-3,8,6,1,'tint')+R(49,-3,7,6,0,'side')+R(56,-3,22-j*3,6,1))))
 // The leading 45 00 bytes identify a typical IPv4 header, not a voltage trace.
 const bytes=P('M-15 -10v5h5m-1 -5v9M-3 -10h-5v4h5v5h-5M3 -10h5v9H3zM11 -10h5v9h-5z','fine')
 const lens=G('translate(103 76)',P('M12 19L33 40Q39 45 43 38Q45 35 42 32L20 12Z','side')+C(0,0,25,'side')+C(0,0,21)+bytes+
   R(-15,4,8,7,1,'side')+R(-7,4,7,7,0,'tint')+R(0,4,15,7,1)+M(P('M3 7.5h9','signal'),'payload'))
 return traffic+G('translate(0 -4)',client)+server+capture+M(lens,'inspect')
}
function pixels(){
 const photo=panel(25,37,65,64,3,R(6,6,53,46,1,'tint')+C(20,19,6)+P('M6 45L23 29L32 37L44 23L59 40V52H6Z','paper')+P('M18 51L32 37','rule')+P('M7 58h20','rule'),-1,4)
 const blocks=plane(80,70,run(6,j=>run(6,i=>{if([[0,2,5],[0,1,3],[2,5],[0,3],[1,4],[2,4]][j].includes(i))return '';return M(R(i*8,j*8,6,6,.4,(i+j)%3===0?'paper':(i+j)%3===1?'blue':'side'),'pixel t'+(i+j)%3)})),-1)
 return photo+blocks+plane(90,43,R(0,0,6,6,.5,'blue')+R(12,-7,7,7,.5,'side')+R(19,6,6,6,.5,'paper')+R(-8,10,5,5,.5,'tint'),-1)
}
function cloud(){
 const cloudPath=P('M-29 14C-50 14 -52 -14 -32 -16C-33 -39 1 -48 10 -26C24 -34 39 -22 36 -10C55 -8 52 14 35 14Z','paper')
 return P('M80 58V84M49 63V73L35 81M111 63V73L126 81','dashed')+
 G('translate(78 52)',G('translate(3 -4)',cloudPath)+cloudPath+P('M-27 -4H27','rule')+run(3,i=>M(C(-22+i*22,-4,4.2,i===2?'paper':'tint')+C(-22+i*22,-4,1.7,'ink'),'hop h'+i)))+
 M(C(49,72,2.4,'blue')+C(80,77,2.4,'blue')+C(111,72,2.4,'blue'),'travel')+
 slab(39,81,17,17,6,C(8.5,8.5,3.3,'tint'))+slab(121,81,17,17,6,C(8.5,8.5,3.3,'tint'))+
 slab(80,88,23,22,7,C(11,11,4,'blue'))+P('M53 93L64 99M96 99L107 93','rule')
}

// Only the local drawing functions above supply SVG markup. No project or user text is parsed.
export const artwork = {
  chatbot: chatbot(), firmware: ota(), contactless: nfc(), kiosk: kiosk(),
  'face-reader': face(), 'finger-reader': finger(), controller: controller(),
  rover: rover(), navigation: navigation(), kernel: kernel(), mudflat: mudflat(), uid: convert(),
  packets: packets(), pixels: pixels(), cloud: cloud(),
} as const;

export type DrawingName = keyof typeof artwork;
