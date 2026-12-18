// Painter in design coordinates. Cache detailed layers at the viewport resolution.
function painter(g){
  const line=(c,w,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const poly=(c,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=c;g.fill()};
  const box=(c,x,y,w,h,r=0)=>{g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}};
  const oval=(c,x,y,a,b=a,theta=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),theta,0,Math.PI*2);g.fill()};
  function ramp(x,y,u,v,...colors){const r=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>r.addColorStop(i/(colors.length-1),c));return r}
  function haze(c,x,y,a,b=a,k=1){
    g.save();g.translate(x,y);g.scale(a,b);g.globalCompositeOperation='lighter';g.globalAlpha*=k;
    const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,c);r.addColorStop(.21,c+'7f');r.addColorStop(.53,c+'29');r.addColorStop(1,c+'00');
    box(r,-1,-1,2,2);g.restore();
  }
  return {line,poly,box,oval,ramp,haze};
}
function seedRand(start){return ()=>((start=(Math.imul(start,1664525)+1013904223)>>>0)/4294967296);}
function sheet(w,h,func){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');g.scale(h/1000,h/1000);func(g,1000*w/h);return cv;
}
const tau=Math.PI*2, {sin,cos,atan2,abs,floor,exp,pow,min,max,sqrt}=Math;
const wrap=(x,size)=>((x%size)+size)%size;


