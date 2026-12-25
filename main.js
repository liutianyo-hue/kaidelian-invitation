"use strict";
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const splash=$("#splash"), main=$("#main"), reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const guest=new URLSearchParams(location.search).get("name")?.trim().slice(0,24);
if(guest){$("#coverName").textContent=guest;$("#salutation").textContent=guest+"，诚邀你";}
let toastTimer;
function toast(msg){$("#toast").textContent=msg;$("#toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("#toast").classList.remove("show"),2800);}
const canvas=$("#particles"),ctx=canvas.getContext("2d");let w,h,particles=[],sparks=[];
function resize(){const dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:Math.min(68,Math.round(w/13))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.7+.5,s:Math.random()*.35+.1,a:Math.random()*.55+.15,phase:Math.random()*7}));}
resize();addEventListener("resize",resize);
const colors=["#f5dba0","#e9ab5c","#ffeec4","#f5a099","#fbf5e6"];
function burst(x=w/2,y=h/2,n=90){if(reduce)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=1.8+Math.random()*7;sparks.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:Math.random()*2.4+.6,life:1,c:colors[i%colors.length],decay:.008+Math.random()*.008});}if(sparks.length>1000)sparks=sparks.slice(-1000);}
function frame(t){ctx.clearRect(0,0,w,h);if(!reduce){for(const p of particles){p.y-=p.s;p.x+=Math.sin(t/2800+p.phase)*.18;if(p.y<0){p.y=h;p.x=Math.random()*w;}ctx.globalAlpha=p.a*(.7+.3*Math.sin(t/1000+p.phase));ctx.fillStyle="#f5cf84";ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}for(const p of sparks){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.992;p.life-=p.decay;}sparks=sparks.filter(p=>p.life>0);ctx.globalAlpha=1;}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
function openInvite(){splash.classList.add("opened");splash.setAttribute("aria-hidden","true");splash.inert=true;main.inert=false;window.scrollTo(0,0);burst(w/2,h*.43,135);}
$("#openInvite").addEventListener("click",openInvite);$("#replay").addEventListener("click",()=>{window.scrollTo(0,0);main.inert=true;splash.inert=false;splash.removeAttribute("aria-hidden");splash.classList.remove("opened");$("#openInvite").focus({preventScroll:true});});
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target);}}),{threshold:.12});$$(".reveal").forEach(e=>io.observe(e));
const EVENT=new Date("2026-12-29T14:00:00+08:00");
function updateCountdown(){let s=Math.max(0,Math.floor((EVENT-Date.now())/1000)),d=Math.floor(s/86400);const vals=[d,Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];["days","hours","minutes","seconds"].forEach((x,i)=>$("#"+x).textContent=String(vals[i]).padStart(2,"0"));if(EVENT<=Date.now())$("#countdownCaption").textContent="活动已开始";}
updateCountdown();setInterval(updateCountdown,1000);
const wishes={相聚:"愿每一次相聚，都成为未来值得回味的光。",热爱:"愿你永远热爱所做之事，也永远被热爱温柔以待。",突破:"愿你每一次勇敢出发，都遇见更闪耀的自己。",成长:"愿每一步积累，都成为通往更好未来的力量。"};
$$("[data-wish]").forEach(btn=>btn.addEventListener("click",()=>{$$("[data-wish]").forEach(b=>{b.classList.toggle("selected",b===btn);b.setAttribute("aria-pressed",b===btn?"true":"false");});$("#wishResult").textContent=wishes[btn.dataset.wish];const r=btn.getBoundingClientRect();burst(r.x+r.width/2,r.y+r.height/2,55);}));
$("#firework").addEventListener("click",()=>{burst(w*.5,h*.34,110);setTimeout(()=>burst(w*.24,h*.46,75),190);setTimeout(()=>burst(w*.77,h*.38,85),390);toast("周年快乐，愿我们一起闪耀！");});
$("#share").addEventListener("click",async()=>{try{let url=new URL(location.href);url.hash="";url.search="";if(navigator.clipboard){await navigator.clipboard.writeText(url.href);toast("邀请链接已复制（预览链接）");}else{prompt("复制以下邀请链接",url.href);}}catch{prompt("复制以下邀请链接",location.href.split("#")[0]);}});
let audio,active=false,timer=null,noteIndex=0;const song=[60,64,67,72,69,67,64,62,65,69,72,74,72,69,67,64,60,64,67,71,72,71,67,64,62,65,69,74,72,69,65,67];
function note(){if(!active||!audio)return;const t=audio.currentTime,mid=song[noteIndex++%song.length];[mid,mid-12].forEach((m,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=i?"sine":"triangle";o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?.018:.035,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+1.45);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.5);});}
$("#music").addEventListener("click",async()=>{const btn=$("#music");if(active){active=false;clearInterval(timer);btn.classList.remove("playing");btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","播放背景音乐");toast("音乐已关闭");return;}try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();await audio.resume();active=true;note();timer=setInterval(note,550);btn.classList.add("playing");btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","暂停背景音乐");toast("背景音乐已开启");}catch{toast("当前浏览器不支持背景音乐");}});
