/* The notebook, the account forms, and what each #name in the address opens. */
{
const sheet=$('sheet'),page=$('page');
let turn=0,here=null,began=false,timer=0;const scrolls={};
const stops=p=>STOPS.filter(s=>s.prov===p),done=l=>l.filter(s=>Store.entry(s.id).been).length,town=id=>STOPS.find(s=>s.id===id);
const nice=d=>d?new Date(d+'T12:00').toLocaleDateString('en-PH',{day:'numeric',month:'short',year:'numeric'}):'';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,wide=()=>innerWidth>=900;
const count=l=>`<p class="count"><b id="count">${done(l)} of ${l.length} towns stamped</b></p>`;
/* photo frame with scooped corners */
const frame=(u,alt)=>`<div class="frame"><div><img src="${esc(u)}" alt="${alt}"></div></div>`;
const curl='<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M44 24C30 26 18 24 14 16C11 8 20 3 25 8C29 13 23 19 18 15M30 24C24 30 10 29 2 23" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
function paper(t,html){page.innerHTML=`<header class="head">${curl}<h1 class="plate" id="plate">${t}</h1>${curl}</header>${html}`}

/* the places of one province, as a grid of framed cards */
function album(id){const p=PROV[id],l=stops(id);paper(p[0],`${count(l)}<p>${p[1]}</p><div class="album">${l.map(s=>{const ph=Store.photosOf(s.id)[0]?.url;return`<a href="#${s.id}">${frame(ph||scene(s.art),'')}<b>${s.name}</b><span>${s.town}</span>${Store.entry(s.id).been?'<em>Been here</em>':''}</a>`}).join('')}</div>`)}

/* ---- one town ---- */
function stop(s){
 const l=stops(s.prov),nx=l[(l.indexOf(s)+1)%l.length],p=PROV[s.prov],e=Store.entry(s.id);
 paper(s.name,`<p class="where">${s.town}, ${p[0]}</p><figure class="shot" id="shot"></figure>
 <p>${s.text}${s.src?` <a href="${s.src}" target="_blank" rel="noopener">Read more</a>`:''}</p>
 <div class="visit"><button class="btn main" id="been" type="button"></button><div><label for="date">Date of visit</label><input id="date" type="date" value="${esc(e.date)}"></div></div>
 <h3>My photos</h3><div class="photos" id="photos"></div><p class="note" id="pstat" role="status"></p>
 <label for="note" class="big">My diary entry</label><textarea id="note" maxlength="5000" placeholder="Who came along? What did you eat?">${esc(e.note)}</textarea><p class="note" id="saved" role="status">${Store.user?'':Store.cloud?'You are not signed in. This page is saved on this device only.':''}</p>
 <a class="btn wide" href="#${nx.id}">Next town: ${nx.town}</a><a class="btn wide" data-list href="#${s.prov}">All places in ${p[0]}</a>`);
 const face=()=>{const q=Store.entry(s.id),ph=Store.photosOf(s.id);$('been').textContent=q.been?'Remove stamp':'Stamp as visited';$('been').classList.toggle('main',!q.been);
  $('shot').innerHTML=`${frame(ph[0]?.url||scene(s.art),ph[0]?.url?`My photo of ${s.name}`:`Drawing of ${s.name}`)}${ph[1]?.url?`<div class="second">${frame(ph[1].url,'')}</div>`:''}${q.been?stampArt(nice(q.date)):''}`};
 const grid=()=>{const ph=Store.photosOf(s.id);$('photos').innerHTML=ph.map((x,i)=>`<button type="button" class="ph" data-p="${esc(x.id)}" aria-label="Open photo ${i+1}">${x.url?`<img src="${esc(x.url)}" alt="">`:'Photo unavailable'}</button>`).join('')+(ph.length<MAX_PHOTOS?`<label class="add" for="file"><svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M17 5v24M5 17h24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>Add photos<input id="file" type="file" accept="image/*" multiple></label>`:'');
  const f=$('file');if(f)f.onchange=()=>add([...f.files]);
  $('photos').querySelectorAll('.ph').forEach(b=>b.onclick=()=>view(Store.photos.find(x=>x.id===b.dataset.p),s,()=>{grid();face()}))};
 async function add(files){
  const room=MAX_PHOTOS-Store.photosOf(s.id).length,take=files.slice(0,room);let bad=0,fail=0;$('file').disabled=true;
  for(let i=0;i<take.length;i++){if($('pstat'))$('pstat').textContent=`Adding photo ${i+1} of ${take.length}…`;try{await Store.addPhoto(s.id,take[i])}catch(x){x.message==='unreadable'?bad++:fail++}}
  if(here!==s.id)return;grid();face();
  $('pstat').textContent=[fail&&`${fail} could not be saved. Check your connection and try again.`,bad&&`${bad} could not be opened. Try a JPEG or PNG.`,files.length>room&&`Each town holds ${MAX_PHOTOS} photos, so the rest were left out.`].filter(Boolean).join(' ')||(Store.user?'Added. Only you can see your photos.':'Added. Photos are kept on this device only.');
 }
 face();grid();
 $('been').onclick=()=>{Store.save(s.id,{been:!Store.entry(s.id).been});face()};
 $('date').onchange=v=>{Store.save(s.id,{date:v.target.value});face()};
 $('note').oninput=v=>Store.save(s.id,{note:v.target.value});
}
function view(ph,s,after){
 const d=$('viewer');let sure=false;
 d.innerHTML=`<img src="${esc(ph.url)}" alt="My photo of ${s.name}"><div class="row"><button class="btn" id="vc" type="button">Close</button><button class="btn" id="vd" type="button">Delete photo</button></div><p id="vm" role="status"></p>`;d.showModal();
 $('vc').onclick=()=>d.close();
 $('vd').onclick=async()=>{if(!sure){sure=true;$('vd').textContent='Yes, delete it';$('vd').classList.add('main');$('vm').textContent='This photo will be gone for good.';return}
  $('vd').disabled=true;try{await Store.removePhoto(ph);d.close();if(here===s.id)after()}catch{$('vd').disabled=false;$('vm').textContent='The photo was not deleted. Check your connection and try again.'}};
}

/* ---- my diary: every town with something in it ---- */
function mine(){
 const l=STOPS.filter(s=>Store.hasEntry(s.id)).sort((a,b)=>(Store.entry(b.id).date||'').localeCompare(Store.entry(a.id).date||''));
 paper(`${Store.user?`${esc(Store.name)}’s diary`:'My diary'}`,`${Store.problem?`<p class="warn">${Store.problem}</p><button class="btn" id="again" type="button">Load my diary again</button>`:count(STOPS)}`+(l.length?l.map((s,i)=>{const e=Store.entry(s.id),ph=Store.photosOf(s.id).filter(x=>x.url);return`<a class="memo" href="#${s.id}"><span class="pics">${ph.length?ph.slice(0,3).map(x=>`<img src="${esc(x.url)}" alt="">`).join(''):art(s.art)}</span><b>${s.name}</b><span class="when">${s.town}${e.date?`, ${nice(e.date)}`:''}${e.been?', been here':''}</span>${e.note?`<span class="txt">${esc(e.note)}</span>`:''}</a>`}).join('')
 :Store.problem?'':`<div class="empty">${art('park')}<p>Your diary is empty. Open a town, stamp it, and add a photo or a note.</p><a class="btn main" href="#cagayan-valley">Pick a town</a></div>`));
 if($('again'))$('again').onclick=()=>Store.reload();
}

/* ---- account ---- */
let form='in';
const why=e=>{const c=e?.code||'',m=e?.message||'';return c==='invalid_credentials'?'That email and password don’t match. Check both, or reset your password.':c==='email_not_confirmed'?'Open the confirmation email we sent you first, then sign in.':/user_already_exists|email_exists/.test(c)?'That email already has a diary. Sign in instead.':c==='email_address_not_authorized'?'Sign-up emails aren’t set up for this site yet. Please tell the site owner.':c==='weak_password'?'Pick a longer password that is harder to guess.':c==='same_password'?'Pick a password you haven’t used here before.':/rate_limit/.test(c)?'Too many tries. Wait a few minutes, then try again.':/email_address_invalid|validation_failed/.test(c)?'Check the email address.':/fetch|network/i.test(m)?'You seem to be offline. Check your connection and try again.':'That didn’t work. Please try again.'};
const field=(id,l,t,a,x='')=>`<label for="${id}">${l}</label><input id="${id}" type="${t}" autocomplete="${a}" required ${x}>`;
async function account(){
 const k=turn;const off=Store.cloud?'':'disabled';
 if(Store.user&&Store.recovering){paper('New password',`<form id="f">${field('np','New password','password','new-password','minlength="8"')}<p class="note">At least 8 characters.</p><button class="btn main wide">Save new password</button><p id="fm" role="status"></p></form>`);
  return go(async()=>{const r=await Store.sb.auth.updateUser({password:$('np').value});if(r.error)throw r.error;Store.recovering=false;account()})}
 if(Store.user){
  paper(`Hi, ${esc(Store.name)}`,`<p class="where">${esc(Store.user.email)}</p><div id="guest"></div><form id="f">${field('dn','Name on your diary','text','nickname',`maxlength="40" value="${esc(Store.name)}"`)}<button class="btn wide">Save name</button><p id="fm" role="status"></p></form><p>Your notes and photos are private to your account.</p><button class="btn wide" id="out" type="button">Sign out</button><p id="om" role="status"></p>`);
  go(async()=>{const n=$('dn').value.trim();if(!n)return;await Store.rename(n);$('plate').textContent='Hi, '+n;$('fm').textContent='Name saved.'});
  $('out').onclick=async()=>{$('out').disabled=true;try{await Store.signOut()}catch(e){$('out').disabled=false;$('om').textContent=e.message==='unsent'?'Some notes haven’t been sent yet. Connect to the internet, then sign out.':why(e)}};
  const n=await Store.guestCount();if(n&&turn===k&&$('guest')){$('guest').innerHTML=`<div class="slip"><p><b>This device has ${n} ${n===1?'town':'towns'} saved from before you signed in.</b></p><p>Only add them if they’re yours.</p><button class="btn main wide" id="imp" type="button">Add them to my account</button><p id="im" role="status"></p></div>`;
   $('imp').onclick=async()=>{$('imp').disabled=true;$('im').textContent='Adding…';try{const left=await Store.importGuest();$('guest').innerHTML=`<p role="status">Added to your account.${left?` ${left} stayed on this device because your account already had something there.`:''}</p>`}catch{$('imp').disabled=false;$('im').textContent='Not everything was added. Check your connection and try again.'}}}
  return}
 const up=form==='up',re=form==='reset';
 paper(up?'Start your diary':re?'Reset password':'Sign in',`<p class="where">${up?'Make your own diary with your trips, notes and photos.':re?'We’ll email you a link to set a new one.':'Open your diary on any phone.'}</p>${off?`<p class="slip">Preview only: ${Store.offline?'accounts could not be reached. Check your connection and reload.':'accounts aren’t connected yet, so this form is switched off. You can still stamp towns and add photos on this device.'}</p>`:''}<form id="f"><fieldset ${off}>${up?field('dn','Name on your diary','text','nickname','maxlength="40"'):''}${field('em','Email','email','email')}${re?'':field('pw','Password','password',up?'new-password':'current-password',up?'minlength="8"':'')+(up?'<p class="note">At least 8 characters.</p>':'')}<button class="btn main wide">${up?'Create my diary':re?'Email me the link':'Sign in'}</button></fieldset><p id="fm" role="status"></p></form>
 <div class="swap">${up?'':'<button type="button" data-f="up">New here? Create a diary</button>'}${up||re?'<button type="button" data-f="in">I already have a diary</button>':'<button type="button" data-f="reset">Forgot your password?</button>'}</div>`);
 $('page').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{form=b.dataset.f;account()});
 const back=location.origin+location.pathname;
 go(async()=>{const em=$('em').value.trim();
  if(re){const r=await Store.sb.auth.resetPasswordForEmail(em,{redirectTo:back});if(r.error)throw r.error;$('fm').textContent='If that email has a diary, a reset link is on its way. Open it on this device.';return}
  if(up){const r=await Store.sb.auth.signUp({email:em,password:$('pw').value,options:{data:{display_name:$('dn').value.trim()},emailRedirectTo:back}});if(r.error)throw r.error;if(!r.data.session)$('fm').textContent='Almost there. Open the link we emailed you to finish.';return}
  const r=await Store.sb.auth.signInWithPassword({email:em,password:$('pw').value});if(r.error)throw r.error});
}
function go(f){$('f').onsubmit=async e=>{e.preventDefault();const b=$('f').querySelector('.btn');b.disabled=true;$('fm').textContent='One moment…';try{await f();if($('fm')?.textContent==='One moment…')$('fm').textContent=''}catch(x){if($('fm'))$('fm').textContent=why(x)}b.disabled=false}}