// The receiver measures 1180 by 596 in its own coordinate system.
function makeArt(){
  let scenery,front,z,top,X;
  const rand=seedRand(7077);
  const dust=Array.from({length:166},()=>[rand(),rand(),rand()*6,rand()]);
  function room(g,W){
    const {ramp,poly,box,oval,haze,line}=painter(g), r=seedRand(7439);
    box(ramp(0,0,0,726,'#030d23','#13264b','#40536c','#cf7054'),0,0,W,1000);
    haze('#6dc4d4',W*.29,319,506,298,.36);
    for(let i=0;i<351;i++){
      let x=r()*W,y=430*r(),a=1+r()*3;
      oval('#a7e7ecaf',x,y,a);
      if(i%16===0){line('#bae4ff84',1.8,x-10,y,x+10,y);line('#cdeeff8a',1.8,x,y-10,x,y+10)}
    }
    for(let j=0;j<4;j++){
      let pts=[0,815]
      for(let x=0;x<=W+20;x+=17){
        let b=330+88*j+78*sin(x*.007+j)+24*sin(.019*x+j)+r()*17;
        pts.push(x,b);
        if(j>=2){
          for(let q=0;q<4;q++){
            let h=r()*114+20;
            poly('#0b162a',x-18,b+16,x,b-h,x+18,b+16)
          }
        }
      }
      poly(['#233d53b2','#122437','#0c1b2a','#070e1c'][j],...pts,W,815);
    }
    // Steel lattice radio mast on a ridge.
    const u=W*.14;
    for(let sign of [-1,1]){
      line('#07101d',8,u,146,u+sign*56,647);
      line('#122133',3,u,201,u+sign*215,619);
      line('#122133',3,u,260,u+sign*322,593);
      for(let i=0;i<9;i++)line('#0d182c',5,u+sign*i*5.7,152+i*53,u-sign*(i+1)*5.7,205+i*53);
    }
    line('#0e1d2e',6,u,106,u,157);
    line('#0e1d2e',10,u-26,217,u+26,217);
    // Slatted wall and weathered wooden counter.
    box('#070d18',W*.785,0,W*.215,820);
    for(let x=W*.79;x<W;x+=90){
      box('#170f1a',x,0,76,804);box('#331c1e',x+71,0,4,830);
    }
    box(ramp(0,731,0,1000,'#723224','#422021','#1b121a'),0,730,W,275);
    line('#c56932',8,0,734,W,734);
    for(let i=0;i<348;i++){
      const x=r()*W,y=741+r()*266;
      line(i%4?'#0b101d52':'#cb643958',r()*4,x,y,x+W*.19*r(),y+r()*6);
    }
    for(let i=-3;i<=3;i++)line('#0f1114ba',6,W/2+i*333,730,W/2+i*434,1000);
    haze('#e27c37',W*.88,693,515,542,.71);
    // On the right, an old reading lamp with a pleated shade.
    let lx=W*.914;
    oval('#16131a',lx,761,168,22);
    oval('#57352c',lx,746,107,23);oval('#d18638',lx,739,89,15);
    oval('#4e2521',lx,732,75,17);
    box(ramp(lx-18,0,lx+18,0,'#241921','#e79a4a','#613423','#1d1a21'),lx-18,277,36,461);
    for(let j=0;j<4;j++)oval('#945028',lx,404+j*16,29-j*3,9);
    line('#eea956',3,lx+62,312,lx+62,519);oval('#ffca64',lx+62,525,6,14);
    poly(ramp(0,175,0,395,'#54261f','#bb5127','#fd9e3b','#ffbf64'),lx-103,140,lx+103,140,lx+198,379,lx-198,379);
    for(let i=-8;i<=8;i++)line('#4a1a207a',5,lx+12.9*i,139,lx+24.45*i,374);
    oval('#522621',lx,140,105,13);
    oval('#fff09b',lx,378,196,22);oval('#fff6dc',lx,381,65,19);
    haze('#ffa333',lx,382,341,432,.6);
    // At left a stack of cloth-bound signal logs.
    if(W>1380) for(let j=0;j<3;j++){
      const y=794-j*68,x=W*.079-38+j*22,w=371-j*28;
      box(['#6a3325','#123635','#442b27'][j],x-154,y,w,63,12);
      box('#b88053',x-108,y+13,w-56,39);
      for(let k=0;k<3;k++)line('#73432a',3,x-108,y+18+k*11,x+w-164,y+18+k*11);
      box('#e39842',x-129,y+6,5,51);
    }
  }
  function body(g){
    const {ramp,poly,box,oval,haze,line}=painter(g),r=seedRand(1779);
    g.save();g.lineCap='round';
    // Telescopic aerial and its specular glint.
    line('#141624',18,785,18,1121,-261);line('#7894a2',7,788,12,1120,-261);
    line('#ffcc83',3,973,-145,1119,-265);oval('#b9d7da',1120,-263,12);
    line('#0d1122',12,1088,-235,1096,-224);
    box('#100b12',309,-35,549,84,37);box('#684124',332,-24,499,45,19);
    box('#1e1821',363,-9,440,37,15);
    oval('#150e18c9',603,622,687,60);
    for(let x of [102,930])box('#0a0a10',x,571,144,62,11);
    // Walnut, brass lip, black bakelite inset.
    box('#0d0b18',-13,3,1209,615,66);
    box(ramp(0,5,0,605,'#be6936','#582219','#a84621','#3b1920','#251117'),0,0,1180,598,62);
    g.save();g.clip();
    for(let i=0;i<512;i++){
      const x=r()*1200,y=r()*609;
      line(i%2?'#55201999':'#d175475c',1+r()*3,x,y,x-22+r()*121,y+r()*12);
    }
    g.restore();
    line('#f3b566',6,47,5,1135,5);
    box(ramp(170,0,500,600,'#ffe67c','#9b5227','#be7040','#ffe088'),28,26,1124,545,40);
    box('#351614',39,34,1103,528,33);
    box(ramp(0,43,0,571,'#42251c','#472321','#1e1720'),44,48,1092,511,32);
    // Illuminated glass dial.
    box('#141017',73,67,1036,184,18);
    box(ramp(84,0,1096,0,'#6d2b14','#e07b25','#a4471d','#e87a29','#712f18'),89,84,1002,146,12);
    box(ramp(0,90,0,215,'#24152096','#4d220e17','#fff18a53'),89,86,1002,139);
    for(let i=0;i<=100;i++){
      const x=116+i*9.47,b=i%10===0?35:i%5===0?23:11;
      line('#fff0a1',i%5===0?4:1.7,x,181,x,181-b);
      if(i%10===0){
        g.font='bold 33px Menlo,monospace';g.textAlign='center';g.fillStyle='#fff1ac';g.fillText(String(5+i/10),x,137);
      }
    }
    for(let i of [.10,.36,.63,.90]){
      const x=116+947*i;
      poly('#ffebb1',x,186,x-11,207,x+11,207);
    }
    line('#ffe379',4,102,181,1078,181);
    line('#bc5533',3,99,219,1078,219);
    haze('#ff9c30',138,153,130,101,.5);haze('#ff9c30',1037,153,127,99,.5);
    // Woven speaker grille and swept brass rails.
    box('#161019',72,272,554,256,25);
    box(ramp(77,0,615,0,'#783c26','#995632','#9b5124','#432323'),86,285,525,229,12);
    for(let x=92;x<613;x+=9)line('#231721af',4,x,292,x,511);
    for(let i=0;i<10;i++){
      box('#251418',86,285+i*23,524,14,6);
      box('#b37847',86,285+i*23,524,4);
    }
    box('#c49052',211,285,17,228,5);
    oval('#c88949',219,401,52);oval('#4c2020',219,401,42);
    for(let i=-2;i<=2;i++)line('#ffdc84',5,219+i*11,401-30+10*abs(i),219+i*11,431-10*abs(i));
    for(let x of [735,1004]){
      oval('#14111b',x,453,83);oval('#9f613d',x,449,80);
      oval(ramp(x-60,390,x+60,505,'#fff5a3','#e4a962','#7f4833','#55281e','#f5ba65'),x,441,76);
      oval('#24151a',x,439,62);oval('#66402b',x,438,47);
      oval(ramp(x-40,420,x+44,470,'#3a2729','#15111b'),x,438,41);
      for(let i=0;i<44;i++){const a=i*tau/44;
        line('#bc805b',2.5,x+53*cos(a),438+53*sin(a),x+61*cos(a),438+61*sin(a))}
    }
    box('#0b1016',660,268,424,80,22);box('#0c3036',672,280,400,55,11);
    for(let j=0;j<18;j++)line('#27756a',2,696+21*j,286,696+21*j,328);
    // Glass and brass return a warm rim from the reading lamp.
    line('#ffcd83',6,1172,54,1176,498);
    haze('#e47c32',1172,172,279,312,.33);
    g.restore();
  }
  return function paint(g,w,h,opts){
    const W=1000*w/h, t=opts.seconds, value=opts.amount;
    if(!scenery||scenery.width!==w||scenery.height!==h){
      z=min(W/1550,1.07);
      top=781-z*484;X=W/2-590*z;
      scenery=sheet(w,h,room);
      front=sheet(w,h,c=>{c.translate(X,top);c.scale(z,z);body(c)});
    }
    const {ramp,line,box,oval,haze,poly}=painter(g);
    g.drawImage(scenery,0,0);g.scale(h/1000,h/1000);
    haze('#ff411b',W*.14,106,46,47,.55+.4*sin(t*1.82));oval('#ff7f4f',W*.14,106,5);
    for(let i=0;i<4;i++){
      const x=(t*16+i*93)%(W+1000)-190;
      haze('#ffb863',x,466+18*i,20,16,.6);
    }
    const sweep=wrap(t*126,5160)-140;
    if(sweep<W) {
      const y=113+sweep*.048;
      oval('#fda56b',sweep,y,4);
      haze('#fa6d30',sweep,y,24,21,.5+.47*sin(7*t));
    }
    g.drawImage(front,0,0,W,1000);
    g.save();g.translate(X,top);g.scale(z,z);
    const values=[.10,.36,.63,.9],slot=values.reduce((a,b)=>abs(value-a)<abs(value-b)?a:b);
    const strength=max(0,1-abs(slot-value)/.106), beat=[.56,1.2,1.42,.34][values.indexOf(slot)];
    const x=116+947*value;
    haze('#ff8f2a',x,176,345,201,.27+strength*.26);
    box('#62101a',x-10,88,20,139,5);box('#ff3e20',x-6,88,11,136,4);
    line('#ffefb1',3,x+4,92,x+4,224);
    poly('#ffe094',x-16,84,x+16,84,x,112);
    // The ruled scale and the physical tuning knob agree with the native dial.
    for(let i=0;i<2;i++){
      const a=(i===1)?(-4.04+value*4.98):(opts.volume??.52)*4.94-4.34, p=i?1004:735;
      line('#ffdf88',9,p+cos(a)*20,438+sin(a)*20,p+cos(a)*59,438+sin(a)*59)
    }
    const trace=[];
    for(let i=0;i<121;i++){
      const a=i/120;const s=sin(11*a+5*t)*sin(26*a-3*t)*sin(47*a+t*beat)+.31*sin(10*a+tau*t*beat);
      trace.push(686+371*a,308+19*(.28+.69*strength)*s+(1-strength)*8*sin(t*24+12*i));
    }
    if(opts.power===false)g.globalAlpha=.12;
    line('#0bf2c3a1',10,...trace);line('#acffee',4,...trace);
    haze('#20e9ad',871,308,224,70,.22+strength*.19+.06*sin(t*beat*tau));
    g.globalAlpha=1;
    haze('#f48120',x,624,336,88,.2);
    g.restore();
    for(let [u,y,a,l] of dust){
      const x=wrap(u*W+t*(1+8*l)+5*sin(t*.39+a),W), py=wrap(y*1000-t*(2+7*l),1000);
      g.globalAlpha=(.28+.24*cos(t*.62+a))*(.18+.82*x/W);
      oval('#ffda93',x,py,1.3+l*3.7);
    }
    g.globalAlpha=1;
  }
}
