/* OCA Banner Studio • vector miniatures. The design grid spans ±100 units. */
(function () {
  'use strict';
  const geometry = new Map(), tau = Math.PI * 2;
  const path = d => {
    if (typeof d !== 'string') return d;
    if (!geometry.has(d)) geometry.set(d, new Path2D(d));
    return geometry.get(d);
  };
  function tint(a,b,f) {
    const u=parseInt(a.slice(1),16),v=parseInt(b.slice(1),16);
    return '#' + [16,8,0].map(k=>Math.round((u>>k&255)*(1-f)+(v>>k&255)*f).toString(16).padStart(2,'0')).join('');
  }
  function draw(c,id,p,t=0) {
    c.save();
    c.lineJoin='round'; c.lineCap='round';
    const A=p.accent, W=tint(p.light,'#ffffff',.72), B=tint(p.base,'#06070a',.84),
      D=tint(B,A,.18), M=tint(B,A,.47), G=tint(A,W,.52), L=tint(A,W,.86);
    function ramp(g,cols){
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v)); return g;
    }
    const lin=(x,y,u,v,...cols)=>ramp(c.createLinearGradient(x,y,u,v),cols);
    const rad=(x,y,r,...cols)=>ramp(c.createRadialGradient(x,y,0,x,y,r),cols);
    const alloy=(x,y,u,v)=>lin(x,y,u,v,M,A,L,W,A,M,D,A,W,G,M);
    const metal=alloy(-66,-58,65,56), rim=lin(-46,-64,58,70,W,A,M,D,A,L,A,M),
      enamel=lin(-51,-55,46,74,M,D,B,D,B), bright=lin(-52,-65,47,83,L,A,M,D,M,A);
    function shape(d,fill,stroke,w=1){
      d=path(d);
      if(fill){c.fillStyle=fill;c.fill(d);}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(d);}
    }
    const line=(d,s,w=1)=>shape(d,null,s,w);
    function oval(x,y,r,h,fill,stroke,w,rot=0){
      const o=new Path2D(); o.ellipse(x,y,r,h,rot,0,tau);shape(o,fill,stroke,w);return o;
    }
    const dot=(x,y,r,f,s,w)=>oval(x,y,r,r,f,s,w);
    function box(x,y,w,h,r,f,s,b){
      const d=new Path2D();
      r=Math.min(w/2,h/2,r);
      d.moveTo(x+r,y);d.arcTo(x+w,y,x+w,y+h,r);d.arcTo(x+w,y+h,x,y+h,r);d.arcTo(x,y+h,x,y,r);d.arcTo(x,y,x+w,y,r);d.closePath();
      shape(d,f,s,b);return d;
    }
    function group(x,y,angle,fn,sx=1,sy=1) {
      c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore();
    }
    function repeat(n,fn,phase=0){
      for(let i=0;i<n;i++)group(0,0,i*tau/n+phase,()=>fn(i));
    }
    function sheen(d,offset=0){
      const x=((t*.23+offset)%1)*360-180;
      if(Math.abs(x)>134)return;
      c.save();c.clip(path(d));c.fillStyle=lin(x-34,0,x+28,20,W+'00',W+'10',W+'54',W+'0d',W+'00');
      c.fillRect(-104,-104,208,208);c.restore();
    }
    function pearl(x,y,r){
      dot(x,y,r,rad(x-r*.32,y-r*.4,r*1.55,W,G,A,M,D),rim,.8);
      dot(x-r*.32,y-r*.38,r*.18,W);
    }
    function sparkle(x,y,phase=0){
      const k=.7+.32*Math.sin(t*3+phase);
      group(x,y,t*.24,()=>shape('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z',W),k,k);
    }
    switch(id){
    case 'watch':
      group(0,0,.19,()=>{
        const strap=alloy(-34,0,35,0);
        [-1,1].forEach(s=>group(0,0,s===1?0:Math.PI,()=>{
          for(let j=0;j<4;j++) {
            const y=-94+j*13,w=25+j*2;
            box(-w,y,2*w,12,3,strap,rim,.8);box(-12,y,24,12,2,lin(0,y,0,y+12,M,D,B,D),M,1);
            box(-8,y+1,16,1,.5,G);
          }
          shape('M-41 -42 L-35 -69 L35 -69 L41 -42Z',metal,A,1);
        }));
        box(59,-10,12,20,3,metal,G);
        for(let i=-6;i<=6;i+=3)box(63,i,7,1,.4,D);
        dot(0,0,65,metal,L,1);dot(0,0,60,B,D,1);dot(0,0,56,rad(-20,-30,90,D,B,D,B),rim,2);
        repeat(60,i=>line(i%5?'M0 -51V-48':'M0 -51V-42',i%5?M:L,i%5?1:3.3));
        dot(0,0,38,null,M,.7);
        group(0,23,0,()=>{
          dot(0,0,11,B,rim,1);repeat(12,()=>line('M0 -7V-9',A));
          group(0,0,t*1.3,()=>line('M0 2V-8',W,1.3));
        });
        group(0,0,-1.01+t*tau/43200,()=>shape('M-2 6 L-3 -23 L0 -33 L3 -23 L2 6Z',metal,L));
        group(0,0,.98+t*tau/3600,()=>shape('M-1 6 L-2 -34 L0 -45 L2 -34 L1 6Z',W,A));
        group(0,0,2.4+t*tau/60,()=>line('M0 12V-45',A,1.4));pearl(0,0,4);
        sheen(dot(0,0,58),.12);sparkle(-42,-47);
      }); break;
    case 'perfume': {
      box(-24,-88,48,29,6,metal,L,1.4);
      box(-20,-85,40,22,3,enamel,G);
      for(let i=-14;i<=14;i+=7)box(i,-83,2,18,.8,metal);
      box(-15,-60,30,17,2,alloy(-16,0,17,0),A);box(-23,-51,46,7,2,metal,L);
      const flacon='M-23 -45 Q-60 -34 -63 -20 L-59 66 Q-58 76 -48 76 H48 Q58 76 59 66 L63 -20 Q60 -34 23 -45Z';
      shape(flacon,metal,L,1.8);
      shape('M-23 -42 L-47 -19 L-59 -22 Z M23 -42 L47 -19 L59 -22 Z M-55 65 H55 L43 73 H-43Z',L);
      shape('M-22 -41 H22 L48 -20 L46 54 L35 66 H-35 L-46 54 L-48 -20 Z',enamel,G,1.5);
      shape('M-43 -8 Q-17 -13 1 -8 T43 -8 L41 54 L34 60 H-34 L-41 54Z',lin(0,-14,0,64,M,A,M,D,A),G);
      line('M-53 -14 L-51 49 M53 -14 L51 49',L,2.2);
      box(-30,-4,60,47,4,B,rim,2.5);
      shape('M0 1 Q21 20 0 28 Q-21 20 0 1Z',metal,A,1);
      line('M-16 35H16',G,1.5);sheen(flacon,.3);sparkle(48,-29);
      break;
    }
    case 'chair': {
      shape('M-63 40 L-76 63 L-68 64 L-46 43 M63 40 L76 63 L68 64 L46 43 M-48 38 L-57 76 L-49 76 L-34 40 M48 38 L57 76 L49 76 L34 40',metal,A,1.5);
      const back='M-58 25 L-69 -31 C-77 -90 77 -90 69 -31 L58 25Z';
      shape(back,bright,G,2.6);
      shape('M-48 21 L-57 -27 C-64 -77 64 -77 57 -27 L48 21Z',enamel,A,1.7);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        line('M22 -57 Q15 -17 22 17 M44 -46 Q36 -19 40 14',M,1.6);
        shape('M41 34 L50 -7 C51 -33 90 -34 88 -8 L82 30 Q80 44 66 44 H51Z',bright,G,2);
        line('M55 -7 C55 -24 84 -26 83 -7 L77 28 Q76 34 71 36',L,1.1);
      },s,1));
      line('M0 -59V9',M,1.2);
      box(-53,20,106,29,12,metal,G,1.5);
      box(-52,10,104,28,12,lin(0,9,0,39,G,A,M,D),G,1.6);
      line('M-47 21 Q0 16 47 21',L,1.5);sheen(back,.31);
      break;
    }
    case 'headphones':
      group(0,-4,-.14,()=>{
        line('M-73 26 L-74 -2 C-76 -104 76 -104 74 -2 L73 26',rim,14);
        line('M-73 26 L-74 -2 C-76 -104 76 -104 74 -2 L73 26',B,6);
        line('M-64 -44 C-33 -93 33 -93 64 -44',metal,16);
        line('M-62 -45 C-32 -88 32 -88 62 -45',G,2);
        [-1,1].forEach(s=>group(0,0,0,()=>{
          group(58,36,.27,()=>{
            box(2,-32,23,63,11,metal,L,2);
            box(-20,-39,28,78,13,enamel,rim,3);
            box(-16,-32,19,64,9,B,M,1.5);
            for(let i=-23;i<=23;i+=6)box(-12,i,7,2,1,M);
            line('M13 -19V23',D,3);
          });
          pearl(75,9,8);
        },s,1));
        for(let i=-2;i<=2;i++){
          const h=7+(19-Math.abs(i)*6)*(.58+.42*Math.sin(t*6+i*1.3));
          box(i*10-2.7,30-h,5.4,h*2,2.7,lin(0,5,0,55,W,A,M));
        }
      });break;
    case 'dumbbell':
      group(0,0,-.55,()=>{
        box(-92,-12,184,24,4,lin(0,-12,0,12,M,W,A,D,A),G,1.5);
        for(let i=-29;i<30;i+=5)group(i,0,.36,()=>line('M0 -10V10',D,1.7));
        [-1,1].forEach(s=>group(0,0,0,()=>{
          const plate=(x,w,h)=>{
            const r=box(x,-h,w,h*2,7,lin(0,-h,0,h,M,G,A,D,B,M,A),rim,2);
            box(x+4,-h+5,3,h*2-10,1.5,rim);
            box(x+w-6,-h+9,2,h*2-18,1,B);sheen(r,.31);
          };
          plate(38,23,55);plate(62,17,40);pearl(88,0,6);
        },s,1));sparkle(44,-50);
      });break;
    case 'wheel':
      dot(0,0,91,enamel,rim,2);
      group(0,0,t*.32,()=>{
        repeat(48,()=>line('M-2 -88L2 -82',M,2));
        dot(0,0,77,metal,G,1.4);dot(0,0,70,B,A,1.7);
        dot(0,0,53,enamel,M,2);
        repeat(24,()=>dot(0,-47,2,B,D,.7));
        repeat(5,()=>{
          shape('M-7 -16 L-18 -67 L-9 -69 L0 -40 L13 -68 L23 -66 L7 -16Z',alloy(-18,0,21,0),G,1.5);
          line('M-12 -63 L-1 -24 L16 -61',D,2);
        });
        dot(0,0,25,enamel,rim,2.5);repeat(5,()=>pearl(0,-18,3),.55);
        pearl(0,0,11);
      });sheen(dot(0,0,76),.22);break;
    case 'paw': {
      const pad='M0 -11 C22 -11 29 6 46 21 C78 49 58 86 21 73 Q0 65 -21 73 C-58 86 -78 49 -46 21 C-29 6 -22 -11 0 -11Z';
      shape(pad,bright,L,2.5);
      group(0,5,0,()=>shape(pad,enamel,A,1.6),.84,.85);
      shape('M0 52 C-42 28 -12 7 0 23 C12 7 42 28 0 52Z',metal,G,1.5);sheen(pad,.3);
      [-1,1].forEach(s=>{
        for(let j=0;j<2;j++) group(s*(24+41*j),-53+j*30,.19*s+j*.29*s,()=>{
          oval(0,0,18,28,rad(-6,-13,46,W,G,A,M,D),L,1.8);
          line('M-12 -6 Q-9 -22 0 -22',W,2.5);
        });
      });break;
    }
    case 'cube':
      // Transparent isometric layers, separated by a floating circuit core.
      for(let i=0;i<3;i++)group(0,42-37*i+(1-i)*4*Math.sin(t*1.9),0,()=>{
        shape('M-78 -5 L0 33 L78 -5 V7 L0 46 L-78 7Z',metal,G,1.6);
        shape('M0 33 L78 -5 V7 L0 46Z',D,A,1.5);
        const tile='M0 -44 L78 -5 L0 34 L-78 -5Z';
        shape(tile,i===2?bright:enamel,G,2);
        line('M-61 -5 L0 25 L61 -5',i===2?W:A,1.3);
        if(i===2){
          line('M-20 -13L-37 -5 L-20 4 M20 -13 L37 -5 L20 4 M-9 7 L9 -18',B,5);
          sheen(tile,.1);
        }
        for(let j=0;j<3;j++)dot(50+j*8,13-j*4,2.1,j===i?W:A);
      });break;
    case 'shirt': {
      const collar='M-23 -66 L-54 -53 L-86 -11 L-52 10 L-40 -5 L-44 74 Q0 81 44 74 L40 -5 L52 10 L86 -11 L54 -53 L23 -66 Z';
      shape(collar,bright,L,2);
      shape('M-25 -64 L-51 -53 L-40 -5 L-43 68 Q0 77 43 68 L40 -5 L51 -53 L25 -64Z',enamel,G,1.3);
      shape('M-24 -64 Q0 -78 24 -64 L0 -37Z',metal,G,1.3);
      shape('M-21 -63 Q0 -72 21 -63 L0 -42Z',D,A);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        shape('M0 -39 L23 -65 L35 -53 L23 -23 L8 -34 L2 -17Z',metal,G,1);
        line('M46 -28 L40 -5 L36 4 M32 41 L42 58',M,1.5);
        line('M55 3L80 -13',B,2);
      },s,1));
      line('M-4 -21V71 M4 -21V71',M,1.2);
      for(let j=0;j<5;j++)pearl(0,-18+j*18,2.4);
      shape('M14 -9 H33 V8 L24 14 L14 8Z',D,A,1.6);line('M14 -5H33',G,1.5);
      sheen(collar,.26);break;
    }
    case 'shoe':
      group(1,-2,.27,()=>{
        const body='M-80 17 Q-83 -7 -76 -32 Q-73 -41 -65 -37 Q-33 -13 -18 -46 Q-14 -53 -6 -48 L26 -20 Q49 0 77 2 Q94 3 93 23 Q26 57 -83 33Z';
        shape(body,enamel,G,2.2);
        shape('M-80 -13 Q-65 -20 -53 -6 L-36 17 L-80 14Z',metal,A,1.3);
        shape('M-81 19 Q-36 9 12 22 Q60 26 92 14 L93 26 Q35 57 -82 38 L-84 31Z',metal,G,1.8);
        shape('M-85 28 Q-35 22 9 35 Q57 39 92 22 L89 33 Q30 61 -80 45 Q-87 44 -85 28Z',D,A,1.7);
        line('M-74 36 L-41 37 M-30 38 L-20 40 M-9 42 Q26 48 52 41',G,2.7);
        shape('M-50 -26 Q-27 -17 -16 -46 L-7 -47 L26 -18 L41 -5 L31 8 L-18 -23 Q-36 -16 -50 -26Z',bright,G,1.3);
        for(let i=0;i<4;i++)group(-18+i*11,-29+8.5*i,0,()=>{
          dot(0,0,3.8,B,A);line('M0 0L12 -11',W,2.6);
        });
        shape('M-48 -10 L-30 3 L0 -5 L-33 14Z',metal,G,1);
        shape('M45 0 Q86 -2 89 13 L34 20Z',bright,A,1.3);
        line('M-75 -29 Q-58 -16 -48 -18 M-70 -4 L-61 8',L,2);
        sheen(body,.37);
      });break;
    case 'bottle': {
      const glass='M-24 -56 H24 V-44 C24 -34 51 -36 51 -13 V66 Q51 80 37 80 H-37 Q-51 80 -51 66 V-13 C-51 -36 -24 -34 -24 -44Z';
      shape(glass,lin(-52,0,52,0,M,D,M,D,D,B,D,M),G,2);
      box(-32,-85,64,28,5,alloy(-34,0,37,0),L,1.5);
      for(let k=-26;k<=26;k+=4)group(k,-80,0,()=>line('M0 0V17',D,1.6));
      box(-27,-56,54,9,2,metal,A);
      line('M-38 -19 Q-37 -25 -28 -29 M-41 -11 V61',L,3);
      box(-50,-6,100,65,2,bright,G,1.2);
      box(-42,0,84,52,2,enamel,G,1);
      dot(0,26,21,B,rim,1.4);
      shape('M-6 10 H6 V20 H16 V32 H6 V42 H-6 V32 H-16 V20 H-6Z',metal,L,1);
      line('M-32 71H32',A,1.5);
      sheen(glass,.18);break;
    }
    case 'vinyl': {
      dot(0,0,85,rad(-17,-31,125,D,B,D,B),rim,2.8);
      group(0,0,t*.73,()=>{
        for(let i=0;i<4;i++){
          for(let k=0;k<5;k++)dot(0,0,35+i*12+k*1.9,null,k===0?M:D,k===0?1.35:.85);
        }
        repeat(2,()=>{
          shape('M0 0L-49 -68 A84 84 0 0 1 -11 -83Z',lin(-51,-63,-12,-81,A+'00',G+'38',A+'6b',W+'2d',W+'00'));
          shape('M0 0L-25 -80 A84 84 0 0 1 -19 -82Z',W+'24');
        });
        dot(0,0,31,metal,G,1);dot(0,0,24,D,B,1.5);
        shape('M-19 -5 A20 20 0 0 1 19 -5Z',A);
        line('M-10 10H10 M-6 14H6',G,1.8);
      });
      pearl(0,0,4);
      group(62,-55,Math.sin(t*.52)*.05,()=>{
        line('M0 0L12 41L-17 84',B,12);line('M0 0L12 41L-17 84',rim,7);
        dot(0,0,12,metal,G,1.6);dot(0,0,6,D,A);
        group(-19,86,.52,()=>{box(-8,-11,16,24,3,metal,L,1.5);box(-5,0,10,9,1,B);});
      });break;
    }
    case 'tv': {
      c.scale(.975,.975);
      shape('M-11 38H11L17 58L43 62V69H-43V62L-17 58Z',metal,G,1.6);
      box(-87,-54,174,101,7,metal,L,1.5);box(-84,-51,168,95,5,B);
      const screen=box(-79,-47,158,83,3,lin(0,-44,0,34,B,D,M,G));
      c.save();c.clip(screen);
      const y=-13+3*Math.sin(t*.52);
      dot(31,y,29,rad(30,y,29,G+'97',A+'35',A+'00'));
      dot(31,y,14,lin(0,y-14,0,y+14,W,G,A));
      shape('M-80 9 L-52 -20 L-17 7 L8 -8 L40 14 L64 -4 L80 6 V41 H-80Z',bright,A);
      shape('M-81 -9 L-62 -1 L-43 -17 L-5 11 L16 4 L44 14 L80 -8 V41 H-81Z',enamel,G);
      shape('M-81 7 L-29 16 L0 23 L53 12 L81 18 V41 H-81Z',B,M,1);
      line('M-62 -1 L-43 -17 L-30 -8 M-13 13L9 17 M-24 23H21',A,1.5);
      c.restore();
      sheen(screen,.32);dot(0,40,1.8,L);break;
    }
    case 'jersey': {
      const kit='M-21 -77 Q0 -66 21 -77 L49 -66 L81 -28 L56 -5 L41 -19 L45 69 Q0 83 -45 69 L-41 -19 L-56 -5 L-81 -28 L-49 -66Z';
      shape(kit,bright,G,2);
      shape('M-22 -76 L-40 -23 L-35 66 Q0 76 35 66 L40 -23 L22 -76 L0 -59Z',enamel,G,1.7);
      shape('M-22 -76 Q0 -65 22 -76 Q19 -56 0 -49 Q-19 -56 -22 -76Z',metal,G);
      shape('M-16 -75 Q0 -68 16 -75 Q12 -62 0 -58 Q-12 -62 -16 -75Z',B,A);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        line('M48 -60L68 -34 M45 -55L64 -31',B,2.6);
        line('M48 -18L71 -37 M33 -13L28 55',A,2);
        line('M40 43L38 64L28 66',W,1.6);
      },s,1));
      // Athletic twin chevron emblem.
      shape('M-26 -21 L0 -7 L26 -21 V-6 L0 9 L-26 -6Z M-25 3L0 17L25 3V16L0 32L-25 16Z',metal,G);
      shape('M13 -43 H27 V-34 L20 -29 L13 -34Z',A,G,1);
      sheen(kit,.31);break;
    }
    case 'apple': {
      const fruit='M-1 -39 C-59 -65 -89 -15 -63 42 Q-40 92 -8 75 Q0 71 8 75 C63 105 112 -43 43 -46 Q22 -51 -1 -39Z';
      shape(fruit,rad(-34,-12,110,L,A,M,D,M),G,2.4);
      line('M-22 -32 Q0 -19 20 -32',D,4);
      line('M-19 -29 Q0 -18 15 -29',G,1.3);
      line('M0 -28 Q0 -61 -20 -77',M,8);
      line('M1 -29 Q2 -60 -19 -79',L,2);
      group(2,-55,.04*Math.sin(t*2),()=>{
        shape('M0 2 Q8 -41 50 -27 Q41 9 0 2Z',bright,G,1.8);
        line('M2 0 Q17 -17 40 -23 M21 -15 L21 -25 M21 -15 L34 -13',L,1.7);
      });
      line('M-55 -6 Q-55 -20 -42 -26',W,5);
      line('M-54 7 L-53 11',W,3);
      line('M50 38 Q40 64 25 64',A,2);
      sheen(fruit,.38);break;
    }
    case 'phone':
      group(0,0,.24,()=>{
        box(-49,-86,101,170,17,metal,G,1.6);
        box(-51,-88,99,171,17,B,L,1.7);
        box(-54,-34,3,24,1,metal,A);box(-54,-5,3,16,1,metal,A);
        box(52,-24,3,30,1,metal,A);
        const face=box(-46,-83,89,161,13,lin(-42,-79,38,67,M,D,B,D,M));
        c.save();c.clip(face);
        group(12,6,t*.14,()=>{
          oval(0,0,28,75,null,metal,12,-.57);
          oval(0,0,32,86,null,G,1.2,-.57);
          oval(-25,22,44,74,null,rim,16,.75);
          oval(-25,22,33,63,null,G,1.3,.75);
          oval(21,-26,79,33,null,A,1.4,.4);
        });
        c.restore();sheen(face,.29);
        box(-17,-78,31,8,4,B);dot(8,-74,1.7,M);
        box(-20,69,36,3,1.5,W);
      });break;
    case 'diamond': {
      const gem='M-87 -20 L-53 -56 H53 L87 -20 L0 76Z';
      shape(gem,bright,G,2);
      shape('M-30 -20 H30 L0 76Z',lin(-12,-19,10,72,L,A,M,D,A),G,1.4);
      shape('M-30 -20 L0 -56 L30 -20Z',metal,L,1.8);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        shape('M0 -56 L53 -56 L30 -20Z',lin(0,-56,46,-19,G,M,D),G,1.6);
        shape('M53 -56 L87 -20 H30Z',lin(30,-29,84,-14,L,A,D),L,1.4);
        shape('M30 -20 L87 -20 L0 76Z',lin(35,-25,54,28,D,M,A,G,M),G,1.5);
        shape('M30 -20 L56 -20 L0 76Z',lin(44,-20,0,76,A,M,B,G),G,1.1);
        line('M53 -56 L56 -20 M30 -20 H87',W,1.5);
      },s,1));
      line('M-87 -20H87',W,2.3);sheen(gem,.38);sparkle(53,-56);sparkle(-33,-19,3);
      break;
    }
    case 'bear': {
      [-1,1].forEach(s=>group(0,0,0,()=>{
        dot(43,-62,21,bright,G,1.7);dot(43,-62,13,D,A,1.4);
        oval(47,24,17,29,metal,G,1.6,-.62);
      },s,1));
      oval(0,34,41,48,bright,L,2);oval(0,44,27,30,enamel,A,1.6);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        oval(40,54,24,27,bright,G,1.6,.32);
        oval(40,55,15,18,D,A,1.8,.32);
        oval(40,60,8,7,A);[34,41,48].forEach(x=>dot(x,48,2.6,G));
      },s,1));
      shape('M0 14 Q-39 -8 -29 25 L-24 31 L0 20 L24 31 Q42 -9 0 14Z',metal,G,1.6);pearl(0,17,8);
      oval(0,-35,53,46,rad(-16,-63,83,L,A,M,D,A),G,2.2);
      oval(0,-17,24,16,lin(0,-32,0,-1,W,G,A),G,1.3);
      [-1,1].forEach(s=>group(0,0,0,()=>{
        const blink=Math.abs(Math.sin(t*.87+.66))<.075;
        oval(21,-41,6,blink?1:7,B,D);
        if(!blink)dot(20,-43,2.1,W);
        line('M0 -19 V-13 Q4 -8 9 -14',B,2);
      },s,1));
      oval(0,-23,8,5.7,B);dot(-2,-24,1.6,W);break;
    }
    }
    c.restore();
  }
  window.OCAMotifs=Object.freeze({draw});
})();
