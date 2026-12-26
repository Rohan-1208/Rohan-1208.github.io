/* AppealDesk online upload. Everything is encrypted here, in the browser, before it leaves the PC. */
const $=s=>document.querySelector(s),C=['GSTAT','ITAT','Other'];let S=[],court='GSTAT',sel=null,sig='';
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const enc=new TextEncoder,dec=new TextDecoder,PART=5*1024*1024;let cfg,ses=null,key=null,cases=[],wait=[],seen=null;
const b64=b=>{let s='';b=new Uint8Array(b);for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const derive=async(p,salt,n)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:n},await crypto.subtle.importKey('raw',enc.encode(p.trim().normalize('NFKC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
async function seal(d,about){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(about)},key,d),o=new Uint8Array(12+c.byteLength);o.set(iv);o.set(new Uint8Array(c),12);return o}
const open_=(d,about,k=key)=>crypto.subtle.decrypt({name:'AES-GCM',iv:d.subarray(0,12),additionalData:enc.encode(about)},k,d.subarray(12));
/* "Stay signed in" keeps the sign-in and an unreadable copy of the key in this browser */
const db=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('appealdesk',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=()=>no(t.error)}});
let keep=false;const saveS=()=>keep?db('readwrite',o=>o.put({ses,key},'me')).catch(()=>{}):0,forget=()=>db('readwrite',o=>o.delete('me')).catch(()=>{});
async function req(u,o={}){let r;try{r=await fetch(cfg.url+u,{...o,headers:{apikey:cfg.key,...(ses?{Authorization:'Bearer '+ses.access_token}:{}),...o.headers}})}catch(e){const x=Error('No internet connection');x.net=1;throw x}
 const t=await r.text();let j=null;try{j=JSON.parse(t)}catch(e){}if(!r.ok){const x=Error(j&&(j.msg||j.error_description||j.message||j.error)||'The server answered '+r.status);x.status=r.status;throw x}return j}
let refreshing=null;
async function fresh(){if(Date.now()<ses.ends)return;refreshing=refreshing||(async()=>{try{const t=ses.refresh_token;ses={...ses,access_token:cfg.key};const j=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.key},body:JSON.stringify({refresh_token:t})});setS(j);await saveS()}
 catch(e){if(e.net)throw e;await leave();throw Error('Sign in again')}finally{refreshing=null}})();return refreshing}
const setS=j=>{ses={access_token:j.access_token,refresh_token:j.refresh_token,uid:j.user.id,ends:Date.now()+(j.expires_in||3600)*1000-120000}};
const rest=async(m,p,b,h={})=>{await fresh();return req('/rest/v1/'+p,{method:m,headers:{'Content-Type':'application/json',Prefer:'return=minimal',...h},body:b?JSON.stringify(b):undefined})};
async function leave(){await forget();ses=key=null;cases=wait=[];S=[];sig='';show(false)}
function show(on){$('#app').hidden=!on;$('#login').hidden=on;if(!on)$('#em').focus()}
async function load(){try{const v=await rest('GET','desk_vault?select=cases,seen_at'),q=await rest('GET','desk_queue?select=id,meta,ready,created_at&order=created_at.asc');
 if(!v.length){await leave();throw Error('The passphrase was reset on the tablet. Sign in again.')}
 cases=v[0].cases?JSON.parse(dec.decode(await open_(un(v[0].cases),'cases'))).cases:[];seen=v[0].seen_at;wait=[];for(const r of q)try{wait.push({id:r.id,ready:r.ready,...JSON.parse(dec.decode(await open_(un(r.meta),r.id)))})}catch(e){}
 $('#lost').hidden=true;merge();show(true);const s=JSON.stringify([S,seen]);if(s!=sig){sig=s;draw()}}catch(e){if(e.net){$('#lost').textContent='No internet connection. Files will not be sent until it is back.';$('#lost').hidden=false}throw e}}
