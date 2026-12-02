const CACHE = "chess-bot-friends-v3";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

const MOBILE_STYLE = `
@media (max-width:800px){
 body.game-open{overflow-x:hidden}
 body.game-open .app{width:100%;padding:5px 6px max(8px,env(safe-area-inset-bottom))}
 body.game-open header{display:none}
 body.game-open #game-screen.active .layout{display:block;width:100%}
 body.game-open #game-screen.active .layout>section{width:100%}
 body.game-open #game-screen.active .side{display:none}
 body.game-open .game-topbar{display:flex;align-items:center;gap:8px;min-height:44px;margin:0 0 5px}
 body.game-open .game-topbar #leave{flex:none;width:42px;height:40px;min-height:40px;margin:0;padding:0;border:0;background:transparent;color:#354638;font-size:30px;line-height:1;box-shadow:none}
 body.game-open .game-scorebar{display:grid;grid-template-columns:1fr 1fr;flex:1;min-height:42px;overflow:hidden;border:2px solid #e4eae1;border-radius:22px;background:#fff}
 body.game-open .score-side{display:flex;align-items:center;justify-content:center;gap:7px;font-size:15px;font-weight:850}
 body.game-open .score-side+ .score-side{border-left:2px solid #e4eae1}
 body.game-open .clock{font-variant-numeric:tabular-nums;font-size:16px}
 body.game-open .points{color:#58b832;font-size:11px;letter-spacing:.3px}
 body.game-open .score-side.active{background:#f2fae9}
 body.game-open #black-card,body.game-open #white-card{min-height:34px;padding:2px 6px;margin:0 0 3px;border-width:1px;box-shadow:none}
 body.game-open .avatar{width:27px;height:27px;font-size:17px}
 body.game-open .frame{width:min(100%,calc(100dvh - 185px));margin:0 auto;padding:5px;border-radius:13px}
 body.game-open .board{border-radius:8px}
 body.game-open .hint{display:none}
 body.game-open .history-nav.mobile-history-nav{display:grid;width:min(100%,calc(100dvh - 185px));grid-template-columns:1fr 1fr;gap:10px;margin:9px auto 0}
 body.game-open .mobile-history-nav .btn{min-height:50px;border-color:#46a302;background:#58cc02;color:#17320d;box-shadow:0 4px #46a302;font-size:16px}
 body.game-open .mobile-history-nav .btn:disabled{opacity:.42;box-shadow:none}
}
@media(max-width:480px){body.game-open .frame{width:min(100%,calc(100dvh - 165px))}body.game-open .history-nav.mobile-history-nav{width:min(100%,calc(100dvh - 165px))}}
`;

const MOBILE_SCRIPT = `
(()=>{
 const byId=id=>document.getElementById(id);
 const game=byId('game-screen');
 const boardSection=game&&game.querySelector('.layout>section');
 const leave=byId('leave');
 const history=game&&game.querySelector('.history-nav');
 if(!game||!boardSection||!leave||!history)return;
 let top=boardSection.querySelector('.game-topbar');
 if(!top){top=document.createElement('div');top.className='game-topbar';boardSection.insertBefore(top,boardSection.firstChild)}
 leave.textContent='‹';leave.setAttribute('aria-label','Leave game');leave.title='Leave game';top.appendChild(leave);
 const score=document.createElement('div');score.className='game-scorebar';score.innerHTML='<div class="score-side" id="clock-white"><span class="clock">10:00</span><span class="points">0 POINTS</span></div><div class="score-side" id="clock-black"><span class="clock">10:00</span><span class="points">0 POINTS</span></div>';top.appendChild(score);
 history.classList.add('mobile-history-nav');
 const back=byId('back'),forward=byId('forward');if(back)back.textContent='← Back';if(forward)forward.textContent='Forward →';
 const frame=game.querySelector('.frame');if(frame)frame.insertAdjacentElement('afterend',history);
 let seconds={w:600,b:600},started=false,last=Date.now(),timer=null;
 function isVisible(){return game.classList.contains('active')}
 function modeTime(){const mode=byId('mode');return mode&&mode.value==='bot'?900:600}
 function newGame(){const initial=modeTime();seconds={w:initial,b:initial};started=true;last=Date.now();paint()}
 function pieceTotals(){const board=byId('board');const counts={w:0,b:0};if(!board)return counts;board.querySelectorAll('svg.piece').forEach(p=>{if(p.classList.contains('white'))counts.w++;else if(p.classList.contains('black'))counts.b++});return counts}
 function fmt(n){n=Math.max(0,Math.floor(n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function paint(){const active=document.querySelector('#white-card.active')?'w':document.querySelector('#black-card.active')?'b':null;const totals=pieceTotals();['w','b'].forEach(c=>{const box=byId(c==='w'?'clock-white':'clock-black');if(!box)return;box.classList.toggle('active',active===c);box.querySelector('.clock').textContent=fmt(seconds[c]);box.querySelector('.points').textContent=Math.max(0,16-totals[c])+' POINTS'})}
 function tick(){if(!isVisible()){started=false;return}const now=Date.now();if(started){const active=document.querySelector('#white-card.active')?'w':document.querySelector('#black-card.active')?'b':null;if(active)seconds[active]-=(now-last)/1000}last=now;paint()}
 const observer=new MutationObserver(()=>{if(isVisible()&&!started)newGame();paint()});observer.observe(game,{attributes:true,attributeFilter:['class']});
 const board=byId('board');if(board)new MutationObserver(paint).observe(board,{childList:true,subtree:true});
 const mode=byId('mode');if(mode)mode.addEventListener('change',()=>{if(!started)newGame()});
 document.addEventListener('click',e=>{if(e.target===byId('start')||e.target===byId('new'))setTimeout(newGame,0)});
 document.body.classList.toggle('game-open',isVisible());
 new MutationObserver(()=>document.body.classList.toggle('game-open',isVisible())).observe(game,{attributes:true,attributeFilter:['class']});
 timer=setInterval(tick,250);paint();
})();
`;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(async response => {
      if (!response.ok) return response;
      const html = await response.text();
      const enhanced = html
        .replace("</head>", `<style>${MOBILE_STYLE}</style></head>`)
        .replace("</body>", `<script>${MOBILE_SCRIPT}<\\/script></body>`);
      return new Response(enhanced, {status: response.status, statusText: response.statusText, headers: response.headers});
    }).catch(() => caches.match(request).then(cached => cached || caches.match("./index.html"))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});
