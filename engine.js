/* Universal Store Engine Banner · Organic Chemistry Alpha · Canvas 2D */
(function (global) {
'use strict';
const TAU=Math.PI*2, {sin,cos,min,max,abs}=Math;
const list = rows => rows.split('|').map(v=>{ const [id,name]=v.split(':');return {id,name}; });
const animations=list('still:Bez ruchu|breathe:Oddech|float:Lewitacja|sway:Kołysanie|spin:Obrót|orbit:Mała orbita|swing:Wahadło|wave:Fala|blink:Puls światła|zoom:Przybliżenie|slide:Przepływ|tilt:Perspektywa');
const backdrops=list('ribbon:Wstęga OCA|silk:Jedwab|circuit:Obwody|rays:Smugi prędkości|aurora:Zorza|orbit:Orbity|grid:Siatka|sound:Dźwięk|arc:Łuki|chem:Struktury OCA|mist:Poświata|solid:Jednolity');
const fonts=list('sans:Grotesk|serif:Antykwa|italic:Kursywa|wide:Panorama|mono:Maszynowy|heavy:Plakatowy|narrow:Wąski|classic:Klasyczny');
const shapes=list('line:Linia|rule:Linia z diamentem|circle:Koło|ring:Okrąg|rect:Prostokąt|pill:Pastylka|diamond:Romb|star:Gwiazda|hex:Sześciokąt|cross:Krzyż|spark:Błysk');
const themes=[
['gold','Szampańskie złoto','0a0807','c17724','f6bf66','fff3d4'],
['rose','Płatki róży','1d0c17','b74773','ffa4b8','fff0eb'],
['clay','Terakota','18100e','ad542f','f5aa71','fff2de'],
['ice','Lodowiec','04101f','1475d9','62dcff','ebfaff'],
['volt','Limonka','0b110b','74a51f','c0fa4e','f4ffda'],
['ember','Żar','190709','ca2114','ff6947','fff3de'],
['mint','Laguna','051818','0a9681','66e5c4','fff4db'],
['iris','Irys','110e24','6b47cd','b697ff','f9f0ff'],
['linen','Len i brąz','191517','9c6a4b','e9c2a3','fff5e8'],
['cobalt','Kobalt','070e2c','274cdb','81acff','f7fbff'],
['aqua','Akwamaryn','03171d','007f98','55eddc','e1ffff'],
['vinyl','Nocne pasma','1d0a19','a31d62','ff699b','ffe9c3'],
['silver','Tytan','0e141b','516b8a','bdd3ea','f6fbff'],
['tangerine','Mandarynka','1d0e08','cd5011','ff9438','fff5da'],
['leaf','Szałwia','0a180f','4a8f3a','bbe783','fff4d8'],
['cyan','Ultrafiolet','090f21','3252a4','82efef','e5faff'],
['opal','Opal','071519','206968','ebc784','fff6e2'],
['berry','Jeżyna','1b0e24','9f4779','ffb088','fff5d5'],
['oca','OCA • Bursztyn','030303','cf6304','ffbd4d','fff7e6'],
['ruby','Rubin','170311','8d123f','f67880','ffeff0'],
['snow','Porcelana','f7f3ec','ccb085','855123','1e1820'],
['pearl','Perła','e4f2f4','86c0c6','16656b','092435'],
['noir','Grafit','090909','505050','dddddd','ffffff'],
['sea','Głębia oceanu','01121c','066693','34b4f1','ffecaf']
].map(([id,name,...c])=>{let [base,glow,accent,light]=c.map(s=>'#'+s);return {id,name,base,glow,accent,light}});
const profiles=[
['luxury-fashion','Moda luksusowa','watch','Zegarek','AUREL','ZEGARKI  /  GALANTERIA','silk','serif','breathe'],
['beauty-cosmetics','Uroda i kosmetyki','perfume','Perfumy','Roselle','PERFUMY  /  PIELĘGNACJA','aurora','italic','float'],
['home-interior','Dom i wnętrza','chair','Fotel','FORMA','MEBLE  /  OŚWIETLENIE','arc','serif','breathe'],
['electronics-technology','Elektronika i technologia','headphones','Słuchawki','PULSE','AUDIO  /  TECHNOLOGIA','sound','wide','float'],
['sport-fitness','Sport i fitness','dumbbell','Hantla','MOTION','TRENING  /  FITNESS','rays','heavy','sway'],
['automotive','Motoryzacja','wheel','Felga','TORQUE','CZĘŚCI  /  AKCESORIA','rays','wide','spin'],
['pet-shop','Sklep zoologiczny','paw','Łapka','Cztery łapy','KARMA  /  ZABAWKI','orbit','sans','swing'],
['digital-products','Produkty cyfrowe','cube','Kostka','PIXEL','KURSY  /  SZABLONY','grid','mono','tilt'],
['apparel-accessories','Odzież i akcesoria','shirt','Koszula','Atelier','ODZIEŻ  /  AKCESORIA','silk','italic','float'],
['footwear','Obuwie','shoe','But','CORSA','SNEAKERSY  /  OBUWIE','rays','heavy','wave'],
['pharmacy','Produkty farmaceutyczne','bottle','Butelka','VITRA','ASORTYMENT APTECZNY','circuit','sans','breathe'],
['books-music-film','Książki, płyty i filmy','vinyl','Płyta winylowa','Pasaż','KSIĄŻKI  /  MUZYKA  /  FILM','sound','serif','breathe'],
['av-appliances','RTV i AGD','tv','Telewizor','PANORAMA','RTV  /  AGD','grid','narrow','float'],
['sportswear','Odzież sportowa','jersey','Koszulka','SPRINT','ODZIEŻ SPORTOWA','rays','heavy','float'],
['groceries','Żywność','apple','Jabłko','Spiżarnia','OWOCE  /  MIODY  /  ZBOŻA','silk','serif','sway'],
['smartphones-accessories','Smartfony i akcesoria','phone','Telefon','NOVA','SMARTFONY  /  AKCESORIA','circuit','wide','tilt'],
['jewellery','Biżuteria','diamond','Brylant','ÉCLAT','BIŻUTERIA  /  ZŁOTO','orbit','serif','float'],
['kids-essentials','Artykuły dziecięce','bear','Miś','Przytulki','DLA NAJMŁODSZYCH','aurora','sans','swing']
].map(([id,name,motif,label,title,tag,backdrop,font,motion],i)=>({id,name,motif,label,title,tag,backdrop,font,motion,theme:themes[i].id}));
const motifs=profiles.map(p=>({id:p.motif,name:p.label})).concat({id:'atom',name:'Atom OCA'});
const layer = (type='text',props={}) => Object.assign({
 type,text:type==='button'?'Zobacz kolekcję':type==='text'?'Nowy tekst':'',src:'',motif:'atom',shape:'circle',x:50,y:50,
 size:({text:15,button:13,motif:72,shape:25,image:42})[type]||20,width:type==='button'?23:65,angle:0,opacity:1,
 visible:true,locked:false,font:'sans',weight:600,spacing:.03,color:type==='text'?'light':'accent',animation:'still',rate:1,depth:1
},props);
function preset(id) {
 const p=profiles.find(x=>x.id===id)||profiles[0],blank=id==='custom',oca=id==='oca';
 const {id:theme,base,glow,accent,light}=themes.find(x=>x.id===(oca?'oca':p.theme));
 const d={version:1,profile:blank||oca?id:p.id,width:1600,height:600,theme,base,glow,accent,light,
   backdrop:blank?'solid':oca?'chem':p.backdrop,density:42,speed:1,brightness:1,sweep:!blank,particles:!blank,rings:!blank,parallax:!blank,link:'',
   alt:blank?'':oca?'Organic Chemistry Alpha':p.title+' · '+p.name,layers:[]};
 if(blank)return d;
 const main=layer('motif',{motif:oca?'atom':p.motif,x:22.3,size:78,width:36,animation:oca?'breathe':p.motion,rate:p.motion==='spin'?.48:1});
 const type=(text,y,size,font,weight,spacing,extra={})=>layer('text',{text,x:65,y,size,font,weight,spacing,width:53,color:'metal',animation:'breathe',depth:.45,...extra});
 const label=(title,y,w)=>type(title,y,5.2,'sans',600,.22,{width:w,color:'accent',animation:'still'});
 if(oca){
  d.layers=[main,type('ORGANIC',39,15,'wide',800,.20),type('CHEMISTRY',56,13.7,'wide',800,.13),label('ALPHA',73,27)];
  [48,82].forEach(x=>d.layers.push(layer('shape',{x,y:73,size:1,width:13,shape:'line'})));
 }else{
  const modern=['heavy','wide','narrow','mono'].includes(p.font),classic=['serif','italic'].includes(p.font);
  d.layers=[main,type(p.title,44,classic?26:21,p.font,classic?400:modern?900:600,classic&&p.title===p.title.toUpperCase()?.085:modern?.035:.005),
    layer('shape',{x:65,y:61.5,size:2.4,width:modern?38:29,shape:'rule',color:'accent',depth:.5}),
    label(p.tag,71,47)];
 }
 return d;
}
const num=(v,a,b,def)=>Number.isFinite(+v)?max(a,min(b,+v)):def;
const pick=(arr,v,def)=>arr.some(x=>x.id===v)?v:def;
const hex=(c,f)=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)?c:f;
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function normalize(v){
 if(!v||v.version!==1||!Array.isArray(v.layers)||v.layers.length>24||new TextEncoder().encode(JSON.stringify(v)).length>1500000)throw Error('Niepoprawny format, wersja lub rozmiar projektu.');
 const d=preset('custom');
 d.profile=pick(profiles,v.profile,v.profile==='oca'?'oca':'custom');
 d.theme=pick(themes,v.theme,'gold');
 for(const k of ['base','glow','accent','light'])d[k]=hex(v[k],d[k]);
 for(const k of ['sweep','particles','rings','parallax'])d[k]=v[k]===true;
 d.backdrop=pick(backdrops,v.backdrop,'solid');
 d.width=Math.round(num(v.width,240,4096,1600));d.height=Math.round(num(v.height,120,4096,600));
 d.density=num(v.density,0,100,42);d.speed=num(v.speed,0,3,1);d.brightness=num(v.brightness,0,2,1);
 d.alt=str(v.alt,300);
 let url=str(v.link,1500).trim();
 if(/^(https:\/\/[^/]|\/(?!\/))/i.test(url)&&!/[\s\\]/.test(url))try{new URL(url,'https://example.org');d.link=url}catch{}
 d.layers=v.layers.map(l=>{
  if(!l||!['text','motif','button','image','shape'].includes(l.type))throw Error('Nieznany rodzaj warstwy.');
  const o=layer(l.type);
  for(const [k,a,b] of [['x',0,100],['y',0,100],['size',1,140],['width',1,100],['angle',-180,180],['opacity',0,1],['weight',100,900],['spacing',-.1,.6],['rate',0,3],['depth',0,2]])o[k]=num(l[k],a,b,o[k]);
  o.visible=l.visible!==false;o.locked=l.locked===true;o.text=str(l.text,240);
  o.color=['accent','glow','base','light','metal'].includes(l.color)?l.color:hex(l.color,'light');
  for(const [k,arr] of Object.entries({shape:shapes,font:fonts,motif:motifs,animation:animations}))o[k]=pick(arr,l[k],o[k]);
  if(l.type==='image'&&l.src){
   if(typeof l.src!=='string'||!/^data:image\/(png|jpe?g|webp);base64,[a-zA-Z0-9+/]+=*$/.test(l.src))throw Error('Wymagany obraz PNG, JPG lub WebP w projekcie.');
   o.src=l.src;
  }
  return o;
 });
 return d;
}
const color=(hex,a)=>hex+Math.round(max(0,min(1,a))*255).toString(16).padStart(2,'0');
function grad(g,arr){arr.forEach(([off,c])=>g.addColorStop(off,c));return g;}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU); if(fill){c.fillStyle=fill;c.fill()}else c.stroke();}
function line(c,x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
function halo(c,x,y,r,tint,a=1){
 const g=grad(c.createRadialGradient(x,y,0,x,y,r),[[0,color(tint,a)],[.34,color(tint,a*.42)],[.7,color(tint,a*.105)],[1,color(tint,0)]]);
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function flare(c,x,y,r,p){
 halo(c,x,y,r*1.6,p.accent,.7);
 c.fillStyle=p.light;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*.65);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*.65);c.quadraticCurveTo(x,y,x-r,y);c.fill();
}
function sphere(c,x,y,r,p){
 halo(c,x,y,r*2.7,p.glow,.8);
 const g=grad(c.createRadialGradient(x-r*.32,y-r*.42,0,x,y,r),[[0,'#ffffff'],[.17,p.light],[.4,p.accent],[.68,p.glow],[.92,p.base],[1,p.accent]]);
 circle(c,x,y,r,g);
}
function makeCache(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;
}
const textures=new WeakMap();
let seed=41623;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dust=Array.from({length:200},()=>Array.from({length:6},random));
function matte(c,d,W,H){
 const key=[W,H,d.base,d.glow,d.accent,d.light,d.backdrop,d.brightness].join(':');
 let cached=textures.get(c.canvas);
 if(!cached||cached.key!==key){
  const cv=makeCache(min(2200,c.canvas.width),min(1400,c.canvas.height)),b=cv.getContext('2d');
  b.scale(cv.width/W,cv.height/H);
  b.fillStyle=d.base;b.fillRect(0,0,W,H);
  if(d.backdrop!=='solid'){
   const k=d.brightness;
   halo(b,W*.31,H*.5,H*.91,d.glow,.28*k);halo(b,W*.83,H*.3,H*.95,d.glow,.14*k);
   b.save();b.globalAlpha=min(1,k);b.strokeStyle=color(d.accent,.16);b.lineWidth=1.1;
   if(d.backdrop==='grid'||d.backdrop==='circuit'){
    for(let i=0;i<60;i++){
     let [a,e,f]=dust[i],x=Math.floor(a*W/38)*38,y=Math.floor(e*H/38)*38;
     if(d.backdrop==='grid'){
      line(b,i*60,0,i*60,H);if(i*60<H)line(b,0,i*60,W,i*60);
      b.fillStyle=color(d.accent,.24);b.fillRect(x,y,3,3);
     }else{
      b.beginPath();b.moveTo(x,y);b.lineTo(x+95,y);b.lineTo(x+133,y+(f>.5?38:-38));b.stroke();circle(b,x,y,4);
     }
    }
   }
   if(d.backdrop==='arc'||d.backdrop==='orbit'){
    for(let i=0;i<18;i++){
     b.beginPath();b.ellipse(W*.66,H*.45,400+i*64,300+i*21,d.backdrop==='arc'?-.8:i*.075,0,TAU);b.stroke();
    }
   }
   if(d.backdrop==='rays'){
    for(let i=0;i<50;i++){
     const [a,e,f]=dust[i],x=a*W,y=e*H;
     b.strokeStyle=grad(b.createLinearGradient(x,y,x+380,y-135),[[0,color(d.accent,0)],[.75,color(d.accent,.18*f)],[1,color(d.accent,0)]]);
     b.lineWidth=f*f*10+.4;line(b,x,y,x+380,y-135);
    }
   }
   b.restore();
  }
  textures.set(c.canvas,cached={cv,key});
 }
 c.drawImage(cached.cv,0,0,W,H);
}