/* What the tablet last reported, plus what is still on its way there */
function merge(){const m=new Map(cases.map(c=>[c.id,{...c,papers:c.papers.map(p=>({...p}))}]));for(const w of wait){const c=w.case;let x=m.get(c.id);if(!x){x={id:c.id,court:c.court,client:c.client,no:'',year:'',bench:'',pan:'',next:'',papers:[],fresh:true};m.set(c.id,x)}
 for(const k of['no','year','bench','pan','next'])if(c[k]!==undefined)x[k]=c[k];if(w.kind=='case'){x.client=c.client;x.court=c.court}if(w.kind=='file'&&w.ready)x.papers.push({title:w.name.replace(/\.[^.]{2,4}$/,''),name:w.name,size:w.size,waiting:true})}S=[...m.values()]}
const ago=t=>{if(!t)return 'The tablet has not connected yet';const m=Math.round((Date.now()-new Date(t))/6e4);return 'Tablet last connected '+(m<2?'just now':m<60?m+' minutes ago':m<1440?Math.round(m/60)+' hours ago':Math.round(m/1440)+' days ago')};
async function sendCase(b){const id=crypto.randomUUID(),x=b.id&&S.find(c=>c.id==b.id);b.id=b.id||crypto.randomUUID();if(!b.client.trim())throw Error('Enter the client name');if((x?x.next:'')==(b.next||''))delete b.next;const m={kind:'case',case:b};
 await rest('POST','desk_queue',{id,meta:b64(await seal(enc.encode(JSON.stringify(m)),id)),parts:0,ready:true});wait.push({id,ready:true,...m});merge();return b.id}
const day=d=>d?new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
const size=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
function draw(){const r=document.documentElement.style;r.setProperty('--c',`var(--${court})`);r.setProperty('--ct',`var(--${court}t)`);
 $('#tabs').replaceChildren(...C.map(c=>{const b=el('button',{onclick(){court=c;sel=null;$('#q').value='';draw()}},c,el('span',{},String(S.filter(x=>x.court==c).length)));b.setAttribute('role','tab');b.setAttribute('aria-selected',c==court);b.style.cssText=`--k:var(--${c});--t:var(--${c}t)`;return b}));
 const w=$('#q').value.toLowerCase().split(/\s+/).filter(Boolean),l=S.filter(x=>x.court==court&&w.every(k=>[x.client,x.no,x.year,x.bench,x.pan].join(' ').toLowerCase().includes(k)));
 $('#list').replaceChildren(...l.map(x=>{const b=el('button',{onclick(){sel=x.id;draw()}},el('b',{},x.client),el('small',{},el('span',{},x.no||x.year||'No appeal number'),el('span',{},x.closed?'Closed':x.next?day(x.next):'')));b.setAttribute('aria-current',x.id==sel);return b}));
 if(!l.length)$('#list').append(el('div',{className:'none'},w.length?'No case matches that.':`No ${court} cases yet.`));$('#foot span').textContent=ago(seen);file()}
function file(){const x=S.find(c=>c.id==sel),f=$('#file');if(!x){f.replaceChildren(el('div',{id:'start'},el('h2',{},`Drop your ${court} case folders here`),el('p',{},'Each folder becomes one case, named after the folder, with all its files inside. Or choose a case on the left to add papers to it.'),el('button',{className:'btn',onclick(){$('#pd').click()}},'Choose a folder'),el('button',{className:'btn quiet',onclick(){edit()}},'New case')));return}
 const t=el('table',{},el('tbody',{},...x.papers.map((p,i)=>el('tr',{},el('td',{},String(i+1)),el('td',{},p.title),el('td',{},size(p.size)),el('td',{className:p.waiting?'wait':''},p.waiting?'Waiting for tablet':'On tablet')))));
 f.replaceChildren(el('div',{id:'cover'},el('div',{},el('h2',{},x.client),el('p',{},[x.no,x.year,x.bench].filter(Boolean).join(', ')||'No appeal number yet'),el('p',{},x.next?'Next hearing '+day(x.next):'No hearing date')),el('button',{className:'btn',onclick(){edit(x)}},'Edit')),
 el('div',{id:'drop'},el('p',{},el('b',{},'Drop files or a folder here'),'They are locked on this PC, then wait online until the tablet collects them.'),el('button',{className:'btn',onclick(){$('#pf').click()}},'Choose files')),el('div',{id:'index'},x.papers.length?t:el('div',{className:'none'},'No papers in this case yet.')))}