/* ---- what each address opens ---- */
const kind=h=>h==='my-diary'||h==='account'?'full':town(h)||PROV[h]?'half':'';
/* on a phone a province shows its map first; its list opens on request */
let ask=false;
function fill(h){const s=town(h);h==='my-diary'?mine():h==='account'?account():s?stop(s):PROV[h]&&album(h)}
/* the part of the map the notebook leaves visible */
function free(k){const[W,H]=World.size();return wide()?{l:k?60:150,t:110,r:k?W-Math.min(W*.52,720)-40:W-150,b:H-110}:{l:8,t:66,r:W-8,b:k?H*.4:H-146}}
function aim(h,o={}){const s=town(h),k=sheet.classList.contains('open')?'half':'';if(s)World.active=s.prov;
 if(s){const[x,y]=World.at(h),f=free(k);World.go([x,y,x,y],f,{...o,most:World.fit[s.prov]*1.500,least:World.fit[s.prov]*1.500});return}
 World.active=PROV[h]?h:s?s.prov:null;
 if(PROV[h]){World.go(World.VIEW[h],free(k),{...o,least:World.fit[h]*(k?.8:.97),most:World.fit[h]*1.02});return}
 if(h==='my-diary'||h==='account')return o.fast?aim('',o):0;
 const[W,H]=World.size();World.go(World.VIEW[h]||World.BOX[h]||World.BOX[''],World.VIEW[h]?{l:8,t:wide()?90:66,r:W-8,b:H-(wide()?160:146)}:World.BOX[h]&&h?{l:30,t:84,r:W-30,b:H-146}:{l:2,t:wide()?30:66,r:W-2,b:H-(wide()?100:88)},o)}
