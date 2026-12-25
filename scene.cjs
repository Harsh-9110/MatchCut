// Original artwork for Matchcut. Run with Node after installing the two build-only tools.
const {Resvg} = require('@resvg/resvg-js')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const fs = require('node:fs')
const ffmpeg = process.env.FFMPEG || require.resolve('@ffmpeg-installer/win32-x64/ffmpeg.exe')
const render = body => new Resvg(`<svg width="1600" height="900" xmlns="http://www.w3.org/2000/svg">${body}</svg>`).render()
let seed = 24
const rand = () => (seed = seed * 16807 % 2147483647)/2147483647
const many = (n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const grad = (id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
const path = (d,c,o=1)=>`<path d="${d}" fill="${c.startsWith('$')?'url(#'+c.slice(1)+')':'#'+c}" opacity="${o}"/>`
const group = (x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const rect = (x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#${c}"/>`
const dot = (x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#${c}"/>`
function tree(x,y,h,c) {
 return group(x,y,h/100,rect(-1, -97,2,97,c)+many(19,i=>{
  let a=i*.68+1,t=-100+i*4.4
  return path(`M0 ${t} l${-a*rand()*.6-a} ${10+rand()*4} l${a*.6} -2 L0 ${t+13} l${a*1.3} 2 L${a*.7} ${t+10} L${a*1.2} ${t+12} Z`,c)
 }))
}
const sky=grad('sky','14739b','52b5cc','ffc484')+grad('lake','4c939e','70cbc4','236980')+grad('rock','395477','36798a','efab78')+
 path('M0 0H1600V580H0Z','$sky')+dot(1170,210,110,'fff1b9')+
 many(37,()=>{let x=rand()*1600,y=rand()*320;return path(`M${x} ${y}l${rand()*400} -6l-92 5z`,'ffdfb1',.38)})+
 [[15,194,1.5],[260,224,.68],[1344,154,1.1],[833,296,1.25],[680,144,.38]].map(([x,y,s])=>group(x,y,s,path('M-230 0L-90 -6Q-78 -23 -44 -20 Q-20 -67 15 -55 Q44 -116 102 -46 Q140 -47 155 -21 Q204 -20 214 -10 L310 -7L260 -3Z','ffecd2')+path('M-90 -6Q-63 -15 -26 -13Q10 -52 60 -32 Q120 -30 118 -12L208 -6Z','ffceaa'))).join('')
const mountains=path('M0 278L190 375 338 310 406 341 516 265 639 333 860 220 945 311 1000 262 1120 375 1250 275 1380 337 1600 190V515H0Z','749ea8')+
 path('M0 256L122 303 289 177 345 235 381 212 442 271 555 126 593 147 652 82 702 150 739 144 810 232 857 209 979 319 1044 311 1180 430 1426 232 1600 360 V551H0Z','$rock')+
 path('M100 320L289 177 345 235 381 212 442 271 555 126 593 147 652 82 702 150 739 144 810 232 857 209 979 319 1044 311 1130 394 1032 330 973 339 884 278 907 313 851 271 869 289 805 250 823 290 781 256 801 318 695 201 739 292 686 242 648 142 606 236 587 224 523 301 555 219 509 250 549 164 443 296 404 267 354 329 373 251 342 287 284 203 209 292 225 253Z','fff2cd')+
 path('M652 82L639 144 623 149 579 215 590 184 501 283 554 250 500 333 460 347 397 417 447 319 490 261 446 300 555 126 534 187 592 147Z M659 108L689 188 662 163 641 193Z M739 144L771 236 721 185 701 149Z M289 177L253 257 213 283 235 245Z M857 209L847 249 874 273 804 240Z','b7d2d5')+
 path('M640 236L607 282 602 263 520 353 620 292 587 342 689 286 667 312 754 373 633 323 542 396 422 422Z M292 230L322 313 302 286 269 317 279 263 186 357Z','94b6be',.6)+
 path('M0 276L271 355 376 323 538 413 738 351 886 404 903 397 1011 426 1181 343 1210 352 1408 219 1600 304V520H0Z','467a89')+
 path('M0 242L164 302 378 401 566 433 799 501H0Z M777 499L1057 443 1250 363 1312 353 1600 202V530Z','25596b')+
 path('M0 492H1600V713H0Z','$lake')+
 path('M0 493H846L633 532 477 548 386 595 0 642Z M858 493H1600V635L1200 537Z','1d5b70',.5)+
 many(410,()=>{let x=rand()*1600,y=494+rand()*190;return path(`M${x} ${y}l${rand()*150} -1l-25 ${rand()*4}z`, Math.abs(x-1130)<rand()*170?'ffdc93':rand()>.55?'b1f3db':'184f60',.6)})+
 path('M0 384L391 467 675 504H0Z M939 513L1215 472 1600 288V507Z','133e4e')+
 many(240,()=>{let x=rand()*1600;return x<626?tree(x,500,rand()*(660-x)*.21+8,'133e4e'):x>990?tree(x,497,rand()*(x-980)*.44+4,'133e4e'):''})+
 many(48,()=>{let x=rand()*388;return tree(x,675,rand()*(440-x)*1.05+80,'0d3742')})+
 many(18,()=>{let x=1410+rand()*190;return tree(x,690,rand()*(x-1410)*2+180,'0d3742')})+
 tree(52,729,768,'082938')+tree(166,668,544,'082938')+tree(1511,716,666,'082938')+tree(1589,687,812,'082938')+
 path('M0 622L504 681 1054 676 1600 608V790H0Z','142d34')+
 many(440,()=>{let x=rand()*1600;return path(`M${x} 698l-8 -${rand()*69}l21 68Z`,rand()>.7?'c5803c':'88572d')})+
 many(14,i=>rect(124*i,628,18,75,'432e2c')+rect(124*i,628,7,75,'c79765'))+rect(0,628,1600,19,'895a47')+rect(0,628,1600,4,'ffca81')+rect(0,643,1600,7,'332d34')+
 rect(0,694,1600,210,'393542')+rect(0,695,1600,13,'99725d')+rect(0,715,1600,5,'ffd296')+
 many(800,()=>rect(rand()*1600,726+rand()*194,rand()*9,1,'685359'))+
 path('M0 811H1600V823H0ZM0 831H1600V837H0Z','f8aa48')+
 path('M0 750L408 900H0Z M1600 718L989 900H1600Z M1290 900L1600 782V768Z','102433',.82)
const sign = (b)=>group(1320,478,1,rect(-6,0,13,226,'282832')+rect(-6,0,4,226,'ffffcb')+path('M-80 0L0 -80 80 0 0 80Z','242331')+path('M-73 0L0 -73 73 0 0 73Z','ffb829')+(b?path('M-29 -36L8 0 -29 36H3L39 0 3 -36Z','161f28'):path('M29 -36L-8 0 29 36H-3L-39 0 -3 -36Z','161f28')))
const wheel = (x,rot)=>group(x,704,1,dot(0,0,75,'101722')+dot(0,0,57,'232631')+dot(0,0,49,'ffc68a')+dot(0,0,44,'554240')+dot(0,0,38,'151f2a')+many(10,i=>`<g transform="rotate(${36*i+rot})">${rect(-4,14,8,29,'d19c69')}</g>`)+dot(0,0,21,'f8c18c')+dot(0,0,15,'614644')+dot(0,0,9,'252a31'))
const car=(x,b)=>group(x,0,1,`<ellipse cx="776" cy="756" rx="528" ry="24" fill="#0c1722"/>`+
 path('M320 704L323 596 1100 605 1198 657 1182 715 1141 728 350 728Z','0a1b24')+
 wheel(493,x)+wheel(1050,x)+
 grad('paint','ffbc31','ff781b','f54c11','ae2919')+
 path('M294 611L317 588 458 566 615 486 Q650 465 833 477 Q871 480 1003 570 Q1118 578 1189 604 L1216 651 1201 709 1135 715 Q1122 619 1050 619 Q976 619 963 723 H580 Q568 616 493 618 Q417 622 408 707 L312 696Z','$paint')+
 path('M305 603L473 566 615 486 Q650 465 833 477 Q875 483 1003 570L1103 580 972 576 854 495 643 491 505 570Z','ffdf84')+
 path('M512 569L636 496Q670 479 824 489 Q858 488 977 572Z','181f28')+
 path('M545 563L647 501 671 499 647 563Z M691 498L813 496 897 561H668Z M839 496L866 505 952 565 923 564Z','38707a')+
 path('M540 563L640 535 654 521 640 563Z M673 559L750 514 803 513 861 560Z M841 497L894 557 871 551Z','20414d')+
 path('M690 498H744L687 563H670Z M758 498H778L715 564H702Z M558 561L646 502H655Z','9dcebf',.58)+
 path('M712 562L720 529 Q731 517 743 529 L752 559 828 563 854 543 863 546 853 564Z','142732')+
 path('M320 594L480 580L1000 584L1164 602L899 590L459 591Z M298 611L481 602L638 607Z','ffcf64')+
 path('M302 652L417 644 402 691 311 680Z M569 653H971L960 706H583Z M1130 651H1215L1208 690H1136Z','a02d21')+
 path('M580 692H959V707H580Z M584 714H958V725H584Z M303 671L400 677V692L310 683Z M1136 684H1214L1212 706H1136Z','25212b')+
 path('M420 637Q490 555 562 635Q493 577 420 637Z M976 638Q1044 555 1122 633 Q1052 579 976 638Z','ffc658')+
 path('M659 578L646 650 661 689H903L918 603 908 579 914 602 898 686H664L649 647Z','8e2d1a')+
 rect(675,597,42,8,'502823',4)+rect(675,597,40,3,'ffe78e')+rect(886,551,40,20,'151f29',10)+
 rect(288,618,56,27,'361d29',4)+rect(291,621,46,12,'ef321b')+rect(281,661,107,19,'221f2c',5)+rect(283,662,106,6,'ffdf9c',3)+
 rect(1154,612,46,29,'292231',8)+rect(1163,615,35,22,'fff4c7',7)+rect(1148,653,81,22,'191f27',5)+rect(1149,653,80,6,'ffe09e',4)+
 rect(300,573,118,11,'1c2430')+rect(335,578,11,16,'432b2f')+
 rect(582,458,264,9,'162733')+rect(652,461,9,19,'172637')+rect(807,461,9,19,'172637')+
 (b?'':rect(611,401,186,57,'57272a',8)+rect(612,403,183,48,'c04924',8)+rect(624,396,160,12,'f58538',5)+rect(640,396,12,62,'30202a')+rect(757,396,12,62,'30202a')+rect(686,421,36,12,'321e25',4)))
const bg=sky+mountains
function frame(b,t){
 const offset=b?Math.max(t-.26,0)**2*2460: -(Math.max(.74-t,0)**2)*2460
 return render(bg+sign(b)+car(offset,b)+group(192+t*930+(b?480:0),140+18*Math.sin(6*t),1,
 many(3,i=>group(i*56,-i*21,1-i*.12,path('M-30 -7Q-15 -11 0 2 Q11 -13 30 -10 Q13 -8 0 10 Q-18 -6 -30 -7','143446')))))
}
async function make(b){
 const name=b?'take-b':'take-a'
 fs.writeFileSync(name+'.png',frame(b,b?0:1).asPng())
 const stream=spawn(ffmpeg,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s:v','1600x900','-r','24','-i','-','-vf','noise=alls=4:allf=u,format=yuv420p','-crf','15','-movflags','+faststart',name+'.mp4'],{stdio:['pipe','inherit','inherit']})
 for(let i=0;i<96;i++) if(!stream.stdin.write(frame(b,i/95).pixels)) await once(stream.stdin,'drain')
 stream.stdin.end()
 if((await once(stream,'close'))[0])throw Error('Encoding failed')
}
make(false).then(()=>make(true))