function edit(x){const d=$('#dlg'),f=d.querySelector('form');f.reset();d.querySelector('h2').textContent=x?'Edit case':'New case';f.querySelector('.err').textContent='';f.court.value=court;if(x)for(const k of['client','no','year','bench','pan','next','court'])f[k].value=x[k];
 f.onsubmit=async e=>{e.preventDefault();try{const b=Object.fromEntries(new FormData(f));if(x)b.id=x.id;const id=await sendCase(b);court=b.court;sel=id;sig='';d.close();await load()}catch(e){f.querySelector('.err').textContent=e.message}};d.showModal();f.client.focus()}
$('#no').onclick=()=>$('#dlg').close();$('#new').onclick=()=>edit();$('#q').oninput=draw;
/* uploads, one at a time so a slow Wi-Fi still finishes each file */
let Q=[],busy=false,done=0,same=0,bytes=0,sent=0,fail=[];
const junk=n=>/^(\.|~\$|Thumbs\.db$|desktop\.ini$)/i.test(n);
function status(cur){const q=$('#queue');q.hidden=false;const n=done+same+fail.length,all=n+Q.length+(cur?1:0);q.querySelector('b').textContent=cur?`Sending ${n+1} of ${all}`:fail.length?`${done} sent, ${fail.length} not sent`:done?`${done} ${done==1?'file':'files'} sent. The tablet will collect ${done==1?'it':'them'}.`:'Nothing new to send';
 q.querySelector('i').style.width=(cur&&bytes?sent/bytes*100:100)+'%';q.querySelector('small').textContent=cur||[same?`${same} already there`:'',...fail].filter(Boolean).join('\n');$('#qx').hidden=!!cur}
$('#qx').onclick=()=>{$('#queue').hidden=true};
async function put(id,name,f){const c=S.find(x=>x.id==id),was=sent;if(!c)throw Error('Case not found');const pend=wait.filter(w=>w.kind=='file'&&w.ready&&w.case.id==id);
 if(c.papers.some(p=>p.name==name&&p.size==f.size)||pend.some(w=>w.name==name&&w.size==f.size)){sent=was+f.size;return{already:true}}
 const q=crypto.randomUUID(),n=Math.ceil(f.size/PART);if(n>200)throw Error('Larger than 1 GB. Use Wi-Fi upload for this one.');const m={kind:'file',name,size:f.size,case:{id:c.id,client:c.client,court:c.court}};
 await rest('POST','desk_queue',{id:q,meta:b64(await seal(enc.encode(JSON.stringify(m)),q)),parts:n,bytes:f.size,ready:false});
 try{for(let i=0;i<n;i++){const d=await seal(await f.slice(i*PART,(i+1)*PART).arrayBuffer(),`${q}/${i}/${n}`);for(let t=0;;t++)try{await fresh();await req(`/storage/v1/object/desk-inbox/${ses.uid}/${q}/${i}`,{method:'POST',headers:{'Content-Type':'application/octet-stream','x-upsert':'true'},body:d});break}catch(e){if(t>3||(e.status&&e.status<500&&e.status!=429))throw e;await new Promise(r=>setTimeout(r,1500*2**t))}
 sent=was+Math.min(f.size,(i+1)*PART);status(name)}
 await rest('PATCH','desk_queue?id=eq.'+q,{ready:true})}catch(e){sent=was+f.size;try{await req('/storage/v1/object/desk-inbox',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:Array.from({length:n},(_,i)=>`${ses.uid}/${q}/${i}`)})});await rest('DELETE','desk_queue?id=eq.'+q)}catch(_){}
 throw Error(/quota|exceed|storage limit/i.test(e.message)?'Online space is full. Open the app on the tablet to collect files, then try again.':e.message)}
 wait.push({id:q,ready:true,...m});merge();return{}}
async function add(id,files){files=files.filter(x=>!junk(x.f.name)&&x.f.size>0);if(!files.length)return;files.sort((a,b)=>a.name.split(' - ').length-b.name.split(' - ').length||a.name.localeCompare(b.name,'en',{numeric:true}));if(!busy){done=same=bytes=sent=0;fail=[]}for(const x of files){Q.push({id,...x});bytes+=x.f.size}if(busy)return;busy=true;
 while(Q.length){const u=Q.shift();status(u.name);try{(await put(u.id,u.name,u.f)).already?same++:done++}catch(e){fail.push(u.name+': '+e.message)}if(done%5==0)load().catch(()=>{})}busy=false;status();draw();load().catch(()=>{})}
