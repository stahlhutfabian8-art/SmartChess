const CACHE = "smart-chess-v4";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

const MOBILE_STYLE = `
@media (max-width:800px){
  html,body{width:100%;min-height:100%;margin:0}
  body.game-open{height:100dvh;min-height:100dvh;overflow:hidden;background:#fff}
  body.game-open .app{width:100%;height:100dvh;min-height:0;margin:0;padding:max(4px,env(safe-area-inset-top)) 0 max(4px,env(safe-area-inset-bottom));display:flex;flex-direction:column}
  body.game-open header,body.game-open #setup-screen{display:none!important}
  body.game-open #game-screen.active{display:block;flex:1;min-height:0;overflow:hidden}
  body.game-open #game-screen.active .layout{display:block;width:100%;height:100%;min-height:0}
  body.game-open #game-screen.active .layout>section{width:100%;height:100%;display:flex;flex-direction:column;align-items:stretch;gap:0;min-height:0}
  body.game-open #game-screen.active .side,body.game-open .hint{display:none!important}
  body.game-open .game-topbar{display:flex;align-items:center;gap:8px;width:100%;height:54px;flex:none;padding:0 12px 4px}
  body.game-open .game-topbar #leave{flex:none;display:grid;place-items:center;width:42px;height:42px;min-height:42px;margin:0;padding:0;border:0;background:transparent;color:#aaa;font-size:0;box-shadow:none}
  body.game-open .game-topbar #leave:before{content:'×';font-size:52px;font-weight:300;line-height:1}
  body.game-open .game-scorebar{display:grid;grid-template-columns:1fr 1fr;flex:1;min-width:0;height:48px;overflow:hidden;border:3px solid #e6e6e6;border-radius:28px;background:#fff}
  body.game-open .score-side{display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;font-size:clamp(13px,4vw,20px);font-weight:850;color:#444}
  body.game-open .score-side+.score-side{border-left:3px solid #e6e6e6}
  body.game-open .clock{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:1.12em}
  body.game-open .points{color:#70c83b;font-size:.83em;letter-spacing:.5px;white-space:nowrap}
  body.game-open .score-side.active{background:#f4fae9}
  body.game-open .card.player{display:flex;flex:none;min-height:38px;height:40px;padding:3px 12px;margin:0;border:0;border-radius:0;background:#fff;box-shadow:none}
  body.game-open .player-info{gap:8px}
  body.game-open .avatar{width:28px;height:28px;background:#f0f2f3;color:#69747a;font-size:18px}
  body.game-open .pname{font-size:13px}
  body.game-open .caption,body.game-open .turn{font-size:10px}
  body.game-open .frame{width:min(100vw,calc(100dvh - 190px));max-width:100%;aspect-ratio:1;margin:auto;padding:0;border-radius:0;background:#fff;box-shadow:none;display:grid;place-items:center}
  body.game-open .board{width:100%;height:100%;border-radius:0;overflow:hidden}
  body.game-open .sq.light{background:#fff}
  body.game-open .sq.dark{background:#f0f1f2}
  body.game-open .sq.last{background:#ffedab}
  body.game-open .sq.selected{background:#dce7ca}
  body.game-open .sq.check{background:#ff8989}
  body.game-open .piece.white{color:#dce5eb;--stroke:#a8b6c0;filter:drop-shadow(0 3px 1px #0002)}
  body.game-open .piece.black{color:#626262;--stroke:#4a4a4a;filter:drop-shadow(0 3px 1px #0002)}
  body.game-open .sq .dot{background:#66747b55}
  body.game-open .sq.capture:after{border-color:#66747b66}
  body.game-open .history-nav.mobile-history-nav{display:grid;width:min(100vw,calc(100dvh - 190px));flex:none;grid-template-columns:1fr 1fr;gap:12px;margin:8px auto 0;padding:0 2px}
  body.game-open .mobile-history-nav .btn{min-height:48px;border:3px solid #e6e6e6;border-radius:18px;background:#fff;color:#899196;box-shadow:none;font-size:17px;font-weight:800}
  body.game-open .mobile-history-nav .btn:disabled{opacity:.42}
}
@media(max-width:480px){body.game-open .game-topbar{height:52px}body.game-open .card.player{height:36px;min-height:36px}body.game-open .frame,body.game-open .history-nav.mobile-history-nav{width:min(100vw,calc(100dvh - 178px))}}
`;

