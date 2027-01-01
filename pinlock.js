// PIN 4 ตัวสำหรับหลังบ้าน (ใช้ได้เฉพาะเครื่องที่เคยล็อกอินด้วยรหัสผ่านแล้ว)
(function(){
const css=`.pl-bg{position:fixed;inset:0;z-index:9999;background:#F6EEE4;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Mitr,system-ui,sans-serif}
.pl-card{width:100%;max-width:360px;background:#FFF9F3;border:5px solid #fff;border-radius:28px;padding:24px 18px;text-align:center;box-shadow:0 14px 30px rgba(120,90,80,.18)}
.pl-card img{width:110px;height:auto}
.pl-t{margin:8px 0 2px;font-size:19px;font-weight:600;color:#5B4636}
.pl-s{font-size:13px;color:#8A3B2A;min-height:20px}
.pl-dots{display:flex;justify-content:center;gap:14px;margin:12px 0 18px}
.pl-dots i{width:16px;height:16px;border-radius:50%;background:#EADCCB;transition:.15s}
.pl-dots i.on{background:#A98B76;transform:scale(1.15)}
.pl-dots.shake{animation:plsh .4s}
@keyframes plsh{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.pl-pad{display:grid;grid-template-columns:repeat(3,72px);gap:14px;justify-content:center}
.pl-pad button{width:72px;height:72px;border-radius:50%;border:4px solid #fff;background:#F3E4D8;font-size:26px;font-weight:500;color:#33261D;box-shadow:0 4px 10px rgba(120,95,78,.15);font-family:inherit;cursor:pointer}
.pl-pad button:active{transform:scale(.92);background:#E8C9C0}
.pl-pad button.fn{background:transparent;box-shadow:none;border-color:transparent;font-size:16px}
.pl-f{margin-top:14px;border:0;background:none;color:#6A5546;text-decoration:underline;font-family:inherit;font-size:13.5px;min-height:40px;cursor:pointer}`;
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
async function h(sb,p,key){const u=(await sb.auth.getUser()).data.user;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key+'|'+(u?u.id:'')+'|'+p));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
window.PinLock={
 has(key){return !!ls.get(key)},
 clear(key){ls.del(key);ls.del(key+'_f')},
 run(sb,{key,logo,fresh,onOk,onLogout}){
  if(!document.getElementById('pl-css')){const s=document.createElement('style');s.id='pl-css';s.textContent=css;document.head.appendChild(s)}
  const ss={get:k=>{try{return +sessionStorage.getItem(k)||0}catch(e){return 0}},set:k=>{try{sessionStorage.setItem(k,Date.now())}catch(e){}}};
  const ok0=onOk;onOk=()=>{ss.set(key+'_t');if(!window.__plT){window.__plT=setInterval(()=>{if(document.visibilityState==='visible')ss.set(key+'_t')},30000)}ok0()};
  if(!fresh&&ls.get(key)&&Date.now()-ss.get(key+'_t')<5*60*1000){onOk();return}
  const mode=ls.get(key)?'enter':(fresh?'set':null);if(!mode){onOk();return}
  const bg=document.createElement('div');bg.className='pl-bg';bg.setAttribute('role','dialog');bg.setAttribute('aria-modal','true');
  bg.innerHTML=`<div class="pl-card">${logo?`<img src="${logo}" alt="">`:''}<div class="pl-t"></div><div class="pl-s" role="alert"></div><div class="pl-dots"><i></i><i></i><i></i><i></i></div><div class="pl-pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button type="button" data-k="${k}" class="${k==='⌫'?'fn':''}" aria-label="${k==='⌫'?'ลบ':k}">${k}</button>`).join('')}</div>${mode==='enter'?'<button class="pl-f" type="button">ลืม PIN? เข้าด้วยรหัสผ่าน</button>':''}</div>`;
  document.body.appendChild(bg);const T=bg.querySelector('.pl-t'),S=bg.querySelector('.pl-s'),D=bg.querySelector('.pl-dots');
  let buf='',first='',busy=false;T.textContent=mode==='set'?'ตั้ง PIN 4 ตัว':'ใส่ PIN 4 ตัว';
  const draw=()=>[...D.children].forEach((d,i)=>d.classList.toggle('on',i<buf.length));
  const bad=m=>{D.classList.remove('shake');void D.offsetWidth;D.classList.add('shake');S.textContent=m;buf='';setTimeout(draw,200)};
  const close=()=>{document.removeEventListener('keydown',kb);bg.remove()};
  async function done(){busy=true;const p=buf;
   if(mode==='set'){if(!first){first=p;buf='';draw();T.textContent='ใส่ PIN อีกครั้ง';busy=false;return}
    if(p!==first){first='';T.textContent='ตั้ง PIN 4 ตัว';bad('PIN ไม่ตรงกัน ลองตั้งใหม่นะคะ');busy=false;return}
    ls.set(key,await h(sb,p,key));ls.del(key+'_f');close();onOk();return}
   if(await h(sb,p,key)===ls.get(key)){ls.del(key+'_f');close();onOk();return}
   const f=(+ls.get(key+'_f')||0)+1;ls.set(key+'_f',f);
   if(f>=5){window.PinLock.clear(key);await sb.auth.signOut();close();onLogout('ใส่ PIN ผิด 5 ครั้ง ต้องเข้าด้วยรหัสผ่านอีกครั้งนะคะ');return}
   bad('PIN ไม่ถูก เหลืออีก '+(5-f)+' ครั้ง');busy=false}
  function press(k){if(busy)return;if(k==='⌫'){buf=buf.slice(0,-1);draw();return}if(buf.length>=4)return;buf+=k;draw();if(buf.length===4)setTimeout(done,120)}
  bg.querySelector('.pl-pad').onclick=e=>{const b=e.target.closest('[data-k]');if(b)press(b.dataset.k)};
  function kb(e){if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('⌫')}
  document.addEventListener('keydown',kb);
  const fg=bg.querySelector('.pl-f');if(fg)fg.onclick=async()=>{window.PinLock.clear(key);await sb.auth.signOut();close();onLogout('')};
 }
};
})();
