/* Respuestas guardadas y reinicio por actividad (lecciones y simuladores).
   Funciona con cualquier página de módulo que exponga window.F<clave> = {S|store, save, restoreAll, LES}. */
(function(){
  const key=Object.keys(window).find(k=>/^F[0-9A-Z]{2,4}$/.test(k)&&window[k]&&typeof window[k].restoreAll==='function'&&typeof window[k].save==='function');
  if(!key)return;
  const M=window[key],ST=()=>M.S||M.store;
  const css=document.createElement('style');
  css.textContent='.rs-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:16px;padding:10px 14px;border:1px dashed var(--line,#d9dbe6);border-radius:10px;background:var(--panel,#EDEEF4)}'+
    '.rs-bar span{font-size:14px;color:var(--soft,#666)}.rs-mini{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;font-size:13px;color:var(--soft,#666)}'+
    '.rs-btn{font:inherit;font-size:13px;font-weight:600;border:1px solid var(--pu,#7C51A1);color:var(--pu,#7C51A1);background:#fff;border-radius:8px;padding:6px 12px;min-height:34px;cursor:pointer}.rs-btn:hover{background:var(--pubg,#f1eaf8)}';
  document.head.appendChild(css);
  const cnt=o=>Object.values(o||{}).filter(Boolean).length;
  function simState(k){const s=ST();if(!s||!s.sims)return 0;if(k==='s1'&&s.sims.s1e)return cnt(s.sims.s1e)+(s.sims.s1o?1:0);return cnt(s.sims[k])}
  function clearDom(root){root.querySelectorAll('.choices button').forEach(b=>{b.classList.remove('right','wrong');b.disabled=false});root.querySelectorAll('.fb').forEach(f=>{f.className='fb';f.textContent=''})}
  function decorate(){
    const s=ST();if(!s)return;
    /* Preguntas de las lecciones */
    document.querySelectorAll('.choices[data-l]').forEach(g=>{
      const i=g.dataset.l,mc=g.parentElement,q=M.LES&&M.LES[i]&&M.LES[i].q;let row=mc.querySelector('.rs-mini');
      if(!(s.lq&&s.lq[i])){if(row)row.remove();return}
      if(q&&!g.querySelector('button.right')){g.querySelectorAll('button').forEach(b=>{if(+b.dataset.j===q[2])b.classList.add('right')});const f=mc.querySelector('.fb');if(f){f.className='fb show good';f.textContent=q[3]}}
      if(!row){row=document.createElement('div');row.className='rs-mini';const fb=mc.querySelector('.fb');(fb||g).after(row)}
      const fall=(s.intentos&&s.intentos.lq&&s.intentos.lq[i])||0;
      row.innerHTML=`<span>Ya respondió esta pregunta${fall?` (${fall} intento${fall>1?'s':''} fallido${fall>1?'s':''} antes de acertar)`:''}.</span><button type="button" class="rs-btn" data-rl="${i}">Volver a responder</button>`});
    /* Simuladores */
    document.querySelectorAll('section[data-sub]').forEach(sec=>{
      const k=sec.dataset.sub,wrap=sec.querySelector('.wrap')||sec,n=simState(k);let bar=wrap.querySelector(':scope > .rs-bar');
      if(!n){if(bar)bar.remove();return}
      if(!bar){bar=document.createElement('div');bar.className='rs-bar';wrap.appendChild(bar)}
      bar.innerHTML=`<span>Sus respuestas de este simulador están guardadas (${n} registrada${n>1?'s':''}). Puede revisarlas arriba o empezar de nuevo.</span><button type="button" class="rs-btn" data-rs="${k}">Reiniciar este simulador</button>`});
  }
  document.addEventListener('click',ev=>{
    const s=ST();const b=ev.target.closest('[data-rl],[data-rs]');if(!b||!s)return;
    if(b.dataset.rl!==undefined){const i=b.dataset.rl;delete s.lq[i];const g=document.querySelector(`.choices[data-l="${i}"]`);if(g)clearDom(g.parentElement);M.save();decorate();return}
    const k=b.dataset.rs;if(!confirm('¿Reiniciar este simulador? Sus respuestas se borran; los intentos anteriores quedan registrados.'))return;
    s.intentos=s.intentos||{};s.intentos.reinicios=s.intentos.reinicios||{};s.intentos.reinicios[k]=(s.intentos.reinicios[k]||0)+1;
    if(k==='s1'&&s.sims.s1e){for(const x in s.sims.s1e)delete s.sims.s1e[x];delete s.sims.s1o}
    else if(s.sims[k]){for(const x in s.sims[k])delete s.sims[k][x]}
    const sec=document.querySelector(`section[data-sub="${k}"]`);if(sec)clearDom(sec);
    M.save();M.restoreAll()});
  document.addEventListener('click',ev=>{if(ev.target.closest('.choices button, .relopt button, [data-s], [data-m], [data-a]'))setTimeout(()=>{try{decorate()}catch(e){}},60)});
  /* Se vuelve a decorar cada vez que la página se restaura (por ejemplo, al llegar el avance guardado en la nube) */
  const orig=M.restoreAll;M.restoreAll=function(){const r=orig.apply(this,arguments);try{decorate()}catch(e){}return r};
  decorate();
})();