function open(on,k){sheet.classList.toggle('open',on);sheet.classList.toggle('full',k==='full');sheet.inert=!on;World.covered=on&&k==='full'&&!wide();document.body.classList.toggle('reading',on)}
function strip(h){const p=PROV[h],s=town(h),c=$('caption');clearInterval(timer);c.className='caption'+(h?'':' top');
 if(p||s){const q=PROV[h||0]||PROV[s.prov];c.innerHTML=s?`Open ${s.town}`:`See ${stops(h).length} places in ${q[0]}`;c.classList.add('ask');c.onclick=()=>{open(true,'half');aim(h)};return}
 c.onclick=null;
 if(h==='cagayan-valley'){c.innerHTML='Pick a province to explore';return}
 const g=ISLES.findIndex(i=>i[0]===h);if(g>0){c.innerHTML=`<b>${ISLES[g][1]}</b> has no diary pages yet`;return}
 if(g===0){c.innerHTML='Tap <b>Region 2</b> to start exploring';return}
 const L=World.homes(),order=[3,7,11,2,5,13,0,8,9,1,4,6,12,10];let n=0;
 const say=i=>{L.forEach((p,j)=>p.e.classList.toggle('on',i===j));c.innerHTML=`<b>${HOME[i][0]}</b>, ${HOME[i][1]}`};
 L.forEach((p,i)=>p.e.onclick=()=>{hold=Date.now()+6000;p.e.classList.remove('on');void p.e.offsetWidth;say(i)});
 c.innerHTML='Drag to look around, tap to visit';timer=setInterval(()=>{if(Date.now()>hold&&!document.hidden&&!sheet.classList.contains('open'))say(order[n++%L.length])},2900)}
