// Own tooltips instead of the small native ones: every title (in HTML or set by code) is kept as data-tip and shown in a larger box.
// Loaded first, so el.title = ... in all other scripts already lands in data-tip.
(function(){
  Object.defineProperty(HTMLElement.prototype,'title',{configurable:true,
    get(){return this.getAttribute('data-tip')||''},
    set(v){if(this.getAttribute('data-tip')!==String(v))this.setAttribute('data-tip',v)}});
  const move=el=>{const t=el.getAttribute('title');el.removeAttribute('title');if(t!==null)el.setAttribute('data-tip',t)};
  const sweep=root=>{if(root.nodeType!==1)return;if(root.hasAttribute('title'))move(root);root.querySelectorAll('[title]').forEach(move)};
  const tip=document.createElement('div');tip.className='tip';tip.hidden=true;
  let cur=null,timer=0,mx=0,my=0;
  const place=()=>{const r=tip.getBoundingClientRect(),W=innerWidth,H=innerHeight;let x=mx+14,y=my+18;if(x+r.width>W-6)x=Math.max(6,W-6-r.width);if(y+r.height>H-6)y=Math.max(6,my-12-r.height);tip.style.left=x+'px';tip.style.top=y+'px'};
  const show=()=>{if(!cur)return;const t=cur.getAttribute('data-tip');if(!t){tip.hidden=true;return}if(tip.textContent!==t)tip.textContent=t;tip.hidden=false;place()};
  const hide=()=>{cur=null;clearTimeout(timer);tip.hidden=true};
  function start(){
    document.body.appendChild(tip);sweep(document.body);
    new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'){if(m.target.hasAttribute('title'))move(m.target);else if(m.target===cur)show()}else m.addedNodes.forEach(sweep)}})
      .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title','data-tip']});
    document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;
      const el=e.target.closest&&e.target.closest('[data-tip]');
      if(el!==cur){cur=el;clearTimeout(timer);tip.hidden=true;if(el)timer=setTimeout(show,300)}else if(!tip.hidden)place()});
    document.addEventListener('pointerdown',hide);document.addEventListener('scroll',hide,true);
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
