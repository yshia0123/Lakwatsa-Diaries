/* Diary storage.
   - Signed in (Supabase configured): entries and photos live in the person's private account.
   - Otherwise: they stay on this device (localStorage + IndexedDB). */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MAX_PHOTOS=6;
const Store={sb:null,user:null,name:'',entries:{},photos:[],recovering:false,ready:false,cloud:false,onchange:()=>{},onstatus:()=>{}};
{
const KEY='lakwatsa-diary-1',blank=()=>({been:false,date:'',note:''}),known=id=>STOPS.some(s=>s.id===id);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}};
const write=(k,v)=>{try{Object.keys(v).length?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k);return true}catch{return false}};
const unsentKey=()=>'lakwatsa-unsent-'+Store.user.id;
let claudeDb=null;const timers={},chain={};

/* ---- photos on this device ---- */
let dbp;const idb=()=>dbp||=new Promise((ok,no)=>{const r=indexedDB.open('lakwatsa-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('photos',mode),q=f(t.objectStore('photos'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)})};
const devicePhotos=async()=>{try{return(await tx('readonly',s=>s.getAll())).sort((a,b)=>a.at-b.at)}catch{return[]}};
const uuid=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));

Object.assign(Store,{
 entry:id=>Store.entries[id]||blank(),
 photosOf:id=>Store.photos.filter(p=>p.place===id),
 hasEntry(id){const e=Store.entry(id);return!!(e.been||e.date||e.note.trim()||Store.photosOf(id).length)},
 save(id,patch){
  Store.entries[id]={...Store.entry(id),...patch,at:Date.now()};
  if(Store.user){const u=read(unsentKey());u[id]=Store.entries[id];write(unsentKey(),u)}
  else{const ok=write(KEY,Store.entries);if(!claudeDb){Store.onstatus(ok?'Saved on this device.':'This browser is blocking saves. Copy your note before you leave.');return}}
  Store.onstatus('Saving…');clearTimeout(timers[id]);timers[id]=setTimeout(()=>push(id),700);
 },
 async addPhoto(id,file){
  const blob=await shrink(file),pid=uuid();
  if(Store.user){
   const uid=Store.user.id,path=`${uid}/${id}/${pid}.jpg`;
   const up=await Store.sb.storage.from('diary-photos').upload(path,blob,{contentType:'image/jpeg'});if(up.error)throw up.error;
   const row=await Store.sb.from('photos').insert({id:pid,place_id:id,path});
   if(row.error){await Store.sb.storage.from('diary-photos').remove([path]);throw row.error}
   if(Store.user?.id===uid)Store.photos.push({id:pid,place:id,path,url:URL.createObjectURL(blob)});
  }else{
   await tx('readwrite',s=>s.put({id:pid,place:id,at:Date.now(),data:null,blob}));
   Store.photos.push({id:pid,place:id,url:URL.createObjectURL(blob)});
  }
 },
 async removePhoto(p){
  if(Store.user){
   const f=await Store.sb.storage.from('diary-photos').remove([p.path]);if(f.error)throw f.error;
   const r=await Store.sb.from('photos').delete().eq('id',p.id);if(r.error)throw r.error;
  }else await tx('readwrite',s=>s.delete(p.id));
  Store.photos=Store.photos.filter(x=>x.id!==p.id);
 },
 /* what was written on this phone before signing in */
 async guestCount(){if(!Store.user)return 0;const e=read(KEY),ids=new Set(Object.keys(e).filter(i=>known(i)&&(e[i].been||e[i].date||e[i].note)));(await devicePhotos()).forEach(p=>ids.add(p.place));return ids.size},
 async importGuest(){
  const e=read(KEY);let kept=0;
  for(const id of Object.keys(e)){if(!known(id)){delete e[id];continue}
   if(Store.entries[id]&&(Store.entries[id].note||Store.entries[id].date||Store.entries[id].been)){kept++;continue}
   Store.entries[id]=e[id];await send(id);delete e[id];write(KEY,e)}
  for(const p of await devicePhotos()){if(Store.photosOf(p.place).length>=MAX_PHOTOS){kept++;continue}await Store.addPhoto(p.place,p.blob);await tx('readwrite',s=>s.delete(p.id))}
  return kept;
 },
 async rename(n){const r=await Store.sb.from('profiles').update({display_name:n}).eq('id',Store.user.id);if(r.error)throw r.error;Store.name=n},
 async signOut(){await flush();const left=Object.keys(read(unsentKey())).length;if(left)throw Error('unsent');const r=await Store.sb.auth.signOut({scope:'local'});if(r.error)throw r.error},
 async start(){
  const ok=CONFIG.supabaseUrl&&CONFIG.supabaseKey&&!window.claude?.use;
  if(ok)try{
   if(!window.supabase)await new Promise((y,n)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js';s.onload=y;s.onerror=n;document.head.append(s)});
   Store.sb=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey,{auth:{flowType:'pkce',detectSessionInUrl:true}});Store.cloud=true;
   let last;Store.sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY')Store.recovering=true;const id=s?.user?.id||null;
    if(id!==last||ev==='PASSWORD_RECOVERY'){last=id;setTimeout(()=>load(s?.user||null),0)}});
   return;
  }catch{Store.cloud=false;Store.offline=true}
  await load(null);claudeStore();
 }
});