let hold=0;
function back(h){const s=town(h),b=$('back');const[to,t]=s?[s.prov,PROV[s.prov][0]]:PROV[h]?['cagayan-valley','Cagayan Valley']:h?['','Whole map']:[];b.hidden=!t;if(t){b.href='#'+to;b.querySelector('span').textContent=t}}
/* Page turning. The old page is lifted onto its own sheet of solid paper, then swings on its left edge until it is
   edge-on. Going back swings the earlier page in from the left instead. */
function lift(y){const leaf=document.createElement('div'),old=document.createElement('div');leaf.className='leaf';leaf.inert=true;leaf.setAttribute('aria-hidden','true');old.className='page';old.append(...page.childNodes);old.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));leaf.append(old);leaf.insertAdjacentHTML('beforeend','<div class="shade"></div>');sheet.append(leaf);old.scrollTop=y;return leaf}
async function turnPage(leaf,backward){
 const flat='perspective(2400px) rotateY(0deg)',edge='perspective(2400px) rotateY(-90deg)',near='perspective(2400px) rotateY(-86deg)',o={duration:620,fill:'both'};
 if(backward){leaf.classList.add('under');page.style.zIndex=2;page.style.transform=near}
 await Promise.race([Promise.all([...page.querySelectorAll('img')].slice(0,6).map(m=>m.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,150))]);
 if(backward)await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 page.style.transform='';if(!leaf.isConnected){page.style.zIndex='';return}
 const shade=leaf.lastChild,end=()=>{leaf.remove();page.style.zIndex=''};
 const move=backward?page.animate([{transform:near},{transform:flat}],{...o,fill:'backwards',easing:'cubic-bezier(.42,.1,.4,1)'}):leaf.animate([{transform:flat},{transform:edge}],{...o,easing:'cubic-bezier(.55,.02,.8,.55)'});
 shade.animate(backward?[{opacity:0},{opacity:.3}]:[{opacity:0},{opacity:.55}],o);move.onfinish=end;move.oncancel=end;
}
function show(){
 const h=decodeURIComponent(location.hash.slice(1)),was=here,k=kind(h),known=k||World.BOX[h];turn++;if($('viewer').open)$('viewer').close();
 if(was)scrolls[was]=page.scrollTop;here=known?h:'';back(here);strip(here);marks();
 sheet.querySelectorAll('.leaf').forEach(e=>e.remove());page.getAnimations().forEach(a=>a.cancel());
 const turning=sheet.classList.contains('open')&&k&&was!==here&&!calm()?lift(scrolls[was]||0):null;
 if(k){fill(h);
  page.scrollTop=PROV[h]?scrolls[h]||0:0;if(turning)turnPage(turning,!!(PROV[h]&&town(was)))}
 const up=!!k&&(!PROV[h]||wide()||ask);ask=false;open(up,k);aim(here,began?{}:{fast:1});
 document.querySelectorAll('.tabs a').forEach(a=>{const on=a.hash==='#my-diary'?h==='my-diary':a.hash==='#account'?h==='account':h!=='my-diary'&&h!=='account';on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(began&&up){$('plate').tabIndex=-1;$('plate').focus({preventScroll:true})}began=true;
}
const marks=()=>World.pins.forEach(p=>p.kind==='town'&&p.e.classList.toggle('been',Store.entry(p.id).been));
/* links to the page you are already on should still respond */
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a||e.defaultPrevented)return;if(a.getAttribute('href').slice(1)===here){e.preventDefault();const k=kind(here);if(k)open(true,k);aim(here)}});
const shut=()=>{if(kind(here)==='full')location.hash='';else{open(false);aim(here);strip(here)}};
$('close').onclick=shut;addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('open')&&!$('viewer').open)shut()});
$('zin').onclick=()=>World.zoom(1.7);$('zout').onclick=()=>World.zoom(1/1.7);
/* pull the page down to close it */
{let y0=null,dy=0;const g=$('grip');g.onpointerdown=e=>{if(e.target.closest('button'))return;y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId);sheet.style.transition='none'};g.onpointermove=e=>{if(y0==null||wide())return;dy=Math.max(0,e.clientY-y0);sheet.style.transform=`translateY(${dy}px)`};const end=()=>{if(y0==null)return;y0=null;sheet.style.transition=sheet.style.transform='';if(dy>70)shut()};g.onpointerup=end;g.onpointercancel=end}
document.addEventListener('click',e=>{ask=!!e.target.closest?.('[data-list]')},true);
addEventListener('hashchange',show);
let rw=innerWidth,rh=innerHeight;addEventListener('resize',()=>{const typing=/TEXTAREA|INPUT/.test(document.activeElement?.tagName);if(innerWidth===rw&&(typing||innerHeight===rh))return;rw=innerWidth;rh=innerHeight;World.resize();aim(here,{fast:1})});
Store.onstatus=t=>{const e=$('saved');if(e)e.textContent=t};
Store.onchange=()=>{
 if(!began)return;marks();if(Store.recovering&&here!=='account'){location.hash='account';return}
 const a=document.activeElement;if((page.contains(a)&&/TEXTAREA|INPUT/.test(a.tagName)&&here!=='account')||$('viewer').open||!kind(here))return;
 const y=page.scrollTop;fill(here);page.scrollTop=y;
};
/* flowers cover the screen, then part to show the map */
$('flowers').innerHTML=[['white','a'],['orange','b'],['white','c'],['orange','d']].map(([k,c])=>`<img src="${FLOWERS[k]}" class="${c}" alt="" draggable="false">`).join('');
const cur=$('curtain');if(!calm())cur.innerHTML=[[-20,-14,-1,-1],[52,-18,1,-1],[-24,28,-1,0],[62,24,1,0],[16,14,0,-1],[-16,66,-1,1],[54,62,1,1],[18,52,0,1]].map(([x,y,a,b],i)=>`<img src="${FLOWERS[i%3===1?'white':'orange']}" alt="" style="left:${x}%;top:${y}%;--x:${a*115}vmax;--y:${b*105}vmax;--r:${i*47}deg">`).join('');
/* the map is fully painted behind the flowers first, so opening only has to slide a few pictures */
const soon=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms))]).catch(()=>{}),next=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
(async()=>{
 await soon(Promise.all([document.fonts.load('800 16px Grandstander'),document.fonts.load('500 16px Mali'),...[...document.images].map(m=>m.decode())]),1200);
 World.start();show();const still=World.covered;World.covered=true;await soon(Promise.all([...document.images].map(m=>m.decode())),500);await next();
 cur.classList.add('part');setTimeout(()=>{cur.remove();World.covered=still},1350);Store.start();
})();
}
