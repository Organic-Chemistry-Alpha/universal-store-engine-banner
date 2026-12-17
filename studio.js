(() => {
  'use strict';
  const B = window.OCABanner;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const paths = {
    plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18L18 6',
    undo:'M9 5l-5 5 5 5M4 10h10a6 6 0 016 6v2', redo:'M15 5l5 5-5 5m5-5H10a6 6 0 00-6 6v2',
    folder:'M3 19V5h7l2 3h9v11H3zM3 11h18', save:'M4 20V4h12l4 4v12H4zM8 4v6h7V4M8 20v-6h8v6',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5', search:'M18 10.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0zm-2 5.5 5 5',
    text:'M4 8V5h16v3M12 5v14m-4 0h8', motif:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10m-4.5-17.5 9 5',
    image:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M17 8a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z',
    shape:'M12 3 6.5 12h11zM3 15h6v6H3zM21 18a3 3 0 11-6 0 3 3 0 016 0z',
    button:'M9 17H5a3 3 0 01-3-3V8a3 3 0 013-3h14a3 3 0 013 3v5M12 11l9 5-4 1-1 4z',
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5', restart:'M5 5v14M19 5 8 12l11 7z',
    up:'M6 15l6-6 6 6', down:'M6 9l6 6 6-6', play:'M7 4v16l13-8z', pause:'M7 5h3v14H7zM14 5h3v14h-3z',
    copy:'M9 9h11v11H9zM5 15H4V4h11v1', remove:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
    design:'M3 7h3m4 0h11m-18 10h10m4 0h4M10 7a2 2 0 11-4 0 2 2 0 014 0zm7 10a2 2 0 11-4 0 2 2 0 014 0z',
    layer:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
    motion:'M2 12h4l4-9 4 18 4-9h4',
    visible:'M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
    hidden:'M2 12Q5 7 9 6m5 0q5 1 8 6l-3 4M2 12q5 8 13 6M3 3l18 18',
    locked:'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3M12 14v3',
    unlocked:'M5 10h14v11H5zM8 10V7a4 4 0 018 0M12 14v3'
  };
  function icon(id) {
    return '<svg viewBox="0 0 24 24" fill="' + (['play','pause'].includes(id) ? 'currentColor':'none') +
      '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[id] + '"/></svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(node => node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon)));
  const wp = window.parent !== window && location.origin !== 'null' && new URLSearchParams(location.search).get('wp') === '1';
  const maxBytes = 1500000;
  const localKey = 'oca.banner.studio.v1';
  const names = {text:'Tekst', image:'Obraz', motif:'Symbol', shape:'Kształt', button:'Przycisk'};
  const palette = {base:'Tło',glow:'Blask',accent:'Akcent',light:'Światło'};
  const list = [...B.profiles, {id:'oca',name:'Organic Chemistry Alpha'}];
  const undo = [], redo = [];
  let design = B.preset(list[0].id), selected = -1, tab = 'design';
  let time = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let previousState, drag, toastTimer, activeRecording, saveTimeout;
  const scene = $('scene');
  const layer = () => design.layers[selected];
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
  const round = (x,d=2) => +x.toFixed(d);
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const state = () => JSON.stringify([design,selected]);
  const size = obj => new Blob([JSON.stringify(obj)]).size;
  const mediaReady = async canvas => {
    if (typeof B.ready === 'function') await B.ready(design);
    B.render(canvas,design,time);
  };
  function toast(msg, duration=3500) {
    clearTimeout(toastTimer);
    $('toast').textContent = msg;
    $('toast').hidden = false;
    toastTimer = setTimeout(()=> { $('toast').hidden=true; },duration);
  }
  function progress(input) {
    input.style.setProperty('--progress', (input.valueAsNumber-Number(input.min))*100/(input.max-input.min)+'%');
  }
  function frame(fps,seconds) {
    time = seconds;
    const label = paused ? 'Pauza' : fps > 0 ? Math.round(fps) + ' FPS' : 'Podgląd';
    if ($('fps').textContent !== label) $('fps').textContent = label;
    const secondsText = (seconds%12).toFixed(2).replace('.',',')+' s';
    if ($('time').textContent !== secondsText) {
      $('time').textContent = secondsText;
      $('timeline').value = seconds%12;
      progress($('timeline'));
    }
  }
  function resize() {
    scene.style.aspectRatio = design.width + '/' + design.height;
    scene.style.setProperty('--ratio',design.width/design.height);
    $('dimensions').textContent = design.width + ' × ' + design.height;
  }
  resize();
  const controller = B.mount(scene,design,{paused,onFrame:frame});
  function run(playing) {
    paused = !playing;
    if (playing) controller.play(); else controller.pause();
    $('play').innerHTML = icon(playing?'pause':'play');
    $('fps').classList.toggle('paused',paused);
    frame(0,time);
  }
  run(!paused);
  $('play').onclick = () => run(paused);
  $('restart').onclick = () => { controller.seek(0); frame(0,0); };
  $('timeline').oninput = e => {
    const t = Math.min(e.target.valueAsNumber,11.99);
    run(false);
    controller.seek(t);
    frame(0,t);
  };
  $('enlarge').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector('.board').requestFullscreen();
    } catch {toast('Pełny ekran jest niedostępny w tym widoku.');}
  };
  // Snapshot before the first change of each control gesture, rather than each pixel.
  function remember(before) {
    if (!before || before === state()) return;
    if (undo.at(-1) !== before) undo.push(before);
    let bytes = 0;
    for (let i=undo.length-1;i>=0;i--) {
      bytes += undo[i].length;
      if (i<undo.length-40 || bytes>16500000) { undo.splice(0,i+1); break; }
    }
    redo.length = 0;
    historyButtons();
  }
  function historyButtons() {
    $('undo').disabled = !undo.length;
    $('redo').disabled = !redo.length;
  }
  function commit() {
    if (previousState) { remember(previousState); previousState = null; }
  }
  function mutate(fn) {
    commit();
    const before = state();
    fn();
    remember(before);
    refresh();
  }
  function travel(from,to) {
    commit();
    if (!from.length) return;
    to.push(state());
    [design,selected] = JSON.parse(from.pop());
    if (!layer() && tab==='layer') tab='design';
    refresh();
  }
  $('undo').onclick = () => travel(undo,redo);
  $('redo').onclick = () => travel(redo,undo);
  function panel(name,reset=true) {
    document.querySelector('main').dataset.pane=name;
    for(const btn of $('mobile').children) {
      btn.classList.toggle('active',btn.dataset.panel===name);
      btn.setAttribute('aria-pressed',btn.dataset.panel===name);
    }
    if(innerWidth<=900 && reset)window.scrollTo(0,0);
  }
  $('mobile').onclick=e=>{
    const name=e.target.closest('button')?.dataset.panel;
    if(name)panel(name);
  };
  function setDesign(next) {
    panel('editor');
    mutate(()=> { design=next; selected=-1; tab='design'; });
    controller.seek(0); frame(0,0);
  }
  $('new').onclick = () => {
    setDesign(B.preset('custom'));
    toast('Puste płótno. Wybierz narzędzie nad podglądem.');
  };
  // Render thumbnails once. Only a hovered thumbnail moves.
  let hover = 0;
  function gallery() {
    $('amount').textContent = B.profiles.length;
    list.forEach(({id,name},i) => {
      const btn=document.createElement('button');
      const designSample = B.preset(id);
      btn.dataset.id=id;
      btn.innerHTML = '<canvas width="560" height="210" aria-hidden="true"></canvas><span><em>'+
        (id==='oca'?'✦':String(i+1).padStart(2,'0'))+'</em>'+esc(name)+'</span>';
      const miniature = btn.firstChild;
      B.render(miniature,designSample,1);
      btn.onclick = () => {
        setDesign(B.preset(id));

      };
      btn.onpointerenter = e => {
        if (e.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        cancelAnimationFrame(hover);
        let last=0;
        const start = performance.now();
        function loop(now) {
          if (!btn.matches(':hover') || btn.hidden) return;
          if(now-last>40) { B.render(miniature,designSample,1+(now-start)/1000); last=now; }
          hover=requestAnimationFrame(loop);
        }
        hover=requestAnimationFrame(loop);
      };
      btn.onpointerleave = () => cancelAnimationFrame(hover);
      $('gallery').append(btn);
    });
    $('gallery').insertAdjacentHTML('beforeend','<p hidden>Brak pasujących wzorów.</p>');
    $('filter').oninput = e => {
      const key = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
      const q=key(e.target.value.trim());
      let found=false;
      for(const btn of $('gallery').querySelectorAll('button')){
        btn.hidden=!key(btn.textContent+' '+btn.dataset.id).includes(q);
        if (!btn.hidden) found=true;
      }
      $('gallery').lastChild.hidden=found;
    };
  }
  function refresh() {
    resize();
    $('name').textContent = list.find(e=>e.id===design.profile)?.name || 'Własny baner';
    for (const btn of $('gallery').querySelectorAll('button')) {
      const match = btn.dataset.id===design.profile;
      btn.classList.toggle('selected',match);
      btn.setAttribute('aria-pressed',match);
    }
    controller.update(design);
    historyButtons();
    renderLayers();
    inspect();
  }
  function title(l) {
    if (l.type==='text' || l.type==='button') return l.text || names[l.type];
    return ({motif:B.motifs,shape:B.shapes}[l.type]||[]).find(e=>e.id===l[l.type])?.name || names[l.type];
  }
  function renderLayers() {
    $('length').textContent=design.layers.length;
    $('layers').innerHTML=design.layers.map((l,i) => {
      const visibility=l.visible?'Ukryj':'Pokaż', lock=l.locked?'Odblokuj':'Zablokuj';
      return '<div class="layer'+(i===selected?' active':'')+(l.visible?'':' off')+'">'+
        '<button class="title" data-select="'+i+'">'+icon(l.type)+'<span>'+esc(title(l))+'</span></button>'+
        '<small>'+names[l.type]+'</small>'+
        '<button title="'+lock+'" aria-label="'+lock+'" data-lock="'+i+'" class="'+(l.locked?'on':'')+'">'+icon(l.locked?'locked':'unlocked')+'</button>'+
        '<button title="'+visibility+'" aria-label="'+visibility+'" data-visible="'+i+'">'+icon(l.visible?'visible':'hidden')+'</button></div>';
    }).reverse().join('') || '<p>Dodaj tekst, symbol, zdjęcie, kształt lub przycisk za pomocą narzędzi nad podglądem.</p>';
    $('up').disabled=!layer() || layer().locked || selected===design.layers.length-1;
    $('down').disabled=!layer() || layer().locked || selected===0;
    $('remove').disabled=!layer() || layer().locked;
    $('copy').disabled=!layer() || design.layers.length>=24;
  }
  function select(index,scroll=false) {
    commit();
    selected=index;
    panel('editor',!scroll);
    tab=layer()?'layer':'design';
    renderLayers(); inspect();
    const row = $('layers').querySelector('.active');
    if(scroll && row) $('layers').scrollTop += row.getBoundingClientRect().top - $('layers').getBoundingClientRect().top;
  }
  $('layers').onclick = e => {
    const data=e.target.closest('button')?.dataset;
    if (!data) return;
    if ('select' in data) select(+data.select);
    else mutate(()=>{
      const i=+(data.lock ?? data.visible);
      const k='lock' in data ? 'locked':'visible';
      design.layers[i][k]=!design.layers[i][k];
    });
  };
  function move(direction) {
    if (!layer() || layer().locked || !design.layers[selected+direction]) return;
    mutate(()=>{
      const [l]=design.layers.splice(selected,1);
      selected+=direction;
      design.layers.splice(selected,0,l);
    });
    const row=$('layers').querySelector('.active');
    row?.scrollIntoView({block:'nearest'});
  }
  $('up').onclick = ()=>move(1);
  $('down').onclick = ()=>move(-1);
  $('remove').onclick = ()=>{
    if (layer() && !layer().locked) mutate(()=>{
      design.layers.splice(selected,1);
      selected=Math.min(selected,design.layers.length-1);
      if(!layer())tab='design';
    });
  };
  function add(next) {
    if (design.layers.length>=24) return toast('Projekt może mieć do 24 warstw.');
    if (size({...design,layers:[...design.layers,next]})>maxBytes) return toast('Projekt przekroczyłby 1,5 MB. Użyj mniejszego zdjęcia.');
    mutate(()=>{
      design.layers.push(next);
      selected=design.layers.length-1;
      tab='layer';
    });
    panel('editor');
    $('layers').scrollTop=0;
  }
  $('copy').onclick = () => {
    if (layer()) add({...layer(),locked:false,x:clamp(layer().x+3,0,100),y:clamp(layer().y+4,0,100)});
  };
  let replaceImage = false;
  $('add').onclick = e => {
    const type=e.target.closest('button')?.dataset.add;
    if (!type) return;
    if(type==='image') { replaceImage=false; $('photo').click(); }
    else add(B.layer(type));
  };
  $('photo').onchange = async e => {
    const file = e.target.files[0];
    e.target.value='';
    if(!file)return;
    if(!['image/jpeg','image/webp','image/png'].includes(file.type) || file.size>12000000)
      return toast('Wybierz JPG, PNG lub WebP do 12 MB.');
    let image;
    try {
      image=await createImageBitmap(file);
      const target = replaceImage && layer()?.type==='image' ? layer() : null;
      const available = maxBytes-size(design)+(target?.src?.length||0)-6000;
      const canvas=document.createElement('canvas');
      let src;
      for(let edge=2048;edge>=200;edge=Math.floor(edge*.76)) {
        const scale=Math.min(1,edge/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*scale));
        canvas.height=Math.max(1,Math.round(image.height*scale));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        src=canvas.toDataURL('image/webp',.94);
        if(src.length<available) break;
      }
      if(src.length>available) return toast('Brak miejsca na obraz. Zmniejsz liczbę warstw graficznych.');
      if(target) mutate(()=>{target.src=src;});
      else add({...B.layer('image'),src});
    } catch { toast('Nie udało się odczytać obrazu.'); }
    finally {image?.close();}
  };
  function pointer(e) {
    const b=scene.getBoundingClientRect();
    return {x:(e.clientX-b.left)*100/b.width,y:(e.clientY-b.top)*100/b.height};
  }
  scene.onpointerdown = e => {
    if(e.button!==0 || drag)return;
    const p=pointer(e);
    const index=B.hit(scene,design,p.x,p.y,time);
    select(index,true);
    if(!layer() || layer().locked)return;
    drag={id:e.pointerId,x:p.x-layer().x,y:p.y-layer().y,before:state()};
    scene.setPointerCapture(e.pointerId);
  };
  scene.onpointermove = e => {
    if(!drag || drag.id!==e.pointerId || !layer())return;
    const p=pointer(e);
    for(const k of ['x','y']) {
      const v=clamp(round(p[k]-drag[k],1),0,100);
      layer()[k]=Math.abs(v-50)<.45 && !e.altKey?50:v;
      sync(k,layer()[k]);
      $('area').classList.toggle('snap-'+k,layer()[k]===50);
    }
    controller.update(design);
  };
  scene.onlostpointercapture=scene.onpointerup=scene.onpointercancel=e=>{
    if(drag && drag.id===e.pointerId) { remember(drag.before); drag=null; $('area').classList.remove('snap-x','snap-y'); }
  };
  document.addEventListener('keydown',e=>{
    if(e.target.matches('input,textarea,select') || $('dialog').open || drag)return;
    const ctrl=e.ctrlKey || e.metaKey;
    if(ctrl && e.key.toLowerCase()==='z') {e.preventDefault(); $(e.shiftKey?'redo':'undo').click();}
    else if(ctrl && e.key.toLowerCase()==='d') {e.preventDefault();$('copy').click();}
    else if(e.key==='Delete') $('remove').click();
    else if(e.code==='Space' && !e.target.closest('button')) {e.preventDefault();$('play').click();}
    else if(e.key.startsWith('Arrow') && layer() && !layer().locked) {
      e.preventDefault();
      const k=['ArrowLeft','ArrowRight'].includes(e.key)?'x':'y';
      const n=(e.shiftKey?10:1)*100/(k==='x'?design.width:design.height);
      mutate(()=>{layer()[k]=clamp(round(layer()[k]+(['ArrowUp','ArrowLeft'].includes(e.key)?-n:n),3),0,100);});
    }
  });
  // Inspector controls are generated from the same constrained vocabulary as the player.
  let allThemes=false;
  const fields=$('controls');
  function block(heading,body) {
    return '<section><h3>'+esc(heading)+'</h3>'+body+'</section>';
  }
  function options(entries,value) {
    return entries.map(({id,name})=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(name)+'</option>').join('');
  }
  function inspect(preserve=false) {
    const top=fields.scrollTop;
    for(const btn of $('tabs').children){
      btn.classList.toggle('active',btn.dataset.tab===tab);
      btn.setAttribute('aria-pressed',btn.dataset.tab===tab);
    }
    const l=layer();
    const scope=(k)=>tab==='layer' && k!=='link' || tab==='motion' && ['animation','rate','depth'].includes(k)?l:design;
    const field=(k)=>'data-key="'+k+'" data-scope="'+(scope(k)===l?'layer':'design')+'"';
    const text=(k,label,max=240,placeholder='')=>'<label>'+label+'<input '+field(k)+' type="text" maxlength="'+max+'" value="'+esc(scope(k)[k])+'" placeholder="'+esc(placeholder)+'"></label>';
    const color=(k,label)=>'<label>'+label+'<input type="color" '+field(k)+' value="'+esc(scope(k)[k])+'"></label>';
    const check=(k,label)=>'<label class="inline">'+label+'<input type="checkbox" '+field(k)+(scope(k)[k]?' checked':'')+'></label>';
    const number=(k,min,max,step=1)=>'<input type="number" '+field(k)+' min="'+min+'" max="'+max+'" step="'+step+'" value="'+scope(k)[k]+'">';
    const slider=(k,label,min,max,step=1)=>'<label class="numeric"><span>'+label+'</span>'+
      '<input type="range" aria-label="'+label+'" '+field(k)+' min="'+min+'" max="'+max+'" step="'+step+'" value="'+scope(k)[k]+'">'+number(k,min,max,step)+'</label>';
    const selectBox=(k,label,values)=>'<label>'+label+'<select '+field(k)+'>'+options(values,scope(k)[k])+'</select></label>';
    const action=(id,label)=>'<button type="button" class="outline" id="'+id+'">'+label+'</button>';
    const link=text('link','Odnośnik całego banera',1500,'https://… lub /sklep/')+
      '<p id="link-error" class="danger" hidden>Wpisz adres HTTPS lub ścieżkę zaczynającą się od /.</p>';
    let html='';
    if(tab==='design') {
      const current=B.themes.find(t=>t.id===design.theme);
      const short=B.themes.slice(0,6);
      if(current && !short.includes(current)) short[5]=current;
      const themes=(allThemes?B.themes:short).map(t=>{
        const active=Object.keys(palette).every(k=>t[k]===design[k]);
        return '<button type="button" data-theme="'+t.id+'" class="'+(active?'active':'')+'" aria-pressed="'+active+'" title="'+esc(t.name)+'"><i>'+
          Object.keys(palette).map(k=>'<b style="background:'+t[k]+'"></b>').join('')+'</i>'+esc(t.name)+'</button>';
      }).join('');
      html=block('Paleta kolorów','<div class="row">'+Object.entries(palette).map(([k,label])=>color(k,label)).join('')+'</div>')+
        block('Motywy','<div class="themes">'+themes+'</div>'+action('all-themes',allThemes?'Pokaż mniej':'Wszystkie motywy ('+B.themes.length+')'))+
        block('Sceneria',selectBox('backdrop','Rodzaj tła',B.backdrops)+slider('brightness','Intensywność światła',0,2,.05)+check('rings','Pierścienie wokół symbolu'))+
        block('Rozmiar płótna','<div class="row"><label>Szerokość (px)'+number('width',240,4096)+'</label><label>Wysokość (px)'+number('height',120,4096)+'</label></div>'+
          '<div class="row">'+[[1600,600],[1920,1080],[1080,1080]].map(([w,h])=>'<button type="button" class="outline" data-format="'+w+','+h+'">'+(w===1600?'8 ∶ 3':w===1920?'16 ∶ 9':'1 ∶ 1')+'</button>').join('')+'</div>')+
        block('Publikacja',link+text('alt','Opis dostępny dla czytników ekranu',300));
    } else if(tab==='layer') {
      if(!l) html=block('Wybierz warstwę','<p>Kliknij element na banerze lub wybierz go z listy warstw. Przeciągnij, aby zmienić jego położenie.</p>');
      else if(l.locked)html=block('Warstwa zablokowana','<p>'+esc(title(l))+'</p>'+action('unlock','Odblokuj warstwę'));
      else {
        const typeset=['text','button'].includes(l.type);
        let style='';
        if(typeset) style=text('text','Treść')+(l.type==='button'?link:'')+
          selectBox('font','Krój pisma',B.fonts)+slider('weight','Grubość',100,900,100)+slider('spacing','Odstęp liter (em)',-.1,.6,.005);
        if(l.type==='motif')style=selectBox('motif','Ilustracja',B.motifs);
        if(l.type==='shape')style=selectBox('shape','Geometria',B.shapes);
        if(l.type==='image')style=action('replace','Zamień obraz');
        if(l.type!=='image'){
          const custom=l.color.startsWith('#');
          const colors=[...(l.type==='motif'?[]:[{id:'metal',name:'Metaliczny'}]),...Object.entries(palette).map(([id,name])=>({id,name})),{id:'custom',name:'Własny kolor'}];
          style+='<div class="choice"><label>Kolor<select id="color-choice">'+options(colors,custom?'custom':l.color)+'</select></label>'+
            '<label>Własny<input type="color" '+field('color')+' value="'+(custom?esc(l.color):design[l.color]||design.accent)+'"></label></div>';
        }
        html=block(names[l.type],style)+
          block('Transformacja',slider('size',l.type==='text'?'Rozmiar pisma (% wysokości)':'Wysokość (%)',1,140,.1)+
            slider('width',['text','image','motif'].includes(l.type)?'Maksymalna szerokość (%)':'Szerokość (%)',1,100,.1)+
            slider('x','Poziomo (%)',0,100,.1)+slider('y','Pionowo (%)',0,100,.1)+
            slider('angle','Obrót (°)',-180,180)+slider('opacity','Krycie',0,1,.01)+action('center','Wyśrodkuj na płótnie'))+
          block('Animacja',selectBox('animation','Sposób ruchu',B.animations)+slider('rate','Tempo warstwy',0,3,.05)+slider('depth','Głębia paralaksy',0,2,.05));
      }
    } else {
      html=block('Ruch całej sceny',slider('speed','Tempo animacji',0,3,.05)+
        check('sweep','Refleks świetlny')+check('parallax','Paralaksa kursora'))+
        block('Cząstki',check('particles','Pokaż cząstki')+slider('density','Gęstość',0,100))+
        (l && !l.locked ? block('Wybrana warstwa','<p>'+esc(title(l))+'</p>'+selectBox('animation','Sposób ruchu',B.animations)+slider('rate','Tempo warstwy',0,3,.05)+slider('depth','Głębia paralaksy',0,2,.05)):
          block('Ruch warstwy','<p>Wybierz odblokowaną warstwę, aby ustawić jej indywidualną animację.</p>'));
    }
    fields.innerHTML=html;
    fields.scrollTop=preserve?top:0;
    fields.querySelectorAll('input[type=range]').forEach(progress);
    if($('link-error'))$('link-error').hidden=validLink();
  }
  function sync(k,v,source) {
    fields.querySelectorAll('[data-key="'+k+'"]').forEach(node=>{
      if(node!==source)node.value=v;
      if(node.type==='range')progress(node);
    });
  }
  function validLink() {
    const url=B.normalize({...design,layers:[]}).link;
    if(!design.link.trim())return true;
    if(!url)return false;
    const parsed=new URL(url,'https://example.org/');
    return !parsed.username && !parsed.password;
  }
  $('tabs').onclick=e=>{
    const next=e.target.closest('button')?.dataset.tab;
    if(next){ commit(); tab=next; inspect(); }
  };
  fields.onsubmit=e=>e.preventDefault();
  fields.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const {theme,format}=btn.dataset;
    const top=fields.scrollTop;
    if(theme)mutate(()=>{
      const colors=B.themes.find(t=>t.id===theme);
      design.theme=theme;
      for(const k of Object.keys(palette))design[k]=colors[k];
    });
    if(format) mutate(()=>{[design.width,design.height]=format.split(',').map(Number);});
    if(btn.id==='all-themes') {allThemes=!allThemes; inspect(true);}
    if(btn.id==='replace') {replaceImage=true; $('photo').click();}
    if(btn.id==='unlock') mutate(()=>{layer().locked=false;});
    if(btn.id==='center') mutate(()=>{layer().x=50;layer().y=50;});
    fields.scrollTop=top;
  };
  fields.oninput=e=>{
    const el=e.target;
    if(el.id==='color-choice') {
      if(!previousState)previousState=state();
      const picker=fields.querySelector('[data-key="color"]');
      layer().color=el.value==='custom'?picker.value:el.value;
      if(el.value!=='custom')picker.value=design[el.value] || design.accent;
      controller.update(design); return;
    }
    const k=el.dataset.key;
    if(!k)return;
    const model=el.dataset.scope==='layer'?layer():design;
    if(!model || model.locked)return;
    const numeric=['range','number'].includes(el.type);
    if(numeric && !Number.isFinite(el.valueAsNumber))return;
    if(!previousState)previousState=state();
    let v=numeric?clamp(el.valueAsNumber,+el.min,+el.max):el.type==='checkbox'?el.checked:el.value;
    if(numeric && +el.step>=1)v=Math.round(v);
    if(k==='text' && design.alt===model.text+' · '+list.find(t=>t.id===design.profile)?.name) {
      design.alt=(v+design.alt.slice(model.text.length)).slice(0,300);
    }
    model[k]=v;
    if(numeric)sync(k,v,el);
    if(k==='link')$('link-error').hidden=validLink();
    if(k==='color')$('color-choice').value='custom';
    if(k in palette)fields.querySelectorAll('[data-theme]').forEach(btn=>{
      btn.classList.remove('active'); btn.setAttribute('aria-pressed','false');
    });
    if(model===design && ['width','height'].includes(k))resize();
    if(['text','shape','motif'].includes(k))renderLayers();
    controller.update(design);
    $('undo').disabled=false;
  };
  fields.onchange=e=>{
    const el=e.target;
    if(el.type==='number')el.value=(el.dataset.scope==='layer'?layer():design)[el.dataset.key];
    commit();
  };
  // Only project data is shared between the standalone editor and WordPress.
  function validate(obj) {
    const normalized=B.normalize(obj);
    if(obj.link?.trim()) {
      if(!normalized.link)throw Error('Popraw odnośnik w zakładce Scena.');
      const parsed=new URL(normalized.link,'https://example.org/');
      if(parsed.username || parsed.password)throw Error('Usuń dane logowania z odnośnika.');
    }
    if(normalized.layers.some(l=>l.type==='image' && !l.src))throw Error('Brak obrazu w warstwie.');
    if(size(normalized)>maxBytes)throw Error('Projekt przekracza 1,5 MB.');
    return normalized;
  }
  function menu(heading,body,items) {
    $('heading').textContent=heading;
    $('menu').innerHTML=body;
    items.forEach(([label,action,disable=false],i)=>{
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent=label;
      btn.disabled=disable;
      if(i===0)btn.className='primary';
      btn.onclick=async ()=>{
        $('dialog').close();
        try { await action(); } catch(err) {toast(err.message || 'Nie udało się wykonać operacji.');}
      };
      $('menu').append(btn);
    });
    $('dialog').showModal();
  }
  $('close').onclick=()=>$('dialog').close();
  $('file').onclick=()=>{
    let local;
    try{local=localStorage.getItem(localKey);}catch{}
    menu('Projekt','<p>Zapis lokalny przechowuje jeden projekt w tej przeglądarce. Plik JSON pozwala przenieść go razem z obrazami do innego sklepu.</p>',[
      [local?'Nadpisz zapis lokalny':'Zapisz w przeglądarce',()=>{
        const data=JSON.stringify(validate(design));
        try {localStorage.setItem(localKey,data);}
        catch {throw Error('Zapis lokalny niedostępny. Wyeksportuj plik JSON.');}
        toast('Projekt zapisany w tej przeglądarce.');
      }],
      ['Wczytaj zapis lokalny',()=>setDesign(validate(JSON.parse(local))),!local],
      ['Importuj projekt JSON',()=>$('json').click()],
      ['Pobierz projekt JSON',downloadJSON]
    ]);
  };
  $('json').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(!file)return;
    if(file.size>maxBytes) return toast('Plik projektu przekracza limit 1,5 MB.');
    try{
      const normalized=validate(JSON.parse(await file.text()));
      await B.ready(normalized);
      setDesign(normalized); toast('Wczytano projekt.');
    }catch{toast('Nieprawidłowy projekt JSON. Sprawdź wersję, warstwy i adres docelowy.');}
  };
  function download(blob,extension) {
    if(!blob || !blob.size)throw Error('Pusty plik. Spróbuj ponownie.');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='oca-'+design.profile+'.'+extension;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function downloadJSON() {
    download(new Blob([JSON.stringify(validate(design))],{type:'application/json'}),'json');
  }
  function canvasForExport(d=design) {
    const c=document.createElement('canvas');
    c.width=d.width; c.height=d.height; return c;
  }
  async function png() {
    const c=canvasForExport();
    await mediaReady(c);
    download(await new Promise(resolve=>c.toBlob(resolve,'image/png')),'png');
  }
  const webm=window.MediaRecorder && scene.captureStream && ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  async function record(seconds) {
    if(!webm || activeRecording)return;
    const snapshot=clone(design);
    const c=canvasForExport(snapshot);
    await mediaReady(c);
    const stream=c.captureStream(60);
    const chunks=[];
    const cleanup=()=>{
      stream.getTracks().forEach(t=>t.stop());
      clearTimeout(activeRecording?.end);
      cancelAnimationFrame(activeRecording?.frame);
      activeRecording=null;
      $('export').querySelector('span').textContent='Eksportuj';
      $('export').classList.remove('recording');
      $('export').setAttribute('aria-label','Eksportuj');
      $('export').querySelector('svg').outerHTML=icon('download');
    };
    try {
      const recorder=new MediaRecorder(stream,{mimeType:webm,videoBitsPerSecond:14000000});
      recorder.ondataavailable=event=>{ if(event.data.size)chunks.push(event.data); };
      recorder.onstop=()=>{
        cleanup();
        if(chunks.length)download(new Blob(chunks,{type:'video/webm'}),'webm');
        else toast('Brak klatek. Zmniejsz wymiary projektu i spróbuj ponownie.');
      };
      recorder.onerror=()=>{cleanup();toast('Błąd kodowania. Spróbuj zmniejszyć rozdzielczość.');};
      recorder.start();
      $('export').classList.add('recording');
      $('export').setAttribute('aria-label','Zatrzymaj nagrywanie');
      $('export').querySelector('svg').outerHTML=icon('pause');
      const start=performance.now();
      activeRecording={stop:()=>{if(recorder.state!=='inactive')recorder.stop();}};
      const tick=now=>{
        if(!activeRecording)return;
        const t=Math.max(0,(now-start)/1000);
        B.render(c,snapshot,t);
        $('export').querySelector('span').textContent='Zatrzymaj · '+Math.max(0,Math.ceil(seconds-t))+' s';
        activeRecording.frame=requestAnimationFrame(tick);
      };
      activeRecording.end=setTimeout(activeRecording.stop,seconds*1000);
      tick(start);
      toast('Trwa nagrywanie. Pozostaw tę kartę otwartą.',2200);
    } catch { cleanup(); toast('Nagrywanie WebM jest niedostępne w tej przeglądarce.'); }
  }
  $('export').onclick=()=>{
    if(activeRecording)return activeRecording.stop();
    const video = webm ? '<label>Długość filmu (s)<select id="duration"><option>6</option><option selected>12</option><option>18</option><option>24</option></select></label><p>Nagranie w czasie rzeczywistym, do 60 kl./s. Płynność zależy od urządzenia.</p>' : '<p>Ta przeglądarka nie obsługuje nagrywania WebM.</p>';
    menu('Eksportuj baner','<p>'+design.width+' × '+design.height+' px</p>'+video,[
      ['Pobierz bieżącą klatkę PNG',png],['Nagraj film WebM',()=>record(+$('duration').value),!webm],['Pobierz projekt JSON',downloadJSON]
    ]);
  };
  if(wp) {
    const send=data=>window.parent.postMessage(data,location.origin);
    window.addEventListener('message',e=>{
      if(e.origin!==location.origin || e.source!==window.parent || !e.data || typeof e.data!=='object')return;
      if(e.data.type==='oca:load') {
        if(e.data.design) {
          try {setDesign(validate(e.data.design));undo.length=0;historyButtons();}
          catch { toast('Nie można odczytać projektu WordPress. Sprawdź plik JSON.'); }
        }
        $('wp').hidden=false;
        $('export').classList.remove('primary');
      }
      if(e.data.type==='oca:result'){
        clearTimeout(saveTimeout);
        $('wp').disabled=false;
        toast(String(e.data.message || (e.data.ok?'Zapisano w WordPressie.':'Błąd zapisu w WordPressie.')));
      }
    });
    $('wp').onclick=()=>{
      try{
        send({type:'oca:save',design:validate(design)});
        $('wp').disabled=true;
        saveTimeout=setTimeout(()=>{ $('wp').disabled=false;toast('Brak potwierdzenia zapisu. Sprawdź ustawienia WordPressa.'); },30000);
      }catch(err){toast(err.message);}
    };
    send({type:'oca:ready'});
  }
  panel('editor',false);
  gallery();
  refresh();
})();