const nm=p=>{const a=p.split('/').filter(Boolean);return a.length>1?a.slice(-2).join(' - '):a[0]};
async function folders(m){let last;for(const[n,l]of m){if(!l.some(x=>!junk(x.f.name)&&x.f.size))continue;const ex=S.find(c=>c.court==court&&c.client.toLowerCase()==n.toLowerCase());last=ex?ex.id:await sendCase({client:n,court});add(last,l)}if(last&&m.size==1)sel=last;sig='';load()}
const walk=(e,p='')=>new Promise((ok,no)=>{if(e.isFile)return e.file(f=>ok([{f,name:p+f.name}]),no);const r=e.createReader(),o=[];(function more(){r.readEntries(async l=>{if(!l.length)return ok(o);for(const x of l)o.push(...await walk(x,p+e.name+'/'));more()},no)})()});
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('over')});addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('over')});
addEventListener('drop',async e=>{e.preventDefault();document.body.classList.remove('over');if($('#app').hidden)return;const plain=[...e.dataTransfer.files];const es=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
 try{if(sel){const id=sel,l=es.length?[]:plain.map(f=>({f,name:f.name}));for(const x of es)for(const y of await walk(x))l.push({f:y.f,name:nm(y.name.split('/').slice(x.isDirectory?1:0).join('/'))});add(id,l)}
 else{const m=new Map();for(const x of es)if(x.isDirectory)m.set(x.name,(await walk(x)).map(y=>({f:y.f,name:nm(y.name.split('/').slice(1).join('/'))})));if(m.size)await folders(m);else alert('Choose a case first, then drop the files. To make a new case, drop a folder.')}}catch(e){alert(e.message||'Those files could not be read')}});
$('#pf').onchange=e=>{add(sel,[...e.target.files].map(f=>({f,name:f.name})));e.target.value=''};
$('#pd').onchange=e=>{const m=new Map();for(const f of e.target.files){const a=f.webkitRelativePath.split('/'),n=a.shift();if(!m.has(n))m.set(n,[]);m.get(n).push({f,name:nm(a.join('/'))})}e.target.value='';folders(m).catch(e=>alert(e.message))};
$('#login form').onsubmit=async e=>{e.preventDefault();const er=$('#login .err'),bt=$('#login .btn');er.textContent='';bt.disabled=true;bt.textContent='Signing in';try{if(!cfg||!cfg.url)throw Error('This site is not finished yet');ses=null;
 try{setS(await req('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:$('#em').value.trim(),password:$('#pw').value})}))}catch(x){throw x.net?x:Error('That email or password is not right')}
 const v=await rest('GET','desk_vault?select=salt,iterations,verifier');if(!v.length)throw Error('Turn on online upload on the tablet first. That is where the passphrase is chosen.');
 const k=await derive($('#pp').value,un(v[0].salt),v[0].iterations);try{await open_(un(v[0].verifier),'verify',k)}catch(x){throw Error('That passphrase is not right')}
 key=k;keep=$('#keep').checked;await saveS();$('#pw').value=$('#pp').value='';await load()}catch(x){ses=null;er.textContent=x.message}finally{bt.disabled=false;bt.textContent='Sign in'}};
$('#out').onclick=()=>{if(!busy||confirm('Files are still being sent. Sign out anyway?'))leave()};
addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});
(async()=>{try{cfg=await(await fetch('config.json',{cache:'no-store'})).json();cfg.url=(cfg.url||'').replace(/\/$/,'')}catch(e){cfg={}}let m;try{m=await db('readonly',o=>o.get('me'))}catch(e){}if(m&&m.key&&cfg.url){({ses,key}=m);keep=true;try{await load()}catch(e){if(!e.net)show(false);else $('#lost').hidden=false}}else show(false);
 if(!cfg.url)$('#login .err').textContent='This site is not finished yet.';setInterval(()=>{if(key&&ses&&!busy&&!document.hidden)load().catch(()=>{})},20000)})();
