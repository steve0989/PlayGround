(() => {
  const seedPlayers = [
    {id:'mason',name:'MASON',surname:'Reed',pos:'ST',role:'ATT',ovr:74,nation:'ENG',club:'NORTH',kit:'#d94e55',rare:true,price:0},
    {id:'kai',name:'KAI',surname:'Mori',pos:'LW',role:'ATT',ovr:71,nation:'JPN',club:'NORTH',kit:'#db5055',price:420},
    {id:'rafa',name:'RAFA',surname:'Silva',pos:'RW',role:'ATT',ovr:70,nation:'BRA',club:'NORTH',kit:'#d94e55',price:390},
    {id:'leo',name:'LEO',surname:'Costa',pos:'CM',role:'MID',ovr:69,nation:'ESP',club:'NORTH',kit:'#8aab4e',price:340},
    {id:'noah',name:'NOAH',surname:'Price',pos:'CM',role:'MID',ovr:68,nation:'ENG',club:'NORTH',kit:'#8aab4e',price:310},
    {id:'elias',name:'ELIAS',surname:'Berg',pos:'CDM',role:'MID',ovr:67,nation:'SWE',club:'NORTH',kit:'#8aab4e',price:280},
    {id:'marco',name:'MARCO',surname:'Vega',pos:'CB',role:'DEF',ovr:68,nation:'ARG',club:'NORTH',kit:'#4c83a1',price:300},
    {id:'yuki',name:'YUKI',surname:'Tanaka',pos:'CB',role:'DEF',ovr:66,nation:'JPN',club:'NORTH',kit:'#4c83a1',price:260},
    {id:'owen',name:'OWEN',surname:'Wells',pos:'LB',role:'DEF',ovr:65,nation:'ENG',club:'NORTH',kit:'#4c83a1',price:240},
    {id:'viktor',name:'VIKTOR',surname:'Novak',pos:'RB',role:'DEF',ovr:66,nation:'CZE',club:'NORTH',kit:'#4c83a1',price:255},
    {id:'alvaro',name:'ALVARO',surname:'Diaz',pos:'GK',role:'DEF',ovr:70,nation:'ESP',club:'NORTH',kit:'#e6b345',price:360},
    {id:'enzo',name:'ENZO',surname:'Moretti',pos:'ST',role:'ATT',ovr:77,nation:'ITA',club:'ROMA',kit:'#cd6a4b',rare:true,price:760},
    {id:'jude',name:'JUDE',surname:'Miller',pos:'CAM',role:'MID',ovr:75,nation:'ENG',club:'CITY',kit:'#4887a4',rare:true,price:680},
    {id:'amir',name:'AMIR',surname:'Hassan',pos:'CB',role:'DEF',ovr:73,nation:'MAR',club:'ATLAS',kit:'#bd9a46',rare:true,price:590},
    {id:'thiago',name:'THIAGO',surname:'Rossi',pos:'CM',role:'MID',ovr:72,nation:'BRA',club:'ROMA',kit:'#c65a49',price:480},
    {id:'lucas',name:'LUCAS',surname:'Meyer',pos:'LW',role:'ATT',ovr:69,nation:'GER',club:'FC 09',kit:'#85884d',price:325},
    {id:'sami',name:'SAMI',surname:'Khan',pos:'RB',role:'DEF',ovr:71,nation:'FRA',club:'PARIS',kit:'#5669a1',price:420},
    {id:'finn',name:'FINN',surname:'Olsen',pos:'GK',role:'DEF',ovr:68,nation:'NOR',club:'NORTH',kit:'#bb9145',price:295}
  ];
  const stored = (()=>{try{return JSON.parse(localStorage.getItem('eleven-save')||'{}')}catch{return {}}})();
  let players=Array.isArray(stored.players)?stored.players:seedPlayers.slice(0,7).map(p=>({...p}));
  let coins=Number.isFinite(stored.coins)?stored.coins:1250;
  let packOpened=!!stored.packOpened, wins=stored.wins||4, played=stored.played||7, goals=stored.goals||12, objectiveDone=!!stored.objectiveDone, passCount=stored.passCount||0;
  let activeView='home', match=null, toastTimer;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  function save(){localStorage.setItem('eleven-save',JSON.stringify({players,coins,packOpened,wins,played,goals,objectiveDone,passCount}))}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function playerCard(p,extra=''){return `<article class="player-card ${extra}" style="--kit:${p.kit}"><div class="card-overall">${p.ovr}</div><div class="card-position">${p.pos}</div><div class="player-art"></div><div class="card-name">${esc(p.name)}</div><div class="card-nation">${p.nation}</div><div class="card-meta">${p.rare?'✦ RARE':'✦ '+p.role}</div></article>`}
  function updateCoins(){ $('#coin-count').textContent=coins.toLocaleString();$('#coin-count-market').textContent=coins.toLocaleString();save() }
  function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2500)}
  function renderHome(){
    const area=$('#home-player-strip');area.innerHTML='';players.slice(0,7).forEach(p=>area.insertAdjacentHTML('beforeend',playerCard(p)));
    $('#all-count').textContent=players.length;$('#card-count').textContent=String(players.length).padStart(2,'0');
    if(packOpened){$('#open-pack').innerHTML='<span>✦</span> OPEN ANOTHER PACK <span class="button-arrow">↗</span>';const packBuy=$('.pack-buy small');if(packBuy)packBuy.textContent='2,000 COINS'}
  }
  function renderSquad(filter='all'){
    $('#squad-collection').innerHTML=players.filter(p=>filter==='all'||p.role===filter).map(p=>`<div class="collection-item" data-player="${p.id}"><div class="mini-player-card"><b>${p.ovr}</b><small>${p.pos}</small></div><div class="collection-info"><b>${esc(p.name)} ${esc(p.surname)}</b><small>${p.nation} · ${p.club} · ${p.role}</small></div><span class="collection-rating">${p.ovr}</span></div>`).join('')||'<p class="empty-note">No players in this position yet.</p>';
    $('#team-rating').textContent=Math.round(players.slice(0,11).reduce((a,p)=>a+p.ovr,0)/Math.min(11,players.length));
    $('.card-count').textContent=String(players.length).padStart(2,'0');
    renderPitch();
  }
  function renderPitch(){
    const pitch=$('#pitch-lineup');pitch.innerHTML='<div class="center-circle"></div><div class="penalty top"></div><div class="penalty bottom"></div>';
    const formation=$('#formation').value, defense=formation==='3-5-2'?3:4, mids=formation==='4-4-2'?4:formation==='3-5-2'?5:3;
    const groups=[{role:'ATT',count:3,row:'row-top'},{role:'MID',count:mids,row:'row-mid'},{role:'DEF',count:defense,row:'row-back'},{role:'DEF',count:1,row:'row-keeper'}];
    const used=new Set();
    groups.forEach(g=>{const row=document.createElement('div');row.className=`formation-row ${g.row}`;for(let i=0;i<g.count;i++){let p=players.find(x=>x.role===g.role&&!used.has(x.id));if(!p)p=players.find(x=>x.role===g.role)||players[(used.size)%players.length];if(p)used.add(p.id);const el=document.createElement('div');el.className='pitch-player';el.draggable=true;el.dataset.player=p?.id||'';el.innerHTML=`<div class="mini-player-card" style="--kit:${p?.kit||'#c44b43'}"><b>${p?.ovr||'?'} </b><small>${p?.pos||'—'}</small><i></i></div><span>${p?esc(p.name):'EMPTY'}</span><small>${p?.pos||'ADD PLAYER'}</small>`;row.append(el)}pitch.append(row)});
    pitch.querySelectorAll('.pitch-player').forEach(el=>{el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',el.dataset.player)});el.addEventListener('dragover',e=>e.preventDefault());el.addEventListener('drop',e=>{e.preventDefault();const from=e.dataTransfer.getData('text/plain'),to=el.dataset.player;if(from&&to&&from!==to){const a=players.findIndex(p=>p.id===from),b=players.findIndex(p=>p.id===to);[players[a],players[b]]=[players[b],players[a]];renderSquad();save()}})});
  }
  const marketPlayers=seedPlayers.slice(7);
  function renderMarket(){
    const search=($('#market-search')?.value||'').toLowerCase(),filter=$('#market-filter')?.value||'all';
    const available=marketPlayers.filter(p=>!players.some(x=>x.id===p.id)&&(`${p.name} ${p.surname} ${p.nation}`.toLowerCase().includes(search))&&(filter==='all'||p.role===filter));
    $('#market-grid').innerHTML=available.map(p=>`<div class="market-item" data-market="${p.id}">${playerCard(p)}<div class="market-price-row"><div class="market-price"><span>◈</span> ${p.price}</div><button class="market-buy" data-buy="${p.id}">SIGN PLAYER</button></div></div>`).join('')||'<p class="empty-note">No players match that search.</p>';
    const feature=marketPlayers.find(p=>p.id==='enzo');$('#featured-slot').innerHTML=`<div class="featured-player" style="--kit:${feature.kit}"><div class="card-overall">${feature.ovr}</div><div class="card-position">${feature.pos}</div><div class="player-art"></div><div class="card-name">${feature.name} ${feature.surname}</div><div class="card-nation">${feature.nation} · ${feature.club}</div></div>`;
    $('#buy-featured').textContent=players.some(p=>p.id==='enzo')?'PLAYER SIGNED':'SIGN ENZO · ◈ 760';$('#buy-featured').dataset.buy='enzo';
  }
  function switchView(view){activeView=view;$$('.view').forEach(v=>v.classList.toggle('active-view',v.id===`${view}-view`));$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(view==='squad')renderSquad();if(view==='market')renderMarket();window.scrollTo({top:0,behavior:'smooth'})}
  $$('[data-view]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
  $('#hero-squad').onclick=$('#view-squad').onclick=()=>switchView('squad');
  $('#season-btn').onclick=()=>toast('Season 01: climb the divisions and earn your place.');$('#profile-btn').onclick=()=>toast('Welcome back, Jamie.');
  $('#all-packs').onclick=()=>$('#pack-modal').classList.add('open');
  $('#open-pack').onclick=()=>{
    if(packOpened&&coins<2000){toast('You need 2,000 coins for another pack.');return}
    if(packOpened)coins-=2000;
    const pool=marketPlayers.filter(p=>!players.some(x=>x.id===p.id));
    const rare=pool.filter(p=>p.rare), common=pool.filter(p=>!p.rare);const chosen=[];
    const choose=a=>{if(a.length){const i=Math.floor(Math.random()*a.length);chosen.push({...a[i]});a.splice(i,1)}};
    choose(rare);while(chosen.length<5&&common.length)choose(common);while(chosen.length<5)choose([...seedPlayers].filter(x=>!chosen.some(c=>c.id===x.id)));
    window.packRewards=chosen;$('#pack-title').textContent='YOUR PACK IS READY.';$('#pack-subtitle').textContent='Five new faces. One new beginning.';
    $('#reveal-cards').innerHTML=chosen.map(p=>`<article class="reveal-card ${p.rare?'rare':''}" style="--kit:${p.kit}"><div class="card-overall">${p.ovr}</div><div class="card-position">${p.pos}</div><div class="player-art"></div><div class="card-name">${p.name}</div><div class="card-nation">${p.nation}</div></article>`).join('');$('#pack-modal').classList.add('open');updateCoins();
  };
  $('#claim-pack').onclick=()=>{(window.packRewards||[]).forEach(p=>{if(!players.some(x=>x.id===p.id))players.push(p)});packOpened=true;save();renderHome();$('#pack-modal').classList.remove('open');toast('New players added to your club!');};
  $$('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal-backdrop').classList.remove('open'));
  $$('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m&&!m.id.includes('match'))m.classList.remove('open')}));
  $$('.filter-chip').forEach(b=>b.onclick=()=>{$$('.filter-chip').forEach(x=>x.classList.toggle('selected',x===b));renderSquad(b.dataset.filter)});
  $('#formation').onchange=()=>renderPitch();
  $('#auto-pick').onclick=()=>{players.sort((a,b)=>b.ovr-a.ovr);renderSquad();save();toast('Your highest-rated eleven are ready.')};
  $('#market-search').oninput=renderMarket;$('#market-filter').onchange=renderMarket;
  document.addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(!b)return;const p=marketPlayers.find(x=>x.id===b.dataset.buy);if(!p)return;if(players.some(x=>x.id===p.id)){toast(`${p.name} is already in your club.`);return}if(coins<p.price){toast('Not enough coins to sign this player.');return}coins-=p.price;players.push({...p});updateCoins();renderMarket();renderHome();toast(`${p.name} ${p.surname} signed for your club!`)});
  $('#objective-btn').onclick=()=>switchView('club');$('#club-match').onclick=$('#club-play').onclick=$('#squad-play').onclick=$('#play-match').onclick=()=>startMatch();
  $('#add-coins')?.addEventListener('click',()=>toast('Win matches to earn more coins.'));
  $('.add-coins').onclick=()=>toast('Win matches to earn more coins.');
  $('#objective-progress').style.width=objectiveDone?'100%':'0%';$('#objective-state').textContent=objectiveDone?'COMPLETE':'0/1';$('#pass-progress').style.width=Math.min(100,passCount/5*100)+'%';$('#pass-state').textContent=`${Math.min(passCount,5)}/5`;
  $('#stat-played').textContent=played;$('#stat-wins').textContent=wins;$('#stat-goals').textContent=goals;
  renderHome();updateCoins();

  // Small, fully playable top-down football match.
  const canvas=$('#game-canvas'),ctx=canvas.getContext('2d'),W=1200,H=640;
  const keys=new Set();let lastFrame=0, raf=0, touchDirection={x:0,y:0};
  function startMatch(){
    $('#match-modal').classList.add('open');$('#match-overlay').classList.remove('show');$('#pause-overlay').classList.remove('show');
    match={active:true,paused:false,time:90,home:0,away:0,passes:0,clockAccumulator:0,last:performance.now(),cooldown:0,toastTimer:0,team:[],opponents:[]};
    const names=players.slice(0,5);const positions=[[245,170],[335,300],[245,470],[475,205],[480,425],[630,315]];
    match.team=positions.map((xy,i)=>({x:xy[0],y:xy[1],vx:0,vy:0,r:14,num:i===0?'09':String(i+7),color:'#d9f25e',controlled:i===1,hasBall:false,speed:i===1?230:135}));match.team[1].hasBall=true;
    match.opponents=[[780,170],[820,315],[780,465],[990,230],[985,400],[1090,315]].map((xy,i)=>({x:xy[0],y:xy[1],vx:0,vy:0,r:i===5?18:14,num:String(i+2),color:i===5?'#f1b84c':'#f36d66',keeper:i===5,speed:i===5?85:105}));
    match.ball={x:match.team[1].x+20,y:match.team[1].y,r:7,vx:0,vy:0,owner:1};match.last=performance.now();$('#score-home').textContent='0';$('#score-away').textContent='0';$('#match-clock').textContent='01:30';notifyGame('KICK OFF!');cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);canvas.focus();
  }
  function notifyGame(text){const t=$('#match-toast');t.textContent=text;t.classList.add('show');clearTimeout(match?.toastTimer);if(match)match.toastTimer=setTimeout(()=>t.classList.remove('show'),1150)}
  function frame(now){if(!match||!match.active)return;const dt=Math.min((now-match.last)/1000,.04);match.last=now;if(!match.paused)updateGame(dt);drawGame();raf=requestAnimationFrame(frame)}
  function updateGame(dt){
    const m=match,b=m.ball;m.clockAccumulator+=dt;if(m.clockAccumulator>=1){m.time=Math.max(0,m.time-Math.floor(m.clockAccumulator));m.clockAccumulator%=1;$('#match-clock').textContent=`00:${String(m.time).padStart(2,'0')}`;if(m.time===0){endMatch();return}}
    m.cooldown=Math.max(0,m.cooldown-dt);
    const controlled=m.team.find(p=>p.controlled),norm=Math.hypot((keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0)+touchDirection.x,(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0)+touchDirection.y)||0,dy=0; // reset below
    let dx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0)+touchDirection.x;
    let my=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0)+touchDirection.y;const mag=Math.hypot(dx,my);if(mag){dx/=mag;my/=mag;controlled.x+=dx*controlled.speed*dt;controlled.y+=my*controlled.speed*dt;controlled.dirX=dx;controlled.dirY=my}
    m.team.forEach(p=>{p.x=Math.max(26,Math.min(W-26,p.x));p.y=Math.max(33,Math.min(H-33,p.y));if(p!==controlled){const anchor=p.anchor||{x:p.x,y:p.y};if(b.owner===p&&p.hasBall){p.x+=190*dt;p.y+=Math.sin(now/520+p.x)*12*dt}else if(b.owner===1&&p===m.team[1]){}else{p.x+=Math.max(-1,Math.min(1,anchor.x-p.x))*p.speed*.25*dt;p.y+=Math.max(-1,Math.min(1,anchor.y-p.y))*p.speed*.25*dt}}});
    m.opponents.forEach((p,i)=>{let tx=b.x,ty=b.y;if(p.keeper){tx=Math.max(W-100,Math.min(W-54,b.x));ty=Math.max(225,Math.min(415,b.y))}else if(b.owner===1){tx=b.x+(i%2?25:-10);ty=b.y+(i-2)*25}else if(b.owner===undefined){tx=b.x+(i===1?0:(i-2)*24);ty=b.y+(i-2)*24}else{tx=controlled.x;ty=controlled.y}const d=Math.hypot(tx-p.x,ty-p.y)||1;p.x+=((tx-p.x)/d)*p.speed*dt;p.y+=((ty-p.y)/d)*p.speed*dt;p.x=Math.max(26,Math.min(W-25,p.x));p.y=Math.max(30,Math.min(H-30,p.y));if(!p.keeper&&b.owner===1&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+b.r+5&&m.cooldown<=0&&Math.random()<.025){b.owner=undefined;b.vx=-110;b.vy=(Math.random()-.5)*80;m.cooldown=.8;notifyGame('THEY WON IT BACK!')}});
    if(b.owner!==undefined){const owner=b.owner===1?controlled:m.team[b.owner];if(owner){const dirX=owner.dirX??1,dirY=owner.dirY??0;b.x=owner.x+dirX*18;b.y=owner.y+dirY*7;owner.hasBall=true;m.team.forEach((p,i)=>p.hasBall=i===b.owner)}else b.owner=undefined}
    else{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.pow(.96,dt*60);b.vy*=Math.pow(.96,dt*60);m.team.forEach((p,i)=>{if(Math.hypot(p.x-b.x,p.y-b.y)<p.r+b.r+3&&m.cooldown<=0){b.owner=i;p.hasBall=true;m.cooldown=.35}});if(b.x<25&&Math.abs(b.y-H/2)<78){m.away++;$('#score-away').textContent=m.away;goalScored(false)}else if(b.x>W-25&&Math.abs(b.y-H/2)<78){m.home++;$('#score-home').textContent=m.home;goalScored(true)}else{if(b.x<25||b.x>W-25)b.vx*=-.65;if(b.y<25||b.y>H-25)b.vy*=-.65}}
    if(b.owner===1&&Math.hypot(controlled.x-b.x,controlled.y-b.y)<70&&m.cooldown<=0&&m.opponents.some(p=>!p.keeper&&Math.hypot(p.x-b.x,p.y-b.y)<42)){b.owner=undefined;b.vx=-90;b.vy=40;m.cooldown=.8;notifyGame('TACKLED!')}
  }
  function kick(action){if(!match||!match.active||match.paused||match.cooldown>0)return;const m=match,b=m.ball,p=m.team.find(x=>x.controlled);if(action==='switch'){const nearest=m.team.filter(x=>x!==p).sort((a,b)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];if(nearest){p.controlled=false;nearest.controlled=true;notifyGame('PLAYER SWITCHED')}return}if(action==='pass'){const mate=m.team.filter((x,i)=>x!==p&&i!==5).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(!mate)return;const dx=mate.x-p.x,dy=mate.y-p.y,d=Math.hypot(dx,dy)||1;b.owner=undefined;b.vx=dx/d*390;b.vy=dy/d*390;b.x=p.x+dx/d*20;b.y=p.y+dy/d*20;m.passes++;passCount++;m.cooldown=.24;notifyGame('PASS!');save();return}if(action==='shoot'){const dx=p.dirX??1,dy=p.dirY??0;let tx=W+20,ty=H/2;const dist=Math.hypot(tx-p.x,ty-p.y);let aimY=ty;if(Math.abs(dy)>.35)aimY=Math.max(H/2-48,Math.min(H/2+48,p.y+dy*dist*.6));const ax=tx-p.x,ay=aimY-p.y,mag=Math.hypot(ax,ay)||1;b.owner=undefined;b.x=p.x+ax/mag*20;b.y=p.y+ay/mag*20;b.vx=ax/mag*610;b.vy=ay/mag*610;m.cooldown=.55;notifyGame('SHOOT!')}}
  function goalScored(home){const m=match;notifyGame(home?'GOAL!':'THEY SCORED!');m.ball.owner=undefined;m.ball.vx=0;m.ball.vy=0;m.ball.x=home?W/2-70:W/2+70;m.ball.y=H/2;m.cooldown=1.5;m.team.forEach((p,i)=>{p.x=[245,335,245,475,480,630][i];p.y=[170,300,470,205,425,315][i];p.hasBall=false});m.opponents.forEach((p,i)=>{p.x=[780,820,780,990,985,1090][i];p.y=[170,315,465,230,400,315][i]});setTimeout(()=>{if(match?.active&&match.ball.owner===undefined&&match.ball.vx===0)match.ball.owner=1},1450)}
  function endMatch(){match.active=false;const won=match.home>=match.away;played++;if(won)wins++;goals+=match.home;coins+=150+match.home*30;if(match.home>0)objectiveDone=true;passCount=Math.min(5,passCount+match.passes);$('#result-title').textContent=won?'NICE WORK.':match.home===match.away?'A FAIR RESULT.':'KEEP GOING.';$('#result-copy').textContent=`Full time · ${match.home} – ${match.away}. ${won?'A win for the club.':''}`;$('#match-overlay').classList.add('show');$('#objective-progress').style.width=objectiveDone?'100%':'0%';$('#objective-state').textContent=objectiveDone?'COMPLETE':'0/1';$('#pass-progress').style.width=Math.min(100,passCount/5*100)+'%';$('#pass-state').textContent=`${Math.min(passCount,5)}/5`;$('[id="stat-played"]').textContent=played;$('#stat-wins').textContent=wins;$('#stat-goals').textContent=goals;updateCoins();save()}
  function drawGame(){const m=match;if(!m)return;ctx.clearRect(0,0,W,H);
    // turf stripes
    for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#195034':'#1c5738';ctx.fillRect(i*W/10,0,W/10,H)}
    ctx.strokeStyle='rgba(224,245,218,.58)';ctx.lineWidth=2;ctx.strokeRect(18,18,W-36,H-36);ctx.beginPath();ctx.moveTo(W/2,18);ctx.lineTo(W/2,H-18);ctx.stroke();ctx.beginPath();ctx.arc(W/2,H/2,84,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(231,249,226,.65)';ctx.beginPath();ctx.arc(W/2,H/2,3,0,Math.PI*2);ctx.fill();
    [[0,H/2-130,145,260],[W-145,H/2-130,145,260]].forEach(([x,y,w,h])=>{ctx.strokeRect(x,y,w,h);ctx.strokeRect(x===0?0:W-52,H/2-66,52,132)});ctx.fillStyle='rgba(222,244,215,.7)';ctx.fillRect(0,H/2-76,10,152);ctx.fillRect(W-10,H/2-76,10,152);
    // subtle crowd/ambient
    for(let i=0;i<42;i++){ctx.fillStyle=i%2?'rgba(220,239,216,.14)':'rgba(8,29,18,.22)';ctx.fillRect((i*83)%W,5,3,6);ctx.fillRect((i*83)%W,H-11,3,6)}
    m.team.forEach((p,i)=>drawPlayer(p,p.color,p.controlled,i));m.opponents.forEach(p=>drawPlayer(p,p.color,false));
    const b=m.ball;ctx.beginPath();ctx.ellipse(b.x+2,b.y+6,8,4,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fill();ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fillStyle='#f1f2e7';ctx.fill();ctx.strokeStyle='#526052';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.moveTo(b.x-4,b.y-3);ctx.lineTo(b.x+4,b.y+3);ctx.moveTo(b.x+3,b.y-4);ctx.lineTo(b.x-3,b.y+4);ctx.stroke();
    ctx.fillStyle='rgba(8,18,12,.72)';ctx.fillRect(18,H-41,360,24);ctx.fillStyle='#e6f1df';ctx.font='bold 11px DM Sans, sans-serif';ctx.fillText('MOVE WASD / ARROWS',29,H-25);ctx.fillStyle='#c5fa57';ctx.fillText('SPACE SHOOT',191,H-25);ctx.fillStyle='#eff4e9';ctx.fillText('E PASS',298,H-25);
  }
  function drawPlayer(p,color,controlled){ctx.beginPath();ctx.ellipse(p.x,p.y+9,p.r+2,6,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.27)';ctx.fill();ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=controlled?3:1.5;ctx.strokeStyle=controlled?'#fff':'rgba(255,255,255,.76)';ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y-3,p.r*.38,0,Math.PI*2);ctx.fillStyle=controlled?'#24331c':'rgba(33,39,31,.8)';ctx.fill();if(controlled){ctx.beginPath();ctx.moveTo(p.x,p.y-p.r-12);ctx.lineTo(p.x-5,p.y-p.r-20);ctx.lineTo(p.x+5,p.y-p.r-20);ctx.closePath();ctx.fillStyle='#e9f989';ctx.fill()}ctx.fillStyle='#122016';ctx.font='bold 9px DM Sans';ctx.textAlign='center';ctx.fillText(p.num,p.x,p.y+3);ctx.textAlign='left'}
  document.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))e.preventDefault();keys.add(key);if(key===' '||key==='spacebar')kick('shoot');if(key==='e')kick('pass');if(key==='q')kick('switch');if(key==='escape'&&match?.active)togglePause()});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  $('#pause-match').onclick=togglePause;$('#resume-match').onclick=togglePause;function togglePause(){if(!match?.active)return;match.paused=!match.paused;$('#pause-overlay').classList.toggle('show',match.paused);if(!match.paused)match.last=performance.now()}
  $('#quit-match').onclick=()=>{if(!match)return;match.active=false;cancelAnimationFrame(raf);$('#match-modal').classList.remove('open');$('#match-overlay').classList.remove('show');$('#pause-overlay').classList.remove('show')};$('#finish-match').onclick=()=>{$('#match-modal').classList.remove('open');$('#match-overlay').classList.remove('show');renderHome()};
  $$('[data-dir]').forEach(btn=>{const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};const [x,y]=vectors[btn.dataset.dir];const on=e=>{e.preventDefault();touchDirection={x,y}};const off=e=>{e.preventDefault();touchDirection={x:0,y:0}};btn.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(k=>btn.addEventListener(k,off))});$$('[data-action]').forEach(b=>{const run=e=>{e.preventDefault();kick(b.dataset.action)};b.addEventListener('pointerdown',run);b.addEventListener('click',run)});
})();