// Light ribbons use a soft envelope and fine individual filaments.
function atmosphere(c,d,t,W,H){
 matte(c,d,W,H);
 const mode=d.backdrop,k=d.brightness,breath=sin(t*TAU/4.8);
 c.save();
 if(['chem','ribbon','silk','aurora','rays','sound'].includes(mode)){
  // Bake the broad bloom and thread bundle only when the scene or resolution changes.
  const info=textures.get(c.canvas),ray=mode==='rays',sound=mode==='sound';
  if(!info.ribbon){
   const buffer=info.ribbon=makeCache(info.cv.width,info.cv.height),b=buffer.getContext('2d');
   b.scale(buffer.width/W,buffer.height/H);
   const silk=mode==='silk',aurora=mode==='aurora';
   const ribbon=(i)=>{
    b.beginPath();
    for(let j=0;j<=110;j++){
     const u=j/110,x=u*W;
     const y=H*(ray?.95-.86*u+i*.008+.035*sin(i):sound?.5+.042*sin(21*u+i*.1)+.022*cos(38*u+i*.05)+i*.005:
      .5+.183*sin(u*7.9+.5+i*(silk?.042:.014))+.045*cos(15*u+.45+i*.035)+i*(aurora?.009:.004));
     if(j)b.lineTo(x,y);else b.moveTo(x,y);
    }
   };
   b.strokeStyle=grad(b.createLinearGradient(0,0,W,0),[[0,color(d.glow,.22)],[.28,d.glow],[.48,d.accent],[.68,color(d.glow,.3)],[.86,d.glow],[1,color(d.accent,.3)]]);
   ribbon(0);
   for(let i=32;i>0;i--){
    b.lineWidth=1+H*(aurora?.009:.005)*i*i/16;
    b.globalAlpha=min(1,k*(mode==='chem'||mode==='ribbon'?1:.72)*(.0065+.175/(i+1)));b.stroke();
   }
   for(let j=-12;j<=12;j++){
    ribbon(j*(silk?1.6:1));b.lineWidth=j%5===0?1.6:.85;b.globalAlpha=min(1,k*(.045+(j%5===0?.14:.03)));b.stroke();
   }
  }
  c.save();
  c.translate(W*(.5+.029*cos(t*.62)),H*(.5+.019*cos(t*.93)));
  c.scale(1.09+.025*breath,1.10+.075*breath);
  c.imageSmoothingQuality='low'; // Bilinear sampling on the moving, full-resolution bloom.
  c.globalAlpha=.84+.16*breath;
  c.drawImage(info.ribbon,-W/2,-H/2,W,H);
  c.restore();
 }
 if(mode==='sound'){
  c.strokeStyle=d.accent;c.lineWidth=2;c.globalAlpha=min(1,.26*k);
  for(let i=0;i<130;i++){
   const h=(.3+.7*abs(sin(t*2+i*.14)))*(.4+.6*cos(i*.3+t*.3)**2)*H*.22;
   line(c,i*W/130,H*.5-h,i*W/130,H*.5+h);
  }
 }
 if(mode==='chem'){
  for(let i=0;i<26;i++){
   const [u,v,f,h]=dust[i];c.save();
   c.translate((u*W+t*(2+3*f))%(W+120)-60,((v*1.2+1.2-(t*.015)%1.2)%1.2)*H-55);
   c.rotate(f*TAU+t*(h-.5)*.24);c.globalAlpha=min(.4,k*(.08+f*.15));c.strokeStyle=d.accent;c.lineWidth=1.5;
   const r=h*28+14;
   if(i%2){for(let j=0;j<4;j++){line(c,j*r,0,(j+1)*r,0);circle(c,j*r,0,r*(j%2?.28:.12),d.accent)}}
   else{polygon(c,6,r,r);c.stroke();circle(c,0,0,.62*r);line(c,0,-r,0,-1.7*r);circle(c,0,-1.7*r,4,d.light)}
   c.restore();
  }
 }
 if(d.particles){
  for(let i=0;i<d.density*1.7;i++){
   const [u,v,f,h,a,b]=dust[i],x=(u*(W+25)+t*(5+f*10))%(W+25)-12,y=(v*H+H-(t*(6+h*10))%H)%H,twinkle=.48+.45*sin(t*1.7+a*56);
   c.globalAlpha=min(1,(.2+.65*b)*twinkle*k);
   if(i%10===0)flare(c,x,y,4+10*f,d);else circle(c,x,y,.6+1.9*h,h>.6?d.light:d.accent);
  }
 }
 c.restore();
}
function polygon(c,n,w,h,inner=1){
 c.beginPath();for(let j=0;j<n;j++){let a=TAU*j/n-Math.PI/2,r=j%2?inner:1;c.lineTo(cos(a)*w*r,sin(a)*h*r)}c.closePath();
}
function bezel(c,d,t){
 c.save();const a=c.globalAlpha;
 halo(c,0,0,184,d.glow,.34*d.brightness);
 const ring=grad(c.createLinearGradient(-115,-112,132,110),[[0,d.accent],[.21,d.light],[.38,color(d.glow,.38)],[.57,d.accent],[.74,d.light],[1,d.glow]]);
 c.strokeStyle=ring;c.lineWidth=1.35;
 c.globalAlpha=a*.72;circle(c,0,0,122);
 for(let i=0;i<3;i++){
  const q=(t/6+i/3)%1;
  c.globalAlpha=a*(1-q)*.46;c.lineWidth=.55;circle(c,0,0,123+q*42);
 }
 c.globalAlpha=a*.62;c.setLineDash([.6,4.6]);c.rotate(-TAU*t/46);circle(c,0,0,131);c.setLineDash([]);
 for(let i=0;i<4;i++){
  c.save();c.rotate(t*TAU/[24,-31,38,-46][i]+i*1.69);c.lineWidth=i%2?.67:1.55;c.globalAlpha=a*.88;
  const r=[122,140,128,134][i];c.beginPath();c.arc(0,0,r,-.8,0);c.stroke();
  if(i===0)flare(c,r,0,10,d);else sphere(c,r,0,i===2?3:1.7,d);
  c.restore();
 }
 c.restore();
}
function atom(c,d,t){
 // Project orbital ellipses, drawing their rear halves before the nucleus.
 const tracks=[];
 for(let j=0;j<3;j++){
  const az=j*Math.PI/3+t*.28,angle=.32+.23*sin(t*.71+j*1.5),phase=t*(1.9+j*.42)+j*2.7;
  tracks.push({az,angle,phase});
 }
 for(const side of [0,1]){
  if(side)sphere(c,0,0,21,d);
  for(const {az,angle,phase} of tracks){
   c.save();c.rotate(az);
   c.strokeStyle=grad(c.createLinearGradient(-94,0,94,0),[[0,d.accent],[.22,d.light],[.42,d.glow],[.82,d.light],[1,d.accent]]);
   c.lineWidth=side?3.7:2.55;c.beginPath();c.ellipse(0,0,94,94*angle,0,(side-1)*Math.PI,side*Math.PI);c.stroke();
   if((sin(phase)>0)===!!side)sphere(c,94*cos(phase),94*angle*sin(phase),7.3,d);
   c.restore();
  }
 }
}
function pose(l,time,W,H){
 const t=time*l.rate,phi=t*TAU/4.8;
 let x=l.x*W/100,y=l.y*H/100,angle=l.angle*TAU/360,s=1,sx=1,a=l.opacity;
 switch(l.animation){
  case 'breathe':s+=sin(phi)*(l.type==='motif'?.045:.025);break;
  case 'float':y+=sin(phi)*H*.025;break;
  case 'sway':angle+=sin(phi)*.09;break;
  case 'spin':angle+=t*TAU/12;break;
  case 'orbit':x+=H*.042*cos(phi);y+=H*.042*sin(phi);break;
  case 'swing':angle+=.14*sin(phi);x+=H*.03*sin(phi);y+=H*.02*cos(2*phi);break;
  case 'wave':y+=H*.03*cos(phi*1.5);x+=H*.024*sin(phi);angle+=.07*cos(phi);break;
  case 'blink':a*=.75+.25*cos(phi*2);break;
  case 'zoom':s+=.12*sin(phi);break;
  case 'slide':x+=sin(phi)*H*.09;break;
  case 'tilt':sx=.91+.09*cos(phi);angle+=.077*sin(phi);break;
 }
 return {x,y,sx:sx*s,sy:s,angle,a};
}
const images=new Map();
function source(src){
 if(!src)return null;
 if(!images.has(src)){
  if(images.size>=32)images.delete(images.keys().next().value);
  const im=new Image();im.src=src;images.set(src,im);
 }
 const im=images.get(src);
 return im.complete&&im.naturalWidth?im:null;
}
async function ready(d){
 await Promise.all(d.layers.filter(l=>l.type==='image'&&l.src).map(l=>{source(l.src);return images.get(l.src).decode()}));
}
function dimensions(l,W,H){
 let w=W*l.width/100,h=H*l.size/100;
 if(l.type==='motif')w=h=min(w,h);
 if(l.type==='image'){
  const img=source(l.src);if(img){h=min(h,w*img.naturalHeight/img.naturalWidth);w=h*img.naturalWidth/img.naturalHeight}
 }
 return {w,h};
}
const face={sans:'Arial, sans-serif',serif:'Georgia, "Times New Roman", serif',italic:'Georgia, "Times New Roman", serif',wide:'Arial, sans-serif',mono:'"Courier New", monospace',heavy:'"Arial Black", Arial, sans-serif',narrow:'"Arial Narrow", Arial, sans-serif',classic:'Palatino, "Book Antiqua", serif'};
function typography(c,l,w,h){
 const button=l.type==='button',size=button?h*.43:h;
 c.font=(l.font==='italic'?'italic ':'')+l.weight+' '+size+'px '+face[l.font];
 if('letterSpacing' in c)c.letterSpacing=(size*l.spacing)+'px';
 c.textAlign='center';c.textBaseline='alphabetic';
 const m=c.measureText(l.text),width=max(1,m.width),sy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
 const sx=min((button?.84:1)*w/width,l.font==='wide'?1.24:l.font==='narrow'?.82:1);
 return {width,sy,sx,size};
}
function write(c,l,w,h,d,t,paint){
 const {width,sy,sx,size}=typography(c,l,w,h);
 c.save();c.scale(sx,1);c.translate(l.spacing*size*.48,sy);
 c.fillStyle=paint;c.fillText(l.text,0,0);
 if(d.sweep&&l.type==='text'){
  const x=((t/5.6)%1*2-.92)*width,q=max(size*.6,width*.12);
  c.fillStyle=grad(c.createLinearGradient(x-q,-size,x+q,0),[[0,'#ffffff00'],[.47,'#ffffff12'],[.59,'#ffffffdb'],[.73,'#ffffff22'],[1,'#ffffff00']]);
  c.fillText(l.text,0,0);
 }
 c.restore();
}
function shape(c,id,w,h,paint,d){
 const x=w/2,y=h/2;c.fillStyle=paint;c.strokeStyle=paint;c.beginPath();
 switch(id){
  case 'rect':c.rect(-x,-y,w,h);break;
  case 'pill':c.roundRect(-x,-y,w,h,min(x,y));break;
  case 'line':c.rect(-x,-y,w,h);break;
  case 'rule':{
   const g=grad(c.createLinearGradient(-x,0,x,0),[[0,color(d.accent,0)],[.42,d.accent],[.5,d.light],[.58,d.accent],[1,color(d.accent,0)]]);
   c.strokeStyle=g;c.lineWidth=max(.9,h*.09);line(c,-x,0,-h,0);line(c,h,0,x,0);polygon(c,4,y,y);break;
  }
  case 'circle':case 'ring':c.ellipse(0,0,x,y,0,0,TAU);if(id==='ring'){c.lineWidth=min(w,h)*.044;c.stroke();return}break;
  case 'hex':polygon(c,6,x,y);break;
  case 'diamond':polygon(c,4,x,y);break;
  case 'star':polygon(c,10,x,y,.48);break;
  case 'spark':polygon(c,8,x,y,.18);break;
  case 'cross':c.rect(-x*.33,-y,x*.66,h);c.rect(-x,-y*.33,w,y*.66);break;
 }
 c.fill();
}
function render(canvas,d,time=0,pointer={x:0,y:0}){
 const c=canvas.getContext('2d'),W=600*d.width/d.height,H=600,t=time*d.speed;
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
 atmosphere(c,d,t,W,H);
 for(const l of d.layers){
  if(!l.visible||!l.opacity)continue;
  const q=pose(l,t,W,H),{w,h}=dimensions(l,W,H);
  c.save();c.globalAlpha=q.a;
  const z=d.parallax?l.depth*9:0;
  c.translate(q.x+z*pointer.x,q.y+z*pointer.y);c.rotate(q.angle);c.scale(q.sx,q.sy);
  const paint=l.color==='metal'?grad(c.createLinearGradient(0,-h*.46,0,h*.53),[[0,d.light],[.4,d.light],[.56,d.light],[1,d.accent]]):d[l.color]||l.color;
  if(l.type==='motif'){
   const scale=h/(d.rings?270:203);c.scale(scale,scale);
   if(d.rings)bezel(c,d,t);
   const p=l.color==='accent'||l.color==='metal'?d:{...d,accent:paint};
   if(l.motif==='atom')atom(c,p,t*l.rate);else global.OCAMotifs.draw(c,l.motif,p,t*l.rate);
  }else if(l.type==='shape')shape(c,l.shape,w,h,paint,d);
  else if(l.type==='image'){const img=source(l.src);if(img){c.imageSmoothingQuality='high';c.drawImage(img,-w/2,-h/2,w,h)}}
  else if(l.type==='button'){
   shape(c,'pill',w,h,paint,d);write(c,l,w,h,d,t,d.base);
  }else write(c,l,w,h,d,t,paint);
  c.restore();
 }
 c.restore();return canvas;
}
function hit(canvas,d,px,py,time=0){
 const W=600*d.width/d.height,H=600,c=canvas.getContext('2d');
 for(let i=d.layers.length-1;i>=0;i--){
  const l=d.layers[i];if(!l.visible||l.locked)continue;
  const q=pose(l,d.speed*time,W,H),x=W*px/100-q.x,y=H*py/100-q.y;
  let {w,h}=dimensions(l,W,H);
  if(l.type==='text'){c.save();const m=typography(c,l,w,h);w=m.sx*m.width;c.restore()}
  if(abs(x*cos(q.angle)+y*sin(q.angle))<=w*q.sx/2+4&&abs(y*cos(q.angle)-x*sin(q.angle))<=h*q.sy/2+4)return i;
 }
 return -1;
}
function mount(canvas,design,opts={}){
 let d=design,paused=opts.paused??matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,active=true;
 let nextFrame=0,t=0,last=0,stamp=0,frames=0,fps=0,raf=0,start=0,quality=1,slow=0;
 const pointer={x:0,y:0},target={x:0,y:0};
 function redraw(){if(active)render(canvas,d,t,pointer)}
 function invalidate(){if(!active)return;redraw();if(d.layers.some(l=>l.type==='image'&&l.src))ready(d).then(redraw).catch(()=>{})}
 function resize(){
  const w=canvas.getBoundingClientRect().width||d.width,h=w*d.height/d.width;
  const r=min((global.devicePixelRatio||1)*quality,3200/w,3200/h,Math.sqrt(4500000/(w*h)));
  const x=max(1,Math.round(w*r)),y=max(1,Math.round(h*r));
  if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y}
  invalidate();
 }
 function tick(now){
  if(paused||!visible||!active||document.hidden){raf=0;return}
  raf=requestAnimationFrame(tick);
  if(last&&now<nextFrame-1.05)return;
  nextFrame=max(nextFrame+1000/60,now+1);
  if(!stamp){stamp=now;start=now;nextFrame=now+1000/60}
  if(last)t+=min(.05,(now-last)/1000);
  last=now;pointer.x+=(target.x-pointer.x)*.09;pointer.y+=(target.y-pointer.y)*.09;
  redraw();frames++;
  if(now-stamp>=1000){
   fps=min(60,Math.round(1000*frames/(now-stamp)));stamp=now;frames=0;
   slow=fps<49?slow+1:0;
   if(now-start>1800&&slow>=2&&quality>.59){quality*=.82;slow=0;resize()}
  }
  opts.onFrame?.(fps,t);
 }
 function resume(){
  if(raf)cancelAnimationFrame(raf);raf=0;nextFrame=stamp=last=frames=0;
  if(active&&!paused&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function point(e){
  const r=canvas.getBoundingClientRect();target.x=(e.clientX-r.left)/r.width*2-1;target.y=(e.clientY-r.top)/r.height*2-1;
 }
 function leave(){target.x=target.y=0}
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;resume()});io.observe(canvas);
 canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerleave',leave);
 document.addEventListener('visibilitychange',resume);
 resize();resume();
 return {
  play(){paused=false;resume()},pause(){paused=true;resume()},
  seek(s){t=max(0,Number(s)||0);redraw()},update(next){d=next;resize()},
  destroy(){active=false;resume();io.disconnect();ro.disconnect();canvas.removeEventListener('pointermove',point);canvas.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',resume)}
 };
}
global.OCABanner={profiles,themes,fonts,animations,shapes,motifs,backdrops,preset,layer,normalize,render,ready,hit,mount};
})(window);
