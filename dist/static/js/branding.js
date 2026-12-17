/* Identidad y apertura independientes del reloj y del estado funcional. */
(() => {
  'use strict';
  const config=JSON.parse(document.getElementById('demo-data').textContent).brand;
  const prefix=document.body.dataset.assetPrefix;
  const root=document.documentElement;
  let theme='light';
  function markup(company='albaida',kind='logo') {
    const assets=config.assets[company][kind], name=company==='albaida'?config.name:config.developer;
    const cls=kind==='symbol'?'brand-symbol':'brand-full';
    return `<img class="${cls} brand-image-normal" src="${prefix}images/branding/${assets.light}" alt="${name}"><img class="${cls} brand-image-negative" src="${prefix}images/branding/${assets.negative}" alt="${name}">`;
  }
  function setTheme(value,announce=true) {
    if(!['light','negative'].includes(value))return;
    theme=value;root.dataset.theme=value;
    document.querySelectorAll('[name="theme"]').forEach(input=>{input.checked=input.value===value;});
    const favicon=document.getElementById('app-favicon');
    favicon.href=favicon.dataset[value];
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
    const feedback=document.getElementById('theme-feedback');
    if(feedback&&announce)feedback.textContent=`Tema ${value==='light'?'claro':'negativo'} aplicado. Se conserva durante esta sesión.`;
  }
  document.addEventListener('change',event=>{if(event.target.matches('[name="theme"]'))setTheme(event.target.value);});
  document.addEventListener('click',event=>{if(event.target.closest('[data-action="reset-preferences"]'))setTheme('light');});
  setTheme('light',false);
  window.AlbaidaBrand={setTheme,markup,get theme(){return theme;}};

  const intro=document.getElementById('studio-intro');
  const image=intro.querySelector('img');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const times=config.intro;
  const timers=new Set();
  let finished=false,leaving=false,frame=null;
  const regions=[...document.body.children].filter(element=>element!==intro);
  const inertBefore=regions.map(element=>element.inert);
  regions.forEach(element=>{element.inert=true;});
  intro.dataset.controlled='true';
  intro.style.setProperty('--intro-in',`${reduced?0:times.fadeInMs}ms`);
  const later=(callback,ms)=>{const id=setTimeout(()=>{timers.delete(id);callback();},ms);timers.add(id);};
  const cancel=()=>{timers.forEach(id=>clearTimeout(id));timers.clear();if(frame!==null)cancelAnimationFrame(frame);frame=null;};
  function finish() {
    if(finished)return;
    finished=true;cancel();intro.hidden=true;intro.dataset.state='finished';
    regions.forEach((element,index)=>{element.inert=inertBefore[index];});
    document.getElementById('main')?.focus({preventScroll:true});
    window.dispatchEvent(new CustomEvent('albaida:intro-complete'));
  }
  function leave(skipped=false) {
    if(finished||leaving)return;
    leaving=true;cancel();intro.dataset.state='leaving';
    const duration=reduced?0:skipped?times.skipOutMs:times.fadeOutMs;
    intro.style.setProperty('--intro-out',`${duration}ms`);intro.classList.add('intro-leaving');
    if(duration)later(finish,duration);else finish();
  }
  intro.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();leave(true);},true);
  intro.addEventListener('keydown',event=>{
    if(['Escape','Enter',' '].includes(event.key)){event.preventDefault();event.stopImmediatePropagation();leave(true);}
    else if(event.key==='Tab'){event.preventDefault();intro.focus();}
  });
  image.addEventListener('error',()=>leave(true),{once:true});
  image.decode().then(()=>{if(!finished&&!leaving)frame=requestAnimationFrame(()=>{frame=null;intro.classList.add('intro-ready');});}).catch(()=>leave(true));
  intro.focus({preventScroll:true});
  later(()=>leave(false),reduced?times.reducedHoldMs:times.fadeInMs+times.holdMs);
  // Si el navegador conserva el documento, volver no debe restaurar una capa bloqueada.
  window.addEventListener('pagehide',finish,{once:true});
})();