const MOBILE_SCRIPT = `
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),game=$('game-screen'),section=game&&game.querySelector('.layout>section'),leave=$('leave'),history=game&&game.querySelector('.history-nav');
 if(!game||!section||!leave||!history)return;
 let top=section.querySelector('.game-topbar');
 if(!top){top=document.createElement('div');top.className='game-topbar';section.insertBefore(top,section.firstChild)}
 leave.textContent='';leave.setAttribute('aria-label','Leave game');leave.title='Leave game';top.appendChild(leave);
 const score=document.createElement('div');score.className='game-scorebar';score.innerHTML='<div class="score-side" id="clock-white"><span class="clock">15:00</span><span class="points">0 POINTS</span></div><div class="score-side" id="clock-black"><span class="clock">15:00</span><span class="points">0 POINTS</span></div>';top.appendChild(score);
 history.classList.add('mobile-history-nav');
 const back=$('back'),forward=$('forward');if(back)back.textContent='↶';if(forward)forward.textContent='↷';
 const frame=game.querySelector('.frame');if(frame)frame.insertAdjacentElement('afterend',history);
 const values={p:1,n:3,b:3,r:5,q:9,k:0};
 let seconds={w:900,b:900},points={w:0,b:0},started=false,lastTick=Date.now(),timerId=0,previousCount=32,signatureTypes=new Map();
 const initialTypes=['r','n','b','q','k','b','n','r'];
 function currentModeSeconds(){return $('mode')&&$('mode').value==='friends'?600:900}
 function visible(){return game.classList.contains('active')}
 function isReview(){const text=$('review-help');return text&&!text.textContent.startsWith('Back and Forward')}
 function pieceSignature(piece){return piece.innerHTML.replace(/\s+/g,' ').trim()}
 function learnInitialTypes(){const cells=Array.from(document.querySelectorAll('#board .sq'));for(const cell of cells){const name=cell.getAttribute('aria-label')||'',m=name.match(/(?:piece on )([a-h][1-8])/i);if(!m)continue;const sq=m[1].toLowerCase(),rank=Number(sq[1]),file=sq.charCodeAt(0)-97;let type=null;if(rank===2||rank===7)type='p';else if(rank===1)type=initialTypes[file];else if(rank===8)type=initialTypes[file];if(type){const svg=cell.querySelector('svg.piece');if(svg)signatureTypes.set(pieceSignature(svg),type)}}}
 function materialSnapshot(){const totals={w:0,b:0},types={w:{},b:{}};document.querySelectorAll('#board svg.piece').forEach(p=>{const color=p.classList.contains('white')?'w':'b',type=signatureTypes.get(pieceSignature(p))||'p';totals[color]++;types[color][type]=(types[color][type]||0)+1});return{totals,types}}
 function accountCapture(){learnInitialTypes();const snap=materialSnapshot(),count=snap.totals.w+snap.totals.b;if(previousCount&&count<previousCount){const mover=document.querySelector('#white-card.active')?'b':'w';const victim=mover==='w'?'b':'w';const old=lastSnapshot&&lastSnapshot.types[victim],now=snap.types[victim];if(old&&now){for(const t of Object.keys(old)){const lost=old[t]-(now[t]||0);if(lost>0)points[mover]+=(values[t]||1)*lost}}}previousCount=count;lastSnapshot=snap;paint()}
 let lastSnapshot=null;
 function format(s){s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
 function paint(){const active=document.querySelector('#white-card.active')?'w':document.querySelector('#black-card.active')?'b':null;['w','b'].forEach(c=>{const box=$('clock-'+(c==='w'?'white':'black'));if(!box)return;box.querySelector('.clock').textContent=format(seconds[c]);box.querySelector('.points').textContent=points[c]+' POINTS';box.classList.toggle('active',active===c)})}
 function reset(){const t=currentModeSeconds();seconds={w:t,b:t};points={w:0,b:0};started=true;lastTick=Date.now();previousCount=0;lastSnapshot=null;setTimeout(()=>{learnInitialTypes();lastSnapshot=materialSnapshot();previousCount=lastSnapshot.totals.w+lastSnapshot.totals.b;paint()},0)}
 function tick(){const now=Date.now();if(visible()&&started&&!isReview()){const active=document.querySelector('#white-card.active')?'w':document.querySelector('#black-card.active')?'b':null;if(active){seconds[active]-=(now-lastTick)/1000;if(seconds[active]<0)seconds[active]=0}}lastTick=now;paint()}
 const board=$('board');if(board)new MutationObserver(()=>{accountCapture();lastTick=Date.now()}).observe(board,{childList:true,subtree:true});
 new MutationObserver(()=>{document.body.classList.toggle('game-open',visible());if(visible()&&!started)reset();lastTick=Date.now()}).observe(game,{attributes:true,attributeFilter:['class']});
 document.addEventListener('click',e=>{if(e.target===$('start')||e.target===$('new'))setTimeout(reset,0)});
 const mode=$('mode');if(mode)mode.addEventListener('change',()=>{if(!started){const t=currentModeSeconds();seconds={w:t,b:t};paint()}});
 document.body.classList.toggle('game-open',visible());setInterval(tick,250);paint();
})();
`;

self.addEventListener('install', event => {
  event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES);await self.skipWaiting()})());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim()})());
});
self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).then(async response=>{
      if(!response.ok)return response;
      const html=await response.text();
      const enhanced=html.replace('</head>',`<style>${MOBILE_STYLE}</style></head>`).replace('</body>',`<script>${MOBILE_SCRIPT}<\\/script></body>`);
      return new Response(enhanced,{status:response.status,statusText:response.statusText,headers:response.headers});
    }).catch(()=>caches.match(request).then(cached=>cached||caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));return response})));
});