async function load(user){
 for(const p of Store.photos)if(p.url?.startsWith('blob:'))URL.revokeObjectURL(p.url);
 Store.user=user;Store.entries={};Store.photos=[];Store.name='';Store.problem='';
 if(!user){
  const e=read(KEY);for(const i in e)if(known(i))Store.entries[i]={...blank(),...e[i]};
  Store.photos=(await devicePhotos()).map(p=>({id:p.id,place:p.place,url:URL.createObjectURL(p.blob)}));
 }else{
  const [e,p,n]=await Promise.all([Store.sb.from('entries').select('place_id,been,visited_on,note,updated_at'),Store.sb.from('photos').select('id,place_id,path').order('created_at'),Store.sb.from('profiles').select('display_name').eq('id',user.id).maybeSingle()]);
  if(Store.user!==user)return;
  if(e.error||p.error)Store.problem='Your diary could not be loaded. Check your connection, then try again.';
  (e.data||[]).forEach(r=>Store.entries[r.place_id]={been:r.been,date:r.visited_on||'',note:r.note,at:Date.parse(r.updated_at)});
  Store.name=n.data?.display_name||'Lakwatsero';Store.photos=(p.data||[]).map(r=>({id:r.id,place:r.place_id,path:r.path,url:''}));
  await sign();const u=read(unsentKey());for(const id in u){Store.entries[id]=u[id];push(id)}
 }
 Store.ready=true;Store.onchange();
}
Store.reload=()=>load(Store.user);
/* private photos need a fresh link every hour */
async function sign(){
 if(!Store.user||!Store.photos.length)return;
 const r=await Store.sb.storage.from('diary-photos').createSignedUrls(Store.photos.map(p=>p.path),3600);
 (r.data||[]).forEach(d=>{const p=Store.photos.find(x=>x.path===d.path);if(p&&d.signedUrl&&!p.url.startsWith('blob:'))p.url=d.signedUrl});
}
setInterval(async()=>{if(Store.user&&!document.hidden){await sign();Store.onchange()}},50*6e4);

async function send(id){
 const e=Store.entries[id];
 if(Store.user){const r=await Store.sb.from('entries').upsert({user_id:Store.user.id,place_id:id,been:!!e.been,visited_on:e.date||null,note:(e.note||'').slice(0,5000),updated_at:new Date().toISOString()});if(r.error)throw r.error}
 else if(claudeDb)await claudeDb.doc(id).set(e);
}
function push(id){
 clearTimeout(timers[id]);delete timers[id];const who=Store.user;
 return chain[id]=(chain[id]||Promise.resolve()).then(async()=>{
  if(Store.user!==who)return;const e=Store.entries[id];
  try{await send(id);if(who){const u=read('lakwatsa-unsent-'+who.id);if(u[id]&&u[id].at===e.at){delete u[id];write('lakwatsa-unsent-'+who.id,u)}}
   if(!timers[id])Store.onstatus('Saved to your diary. Only you can see it.')}
  catch{Store.onstatus('Not saved online yet. It is kept on this device and will be sent when you reconnect.')}
 });
}
const flush=()=>Promise.all(Object.keys(timers).map(push));
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>document.hidden&&flush());
addEventListener('online',()=>{if(Store.user)for(const id in read(unsentKey()))push(id)});

/* preview inside Claude: notes sync with the viewer's own private rows */
async function claudeStore(){try{
 if(!window.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
 const uid=await user.id();if(!uid)return;const c=db.collection('data/users/'+uid);let first=true;
 c.onSnapshot(s=>{const seen={};let ch=false;
  s.docs.forEach(d=>{const v=d.data();seen[d.id]=1;if(known(d.id)&&(v.at||0)>(Store.entry(d.id).at||0)&&!timers[d.id]){Store.entries[d.id]={...blank(),...v};ch=true}});
  if(!s.metadata?.fromCache&&first){first=false;claudeDb=c;for(const id in Store.entries)if(!seen[id])push(id)}
  if(ch){write(KEY,Store.entries);Store.onchange()}},()=>{});
}catch{}}

/* Resize to 1600px JPEG. This also drops the GPS location phones hide in photos. */
async function shrink(file){
 let img,w,h,u;
 try{img=await createImageBitmap(file,{imageOrientation:'from-image'});w=img.width;h=img.height}
 catch{u=URL.createObjectURL(file);img=new Image;img.src=u;try{await img.decode()}catch{URL.revokeObjectURL(u);throw Error('unreadable')}w=img.naturalWidth;h=img.naturalHeight}
 const k=Math.min(1,1600/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);img.close?.();if(u)URL.revokeObjectURL(u);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));if(!b)throw Error('unreadable');return b;
}
}
