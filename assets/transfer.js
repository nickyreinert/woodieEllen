// Save transfer without an account: the save (only values that differ from the start state) is deflated, base64url-encoded and
// shipped as a link "…#s=<data>". The link is shown as a QR code and as copyable text; opening it on another device offers the import.
(function(){
  const PREFIX='1.';
  const b64=u8=>{let s='';for(const b of u8)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const unb64=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(s,c=>c.charCodeAt(0))};
  const pipe=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

  async function encode(){
    const d={};for(const k of Object.keys(initial))if(state[k]!==initial[k])d[k]=state[k];
    return PREFIX+b64(await pipe(new TextEncoder().encode(JSON.stringify(d)),new CompressionStream('deflate-raw')));
  }
  async function decode(code){
    code=code.trim();const m=code.match(/#s=([^&\s]+)/);if(m)code=m[1];
    if(!code.startsWith(PREFIX))throw new Error('Unbekanntes Format');
    const raw=JSON.parse(new TextDecoder().decode(await pipe(unb64(code.slice(PREFIX.length)),new DecompressionStream('deflate-raw'))));
    const out={};
    for(const k of Object.keys(initial)){if(k in raw){if(!Number.isFinite(raw[k])||raw[k]<0)throw new Error('Ungültiger Wert: '+k);out[k]=raw[k]}}
    if(!Object.keys(out).length)throw new Error('Leerer Spielstand');
    return out;
  }
  const linkOf=code=>(location.protocol==='file:'?'https://nickyreinert.github.io/woodieEllen/':location.origin+location.pathname)+'#s='+code;

  function applyImport(d){
    if(!confirm('Aktuellen Spielstand auf diesem Gerät überschreiben?'))return false;
    freezeSave=true;
    state={...initial,...d,muted:state.muted,ambVol:state.ambVol};
    freezeSave=false;save();freezeSave=true;
    history.replaceState(null,'',location.pathname);location.reload();return true;
  }

  function qrSvg(text){
    for(const ec of ['L']){const q=qrcode(0,ec);q.addData(text,'Byte');q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}
  }

  async function open(){
    save();
    const code=await encode(),link=linkOf(code);
    const box=document.createElement('div');box.className='xfer';
    const close=()=>box.remove();
    box.addEventListener('click',e=>{if(e.target===box)close()});
    let qr;try{qr=qrSvg(link)}catch(e){qr=''}
    box.innerHTML='<div><h3>📲 Spielstand übertragen</h3><p>Auf dem neuen Gerät die Kamera auf den Code halten (oder den Link öffnen). Dort erscheint die Frage, ob der Spielstand übernommen werden soll.</p>'
      +(qr?'<div class="qr">'+qr+'</div>':'<p>Der Spielstand ist für einen QR-Code zu groß – bitte den Link kopieren.</p>')
      +'<textarea readonly></textarea><button data-a="copy">🔗 Link kopieren</button><hr><p>Spielstand von einem anderen Gerät einfügen (Link oder Code):</p><textarea data-in placeholder="Link oder Code hier einfügen"></textarea><button data-a="imp">📥 Importieren</button><button data-a="close">Schließen</button></div>';
    const [ta,tin]=box.querySelectorAll('textarea');ta.value=link;
    box.addEventListener('click',async e=>{
      const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
      if(a==='close')close();
      if(a==='copy'){ta.select();try{await navigator.clipboard.writeText(link)}catch(_){document.execCommand('copy')}toast('Link kopiert.',2000)}
      if(a==='imp'){try{applyImport(await decode(tin.value))}catch(err){toast('Import fehlgeschlagen: '+err.message,4000)}}
    });
    document.body.appendChild(box);
  }

  document.getElementById('xfer').addEventListener('click',open);
  const m=location.hash.match(/^#s=(.+)$/);
  if(m)decode(location.hash).then(d=>{if(!applyImport(d))history.replaceState(null,'',location.pathname)},err=>{toast('Link ungültig: '+err.message,5000);history.replaceState(null,'',location.pathname)});
  window.saveTransfer={encode,decode};
})();
