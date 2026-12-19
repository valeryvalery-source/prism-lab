/* PRISM LAB: pixel arcade. All game states and pixels generated locally. */
const L=(en,cn)=>T(en,cn), rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const fishTypes=[['Golden carp','金鯉',12,'#f3c154',0,'Common','常見','A golden fish that likes the shallows.','喜歡淺水的金色小魚。'],['Bluegill','藍鰓魚',18,'#8ac8da',0,'Common','常見','A bright little pond fish.','池塘裡亮藍色的小魚。'],['Reed perch','蘆葦鱸','24','#a8c779',1,'Uncommon','少見','Hides in the reeds.','喜歡藏在蘆葦之間。'],['Rainbow trout','虹鱒',30,'#f3a9b6',1,'Uncommon','少見','A flash of colour beneath the water.','水下閃現彩虹般的顏色。'],['Silver pike','銀梭魚',42,'#b8d6e7',2,'Rare','稀有','A swift fish of the deep lake.','深水湖中游得特別快的魚。'],['Moon fish','月光魚',60,'#d9a9ff',2,'Legendary','傳說','An imaginary fish under the moonlight.','月光下出現的幻想魚種。'],['Sun Crown','日冕魚',180,'#ffc86a',0,'Secret Legendary','隱藏傳說','A tiny sun with a crown of fins.','鰭如日冕，藏在晴日池塘深處。'],['Jade Wyrm','翡翠龍魚',220,'#6eddbb',1,'Secret Legendary','隱藏傳說','A jade serpent of the ancient marsh.','在古老蘆葦中沉睡的翡翠小龍。'],['Astral Leviathan','星海巨鯨',280,'#adabff',2,'Secret Legendary','隱藏傳說','A miniature whale that carries the night sky.','背負一整片夜空的微型小鯨。']]
const fishZones=[['Sunlit Pond','晴日池塘','POND','☀'],['Reed Marsh','蘆葦濕地','MARSH','♧'],['Moonlight Lake','月夜深湖','MOONLAKE','☾']]
const baitNames=[['Worm','蚯蚓'],['Bread','麵包'],['Lure','假餌']]
function freshFish(){let saved={};try{saved=JSON.parse(localStorage.getItem('prism-fish-v3')||'{}')}catch{};return {phase:'idle',zone:0,bait:0,coins:Number(saved.coins)||0,bag:fishTypes.map((_,i)=>Number(saved.bag?.[i])||0),progress:0,tension:30,token:0,selectedFish:0,rod:Math.min(2,Number(saved.rod)||0),streak:0,best:Number(saved.best)||0,guideLine:0,hold:false,fishX:50,reelX:50,reelV:0,fishV:0,fishClock:0,fishTarget:50,fishChange:0,fishLast:0}}
function saveFish(){try{localStorage.setItem('prism-fish-v3',JSON.stringify({bag:arcade.fish.bag,coins:arcade.fish.coins,rod:arcade.fish.rod,best:arcade.fish.best}))}catch{}}
function freshTd(){return {stage:0,checks:[false,false,false],visits:0,token:0,progress:0,log:[],screen:0,pads:[false,false],usedPads:[false,false],selectedPad:-1,powered:false,dialog:0}}

const parts=[['board','Motherboard','主機板','ATX',0],['cpu','CPU','處理器','AM5',1],['ram','Memory','記憶體','DDR5',2],['ssd','SSD','固態硬碟','NVMe',3],['gpu','Graphics card','顯示卡','PCIe',4],['psu','Power supply','電源','650W',5],['cooler','Cooling','散熱器','Air',6]]
const arcade={fish:freshFish(),pc:{installed:[],selected:null,boot:false,wrong:0},td:freshTd()}
const art=(id)=>`<canvas id="pixel-${id}" width="320" height="180" aria-label="${id==='fish'?L('Animated lake with pixel duck','像素小鴨湖景'):id==='pc'?L('Animated computer workshop','像素裝機工作室'):L('Virtual research lab','虛擬實驗室')}"></canvas>`
function btn(code,en,cn,cls='',disabled=false){return `<button class="arc-btn ${cls}" ${disabled?'disabled':''} onclick="${code.replace(/"/g,'&quot;')}">${L(en,cn)}</button>`}
function arcadePage(){return `<section class="page arcade-hero"><div class="eyebrow">PRISM ARCADE</div><h2>${L('Early access','搶鮮體驗')}<span>✳</span></h2><div class="arcade-jumps">${[['fish','Fishing','釣魚'],['pc','PC builder','裝機'],['td','tDCS lab','tDCS 實驗室']].map(([id,a,b])=>`<button onclick="jumpGame('${id}')">${L(a,b)}</button>`).join('')}${storyShortcut()}</div></section>${game('fish','Duck Lake','小鴨釣魚','Walk the shore and cast into the ripples. Some fish only come out after dark.','沿岸漫步，向漣漪拋竿。有些魚只在入夜後現身。')}${game('pc','QuackOS','小鴨裝機','Assemble seven parts, boot QuackOS, then test the case with a rubber duck.','裝好七件零件、啟動 QuackOS，再用橡皮鴨測試機箱。')}${game('td','Duck Lab','小鴨實驗室','A fictional research visit with an interactive virtual console.','透過互動虛擬控制台，體驗虛構研究訪視。')}<dialog id="arcade-help"></dialog><section class="arcade-note"><p>${L("Local play · No research data collected.","本機遊玩 · 不收集研究數據")}</p></section>`}
function game(id,en,cn,d,e){return `<section class="arcade-game" id="game-${id}"><div class="game-title"><h3>${L(en,cn)}</h3><button class="game-help" aria-label="${L('Controls','操作說明')}" onclick="helpArcade('${id}')">?</button></div><div class="arc-cabinet"><div class="arc-screen"><div class="screen-bar"><span>● ● ●</span><span>QUACK SYSTEMS</span><span>▮▮▮</span></div>${id==='td'?`<div class="duck-stage">${art(id)}<button class="duck-talk" onclick="tdTalk()" aria-label="${L('Talk to duck','與小鴨對話')}">💬</button><div id="duck-speech" class="duck-speech" role="status"></div><button id="duck-head" class="duck-head-target" aria-label="${L('Cartoon duck cap target','小鴨卡通帽子目標')}" onclick="tdHeadDrop()" ondragover="event.preventDefault()" ondrop="tdHeadNativeDrop(event)"><span id="head-pads"></span></button></div><div id="td-pad-tray"></div>`:art(id)}<div class="arc-ticker" id="ticker-${id}"></div></div><div class="arc-panel" id="panel-${id}"></div></div>${id==='td'?'<div id="robin-arena" hidden></div>':''}${id==='fish'?'<div id="fish-guide" class="fish-guide"></div>':''}</section>`}
function jumpGame(id){document.querySelector('#game-'+id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function panel(id,html){const e=document.querySelector('#panel-'+id);if(e)e.innerHTML=html}
function ticker(id,s){const e=document.querySelector('#ticker-'+id);if(e)e.textContent=s}
function label(s){return `<small class="arc-label">${s}</small>`}
function meter(v,color=''){return `<div class="arc-meter ${color}"><i style="width:${clamp(v,0,100)}%"></i></div>`}
var fishDraw,fishZone,fishBait,fishAct,chooseFish,fishReset,fishArt,pcArt,paintUltimate;

function fishGuide(){let f=arcade.fish,e=document.querySelector('#fish-guide');if(!e)return;let i=f.selectedFish||0,[a,b,v,c,z,r,rc,desc,dc]=fishTypes[i],caught=f.bag[i]>0,secret=i>=6&&!caught;let locked=L('Catch to unlock.','捕獲後解鎖。');e.innerHTML=`<div class="fish-guide-head"><h3>${L('Fish encyclopedia','魚類圖鑑')}</h3><b>${f.bag.filter(x=>x>0).length}/${fishTypes.length} ${L('discovered','已發現')}</b></div><div class="fish-cards">${fishTypes.map(([a,b,v,c],j)=>{let hide=j>=6&&!f.bag[j];return `<button class="fish-card ${j===i?'active':''} ${f.bag[j]?'caught':'undiscovered'} ${j>=6?'legend-card':''}" aria-pressed="${j===i}" onclick="fishInspect(${j})">${hide?'<span class="fish-mystery">?</span>':fishPixel(j)}<b>${hide?L('Unknown legend','未知傳說'):L(a,b)}</b><small>${f.bag[j]?'×'+f.bag[j]:hide?'✦ '+L('Hidden','隱藏'):L('Not caught','未捕獲')}</small></button>`}).join('')}</div><div class="fish-detail ${caught?'unlocked':'locked'}">${caught?`<button class="fish-pet" onclick="fishTalk(true)" aria-label="${L('Pet fish','摸摸魚')}">${fishPixel(i,true)}<span>♡</span></button>`:secret?'<span class="fish-mystery big">?</span>':fishPixel(i,true)}<div><small>${L(r,rc)} · ${L(fishZones[z][0],fishZones[z][1])}</small><h4>${secret?L('Undiscovered legend','未發現的傳說'):L(a,b)}</h4><p>${secret?L('',''):L(desc,dc)}</p><p>${caught?L('Caught: ','捕獲：')+f.bag[i]+' · ◈ '+v:locked}</p>${caught?`<div class="fish-dialogue" id="fish-dialogue" role="status">${L(...fishLines[i][f.guideLine%fishLines[i].length])}</div><button class="fish-speak" onclick="fishTalk(false)">≈ ${L('Listen to the fish','聽聽小魚')}</button>`:''}</div></div>` }
function fishInspect(i){if(i>=0&&i<fishTypes.length){arcade.fish.selectedFish=i;arcade.fish.guideLine=0;fishGuide()}}
function cancelFish(f){f.token++;f.phase='idle';f.progress=0;f.tension=30;f.hold=false;f.fishLast=0}




const fishLines=[
 [['Hello! I collect shiny pebbles.','你好！我最愛收集閃亮的小石子。'],['Gold is a lifestyle, not a colour.','金色是一種生活態度，不只是一種顏色。'],['A gentle pat? Splish!','摸摸我？噗通！']],
 [['The pond is my little kingdom.','這片池塘就是我的小王國。'],['Bubbles are my favourite music.','泡泡是我最愛的音樂。'],['Hee hee, that tickles!','嘻嘻，好癢！']],
 [['Shhh… the reeds are listening.','噓……蘆葦正在偷聽。'],['I hide when the wind sings.','風唱歌時，我會藏起來。'],['You found my secret hideout!','你找到我的秘密基地了！']],
 [['My scales borrowed the rainbow.','我的鱗片向彩虹借了顏色。'],['Race me to the waterfall!','來和我比賽游向瀑布吧！'],['Sparkle sparkle, friend!','閃呀閃，朋友！']],
 [['Fast water, fast fish.','水流快，我游得更快。'],['I am the lake’s silver arrow.','我是湖中的銀色箭矢。'],['You caught me? Impressive!','你居然抓到我？了不起！']],
 [['The moon tells me bedtime stories.','月亮每夜都給我講故事。'],['I dream in constellations.','我的夢境由星座構成。'],['A little starlight for you.','送你一點星光。']],
 [['Sunlit ripples!','陽光在水面跳舞！'],['My crown shines only for kind ducks.','我的皇冠只為善良的小鴨發亮。'],['A warm splash for you.','送你一朵溫暖的水花。']],
 [['Hush, I have guarded this marsh for ages.','噓，我守護這片濕地已經很久了。'],['Jade bubbles never break.','翡翠泡泡不會破碎。'],['Splish — a dragon’s greeting.','噗通——小龍向你問好。']],
 [['I carry the stars in my wake.','我的尾波載着星辰。'],['Listen to the ocean in my little heart.','聽聽我小小心裏的大海。'],['One last deep ripple for you.','送你一圈深海的漣漪。']]
];

function fishTalk(pet){let f=arcade.fish,i=f.selectedFish;if(!f.bag[i])return;f.guideLine=(f.guideLine+(pet?2:1))%fishLines[i].length;let el=document.querySelector('#fish-dialogue'),txt=L(...fishLines[i][f.guideLine]);if(el)el.textContent=txt;let pic=document.querySelector('.fish-pet');if(pic){pic.classList.remove('fish-jiggle');void pic.offsetWidth;pic.classList.add('fish-jiggle')}waterSound(i,pet)}
/* Nine original water signatures: bubbling pitched droplets plus a filtered splash, never speech. */
const waterProfiles=[[520,290,.11,3,1200,.16],[890,440,.075,5,1800,.12],[280,145,.19,2,760,.24],[760,380,.1,4,2100,.2],[620,115,.16,3,3200,.28],[390,220,.22,3,600,.29],[1080,390,.12,5,2400,.22],[360,105,.18,4,900,.32],[210,65,.3,3,430,.48]];
function waterSound(i,pet=false){soundInit();if(!audioCtx||!sfxBus||audioCtx.state!=='running'||muted)return;let [hi,lo,d,n,filter,len]=waterProfiles[i],now=audioCtx.currentTime;for(let j=0;j<n;j++){let pitch=hi*(1-j*.09),delay=j*d*.78;tone(pitch,d,'sine',.29,lo*(1+j*.08),sfxBus,delay);tone(pitch*.54,d*.86,'sine',.12,lo*.58,sfxBus,delay+.014)}try{let count=Math.ceil(audioCtx.sampleRate*len),buf=audioCtx.createBuffer(1,count,audioCtx.sampleRate),data=buf.getChannelData(0),lp=0;for(let j=0;j<count;j++){lp=.78*lp+.22*(Math.random()*2-1);let x=j/count;data[j]=lp*Math.sin(Math.PI*x)**1.7}let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=buf;f.type='bandpass';f.frequency.setValueAtTime(filter,now);f.frequency.exponentialRampToValueAtTime(Math.max(100,filter*.24),now+len);f.Q.value=1.4;g.gain.value=pet?.32:.45;src.connect(f);f.connect(g);g.connect(sfxBus);src.start(now)}catch{}}


function fishHold(e){if(arcade.fish.phase!=='fight')return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}arcade.fish.hold=true}
function fishRelease(){arcade.fish.hold=false}
function fishKey(e,down){if([' ','Enter'].includes(e.key)){e.preventDefault();arcade.fish.hold=down}}
function fishCatch(win){let f=arcade.fish;f.hold=false;f.fishLast=0;if(!win){f.phase='miss';f.streak=0;tone(310,.18,'triangle',.2,130)}else{let i=f.hooked;f.bag[i]++;f.streak++;f.best=Math.max(f.best,f.streak);f.coins+=Number(fishTypes[i][2])+Math.max(0,(f.streak-1)*5);f.caught=i;f.selectedFish=i;f.guideLine=0;f.phase='caught';saveFish();waterSound(i)}fishDraw()}
function fishTick(t){let f=arcade.fish;if(f.phase!=='fight')return;let dt=clamp((t-(f.fishLast||t))/1000,0,.04);f.fishLast=t;if(document.hidden)return;f.fishClock+=dt;f.fishChange-=dt;let tier=f.hooked;let span=35+f.rod*5;let maxV=25+tier*7;if(f.fishChange<=0){f.fishTarget=rnd(8,92);f.fishChange=rnd(.65,1.4)/(1+tier*.10)}let goal=clamp((f.fishTarget-f.fishX)*2,-maxV,maxV);f.fishV+=(goal-f.fishV)*Math.min(1,dt*5);f.fishX=clamp(f.fishX+f.fishV*dt,5,95);let reelTarget=f.hold?61:-45;f.reelV+=(reelTarget-f.reelV)*Math.min(1,dt*7);f.reelX=clamp(f.reelX+f.reelV*dt,span/2,100-span/2);let inside=Math.abs(f.fishX-f.reelX)<span/2;f.progress=clamp(f.progress+dt*(inside?22:-(12+tier*1.3)),0,100);let ring=document.querySelector('#reel-ring'),fish=document.querySelector('#reel-fish'),progress=document.querySelector('#reel-progress'),num=document.querySelector('#reel-percent');if(ring){ring.style.left=f.reelX+'%';ring.style.width=span+'%';ring.classList.toggle('on-target',inside)}if(fish)fish.style.left=f.fishX+'%';if(progress)progress.style.width=f.progress+'%';if(num)num.textContent=Math.round(f.progress)+'%';if(f.progress>=100)fishCatch(true);else if(f.progress<=0)fishCatch(false)}
window.addEventListener('blur',fishRelease);document.addEventListener('visibilitychange',fishRelease);

function fishUpgrade(){let f=arcade.fish,cost=40+f.rod*60;if(f.rod>=2||f.coins<cost||['wait','bite','fight'].includes(f.phase))return;f.coins-=cost;f.rod++;saveFish();fishDraw()}
function pcDraw(){let p=arcade.pc,n=p.installed.length;panel('pc',`<div class="arc-stats"><div><b>${n}/7</b>${label(L('ASSEMBLED','已安裝'))}</div><div><b>${p.boot?'ON':'OFF'}</b>${label(L('POWER','電源'))}</div></div><div class="parts-bin">${parts.map(([id,a,b,s])=>`<button class="part ${p.selected===id?'chosen':''}" ${p.installed.includes(id)?'disabled':''} onclick="pcSelect('${id}')"><span class="part-icon part-${id}"></span><span>${L(a,b)}<small>${s}</small></span><b>${p.installed.includes(id)?'✓':'+'}</b></button>`).join('')}</div><p class="arc-status" role="status">${p.boot?L('POST passed! QuackOS is online.','自檢成功！QuackOS 已啟動。'):p.msg?L(...p.msg):L('Pick a part.','選擇零件。')}</p><div class="arc-actions">${btn('pcInstall()','INSTALL','安裝','primary',!p.selected||p.boot)}${btn('pcBoot()','POWER','開機','',p.boot)}${btn('pcReset()','Reset','重置')}</div>`);ticker('pc',p.boot?'QUACKOS / ONLINE':L('WORKBENCH / '+n+'/7','工作枱 / '+n+'/7'))}
function pcSelect(id){arcade.pc.selected=id;arcade.pc.msg=[parts.find(x=>x[0]===id)[1]+' selected.','已選擇'+parts.find(x=>x[0]===id)[2]+'。'];pcDraw()}
function pcInstall(){let p=arcade.pc,id=p.selected;if(!id||p.installed.includes(id))return;let deps={cpu:['board'],ram:['board'],ssd:['board'],gpu:['board'],cooler:['cpu'],psu:[]};let need=(deps[id]||[]).find(x=>!p.installed.includes(x));if(need){p.wrong++;let d=parts.find(x=>x[0]===need);p.msg=['Cannot install yet: '+d[1]+' is required.','尚不能安裝：先安裝'+d[2]+'。']}else{p.installed.push(id);p.msg=['Component seated correctly.','零件安裝成功。'];p.selected=null}pcDraw()}
function pcBoot(){let p=arcade.pc;if(p.installed.length!==7){p.msg=['POST failed — '+(7-p.installed.length)+' components missing.','自檢失敗，尚欠 '+(7-p.installed.length)+' 件零件。'];p.wrong++}else{p.boot=true;p.msg=null}pcDraw()}
function pcReset(){arcade.pc={installed:[],selected:null,boot:false,wrong:0};pcDraw()}
/* Fictional cartoon props: one large cap target, not anatomical electrode placement. */
function tdDraw(){let t=arcade.td;if(!document.querySelector('#panel-td'))return;let ready=t.pads.every(Boolean),state=t.completed?'COMPLETE':t.blocked?'HALTED':t.running?'PLAYING':ready?'READY':'POWER OFF';panel('td',`<div class="td-console"><div class="td-console-title"><b>QUACK-DC</b><span>ARCADE / SIM</span></div><div class="td-face"><div class="td-nav"><button onclick="tdTalk()" aria-label="${L('Talk','對話')}">?</button><button onclick="tdTalk()" aria-label="${L('Next dialogue','下一句對話')}">▶</button></div><div class="td-lcd"><span>PRISM / QUACK-DC</span><strong>${state}</strong><span>${L('TOY PROPS','玩具道具')} ${t.pads.filter(Boolean).length}/2</span>${meter(t.progress,'lcd')}</div><div class="td-nav"><button onclick="tdPower()" aria-label="${L('Power on','開機')}" ${!ready||t.running||t.completed||t.blocked?'disabled':''}>⏻</button><button class="stop" onclick="tdStop()" aria-label="${L('Stop','停止')}">■</button></div></div><div class="td-bottom"><i></i><span>FICTIONAL STORY MODE</span><i></i></div></div><h4>${t.completed?L('Secret level unlocked!','隱藏關卡解鎖！'):t.blocked?L('The duck needs a break.','小鴨需要休息。'):t.running?L('Quack… something strange is happening!','嘎……奇怪的事情正在發生！'):L('Fit both pads to unlock Dr. Duck.','裝好兩片，解鎖 Dr. Duck。')}</h4><div class="arc-actions">${t.completed?btn('battleEnter()','ENTER SECRET LEVEL','進入隱藏關卡','primary'):t.blocked?btn('tdReset()','TRY AGAIN','重試','primary'):btn('tdPower()','POWER ON','開機','primary',!ready||t.running)}${t.running?btn('tdStop()','STOP','停止','danger'):''}${btn('tdReset()','Reset','重置')}</div><p class="arc-disclaimer">${L('Fictional game · No medical use or device control.','虛構遊戲 · 不作醫療用途，不控制儀器。')}</p>`);tdTray();tdSpeech();ticker('td',state)}
function tdTray(){let t=arcade.td,el=document.querySelector('#td-pad-tray'),head=document.querySelector('#duck-head');if(!el||!head)return;el.innerHTML=`<div class="pad-workbench single"><div><small>${L('Drag to hat','拖至鴨帽')}</small><div class="pad-items">${[0,1].map(i=>`<button class="virtual-pad ${t.selectedPad===i?'selected':''} ${t.usedPads[i]?'used':''}" draggable="${!t.running&&!t.completed&&!t.blocked&&!t.usedPads[i]}" ${t.running||t.completed||t.blocked||t.usedPads[i]?'disabled':''} ondragstart="tdNativeDrag(event,${i})" onpointerdown="tdPointerStart(event,${i})" onpointerup="tdPointerEnd(event)" onclick="tdSelectPad(${i})" aria-label="${L('Cartoon pad ','卡通道具片 ')}${i+1}"><i></i>${L('PAD','道具片')} ${i+1}</button>`).join('')}</div></div></div>`;head.classList.toggle('ready',t.pads.every(Boolean));head.classList.toggle('targeting',t.selectedPad>=0);document.querySelector('#head-pads').textContent=t.pads.map(x=>x?'▣':'□').join(' ');head.setAttribute('aria-pressed',String(t.pads.every(Boolean)))}
function tdSelectPad(i){let t=arcade.td;if(t.running||t.completed||t.blocked||t.usedPads[i])return;t.selectedPad=i;tdTray()}
function tdHeadDrop(){let t=arcade.td;if(t.selectedPad<0||t.running||t.completed||t.blocked||t.usedPads[t.selectedPad])return;t.usedPads[t.selectedPad]=true;t.pads[t.selectedPad]=true;t.selectedPad=-1;t.dialog++;tdDraw()}
function tdNativeDrag(e,i){let t=arcade.td;if(t.running||t.completed||t.blocked||t.usedPads[i]){e.preventDefault();return}t.selectedPad=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';document.querySelector('#duck-head')?.classList.add('targeting')}
function tdHeadNativeDrop(e){e.preventDefault();tdHeadDrop()}
let tdPointer=null;
function tdPointerStart(e,i){if(e.pointerType==='mouse')return;let t=arcade.td;if(t.running||t.completed||t.blocked||t.usedPads[i])return;t.selectedPad=i;tdPointer=e.pointerId;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{};document.querySelector('#duck-head')?.classList.add('targeting')}
function tdPointerEnd(e){if(tdPointer!==e.pointerId)return;tdPointer=null;if(document.elementFromPoint(e.clientX,e.clientY)?.closest('#duck-head')){e.preventDefault();tdHeadDrop()}else tdTray()}
function tdPower(){let t=arcade.td;if(t.running||t.completed||t.blocked||!t.pads.every(Boolean))return;t.running=true;t.powered=true;t.started=performance.now();t.progress=0;t.dialog=0;tdDraw()}
function tdStop(){let t=arcade.td;if(!t.running)return;t.running=false;t.powered=false;t.blocked=true;tdDraw()}
function tdReset(){arcade.td=freshTd();battleExit(false);tdDraw()}
function tdTalk(){arcade.td.dialog++;tdSpeech();try{let el=document.querySelector('#duck-speech');if(el&&window.speechSynthesis){speechSynthesis.cancel();let line=new SpeechSynthesisUtterance(el.textContent);line.lang=T('en-GB','zh-HK');line.pitch=1.45;line.rate=1.05;speechSynthesis.speak(line)}}catch{}}
function tdSpeech(){let t=arcade.td,el=document.querySelector('#duck-speech');if(!el)return;let lines=t.completed?[['Whoa! Secret portal!','哇！秘密傳送門！']]:t.blocked?[['Quack! Let us rest.','嘎！休息一下吧。']]:t.running?(t.progress<35?[['Hmm? Little sparkles!','咦？小星星！'],['Quack! What is this?','嘎！這是甚麼？']]:t.progress<70?[['My sunglasses are calling!','我的墨鏡在召喚我！'],['I feel a story coming on!','冒險故事要開始了！']]:[['DR. DUCK, ASSEMBLE!','DR. DUCK，出動！']]):t.pads.every(Boolean)?[['Ready! Start the cartoon machine!','準備好了！啟動卡通機器！']]:[['Both pads on my hat!','都貼在帽上！'],['Quack! Both go onto the cartoon hat.','嘎！兩片都放到卡通帽子上。']];el.textContent=L(...lines[t.dialog%lines.length])}
/* Pixel painting engine. Low resolution intentional. */
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function sprite(c,x,y,map,palette,scale=2,flip=false){map.forEach((line,j)=>[...line].forEach((v,i)=>{if(palette[v])box(c,x+(flip?line.length-1-i:i)*scale,y+j*scale,scale,scale,palette[v])}))}
const duckPix=['.......kkkk.........','......kyyyykk.......','.....kyyyyyyyk......','.....kyyyykyyk......','.....kyyyyyyykooo...','......kyyyyyyooook..','..kkk..kyyyyykkkk...','.kyyykkkyyyyyyk.....','kyyyyyyyyyyyyyyk....','kyyyYyyyyyyyyyyyk...','kyyYYYyyyyyyyyyyk...','.kyyyyyyyyyyyyyk....','..kkkkkkkkkkkkk.....','.....ook..ook.......']
const colors={k:'#282438',y:'#ffdd62',Y:'#e8ad32',o:'#f38a3b'}
function duck(c,x,y,t,kind=''){let b=Math.sin(t/270)>0?0:1;sprite(c,x,y+b,duckPix,colors,3);if(kind==='fish'){box(c,x+15,y-4,30,5,'#773c41');box(c,x+21,y-10,20,8,'#a75b4a')}if(kind==='pc'){box(c,x+16,y+4,28,5,'#293849');box(c,x+21,y+6,9,3,'#83dbdc');box(c,x+33,y+6,9,3,'#83dbdc')}if(kind==='td'){box(c,x+16,y,31,6,'#79b3b3');box(c,x+20,y-3,21,4,'#d9eddf')}}


function tdArt(c,t){let d=arcade.td;box(c,0,0,320,180,'#b8cdca');for(let i=0;i<8;i++)box(c,i*43,0,1,122,'#9eb6b3');box(c,0,125,320,55,'#829b91');box(c,0,125,320,3,'#d0dfcc');box(c,29,23,56,40,'#3e5d63');box(c,33,27,48,32,'#243d47');for(let i=0;i<43;i++)box(c,35+i,42+Math.sin(i*.36+t/300)*4,1,2,'#79ddb3');box(c,230,30,76,66,'#526d70');box(c,234,34,68,58,'#e0e3d7');box(c,242,42,52,33,'#304b3f');box(c,247,49,42,3,'#acd4ac');box(c,247,60,42,3,'#4b6f53');box(c,247,60,42*d.progress/100,3,'#d2ed9b');box(c,244,80,13,6,d.running?'#ffca4d':'#82a095');box(c,265,80,13,6,'#b96859');box(c,217,97,95,5,'#68776d');box(c,101,138,123,8,'#4d6368');box(c,111,146,8,24,'#4d6368');box(c,204,146,8,24,'#4d6368');
let y=82+Math.sin(t/240)*1; sprite(c,110,y,duckPix,colors,5);box(c,144,y-7,51,8,'#537780');box(c,150,y-13,38,8,'#b4e4db');if(d.pads[0]){box(c,154,y-17,14,8,'#e1f1df');box(c,156,y-15,10,4,'#7da7a5')}if(d.pads[1]){box(c,174,y-17,14,8,'#e1f1df');box(c,176,y-15,10,4,'#7da7a5')}if(d.running){let mood=Math.floor(d.progress/25);if(mood===0){box(c,166,y+15,9,2,'#282438')}else if(mood===1){box(c,167,y+12,5,9,'#282438');box(c,183,y+25,12,4,'#f07e47')}else if(mood>=2){box(c,151,y+12,39,7,'#20232a');box(c,153,y+14,13,4,'#34404c');box(c,174,y+14,13,4,'#34404c')}for(let i=0;i<7;i++){let x=100+(i*41+Math.floor(t/40))%120,yy=51+(i*23+Math.floor(t/75))%70;box(c,x,yy,3,3,'#fef096')}}}
let arcFrame=0,arcUpdate=0;
function drawArc(t){if(!document.querySelector('#pixel-fish')){arcFrame=0;return}for(let [id,fn] of [['fish',fishArt],['pc',pcArt],['td',tdArt]]){const canvas=document.querySelector('#pixel-'+id);if(canvas){
    const r=canvas.getBoundingClientRect();
    if(!r.width||r.bottom<0||r.top>innerHeight){if(id!=='pc'||!arcade.pc.volleys?.length)continue}
    let c=canvas.getContext('2d');c.imageSmoothingEnabled=false;fn(c,t)}}fishTick(t);if(t-arcUpdate>110){arcUpdate=t;let d=arcade.td;if(d.running){d.progress=clamp((t-d.started)/52,0,100);let m=document.querySelector('#panel-td .arc-meter i');if(m)m.style.width=d.progress+'%';tdSpeech();if(d.progress>=100){d.running=false;d.completed=true;d.powered=false;tdDraw();try{localStorage.setItem('prism-duck-unlocked','yes')}catch{}
    const jumps=document.querySelector('.arcade-jumps');
    if(jumps&&!jumps.querySelector('[onclick="enterUnlocked()"]'))jumps.insertAdjacentHTML('beforeend',storyShortcut());
    battleEnter()}}}battleTick(t);arcFrame=requestAnimationFrame(drawArc)}
function initArcade(){fishDraw();pcDraw();tdDraw();if(battle.active)battleRender();if(arcFrame)cancelAnimationFrame(arcFrame);arcFrame=requestAnimationFrame(drawArc)}
/* Individually drawn species sprites; each silhouette uses a different pixel map. */
const fishSprites=[
['...kkk......','..kgggkk....','.kggggggkk.k','kgggkggggkkk','kggggggggkkk','.kggggggkk.k','..kgggkk....','...kkk......'],
['....kk......','...kbbk.....','..kbbbbk..k.','.kbbkbbbk.kb','kbbbbbbbbkkb','.kbbbbbbk.kb','..kbbbbk..k.','...kkk......'],
['...kkk......','...kkgk.....','..kggggkk..k','.kgkgkgggkkk','kgggggggggkk','.kgkgkgkgkkk','..kggggkk..k','...kkk......'],
['.....kk.....','..kkkppkk..k','kppppppppkkp','kpkpppppppkk','kwwwwwwwwwkk','.kpppppppkkp','..kkkkkkk..k','............'],
['............','....kk......','..kksskkkk.k','kkssksssskkk','kssssssssskk','..kksskkkk.k','....kk......','............'],
['.....kk.....','...kkmmkk...','..kmmmmmmk.k','.kmmkmmmmkkm','kmmmmmmmmkkm','.kmmmmmmkk.m','..kmmmmk..k.','...kkkk.....'],
['.g.g.g......','..ggg..g....','.kgggggkk..g','kgggkggggkkg','kggggggggkkg','.kgggwgkk..g','..kgggk.....','...kkk......'],
['.ss....s....','ksk...s.s...','ksskkss.kk..','.kssksssssk.','..kssssskkss','...kksskk.ss','.....kkk...s','............'],
['......ww....','...mmwwmm...','.kmmmmmmmkk.','kmmwmmmmmmkk','kmmmmmmmmkkm','.kkmmmmkk.mm','...kkkk..m..','....m.......']
];
const fishPal={k:'#252633',g:'#edb747',b:'#65b2d6',p:'#e58ab2',w:'#f8d9d8',s:'#a9c6cd',m:'#bba0f0'};
function fishPixel(i,large=false){let pal={...fishPal};if(i===2)pal.g='#80ac55';if(i===6){pal.g='#ffd05a';pal.w='#fff6b4'}if(i===7)pal.s='#63d6b4';if(i===8){pal.m='#9e93f4';pal.w='#e5e9ff'}let m=fishSprites[i];return `<svg class="species-sprite ${large?'large':''}" viewBox="0 0 12 8" role="img" aria-label="${L(fishTypes[i][0],fishTypes[i][1])}" shape-rendering="crispEdges">${m.map((row,y)=>[...row].map((v,x)=>pal[v]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[v]}"/>`:'').join('')).join('')}</svg>`}
/* Hidden DR. DUCK arena — imaginary, non-graphic arcade combat. */
/* DR. DUCK: original pixel arcade, procedural audio and independent enemy AI. */
let battle={active:false},keys=new Set(),pointerMove=null,joyID=null;
const BW=400,BH=224,TAU=Math.PI*2;
const weapons=[
 {id:'sword',name:'KAY’s Longsword',cn:'KAY 之長劍',en:'Longsword · wide sweep / heavy hit',desc:'長劍 · 廣角斬擊 / 重擊',glyph:'⚔',cool:.58,range:66,damage:2,color:'#c1f3a5'},
 {id:'staff',name:"VIK’s Lightning Staff",cn:'VIK 之放電法杖',en:'Lightning staff · chain shock / projectile shield',desc:'電光法杖 · 連鎖放電 / 消除彈幕',glyph:'ϟ',cool:.43,range:84,damage:.92,color:'#8bfcff'},
 {id:'fist',name:'SHAO Style Fists',cn:'邵流赤手空拳',en:'Bare fists · rapid close combat / knockback',desc:'赤手空拳 · 近距離快拳 / 擊退',glyph:'✊',cool:.22,range:39,damage:1,color:'#ffbb73'},
 {id:'arc',name:'ANGEL’s Returning Arc',cn:'ANGEL 的電弧',en:'Flying arc · hits out and back',desc:'迴旋電弧 · 飛出及回歸皆可命中',glyph:'↶',cool:.78,range:145,damage:1,color:'#f6a6ff'}
];
let chosenWeapon=1;try{let v=localStorage.getItem('robin-weapon');if(v!==null&&weapons[+v])chosenWeapon=+v}catch{}
function weapon(){return weapons[battle.weapon??chosenWeapon]}
function selectWeapon(i){if(battle.mode!=='ready'||!weapons[i])return;chosenWeapon=i;battle.weapon=i;try{localStorage.setItem('robin-weapon',String(i))}catch{}battleHUD();battleOverlay()}
const dashKeys={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
let tapTimes={},lastArenaTap=0,lastJoyTap=0;
function battleDash(dx,dy){let b=battle;if(b.mode!=='play'||b.dashCD>0)return;let n=Math.hypot(dx,dy);if(n<.15){dx=b.face;dy=0;n=1}b.dashX=dx/n;b.dashY=dy/n;b.dash=.21;b.dashCD=hasPerk('glide')?.602:.86;b.evade=.19;b.dodgeSpent=false;b.dashHits=new Set();if(hasPerk('pulse'))addUlt(8);b.inv=Math.max(b.inv,.28);if(Math.abs(dx)>.1)b.face=dx>0?1:-1;particles(b.x,b.y,'#e9f4c7',14);sfx('dash')}
function dashButton(){let b=battle;let dx=b.moveX+(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),dy=b.moveY+(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);battleDash(dx,dy)}

const archetypes=[
 ['Scrapper','拳擊鴨','#e66466','#9a3849',2,'rush'],
 ['Rocket','衝鋒鴨','#f5a14a','#a85436',2,'dash'],
 ['Sniper','射手鴨','#86d4a6','#3b786f',2,'shoot'],
 ['Trickster','陷阱鴨','#af91ff','#684ca5',2,'mine'],
 ['Guardian','盾衛鴨','#82b9ee','#3d619a',3,'guard']
];
let audioCtx=null,musicBus=null,sfxBus=null,musicTimer=0,musicStep=0,muted=false,musicMuted=false;
try{muted=localStorage.getItem('robin-sfx')==='off';musicMuted=localStorage.getItem('robin-music')==='off'}catch{}
function soundInit(){try{if(!audioCtx){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx=new AC();musicBus=audioCtx.createGain();sfxBus=audioCtx.createGain();musicBus.connect(audioCtx.destination);sfxBus.connect(audioCtx.destination);musicBus.gain.value=musicMuted?0:.17;sfxBus.gain.value=muted?0:.23}if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})}catch{}}
function tone(freq,dur,type='square',vol=.4,end=freq,bus=sfxBus,at=0){if(!audioCtx||!bus||audioCtx.state!=='running')return;let o=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime+at;o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),now+dur);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(vol,now+.009);g.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(g);g.connect(bus);o.start(now);o.stop(now+dur+.02)}
function sfx(kind){switch(kind){case'arc':tone(410,.22,'triangle',.38,1150);tone(760,.19,'sawtooth',.15,210);break;case'dash':tone(220,.16,'sawtooth',.18,980);break;case'sword':tone(950,.16,'triangle',.38,110);tone(210,.11,'sawtooth',.17,80);break;case'fist':tone(105,.09,'square',.23,40);break;case'zap':tone(810,.13,'sawtooth',.42,95);tone(1450,.09,'square',.15,330);break;case'jump':tone(180,.16,'square',.25,750);break;case'hit':tone(115,.18,'sawtooth',.4,45);break;case'kill':tone(330,.10);tone(523,.18,'triangle',.4,650,sfxBus,.08);break;case'warn':tone(240,.16,'triangle',.2,190);break;case'boss': [110,147,165,98].forEach((n,i)=>tone(n,.25,'sawtooth',.27,n,sfxBus,i*.18));break;case'win':[262,330,392,523,659].forEach((n,i)=>tone(n,.24,'square',.22,n,sfxBus,i*.12));break;case'lose':[330,262,196,131].forEach((n,i)=>tone(n,.24,'triangle',.3,n,sfxBus,i*.16));break}}
const tune=[64,67,69,72,69,67,64,62,60,64,67,71,72,71,67,64,62,65,69,74,72,69,65,62,59,62,67,71,74,71,67,62];
const bossTune=[48,48,55,51,48,60,58,55,46,46,53,50,46,58,57,53,44,44,51,48,44,56,55,51,43,43,50,47,43,55,59,62];
function startMusic(){soundInit();if(musicTimer)return;musicStep=0;const boss=!!battle.boss;musicTimer=setInterval(()=>{if(!battle.active||battle.mode!=='play'||!document.querySelector('#battle-canvas')||document.hidden)return;let i=musicStep++,mel=(boss?bossTune:tune)[i%32]+(boss?0:(battle.wave-1)%3),hz=n=>440*2**((n-69)/12);tone(hz(mel),boss?.10:.115,boss?'sawtooth':'square',boss?.22:.18,hz(mel),musicBus);if(i%2===0){let bass=(boss?[24,24,22,22,20,20,19,19]:[36,36,33,33,38,38,31,31])[Math.floor(i/4)%8];tone(hz(bass),.21,'triangle',.5,hz(bass),musicBus);if(boss&&battle.boss?.phase===2&&i%4===2)tone(hz(mel+19),.085,'triangle',.23,hz(mel+12),musicBus);if(boss)tone(hz(mel+12),.07,'square',.08,hz(mel+12),musicBus)}if(i%4===0)tone(boss?75:105,.09,'sine',.48,35,musicBus);if(i%4===2)tone(700,.045,'square',.09,100,musicBus)},boss?106:144-(battle.wave-1)*9)}
function stopMusic(){clearInterval(musicTimer);musicTimer=0}
function soundToggle(kind){soundInit();if(kind==='music'){musicMuted=!musicMuted;if(musicBus)musicBus.gain.value=musicMuted?0:.17;try{localStorage.setItem('robin-music',musicMuted?'off':'on')}catch{}}else{muted=!muted;if(sfxBus)sfxBus.gain.value=muted?0:.23;try{localStorage.setItem('robin-sfx',muted?'off':'on')}catch{}}battleHUD()}
const levels=[['Neon Alley','霓虹街道',3],['Reed Ruins','蘆葦遺跡',4],['Ice Circuit','冰霜電路',5],['Crimson Foundry','赤紅熔爐',6],['Prof. Negative Emotion Palace','負面情緒宮殿',0]];
const formations=[[0,0,1],[0,1,2,3],[0,1,2,3,4],[0,1,1,2,3,4]];
function makeEnemy(i,wave=1,index=i,total=5){let t=archetypes[i],a=index*TAU/total-Math.PI/2,extra=wave>=4?2:wave>=3?1:0,hp=t[4]+extra;return {i,type:t[5],x:BW/2+Math.cos(a)*145,y:BH/2+Math.sin(a)*75,hp,max:hp,hit:0,timer:1.4+index*.35,wind:0,charge:0,ax:0,ay:0,dir:1}}
function waveEnemies(w){let f=formations[w-1]||[];return f.map((i,j)=>makeEnemy(i,w,j,f.length))}
function advanceWave(){let b=battle;b.wave++;b.mode='play';b.score=0;if(b.wave===5)b.hp=Math.min(3,b.hp+1);b.ultTime=0;b.ultId=null;b.ult=Math.min(100,b.ult+20);b.inv=2.2;b.x=200;b.y=145;b.cool=0;b.arcs=[];b.shots=[];b.mines=[];b.stage=0;b.notice=1.3;stageReset();b.enemies=waveEnemies(b.wave);if(b.wave===5)spawnBoss();else{sfx('kill');stopMusic();startMusic()}battleOverlay();battleHUD();document.querySelector('.battle-shell')?.scrollIntoView({block:'center',behavior:'instant'})}

const ultNames={
 sword:['RESILIENCE STORM','韌性劍刃風暴'],
 staff:['VIK OVERLOAD','VIK 雷霆過載'],
 fist:['SHAO PHANTOM FURY','邵流幻影連拳'],
 arc:['ANGEL ORBIT','ANGEL 星環電弧']
};






function damageBuff(){return battle.buffs?.[0]||0}
function reachBuff(){return 1+.18*(battle.buffs?.[2]||0)}
function addUlt(n){if(!battle.ultTime)battle.ult=Math.min(100,battle.ult+n*(1+.2*(battle.buffs?.[2]||0)))}
function arcLaunch(angle,ultimate=false){let b=battle;b.arcs.push({x:b.x,y:b.y,ox:b.x,oy:b.y,vx:Math.cos(angle)*228,vy:Math.sin(angle)*228,age:0,back:false,outHits:new Set(),backHits:new Set(),trail:[],ultimate})}
function battleUltimate(){let b=battle,w=weapon();if(b.mode!=='play'||b.notice>0||b.boss?.morph>0||b.ult<100||b.ultTime>0)return;soundInit();b.ult=0;b.ultId=w.id;b.ultTime=w.id==='fist'?1.5:1.35;b.ultPulse=0;b.inv=Math.max(b.inv,w.id==='fist'?1.6:.55);b.shake=5;sfx(w.id==='staff'?'zap':w.id==='fist'?'fist':w.id==='arc'?'arc':'sword');particles(b.x,b.y,w.color,40);if(w.id==='arc'){b.arcs=[];for(let i=0;i<5;i++)arcLaunch(i*TAU/5+b.attackAngle,true)}battleHUD()}
function ultimateTick(dt){let b=battle;if(b.ultTime<=0){addUlt(dt*6);return}b.ultTime=Math.max(0,b.ultTime-dt);b.ultPulse-=dt;if(b.ultPulse>0)return;let list=(b.boss?[b.boss]:b.enemies).filter(e=>e.hp>0),id=b.ultId;if(id==='arc')return;b.ultPulse=id==='fist'?.23:id==='staff'?.34:.47;if(id==='fist'){list.sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y));let e=list[0];if(e){let dx=e.x-b.x,dy=e.y-b.y,n=Math.hypot(dx,dy)||1;if(n>35){let d=Math.min(95,n-27);b.trail.push({x:b.x,y:b.y,life:.25});b.x=clamp(b.x+dx/n*d,14,BW-14);b.y=clamp(b.y+dy/n*d,31,BH-15)}if(Math.hypot(e.x-b.x,e.y-b.y)<59){e.hit=0;damageEnemy(e,2+damageBuff(),true)}b.flash=.17;b.attackAngle=Math.atan2(dy,dx);sfx('fist')}}else{let radius=(id==='sword'?108:145)*reachBuff();for(let e of list)if(Math.hypot(e.x-b.x,e.y-b.y)<radius){e.hit=0;damageEnemy(e,(id==='sword'?2:1)+damageBuff(),true);if(id==='staff')b.bolts.push({x:e.x,y:e.y,life:.23})}for(let q of b.shots)if(Math.hypot(q.x-b.x,q.y-b.y)<radius)q.life=0;particles(b.x,b.y,weapon().color,20);sfx(id==='staff'?'zap':'sword')}}
function battleNew(){return {active:true,mode:'ready',x:200,y:143,hp:3,wave:1,redraw:true,revive:true,draft:[],build:[],shield:false,swing:0,evade:0,perfect:0,record:0,kills:0,streak:0,chain:0,floats:[],dashHits:new Set(),arcs:[],buffs:[0,0,0],ult:35,ultTime:0,ultPulse:0,ultId:null,weapon:chosenWeapon,dash:0,dashCD:0,dashX:0,dashY:0,trail:[],attackAngle:0,cut:0,enemies:waveEnemies(1),boss:null,shots:[],mines:[],fx:[],bolts:[],cool:0,jump:0,inv:0,flash:0,last:0,elapsed:0,score:0,moveX:0,moveY:0,face:1,shake:0,hold:false,stage:0,notice:0}}
function battleEnter(){if(battle.active)return;battle=battleNew();battleRender();let el=document.querySelector('#robin-arena');if(el){el.classList.add('portal-in');el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>el.classList.remove('portal-in'),800)}}
function battleExit(redraw=true){stopMusic();battle={active:false};keys.clear();pointerMove=null;joyID=null;let e=document.querySelector('#robin-arena');if(e){e.hidden=true;e.innerHTML='';e.classList.remove('arena-expanded')}let cabinet=document.querySelector('#game-td .arc-cabinet');if(cabinet)cabinet.hidden=false;if(redraw)tdDraw()}
function battleRestart(){soundInit();stopMusic();battle=battleNew();keys.clear();tapTimes={};lastArenaTap=lastJoyTap=0;pointerMove=null;joyID=null;battleRender()}
function battleStart(){if(battle.mode!=='ready')return;soundInit();battle.mode='play';tapTimes={};lastArenaTap=lastJoyTap=0;stageReset();battle.notice=1.35;startMusic();battleOverlay();battleHUD();document.querySelector('.battle-shell')?.scrollIntoView({block:'center',behavior:'instant'});document.querySelector('#battle-canvas')?.focus({preventScroll:true})}
function battlePause(){if(battle.mode==='play'){battle.mode='pause';keys.clear();battlePointerCancel();battleRelease();battle.hold=false}else if(battle.mode==='pause'){soundInit();battle.mode='play';startMusic()}battleOverlay();battleHUD()}
function battleExpand(){let e=document.querySelector('#robin-arena');if(e)e.classList.toggle('arena-expanded');battleHUD()}
function battleRender(){let e=document.querySelector('#robin-arena'),cabinet=document.querySelector('#game-td .arc-cabinet');if(!e||!cabinet)return;cabinet.hidden=true;e.hidden=false;e.innerHTML=`<div class="arena-title"><button onclick="battleExit()">← ${L('Lab','實驗室')}</button><strong>DR. DUCK</strong><button aria-label="${L('Controls','操作說明')}" onclick="helpArcade('fight')">?</button></div><div class="battle-shell"><div class="battle-top"><div class="battle-hud"><div id="battle-hearts" aria-label="${L('Health','生命值')}"></div><span id="battle-score"></span><span id="battle-wave"></span><span id="battle-energy"></span><span id="battle-dash"></span></div><div class="battle-tools"><button id="battle-sfx" onclick="soundToggle('sfx')" aria-label="${L('Toggle sound effects','切換音效')}">SFX</button><button id="battle-music" onclick="soundToggle('music')" aria-label="${L('Toggle background music','切換背景音樂')}">♫</button><button aria-label="${L('Pause or resume','暫停或繼續')}" id="battle-pause"  onclick="battlePause()">Ⅱ</button><button id="battle-expand" onclick="battleExpand()" aria-label="${L('Expand game','放大遊戲')}">⛶</button></div></div><div class="ultimate-hud"><span id="ultimate-name"></span><div><i id="ult-meter"></i></div><span id="ult-percent"></span><small id="buff-summary"></small></div><div id="boss-bar" hidden><strong>PROF. NEGATIVE EMOTION / ${L('BOSS','終極首領')}</strong><div><i id="boss-health"></i></div></div><div class="battle-field"><canvas width="${BW}" height="${BH}" id="battle-canvas" tabindex="0" aria-label="${L('Dr. Duck fighting arena','Dr. Duck格鬥場')}" onpointerdown="battlePointerDown(event)" onpointermove="battlePointerMove(event)" onpointerup="battlePointerUp(event)" onpointercancel="battlePointerCancel()" onlostpointercapture="battlePointerCancel()"></canvas><div id="battle-end" hidden></div></div><div class="battle-mobile"><div class="joy-base" id="joy-base" role="group" aria-label="${L('Movement joystick','移動搖桿')}" onpointerdown="joyDown(event)" onpointermove="joyMove(event)" onpointerup="joyUp(event)" onpointercancel="joyUp(event)" onlostpointercapture="joyUp(event)"><div class="joy-cross">▲　<br>◀　▶<br>　▼</div><span id="joy-knob"></span></div><div class="battle-actions"><button id="ult-btn" class="ult-btn" onclick="battleUltimate()" disabled>✦ <small>${L('ULTIMATE','終極技')}</small></button><button class="dash-btn" onclick="dashButton()">➤ <small>${L('DASH','衝刺')}</small></button><button class="jump-btn" onclick="battleJump()">⬆ <small>${L('DODGE','閃避')}</small></button><button class="zap-btn" onpointerdown="zapDown(event)" onpointerup="zapUp()" onpointercancel="zapUp()" onlostpointercapture="zapUp()" onclick="if(event.detail===0)battleZap()"><span id="weapon-glyph">ϟ</span> <small id="weapon-label">${L('ATTACK','攻擊')}</small></button></div></div></div>`;battleHUD();battleOverlay()}

function battleHUD(){if(!battle.active)return;let h=document.querySelector('#battle-hearts'),score=document.querySelector('#battle-score'),energy=document.querySelector('#battle-energy');if(h&&h.dataset.hp!==String(battle.hp)){h.dataset.hp=battle.hp;h.setAttribute('aria-label',L('Health ','生命值 ')+battle.hp+'/3');h.innerHTML=Array.from({length:3},(_,i)=>`<span class="hp-heart ${i<battle.hp?'full':''}"></span>`).join('')}let un=document.querySelector('#ultimate-name'),um=document.querySelector('#ult-meter'),up=document.querySelector('#ult-percent'),ub=document.querySelector('#ult-btn'),bs=document.querySelector('#buff-summary');if(un)un.textContent='✦ '+L(...ultNames[weapon().id]);if(um)um.style.width=battle.ult+'%';if(up)up.textContent=battle.ult===100?'R ✦':Math.floor(battle.ult)+'%';if(ub)ub.disabled=battle.boss?.morph>0||battle.ult<100||battle.mode!=='play'||battle.notice>0;if(bs)bs.textContent=(battle.shield?L('◆ Guard · ','◆ 護盾 · '):'')+(battle.build.length?battle.build.map(k=>L(perks[k][1],perks[k][2])).join(' · '):'');
 
 if(score)score.textContent=battle.boss?'BOSS':battle.score+'/'+battle.enemies.length;let wave=document.querySelector('#battle-wave');if(wave)wave.textContent='LV '+battle.wave+'/5 · '+(battle.boss?L('The palace','負面情緒宮殿'):L(...levels[battle.wave-1]));if(energy)energy.textContent=weapon().glyph+' '+(battle.cool>0?battle.cool.toFixed(1):'READY');let dash=document.querySelector('#battle-dash'),glyph=document.querySelector('#weapon-glyph'),label=document.querySelector('#weapon-label');let jumpButton=document.querySelector('.jump-btn');if(jumpButton)jumpButton.disabled=battle.evadeCD>0;
 if(dash)dash.textContent=battle.dashCD>0?'➤ '+battle.dashCD.toFixed(1):'➤ READY';if(glyph)glyph.textContent=weapon().glyph;if(label)label.textContent=weapon().id==='staff'?L('ZAP','放電'):weapon().id==='sword'?L('SLASH','斬擊'):weapon().id==='arc'?L('THROW','電弧'):L('PUNCH','拳擊');let bar=document.querySelector('#boss-bar'),fill=document.querySelector('#boss-health');if(bar){bar.hidden=!battle.boss;if(battle.boss)bar.querySelector('strong').textContent='PROF. NEGATIVE EMOTION  /  '+(battle.boss.phase===1?'I':'II')+'    '+Math.ceil(battle.boss.hp)+' / '+battle.boss.max}if(fill&&battle.boss)fill.style.width=100*battle.boss.hp/battle.boss.max+'%';for(let [id,on] of [['battle-sfx',!muted],['battle-music',!musicMuted],['battle-pause',battle.mode==='pause'],['battle-expand',document.querySelector('#robin-arena')?.classList.contains('arena-expanded')]]){let el=document.querySelector('#'+id);if(el)el.setAttribute('aria-pressed',String(!!on))}}
function particles(x,y,color,n=12){for(let i=0;i<n;i++){let a=rnd(0,TAU),v=rnd(20,100);battle.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.18,.48),color,size:rnd(1,4)})}}
function battleJump(){if(battle.mode==='play'&&battle.jump<=0&&battle.evadeCD<=0){soundInit();battle.jump=.48;battle.evadeCD=.76;battle.evade=.19;battle.dodgeSpent=false;battle.inv=Math.max(battle.inv,.55);particles(battle.x,battle.y,'#b4e9fb',9);sfx('jump')}}
function damageEnemy(e,amount=1,pierce=false){if(battle.mode!=='play'||e.hp<=0||e.hit>0||e===battle.boss&&e.morph>0)return;if(!pierce&&e.type==='guard'&&e.wind<=0&&e.timer>1.1){particles(e.x,e.y,'#b8daff',7);return}const old=e.hp;
  e.hp=e===battle.boss?professorHP(e,amount):Math.max(0,e.hp-amount);
  // Prevent a sliver of HP from costing an extra cast against ordinary 2–3 HP enemies.
  if(e!==battle.boss&&e.hp<=.241)e.hp=0;
  postHit(e,old);e.hit=.16;addUlt(14);particles(e.x,e.y,'#ffe883',15);if(weapon().id==='staff')battle.bolts.push({x:e.x,y:e.y,life:.22});if(!e.hp){sfx('kill');particles(e.x,e.y,'#79e9f6',24);if(e===battle.boss)battleFinish(true);else{battle.score++;if(battle.score===battle.enemies.length){battle.stage=1;battle.notice=0;battle.shots=[];battle.mines=[];battle.arcs=[];battle.ultTime=0;battle.ultId=null;battle.inv=3;battle.mode='buff';draftCards();battlePointerCancel();keys.clear();battleRelease();battle.hold=false;sfx(battle.wave===4?'boss':'kill');battleOverlay();battleHUD()}}}}

function updateArcs(dt){let b=battle;for(let p of [...b.arcs]){const step=dt*(hasPerk('wing')?1.35:1);p.age+=step;p.trail.push({x:p.x,y:p.y});if(p.trail.length>11)p.trail.shift();if(!p.back&&(p.age>.66*reachBuff()||p.x<12||p.x>BW-12||p.y<28||p.y>BH-10)){p.back=true}if(p.back){let dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy)||1;p.vx=dx/n*265;p.vy=dy/n*265;if(n<14){if(hasPerk('halo')&&!p.ultimate&&!p.satellite)addUlt(12);b.arcs=b.arcs.filter(a=>a!==p);particles(b.x,b.y,'#f6a6ff',8);continue}}p.x+=p.vx*step;p.y+=p.vy*step;let hits=p.back?p.backHits:p.outHits;for(let e of (b.boss?[b.boss]:b.enemies)){if(e.hp>0&&!hits.has(e)&&Math.hypot(p.x-e.x,p.y-e.y)<(e===b.boss?34:19)){hits.add(e);damageEnemy(e,1+damageBuff()+(p.ultimate?1:0)+(p.back&&hasPerk("recall")?2:0),p.ultimate);particles(p.x,p.y,'#ecb1ff',8)}}for(let q of b.shots)if(Math.hypot(q.x-p.x,q.y-p.y)<(hasPerk("wing")?24:13))q.life=0;if(p.age>3)b.arcs=b.arcs.filter(a=>a!==p)}}
function playerHit(x,y){let b=battle;if(b.mode!=='play')return;
 if(b.inv>0||b.jump>0){dodgeReward();return}
 if(b.shield){b.shield=false;b.inv=1;popText(b.x,b.y-24,L('BLOCK','格擋'),'#6be8ff');particles(b.x,b.y,'#91ceff',17);sfx('jump');return}
 b.chain=b.streak=0;b.hp--;b.inv=1.12;b.shake=5;particles(b.x,b.y,'#ff738a',22);sfx('hit');let a=Math.atan2(b.y-y,b.x-x);b.x=clamp(b.x+Math.cos(a)*11,14,BW-14);b.y=clamp(b.y+Math.sin(a)*11,31,BH-15);if(b.hp<=0)battleFinish(false)}
function battleFinish(win){battle.mode=win?'cutscene':'lose';battle.arcs=[];battle.cut=0;keys.clear();battleRelease();battle.hold=false;stopMusic();if(win){battle.shots=[];battle.mines=[];battle.flash=0;battle.inv=0;battle.jump=0;battle.dash=0;victoryMusic()}else sfx('lose');battleOverlay();battleHUD()}
function victoryMusic(){let seq=[60,64,67,72,67,69,76,74,72,67,72,79];seq.forEach((n,i)=>{let hz=440*2**((n-69)/12);tone(hz,.23,'triangle',.35,hz,musicBus,i*.17);if(i%3===0)tone(hz/2,.45,'square',.15,hz/2,musicBus,i*.17)});sfx('win')}
function battlePointerDown(e){if(battle.mode!=='play'||pointerMove)return;soundInit();pointerMove={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
function battlePointerMove(e){if(!pointerMove||pointerMove.id!==e.pointerId||joyID!==null)return;let dx=e.clientX-pointerMove.x,dy=e.clientY-pointerMove.y,len=Math.hypot(dx,dy);if(len>9)pointerMove.moved=true;if(pointerMove.moved){battle.moveX=dx/Math.max(len,27);battle.moveY=dy/Math.max(len,27)}}
function battlePointerUp(e){if(!pointerMove||pointerMove.id!==e.pointerId)return;let tap=!pointerMove.moved;pointerMove=null;if(joyID===null)battle.moveX=battle.moveY=0;if(tap){let now=performance.now();if(lastArenaTap&&now-lastArenaTap<320){let r=e.currentTarget.getBoundingClientRect(),s=Math.min(r.width/BW,r.height/BH);battleDash((e.clientX-r.left-r.width/2)/s+BW/2-battle.x,(e.clientY-r.top-r.height/2)/s+BH/2-battle.y);lastArenaTap=0}else{lastArenaTap=now;battleZap()}}}
function battlePointerCancel(){pointerMove=null;if(battle.active&&joyID===null)battle.moveX=battle.moveY=0}
function joyDown(e){if(joyID!==null||battle.mode!=='play')return;e.preventDefault();soundInit();joyID=e.pointerId;try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}joyMove(e);let now=performance.now();if(lastJoyTap&&now-lastJoyTap<320){battleDash(battle.moveX,battle.moveY);lastJoyTap=0}else lastJoyTap=now}
function joyMove(e){if(joyID!==e.pointerId)return;let r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,len=Math.hypot(x,y),max=r.width*.29;let n=Math.max(max,len);battle.moveX=x/n;battle.moveY=y/n;let k=document.querySelector('#joy-knob');if(k)k.style.transform=`translate(${x/n*max}px,${y/n*max}px)`}
function joyUp(e){if(joyID!==e.pointerId)return;battleRelease()}
function battleRelease(){joyID=null;if(battle.active)battle.moveX=battle.moveY=0;let k=document.querySelector('#joy-knob');if(k)k.style.transform=''}
function zapDown(e){if(battle.mode!=='play')return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}battle.hold=true;battleZap()}
function zapUp(){battle.hold=false}
function shoot(e,a,speed=78,color='#fa7189'){battle.shots.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:3,color})}
function go(e,dx,dy,speed,dt){e.x=clamp(e.x+dx*speed*dt,16,BW-16);e.y=clamp(e.y+dy*speed*dt,32,BH-17);if(Math.abs(dx)>.1)e.dir=dx>0?1:-1}
function updateEnemy(e,dt){if(e.type==='boss')return tickProfessor(e,dt);if(e.hp<=0||battle.mode!=='play')return;let b=battle;dt*=1+(b.wave-1)*.12;e.hit=Math.max(0,e.hit-dt);let ex=b.x-e.x,ey=b.y-e.y,dist=Math.hypot(ex,ey)||1,dx=ex/dist,dy=ey/dist,a=Math.atan2(ey,ex);if(e.charge>0){e.charge-=dt;go(e,e.ax,e.ay,e.type==='boss'?225:175,dt);if(dist<(e.type==='boss'?28:19))playerHit(e.x,e.y);return}if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(e.type==='dash'||(e.type==='boss'&&e.pattern===0)){e.charge=.48;e.timer=2.1}else if(e.type==='shoot'){shoot(e,a,100+10*(b.wave-1));if(b.wave>=4){shoot(e,a-.25,95);shoot(e,a+.25,95)}e.timer=2.1}else if(e.type==='mine'){b.mines.push({x:e.tx,y:e.ty,life:2.8,age:0});e.timer=2.6}else if(e.type==='boss'){if(e.pattern===1){for(let i=0;i<(e.hp<=8?14:10);i++)shoot(e,i*TAU/(e.hp<=8?14:10)+b.elapsed*.3,107,'#df9aff')}else{b.mines.push({x:e.tx,y:e.ty,life:1.2,age:0,large:true});}e.timer=e.hp<=8?.65:1.08}else{if(dist<(e.type==='guard'?35:29))playerHit(e.x,e.y);e.timer=e.type==='guard'?2.35:1.4}}return}
e.timer-=dt;if(e.hit>0)return;
let type=e.type;if(type==='shoot'||type==='mine'){let m=dist>110?1:dist<62?-1:0;go(e,dx*m-dy*.36,dy*m+dx*.36,type==='shoot'?32:36,dt)}else if(dist>(type==='boss'?54:18))go(e,dx,dy,type==='boss'?48:type==='rush'?40:type==='guard'?24:32,dt);
if(e.timer<=0&&(dist<(type==='rush'?33:type==='guard'?40:250)||type==='boss')){e.wind=type==='boss'?.5:type==='dash'?.65:type==='shoot'?.52:.48;e.ax=dx;e.ay=dy;e.tx=b.x;e.ty=b.y;if(type==='boss'){e.pattern=(e.pattern+1)%3;sfx('warn')}}}

function battleTick(t){let cv=document.querySelector('#battle-canvas');if(!battle.active||!cv){if(musicTimer)stopMusic();return}let b=battle,dt=clamp((t-(b.last||t))/1000,0,.04);b.last=t;if(b.mode==='play'&&!document.hidden){b.elapsed+=dt;runStep(dt);for(let k of ['cool','jump','inv','flash','shake','notice','dash','dashCD'])b[k]=Math.max(0,b[k]-dt*(k==='shake'?20:1));let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+b.moveX,dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+b.moveY,n=Math.max(1,Math.hypot(dx,dy));if(Math.abs(dx)>.05)b.face=dx>0?1:-1;let speed=b.jump>0?165:weapon().id==='fist'?137:121;if(hasPerk("glide"))speed*=1.15;if(b.dash>0){b.trail.push({x:b.x,y:b.y,life:.22});dx=b.dashX;dy=b.dashY;n=1;speed=345}b.x=clamp(b.x+dx/n*speed*dt,14,BW-14);b.y=clamp(b.y+dy/n*speed*dt,31,BH-15);for(let q of b.trail)q.life-=dt;b.trail=b.trail.filter(q=>q.life>0).slice(-12);if(b.hold||keys.has('f'))battleZap();if(b.mode==='play'&&b.notice<=0)ultimateTick(dt);if(b.notice<=0&&b.stage===0)for(let e of b.enemies)updateEnemy(e,dt);updateArcs(dt);if(b.boss&&b.notice<=0)updateEnemy(b.boss,dt);for(let s of b.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.life>0&&Math.hypot(s.x-b.x,s.y-b.y)<11){playerHit(s.x,s.y);s.life=0}}b.shots=b.shots.filter(s=>s.life>0&&s.x>-12&&s.x<BW+12&&s.y>12&&s.y<BH+12);for(let m of b.mines){m.age+=dt;m.life-=dt;let radius=m.large?34:17;if(m.life<=0){if(Math.hypot(m.x-b.x,m.y-b.y)<radius)playerHit(m.x,m.y);particles(m.x,m.y,'#ff9259',25)}}b.mines=b.mines.filter(m=>m.life>0);for(let p of b.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.94;p.vy*=.94;p.life-=dt}b.fx=b.fx.filter(p=>p.life>0).slice(-180);for(let q of b.bolts)q.life-=dt;b.bolts=b.bolts.filter(q=>q.life>0)}else if(b.mode==='cutscene'&&!document.hidden){b.cut+=dt;if(b.cut>=5.8){b.mode='win';battleOverlay()}}if(b.mode==='ready')paintTitle(t);else if(b.mode==='play'||b.mode==='cutscene')battlePaint(cv.getContext('2d'),t);if(!b.hudTime||t-b.hudTime>95){b.hudTime=t;battleHUD()}}
function ring(c,x,y,r,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
function line(c,x,y,tx,ty,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()}
function lightning(c,x,y,tx,ty,t,col='#8bfcff'){let a=Math.atan2(ty-y,tx-x),d=Math.hypot(tx-x,ty-y),points=[[x,y]];for(let i=1;i<7;i++){let k=i/7,o=Math.sin(i*8+t/39)*8;points.push([x+Math.cos(a)*d*k-Math.sin(a)*o,y+Math.sin(a)*d*k+Math.cos(a)*o])}points.push([tx,ty]);for(let i=1;i<points.length;i++){line(c,...points[i-1],...points[i],'#284db3',5);line(c,...points[i-1],...points[i],col,2);line(c,...points[i-1],...points[i],'#f4ffff',.7)}}
/* Bespoke 25 x 24 pixel sprite; armored sovereign, not a recolored regular duck. */
const bossPix=[
'........g...g...g........',
'.......ggg.gg..ggg.......',
'.......gGgggggggGg.......',
'........ggggggggg........',
'.......kkgggggggkk.......',
'......kpppppppppppk......',
'.....kppddpppddppppk.....',
'.....kppdRpppdRppppk.....',
'.....kpppppppppppppk.....',
'......kppoooooopppk......',
'....kkkkoOOOOookkkk......',
'...krrkkkoooookkrrrk.....',
'..krrrggggggggggrrrrk....',
'.krrrggbbggggbbggrrrk....',
'.krrggbbbbccbbbbggrrrk...',
'krrrggbbbbccbbbbggrrrrk..',
'krrkgGgbbbccbbbgGgkrrrk..',
'krrkgggbbbbbbbggggkrrrk..',
'krrrkkgggbbbgggkkrrrrrk..',
'.krrrkkgggggggkkrrrrrk...',
'..krrrrkkkkkkkrrrrrrk....',
'...kkkkkkooookkkkkkk.....',
'........koookoook........',
'.........kkkkkkk.........'];
const bossPal={k:'#111824',p:'#49346a',d:'#201f36',R:'#f8759a',g:'#d4a64e',G:'#ffeda1',o:'#ce653f',O:'#ffb076',r:'#84324e',b:'#314e66',c:'#8af7e7'};

function bossScene(c,t){box(c,0,0,BW,BH,'#130f24');box(c,0,0,BW,55,'#201830');for(let i=0;i<7;i++){let x=10+i*64;box(c,x,6,44,48,'#30243e');poly(c,[[x,18],[x+22,2],[x+44,18],[x+44,54],[x,54]],'#181625');box(c,x+18,17,8,30,'#882f66');box(c,x+22,18,2,29,'#c05483');box(c,x,52,44,3,'#b99050')}for(let y=55;y<224;y+=18)for(let x=0;x<400;x+=25){box(c,x,y,24,17,(x/25+Math.floor((y-55)/18))%2?'#32243c':'#382942');if((x+y)%5===0)box(c,x+3,y+3,3,1,'#614452')}for(let i=0;i<4;i++){let x=i%2?376:8,y=70+Math.floor(i/2)*99;box(c,x,y,16,50,'#21182d');box(c,x-3,y+42,22,6,'#ac8245');box(c,x-3,y,22,5,'#c49a5a');let flame=4+Math.sin(t/75+i)*3;box(c,x+5,y-12-flame,6,12+flame,'#ed6d5e');box(c,x+7,y-8,2,8,'#ffdc9d')}ring(c,200,134,75,'#bc975d',2);ring(c,200,134,64,'#704e69',1);for(let i=0;i<12;i++){let a=i*TAU/12;box(c,200+Math.cos(a)*72-2,134+Math.sin(a)*72-2,5,5,'#cb9b67')}poly(c,[[200,91],[244,134],[200,177],[156,134]],'#533449');poly(c,[[200,109],[225,134],[200,159],[175,134]],'#76515b');box(c,0,219,400,5,'#b58c54')}
function weaponArt(c,e,t){let w=weapon(),x=e.x+e.face*16,y=e.y-8-(e.jump>0?10:0);if(w.id==='staff'){line(c,x,y+12,x+e.face*4,y-17,'#ac7853',4);ring(c,x+e.face*4,y-19,5,'#a7faff',2);box(c,x+e.face*4-2,y-21,4,4,'#efffff')}else if(w.id==='sword'){line(c,x,y+6,x+e.face*15,y-20,'#d0efba',5);line(c,x,y+6,x+e.face*15,y-20,'#faffdc',2);line(c,x-3,y-2,x+e.face*9,y+5,'#d2a84b',3);box(c,x-2,y+5,4,7,'#67462d')}else if(w.id==='arc'){ring(c,x,y,8,'#f5b6ff',3);ring(c,x,y,4,'#fff2ff',1)}else{box(c,x-4,y-1,8,8,'#d98c49');box(c,x-3,y-2,6,3,'#ffdb83')}}
function attackArt(c,b,t){let w=weapon(),a=b.attackAngle,x=b.x,y=b.y-7;if(w.id==='staff'){let r=12+75*(1-b.flash/.28);ring(c,x,y,r,'#436ecb',5);ring(c,x,y,r,'#a2fbff',2);for(let i=0;i<9;i++){let a=i*TAU/9+t/250;lightning(c,x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,t+i*34)}}else if(w.id==='sword'){let prog=1-b.flash/.32,aa=a-1.4+prog*1.3;c.strokeStyle='#427a68';c.lineWidth=12;c.beginPath();c.arc(x,y,48+prog*18,aa,aa+1.65);c.stroke();c.strokeStyle='#d9ffc4';c.lineWidth=4;c.beginPath();c.arc(x,y,52+prog*17,aa,aa+1.65);c.stroke();for(let i=0;i<5;i++)box(c,x+Math.cos(aa+i*.32)*66,y+Math.sin(aa+i*.32)*66,2,3,'#fff5be')}else{let q=1-b.flash/.17,fx=x+Math.cos(a)*(16+q*28),fy=y+Math.sin(a)*(16+q*28);line(c,x,y,fx,fy,'#fbd195',8);box(c,fx-5,fy-5,10,10,'#faaf68');box(c,fx-3,fy-5,6,3,'#fff0ac');ring(c,fx,fy,10+q*12,'#f8c38b',2)}}
function victoryScene(c,t){let b=battle,k=b.cut;if(k<1.25){bossScene(c,t);let e=b.boss;if(e){c.save();c.globalAlpha=Math.max(0,1-k/.9);paintBoss(c,e,t);c.restore();for(let i=0;i<30;i++){let a=i*2.4,r=k*80;box(c,e.x+Math.cos(a)*r,e.y-31+Math.sin(a)*r,3,3,i%2?'#f8db86':'#f6b6f4')}}}else{box(c,0,0,BW,BH,'#251d3d');let sunY=100-Math.min(50,(k-1.25)*20);ring(c,200,sunY,42,'#a56677',10);ring(c,200,sunY,32,'#edab7c',8);poly(c,[[0,150],[58,95],[102,129],[152,80],[215,140],[283,93],[334,139],[400,95],[400,224],[0,224]],'#463d61');box(c,0,170,400,54,'#1b3545');for(let i=0;i<28;i++){let x=(i*73+Math.floor(k*13))%400,y=12+(i*43+Math.floor(k*35))%180;box(c,x,y,2,3,['#f7d36e','#a9e5d8','#d8a9fc'][i%3])}let hero={...b,x:200,y:160,face:1,jump:0};paintFighter(c,hero,t,true);weaponArt(c,hero,t);let title=k>3?'PRISM IS SAFE':'THE CROWN IS FREE';c.font='bold 17px monospace';c.textAlign='center';c.fillStyle='#fff0b5';c.fillText(title,200,33);c.font='10px monospace';c.fillText(k>3?'DR. DUCK / THE END':'PROF. NEGATIVE EMOTION DEFEATED',200,48);if(k>3){c.fillStyle='#fbeec5';c.fillText('★  QUEST COMPLETE  ★',200,201)}}}
function paintFighter(c,e,t,hero=false){if(e.type==='boss'){paintBoss(c,e,t);return}let boss=e.type==='boss',sc=boss?2.9:hero?1.75:1.55,w=20*sc,h=14*sc,j=hero&&e.jump>0?Math.sin((1-e.jump/.48)*Math.PI)*18:0,xx=e.x-w/2,yy=e.y-h+5-j,flip=(hero?e.face:e.dir)<0,bob=Math.floor(Math.sin(t/95+e.x)*1.5);yy+=bob;box(c,e.x-w*.38,e.y+3,w*.76,4,'#10131f');if(!hero&&e.wind>0){ring(c,e.x,e.y,boss?29:18,'#fc6d89',2);if(e.type==='dash'||boss&&e.pattern===0){line(c,e.x,e.y,e.x+e.ax*95,e.y+e.ay*95,'#f5747f',2)}if(e.type==='mine'||boss&&e.pattern===2)ring(c,e.tx,e.ty,boss?34:17,'#ff8b6b',2)}let a=hero?['','','#f9d76a','#d99e32']:boss?['','','#bd91ff','#66569c']:archetypes[e.i];sprite(c,xx,yy,duckPix,{k:'#151627',y:e.hit?'#fff3ca':a[2],Y:a[3],o:hero?'#ff9e49':'#e59354'},sc,flip);let hx=flip?xx+10*sc:xx+6*sc;if(hero){box(c,hx,yy+3*sc,9*sc,4*sc,'#111827');box(c,hx+1*sc,yy+4*sc,3*sc,1*sc,'#9eeaff');box(c,hx+5*sc,yy+4*sc,3*sc,1*sc,'#9eeaff');box(c,xx+3*sc,yy+10*sc,5*sc,2*sc,'#de684d')}else{box(c,hx,yy+3*sc,8*sc,2*sc,'#541f40');if(e.type==='dash')box(c,xx+4*sc,yy-2,12*sc,3,'#ffcf6a');if(e.type==='shoot')box(c,xx+(flip?1:15)*sc,yy+8*sc,6*sc,3*sc,'#354c73');if(e.type==='mine')box(c,xx+6*sc,yy-3,8*sc,3,'#dd9fff');if(e.type==='guard'){box(c,e.x+(flip?-18:10),e.y-14,9,15,e.wind>0?'#e8b067':'#a0c4ee');box(c,e.x+(flip?-16:12),e.y-11,5,9,'#506f9b')}if(boss){poly(c,[[e.x-16,yy+2],[e.x-16,yy-10],[e.x-7,yy-4],[e.x,yy-14],[e.x+8,yy-4],[e.x+17,yy-10],[e.x+17,yy+2]],'#f7d769');box(c,e.x-14,yy-1,30,3,'#9a623a');box(c,e.x-2,yy-5,4,5,'#fe82c4')}box(c,e.x-w*.35,yy-9,w*.7,3,'#523447');box(c,e.x-w*.35,yy-9,w*.7*e.hp/e.max,3,boss?'#f49aff':'#ff756a')}}
function waveScene(c,t,w){let pal=[null,null,['#293d35','#344e42','#83ab70'],['#1e344b','#2f4c62','#9de2e9'],['#3d232d','#552c35','#ff7466']][w];box(c,0,24,BW,BH-24,pal[0]);for(let y=24;y<BH;y+=20)for(let x=0;x<BW;x+=20){box(c,x,y,19,19,(x/20+y/20)%2<1?pal[0]:pal[1]);if((x+y)%60===0)box(c,x+6,y+6,2,2,pal[2])}for(let i=0;i<7;i++){let x=i*60+5;box(c,x,25,35,3,pal[2]);box(c,x,216,35,3,pal[2]);if(w===2){box(c,x,29,3,13,pal[2]);box(c,x+5,29,2,19,pal[2])}if(w===3){poly(c,[[x,30],[x+10,42],[x+17,30]],pal[2])}if(w===4){box(c,x,30,28,4,'#ffb26d');box(c,x+10,36,4,4+Math.sin(t/140+i)*3,pal[2])}}ring(c,200,124,55,pal[2],1);ring(c,200,124,62,pal[2],1)}
function paintReturningArc(c,p,t){for(let i=1;i<p.trail.length;i++){let a=p.trail[i-1],b=p.trail[i];line(c,a.x,a.y,b.x,b.y,i%2?'#af74f2':'#f1a5ff',Math.max(1,i/3))}let a=t/72;for(let i=0;i<3;i++){let q=a+i*TAU/3;line(c,p.x+Math.cos(q)*4,p.y+Math.sin(q)*4,p.x+Math.cos(q+.9)*13,p.y+Math.sin(q+.9)*13,'#f8a9ff',5);box(c,p.x+Math.cos(q+.9)*12-1,p.y+Math.sin(q+.9)*12-1,3,3,'#fff3ff')}ring(c,p.x,p.y,7,'#fff3ff',1)}

function battlePaint(c,t){let b=battle;c.imageSmoothingEnabled=false;if(b.mode==='cutscene'||b.mode==='win'){victoryScene(c,t);return}box(c,0,0,BW,BH,'#13192b');c.save();if(b.shake>0)c.translate(Math.sin(t/12)*b.shake,Math.cos(t/15)*b.shake);for(let y=24;y<BH;y+=20)for(let x=0;x<BW;x+=20){box(c,x,y,19,19,(x/20+y/20)%2<1?'#232e45':'#293750');if((x*3+y)%80===0)box(c,x+8,y+8,2,2,'#3e5365')}box(c,0,0,BW,24,'#141a2a');box(c,0,22,BW,2,'#7850a2');box(c,0,BH-6,BW,6,'#171c31');for(let i=0;i<9;i++){let x=8+i*45;box(c,x,4,26,12,'#263344');box(c,x+2,6,22,2,i%2?'#64d5dd':'#c37ef0');box(c,x+4,11,13,2,'#41546b');box(c,x,214,26,3,'#56447b')}for(let i=0;i<5;i++){let y=37+i*40;box(c,2,y,5,20,'#46516e');box(c,393,y,5,20,'#46516e');box(c,3,y+4,2,8,'#b377e2');box(c,395,y+4,2,8,'#70dbea')}ring(c,200,127,54,'#3d4a67',1);ring(c,200,127,59,'#35435c',1);line(c,145,127,255,127,'#36445e');if(b.wave===5){bossScene(c,t);paintBossHazards(c,t)}else if(b.wave>1)waveScene(c,t,b.wave);for(let q of b.trail){c.save();c.globalAlpha=q.life*2;box(c,q.x-13,q.y-18,26,17,'#94e7eb');c.restore()}for(let m of b.mines){let rad=m.large?34:17;ring(c,m.x,m.y,rad,m.life<.45?'#fff1ac':'#f56e88',m.life<.45?3:1);box(c,m.x-4,m.y-4,8,8,'#b45a7c');box(c,m.x-2,m.y-2,4,4,'#f9df93')}for(let s of b.shots){line(c,s.x-s.vx*.09,s.y-s.vy*.09,s.x,s.y,s.color,3);box(c,s.x-2,s.y-2,4,4,'#fff4c1')}let sorted=[...b.enemies.filter(e=>e.hp>0),...(b.boss&&b.boss.hp?[b.boss]:[]),{...b,hero:true}].sort((a,b)=>a.y-b.y);for(let e of sorted){c.save();
 if(e.hero&&b.inv>0&&b.ultTime<=0&&b.jump===0&&b.notice<=0)c.globalAlpha=.81+.17*Math.cos(t/66);
 paintFighter(c,e,t,e.hero);if(e.hero)weaponArt(c,e,t);c.restore()}if(b.flash>0&&b.ultTime<=0&&weapon().id!=='arc')attackArt(c,b,t);for(let p of b.arcs)paintReturningArc(c,p,t);if(b.ultTime>0)paintUltimate(c,b,t);for(let q of b.bolts)lightning(c,q.ox??b.x,(q.oy??b.y)-10,q.x,q.y-10,t);for(let p of b.fx)box(c,p.x,p.y,p.size,p.size,p.color);runArt(c,b,t);if(b.notice>0){c.fillStyle='#12192edc';c.fillRect(65,92,270,33);c.textAlign='center';c.font='bold 13px monospace';c.fillStyle='#f5df8b';c.fillText(b.stage===1?(b.wave===4?'WARNING / BOSS APPROACHING':'STAGE '+b.wave+' CLEAR'):b.stage===2?'PROF. NEGATIVE EMOTION':L('STAGE '+b.wave+' / '+levels[b.wave-1][0].toUpperCase(),'第 '+b.wave+' 關 · '+levels[b.wave-1][1]),200,113)}c.restore()}

document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));function arenaBlur(){keys.clear();battlePointerCancel();battleRelease();zapUp();if(battle.active&&battle.mode==='play')battlePause()}
window.addEventListener('blur',arenaBlur);document.addEventListener('visibilitychange',()=>{if(document.hidden)arenaBlur()});
;
// DR. DUCK • run-specific loadout and reward draft. One card per id per run.
const perks = {
  power: [0,'Power core','威力核心','+1 damage on every hit','每次命中傷害 +1'],
  haste: [0,'Quick circuit','疾速迴路','18% shorter attack cooldown','攻擊冷卻縮短 18%'],
  range: [0,'Amplifier','增幅器','+18% reach and +20% charge','射程 +18%，充能 +20%'],
  pulse: [0,'Afterburn','餘燼','Dash to charge 8% ultimate','每次衝刺充能 8%'],
  glide: [0,'Tailwind','順風','+15% speed, dash cooldown −30%','移速 +15%，衝刺冷卻 −30%'],
  barrier: [0,'Shell guard','蛋殼護盾','Block one hit each stage','每關抵擋一次傷害'],
  fullmoon: [1,'Full moon','滿月斬','Sweep in a full circle and clear nearby shots','揮劍環斬一圈，消除身邊彈幕'],
  lunge: [1,'Gale step','疾風步','Dash through foes for 3 damage','衝刺穿過敵人造成 3 點傷害'],
  edge: [1,'Sweet spot','劍尖','Outer half of the blade deals +2 damage','劍刃外半段傷害 +2'],
  breaker: [1,'Shatter','破陣','Pierce guards, +1 to bosses and guards','穿盾，對盾衛及首領傷害 +1'],
  relay: [2,'Relay coil','中繼線圈','Chain to a foe up to 74 px beyond a target','從命中目標跳電至 74 像素內的敵人'],
  thunder: [2,'Thunderclap','雷鳴','Every third zap deals +2 damage','每第三次放電傷害 +2'],
  field: [2,'Faraday cage','屏蔽力場','Double the shield radius. Shots give 6% charge','消彈半徑加倍，每顆充能 6%'],
  surge: [2,'Static surge','靜電湧流','A lone target takes +1 damage per zap','僅餘一名敵人時放電傷害 +1'],
  finisher: [3,'Uppercut','上勾拳','Every third punch deals +3 damage','每第三拳傷害 +3'],
  iron: [3,'Iron palm','鐵砂掌','Punch through shields and knock shots away','拳擊穿盾，震散附近彈幕'],
  flurry: [3,'Southpaw','左架快拳','Punch 25% faster without knockback','出拳間隔縮短 25%，不再擊退'],
  step: [3,'Step in','墊步','Close up to 30 px before a punch','每拳自動接近敵人，最遠 30 像素'],
  fork: [4,'Twin orbit','雙星','Throw two extra arcs in a fan','額外投出兩道扇形電弧'],
  recall: [4,'Homecoming','歸航','Returning arcs deal +2 damage','回程電弧傷害 +2'],
  wing: [4,'Slipstream','掠影','Arcs travel 35% faster and catch more shots','電弧加速 35%，擴大消彈範圍'],
  halo: [4,'Halo','光環','Catch your normal arc for 12% charge','接回普通電弧充能 12%']
};
function hasPerk(id){return battle.build.includes(id)}
function shuffleDeck(list){
  let arr=[...list];
  for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr
}
function draftCards(avoid=[]){
  let b=battle;
  const available=group=>shuffleDeck(Object.keys(perks).filter(k=>perks[k][0]===group&&!hasPerk(k))).sort((x,y)=>Number(avoid.includes(x))-Number(avoid.includes(y)));
  let signature=available(b.weapon+1),common=available(0);
  const deck=[signature.shift(),common.shift()];
  const pool=shuffleDeck([...signature,...common]).filter(k=>!avoid.includes(k));
  deck.push(pool[0]||common[0]); b.draft=shuffleDeck(deck)
}
function reshuffle(){
  if(battle.mode!=='buff'||!battle.redraw)return;
  battle.redraw=false;draftCards(battle.draft);sfx('arc');battleOverlay()
}
function selectBuff(i){
  const b=battle;if(b.mode!=='buff'||!b.draft[i])return;
  const id=b.draft[i],base=['power','haste','range'].indexOf(id);
  if(base>=0)b.buffs[base]++;
  b.build.push(id);b.draft=[];sfx('kill');advanceWave();
  document.querySelector('#battle-canvas')?.focus({preventScroll:true})
}
function stageReset(){
  const b=battle;
  b.last=0;b.hold=false;b.dash=0;b.dashCD=0;b.jump=0;b.flash=0;b.shake=0;b.trail=[];b.bolts=[];b.fx=[];
  b.swing=0;b.streak=0;b.chain=0;b.evade=0;b.evadeCD=0;b.dodgeSpent=false;b.shield=hasPerk('barrier');b.floats=[];b.dashHits=new Set();
  b.save={wave:b.wave,hp:b.hp,ult:b.ult,elapsed:b.elapsed,kills:b.kills,perfect:b.perfect,record:b.record};
  keys.clear();battleRelease();battlePointerCancel();tapTimes={};lastArenaTap=lastJoyTap=0
}
function retryStage(){
  const old=battle;if(old.mode!=='lose'||!old.revive||!old.save)return;
  const p=old.save;
  battle={...battleNew(),...p,mode:'play',weapon:old.weapon,build:old.build,buffs:old.buffs,redraw:old.redraw,revive:false,enemies:waveEnemies(p.wave),notice:1.3,inv:1.65};
  soundInit();stageReset();if(p.wave===5)spawnBoss();else startMusic();
  battleHUD();battleOverlay();document.querySelector('#battle-canvas')?.focus({preventScroll:true})
}
function popText(x,y,str,color='#fff4b7'){
  battle.floats.push({x:clamp(x,49,351),y:clamp(y,42,205),str,color,life:.72})
}
function prettyDamage(n){return String(Math.round(n*10)/10)}
function postHit(e,old){
  const b=battle;
  if(e.hp>=old)return;
  b.streak=b.chain>0?b.streak+1:1;b.chain=1.8;b.record=Math.max(b.streak,b.record);
  if(b.streak%5===0&&!b.ultTime){addUlt(10);popText(b.x,b.y-36,'x'+b.streak+'  +10%','#82f6cd')}
  if(!e.hp)b.kills++;
  popText(e.x,e.y-(e===b.boss?51:30),'−'+prettyDamage(old-e.hp),old-e.hp>=2?'#ffdb7d':'#f0fbff')
}
function dodgeReward(){
  let b=battle;
  if(b.evade<=0||b.dodgeSpent||b.notice>0||b.mode!=='play')return;
  b.dodgeSpent=true;b.perfect++;b.cool=0;addUlt(18);b.dashCD*=.45;
  popText(b.x,b.y-28,L('PERFECT!','完美閃避！'),'#99ffff');
  particles(b.x,b.y,'#b1ffe7',16);tone(980,.17,'triangle',.36,1500)
}
function runStep(dt){
  let b=battle;
  b.evadeCD=Math.max(0,b.evadeCD-dt);b.evade=Math.max(0,b.evade-dt);b.chain=Math.max(0,b.chain-dt);
  if(!b.chain)b.streak=0;
  for(let p of b.floats){p.y-=19*dt;p.life-=dt}
  b.floats=b.floats.filter(p=>p.life>0).slice(-12);
  if(b.dash>0&&hasPerk('lunge')&&b.notice<=0){
    for(let e of b.boss?[b.boss]:b.enemies)if(e.hp>0&&!b.dashHits.has(e)&&Math.hypot(b.x-e.x,b.y-e.y)<(b.boss?36:26)){
      b.dashHits.add(e);damageEnemy(e,3,true)
    }
  }
}
function runArt(c,b,t){
  c.save();
  if(b.shield){
    for(let i=0;i<12;i++){let a=i*TAU/12+t/620;box(c,b.x+Math.cos(a)*21,b.y-8+Math.sin(a)*17,3,3,i%2?'#74dcff':'#dcfaff')}
  }
  if(b.flash>0&&hasPerk('fullmoon')){ring(c,b.x,b.y-8,weapon().range*reachBuff()*(1-b.flash*.8),'#bcf196',2)}
  if(b.flash>0&&hasPerk('field'))ring(c,b.x,b.y-8,136*(1-b.flash),'#8fc7dc',1);
  c.font='bold 10px monospace';c.textAlign='center';
  for(let p of b.floats){
    c.globalAlpha=Math.min(1,p.life*5);c.fillStyle='#161225';c.fillText(p.str,p.x+1,p.y+1);c.fillStyle=p.color;c.fillText(p.str,p.x,p.y)
  }
  c.globalAlpha=1;
  if(b.streak>=2&&b.notice<=0&&!b.boss){
    box(c,5,5,58,15,'#141933');box(c,5,18,58*b.chain/1.8,2,'#ffc461');c.fillStyle='#ffde83';c.fillText('x'+b.streak+' HIT',34,15)
  }
  c.restore()
}
function battleZap(){
  let b=battle,w=weapon();
  if(b.mode!=='play'||b.cool>0||b.stage===1||b.notice>0||b.boss?.morph>0)return;
  if(w.id==='arc'&&b.arcs.length)return;
  soundInit();b.swing++;b.cool=Math.max(.11,w.cool*.82**b.buffs[1]*(hasPerk('flurry')?.75:1));
  b.flash=w.id==='sword'?.32:w.id==='fist'?.17:.28;b.shake=w.id==='fist'?1.4:2;sfx(w.id==='staff'?'zap':w.id);
  const dist=e=>Math.hypot(e.x-b.x,e.y-b.y);
  let list=(b.boss?[b.boss]:b.enemies).filter(e=>e.hp>0).sort((a,z)=>dist(a)-dist(z)),nearest=list[0];
  b.attackAngle=nearest?Math.atan2(nearest.y-b.y,nearest.x-b.x):(b.face>0?0:Math.PI);
  if(nearest)b.face=nearest.x>=b.x?1:-1;
  if(nearest&&hasPerk('step')&&dist(nearest)<w.range*reachBuff()+30+(b.boss?22:0)){
    let step=clamp(dist(nearest)-(b.boss?37:21),0,30);
    b.x=clamp(b.x+Math.cos(b.attackAngle)*step,14,BW-14);b.y=clamp(b.y+Math.sin(b.attackAngle)*step,31,BH-15)
  }
  const burst=b.swing%3===0&&(hasPerk('thunder')||hasPerk('finisher'));
  particles(b.x,b.y,burst?'#fff7c9':w.color,burst?26:9);
  if(w.id==='arc'){
    arcLaunch(b.attackAngle);
    if(hasPerk('fork'))for(let shift of [-.38,.38]){arcLaunch(b.attackAngle+shift);b.arcs.at(-1).satellite=true}
    return
  }
  const arcDiff=e=>Math.abs(Math.atan2(Math.sin(Math.atan2(e.y-b.y,e.x-b.x)-b.attackAngle),Math.cos(Math.atan2(e.y-b.y,e.x-b.x)-b.attackAngle)));
  const range=w.range*reachBuff();let first=null;
  for(let e of list){
    let d=dist(e),a=Math.atan2(e.y-b.y,e.x-b.x);
    if(d>range+(e===b.boss?22:0)||w.id==='sword'&&!hasPerk('fullmoon')&&arcDiff(e)>1.4)continue;
    let hit=w.damage+damageBuff();
    if(hasPerk('edge')&&d>=range*.5)hit+=2;
    if(hasPerk('breaker')&&['boss','guard'].includes(e.type))hit++;
    if(hasPerk('surge')&&list.length===1)hit++;
    if(burst)hit+=w.id==='staff'?2:3;
    let old=e.hp;
    damageEnemy(e,hit,hasPerk('breaker')||hasPerk('iron'));
    if(e.hp<old&&!first)first=e;
    if(w.id==='fist'){
      if(e.hp<old&&e.hp>0&&e!==b.boss&&!hasPerk('flurry'))go(e,Math.cos(a),Math.sin(a),14,1);
      break
    }
  }
  if(first&&hasPerk('relay')){
    let next=list.find(e=>e.hp>0&&dist(e)>range&&Math.hypot(e.x-first.x,e.y-first.y)<=74);
    if(next){damageEnemy(next,w.damage+damageBuff());b.bolts.push({ox:first.x,oy:first.y,x:next.x,y:next.y,life:.19})}
  }
  for(let q of b.shots){
    if(q.life<=0)continue;
    if(w.id==='staff'&&dist(q)<(hasPerk('field')?136:68)){
      q.life=0;if(hasPerk('field'))addUlt(6)
    }else if(w.id==='sword'&&dist(q)<56&&(hasPerk('fullmoon')||arcDiff(q)<1.4)||hasPerk('iron')&&dist(q)<48)q.life=0
  }
}
// Loadout art is intentionally low-resolution, the cards scale at integer pixel ratios.
function drawLoadout(){
  document.querySelectorAll('canvas.loadout-icon').forEach((cv,i)=>{
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    let col=weapons[i].color;
    for(let j=0;j<6;j++)box(c,(j*23+7)%43,3+(j*7)%24,1,1,j%2?'#ffe5a6':col);
    if(i===0){
      for(let k=0;k<20;k++){
        box(c,12+k,23-k,5,4,'#62af8c');box(c,12+k,23-k,3,3,'#e8ffd2');
        if(k<7)box(c,6+k,28-k,3,3,'#a66c5d')
      }
      for(let k=0;k<11;k++)box(c,10+k,18+k,3,3,'#ffcc72');
      box(c,14,22,4,4,'#58e1d7')
    }else if(i===1){
      for(let k=0;k<21;k++){box(c,9+k,29-k,4,2,'#ad7049');box(c,9+k,28-k,3,1,'#ffdf82')}
      for(let k=0;k<8;k++){
        let r=Math.min(4,k,7-k);
        box(c,29-r*2,k*2,4+r*4,2,'#4a94dd');box(c,29-r,k*2,2+r*2,2,'#98fffb')
      }
      box(c,27,3,3,5,'white');box(c,29,3,3,2,'white');box(c,21,13,12,2,'#f3bb57')
    }else if(i===2){
      let p=['...rgggggr..','..rgwwwgggr.','.rggggggoog.','.rooooogggor','.roooorrrror','..rrrrggoor.','..rsssooor..','...rrrrrr...','...ggwggg...','...oooooo...'];
      sprite(c,5,1,p,{r:'#982e41',g:'#ffb755',s:'#ed524a',w:'#fff4cd',o:'#f27440'},3)
    }else{
      for(let j=0;j<28;j++){
        let a=j/28*TAU;box(c,21+Math.cos(a)*13,14+Math.sin(a)*12,4,4,'#a760db');
        box(c,21+Math.cos(a)*11,14+Math.sin(a)*10,3,3,'#fbc2fe')
      }
      for(let j=-6;j<=6;j++){box(c,22+j,16,2,1,'#fff4fb');box(c,22,16+j,1,2,'#fff4fb')}
      box(c,20,14,5,5,'#fff4fb')
    }
  })
}
function arenaHelp(){
  return '<div class="quick-keys">'+[
    ['WASD',L('Move','移動')],['F',L('Hold to attack','按住攻擊')],['Space',L('Dodge','閃避')],['Shift',L('Dash','衝刺')],['R',L('Ultimate','終極技')],['Esc',L('Pause','暫停')]
  ].map(([key,desc])=>'<span><kbd>'+key+'</kbd> '+desc+'</span>').join('')+'</div><div class="quick-touch">'+L('Drag to move · Hold to attack','拖動走位 · 長按攻擊')+'</div>'
}
function loadoutStats(){
  const b=battle;
  return '<div class="run-results">'+[
    [b.kills,L('KOs','擊敗')],[b.record,L('Best combo','最高連擊')],[b.perfect,L('Perfect dodges','完美閃避')],[Math.floor(b.elapsed)+'s',L('Time','時間')]
  ].map(([num,name])=>'<span><b>'+num+'</b>'+name+'</span>').join('')+'</div>'
}
function battleOverlay(){
  const el=document.querySelector('#battle-end');if(!el)return;
  const b=battle,m=b.mode;
  el.hidden=m==='play'||m==='cutscene';el.dataset.mode=m;
  if(el.hidden){el.innerHTML='';return}
  if(m==='ready'){
    el.innerHTML='<div class="weapon-select"><canvas id="quack-title" width="230" height="43" aria-label="Dr. Duck"></canvas><h3>'+L('CHOOSE WEAPON','選擇武器')+'</h3><div class="weapon-deck">'+weapons.map((w,i)=>
      '<button class="weapon-card" style="--weapon:'+w.color+'" aria-pressed="'+(b.weapon===i)+'" onclick="selectWeapon('+i+')"><canvas class="loadout-icon" width="46" height="32" aria-hidden="true"></canvas><strong>'+L(w.name,w.cn)+'</strong><small>'+L(...[['Wide slash','廣角斬擊'],['Chain lightning','連鎖放電'],['Rapid punch','高速連拳'],['Boomerang','迴旋雙擊']][i])+'</small></button>').join('')+
      '</div>'+arenaHelp()+'<button class="go-fight" onclick="battleStart()">'+L('START','開始')+' ▸</button></div>';
    drawLoadout();return
  }
  if(m==='buff'){
    if(!b.draft.length)draftCards();
    const cols=['#ffd27d',...weapons.map(w=>w.color)];
    el.innerHTML='<div class="buff-select"><h3>'+L('STAGE ','第 ')+b.wave+L(' CLEAR',' 關通過')+'</h3><p>'+L('Pick one','選一項強化')+'</p><div class="buff-deck">'+b.draft.map((id,i)=>{
      let [which,en,cn,desc,descCN]=perks[id];
      return '<button class="buff-card" style="--perk:'+cols[which]+'" onclick="selectBuff('+i+')"><span><kbd>'+(i+1)+'</kbd> '+(which?['','KAY','VIK','SHAO','ANGEL'][which]:L('CORE','通用'))+'</span><strong>'+L(en,cn)+'</strong><small>'+L(desc,descCN)+'</small></button>'
    }).join('')+'</div><div class="draft-foot"><small>'+(b.wave===4?L('Boss next · +1 ♥ (max 3)','首領戰前回復 1 ♥，上限 3'):L('Next · ','下一關 · ')+L(...levels[b.wave]))+'</small>'+(b.redraw?'<button class="re-draft" onclick="reshuffle()">↻ '+L('Redraw ×1','重抽 ×1')+'</button>':'')+'</div></div>';
    return
  }
  const won=m==='win',paused=m==='pause',revive=m==='lose'&&b.revive;
  let msg=won?L('THE CROWN IS YOURS','王冠歸你了！'):paused?L('PAUSED','暫停'):L('OUT OF HEARTS','愛心耗盡');
  const note=paused?L('Perfect dodge +18%  ·  5 hits +10%','完美閃避 +18% · 五連擊 +10%'):won?L('Prof. Negative Emotion has fallen.','你打敗了負面情緒教授。'):b.wave===5?L('Dodge diagonally on the cross. Jump the blue wave.','斜走避開交叉攻擊，跳過藍色光環。'):L('Double-tap a direction to dash through danger.','連按兩次方向鍵，衝出攻擊範圍。');
  el.innerHTML='<div class="run-outcome"><h3>'+msg+'</h3>'+(paused?arenaHelp():loadoutStats())+'<p>'+note+'</p>'+
   (revive?'<button onclick="retryStage()">'+L('Retry stage · 1 left','重試本關 · 餘一次')+'</button>':'')+
   '<button onclick="'+(paused?'battlePause()':'battleRestart()')+'">'+(paused?L('Resume','繼續'):L('New run','重新闖關'))+'</button>'+
   (paused?'':'<button class="lab-return" onclick="battleExit()">'+L('Back to lab','返回實驗室')+'</button>')+'</div>'
}
function fightKey(e){
  if(document.querySelector('#arcade-help')?.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||!battle.active||!document.querySelector('#battle-canvas')||e.target.closest?.('#game-fish,#game-pc,input,textarea,select'))return;
  let k=e.key.toLowerCase(),m=battle.mode;
  if(k==='escape'&&['play','pause'].includes(m)){e.preventDefault();if(!e.repeat)battlePause();return}
  if(m==='buff'&&/^[1-3]$/.test(k)){e.preventDefault();if(!e.repeat)selectBuff(+k-1);return}
  if(m==='ready'&&k==='Enter'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)battleStart();return}
  if(m==='ready'&&/^[1-4]$/.test(k)){e.preventDefault();if(!e.repeat)selectWeapon(+k-1);return}
  if(m!=='play'||(!dashKeys[k]&&![' ','f','shift','r'].includes(k)))return;
  if(k===' '&&e.target.matches?.('button:focus-visible'))return;
  e.preventDefault();
  if(k==='r'||k===' '||k==='shift'){if(!e.repeat)(k==='r'?battleUltimate:k===' '?battleJump:dashButton)();return}
  if(dashKeys[k]&&!e.repeat){
    let now=performance.now(),pair=dashKeys[k].join(',');
    if(tapTimes[pair]&&now-tapTimes[pair]<310){battleDash(...dashKeys[k]);tapTimes[pair]=0}else tapTimes[pair]=now
  }
  keys.add(k);if(k==='f'&&!e.repeat)battleZap()
}
document.addEventListener('keydown',fightKey);
document.addEventListener('pointerdown',e=>{
  if(battle.active&&battle.mode==='play'&&!e.target.closest?.('#robin-arena'))battlePause()
});
window.addEventListener('hashchange',()=>{if(battle.active&&location.hash!=='#games')arenaBlur()});
function enterUnlocked(){
  if(!battle.active)battleEnter();else document.querySelector('#robin-arena')?.scrollIntoView({block:'center'})
}
function storyShortcut(){
  let unlocked=arcade.td.completed;
  try{unlocked=unlocked||localStorage.getItem('prism-duck-unlocked')==='yes'}catch{}
  if(unlocked)return '<button onclick="enterUnlocked()">Dr. Duck ⚡</button>';
  return ''
}
// Title screen, hand-lettered in a five-pixel grid.
const titleLetters={
 D:[30,27,25,25,25,27,30],R:[30,27,27,30,28,26,27],'.':[0,0,0,0,0,24,24],
 U:[27,27,27,27,27,27,14],C:[15,24,24,24,24,24,15],K:[27,26,28,24,28,26,27]
};
function paintTitle(t){
  const cv=document.querySelector('#quack-title');if(!cv)return;
  const c=cv.getContext('2d');c.clearRect(0,0,230,43);
  for(let i=0;i<38;i++){
    let xx=(i*73+11)%230,yy=3+i*17%34;
    box(c,xx,yy,1+(i%5===0),1,Math.sin(i+t/400)>.44?'#ffe9aa':'#6f6696')
  }
  for(let j=-14;j<=14;j++){
    let w=Math.floor(Math.sqrt(200-j*j));
    if(j>0&&j%3===1)continue;
    box(c,30-w,19+j,w*2,1,j<-4?'#ffda7c':j<4?'#ffa571':'#ef647a')
  }
  for(let i=0;i<33;i++){let h=(i*13)%9;box(c,7*i,43-h,6,h,i%3?'#323960':'#383261');if(i%2)box(c,i*7+2,45-h,2,1,'#d57c94')}
  const hero={x:31,y:37,face:1,jump:0};
  paintFighter(c,hero,t,true);weaponArt(c,hero,t);
  let left=57;
  for(let ch of 'DR. DUCK'){
    if(ch===' '){left+=11;continue}
    const matrix=titleLetters[ch];
    for(let [ox,oy,col] of [[1,4,'#642c5b'],[0,3,'#c25755'],[0,0,'']]){
      for(let j=0;j<7;j++)for(let x=0;x<5;x++)if(matrix[j]&(16>>x))box(c,left+ox+4*x+Math.floor((7-j)*.6),oy+5+j*4,4,4,col||(j<2?'#fff3b0':j<5?'#ffdf71':'#ffb449'))
    }
    left+=ch==='.'?12:24
  }
}
function helpArcade(which){
  let dialog=document.getElementById('arcade-help');if(!dialog||dialog.open)return;
  let playing=battle.active&&battle.mode==='play';
  if(playing)battlePause();
  const tips={
    fish:[
      ['WASD','Walk or tap the shore.','移動，或輕點岸邊。'],
      ['Shift + ↑↓←→','Aim, or tap water to cast.','瞄準，或點水面拋竿。'],
      ['Space','Cast · Hook on ! · Hold to lift the net, release to sink.','拋竿，見「！」提竿。按住拉高漁網，鬆開下沉。'],
      ['✦','Try golden ripples in the rain. Rest to change the hour.','雨天找金色漣漪。休息可切換時段。']
    ],
    pc:[
      ['1–7','Focus the tower and choose a part.','點主機後選零件。'],
      ['Enter','Install the part or boot a complete PC.','安裝或開機。'],
      ['Space','After boot, throw a duck. Tap the case to aim.','開機後擲鴨，點機箱可瞄準。']
    ],
    td:[['1 + 2','Drag both toy pads onto the hat or tap a pad, then the hat.','將兩片道具拖到帽上，也可先點道具，再點帽子。'],['⏻','Power up to open the portal.','開機後進入傳送門。']],
    fight:[
      ['WASD','Move or drag the joystick.','移動，或拖動搖桿。'],
      ['F','Hold to attack. The nearest rival is targeted.','長按攻擊最近的敵人。'],
      ['Shift','Dash or double-tap a direction.','衝刺，也可連按兩次方向鍵。'],
      ['Space','Dodge just before impact for +18% charge.','看準時機閃避，充能 +18%。'],
      ['R','Ultimate at 100%. Five-hit combos help charge it.','滿格放大招，每五連擊可額外充能。'],
      ['1–3','Pick a reward. One redraw per run.','選擇強化，每輪可重抽一次。'],
      ['Esc','Pause or resume.','暫停或繼續。']
    ]
  };
  dialog.innerHTML='<div class="help-top"><b>'+L('CONTROLS','操作')+'</b><button autofocus aria-label="'+L('Close','關閉')+'" onclick="this.closest(\'dialog\').close()">×</button></div>'+tips[which].map(([k,a,b])=>'<div class="help-tip"><kbd>'+k+'</kbd><span>'+L(a,b)+'</span></div>').join('');
  dialog.onclose=()=>{if(playing&&battle.mode==='pause')battlePause()};
  dialog.showModal()
}

;
/* Prof. Negative Emotion. Positions and danger zones use the fighters' feet. */
const professorMoves = {
  rush:   ['DREAD RUSH  /  SIDESTEP',         '驚懼衝鋒  ·  向側移動',  .68,'#ff9165'],
  nova:   ['GRIEF STARS  /  SEEK A GAP',      '哀傷星雨  ·  穿越空隙',  .70,'#e7b5ff'],
  wells:  ['REGRET  /  LEAVE THE CIRCLES',    '悔恨漩渦  ·  離開圓圈',  .88,'#ffa789'],
  cross:  ['CROSS FIRE  /  MOVE DIAGONALLY',  '交叉心火  ·  斜向移動',  .86,'#ff85ae'],
  tide:   ['PANIC WAVE  /  JUMP THE RING',    '恐慌浪潮  ·  跳過光環',  .75,'#9ff5ff']
};
function spawnBoss(){
  const b=battle;
  b.boss={type:'boss',x:BW/2,y:89,hp:36,max:36,phase:1,morph:0,hit:0,wind:0,charge:0,
    timer:.63,pattern:0,dir:1,clock:0,move:'',impact:0,echo:null,targets:[],rays:[]};
  b.stage=2;b.notice=2.2;b.x=BW/2;b.y=185;b.inv=2.2;b.shots=[];b.mines=[];
  stopMusic();startMusic();particles(b.boss.x,b.boss.y-30,'#c998ff',40);
}
function professorHP(e,amount){
  if(e.morph>0)return e.hp;
  const next=Math.max(0,e.hp-amount);
  if(e.phase===1&&next<=e.max/2){
    // Stop a lethal hit at the phase line, then clear all old attack patterns.
    e.phase=2;e.morph=1.55;e.wind=e.charge=e.impact=0;e.move='';e.echo=null;e.pattern=0;e.timer=0;
    battle.shots=[];battle.mines=[];battle.shake=3;
    e.x=clamp(e.x,45,BW-45);e.y=clamp(e.y,89,BH-30);
    particles(e.x,e.y-30,'#ff9aba',32);
    [220,164.81,130.81,110].forEach((n,j)=>tone(n,.36,'sawtooth',.19,n*.89,sfxBus,j*.14));
    return e.max/2;
  }
  return next;
}
function professorPrepare(e,move){
  const b=battle,a=Math.atan2(b.y-e.y,b.x-e.x),late=e.phase===2;
  e.move=move;e.wind=e.duration=professorMoves[move][2];e.tx=b.x;e.ty=b.y;e.ax=Math.cos(a);e.ay=Math.sin(a);
  if(move==='rush'){
    const limit=(v,lower,upper,delta)=>Math.abs(delta)<.0001?Infinity:((delta>0?upper:lower)-v)/delta;
    e.distance=Math.max(0,Math.min(late?177:145,limit(e.x,24,BW-24,e.ax),limit(e.y,52,BH-15,e.ay)));
  }else if(move==='nova'){
    const n=late?12:9;
    e.rays=Array.from({length:n},(_,i)=>a+i*TAU/n);
  }else if(move==='wells'){
    // Stagger sites along the long axis of the arena, leaving lanes above and below.
    e.targets=[{x:b.x,y:b.y}];
    for(const dx of [-59,59])if(b.x+dx>0&&b.x+dx<BW)e.targets.push({x:b.x+dx,y:b.y});
  }
  const pitch={rush:245,nova:370,wells:147,cross:466,tide:330}[move];
  tone(pitch,.18,'triangle',.32,pitch*1.25);tone(pitch*1.5,.14,'triangle',.25,pitch*1.5,sfxBus,.18);
}
function professorStrike(e){
  const b=battle,late=e.phase===2;
  e.timer=late?.55:.77;e.impact=.20;
  if(e.move==='rush'){
    e.charge=e.distance/(late?405:349);sfx('dash');
  }else if(e.move==='nova'){
    for(const a of e.rays)shoot(e,a,late?121:101,'#ecadff');
    tone(536,.30,'triangle',.26,104);
  }else if(e.move==='wells'){
    for(const p of e.targets){
      if(Math.hypot(b.x-p.x,b.y-p.y)<24)playerHit(p.x,p.y);
      particles(p.x,p.y,'#ffbf74',12);
    }
    tone(132,.28,'square',.19,49);
  }else if(e.move==='cross'){
    if(Math.abs(b.x-e.tx)<=16||Math.abs(b.y-e.ty)<=16)playerHit(e.tx,e.ty);
    particles(e.tx,e.ty,'#ffe6a8',24);b.shake=Math.max(b.shake,2);
    tone(655,.23,'sawtooth',.21,68);tone(82,.27,'triangle',.35,33);
  }else if(e.move==='tide'){
    e.echo={x:e.x,y:e.y,r:0,passed:false};e.timer=1.07;
    tone(76,.65,'triangle',.38,480);
  }
}
function tickProfessor(e,dt){
  if(e.hp<=0||battle.mode!=='play')return;
  const b=battle,late=e.phase===2;
  e.clock+=dt;e.hit=Math.max(0,e.hit-dt);e.impact=Math.max(0,e.impact-dt);
  if(e.morph>0){
    e.morph=Math.max(0,e.morph-dt);
    if(e.morph<=1.08&&!e.move){
      professorPrepare(e,'cross');
      e.wind=e.duration=e.morph;
    }
    if(e.move)e.wind=e.morph;
    if(!e.morph){professorStrike(e);particles(e.x,e.y-30,'#70ecff',20)}
    return;
  }
  if(e.echo){
    const q=e.echo;q.r+=dt*164;
    const d=Math.hypot(b.x-q.x,b.y-q.y);
    if(!q.passed&&d<=q.r+5){
      q.passed=true;
      if(d>=q.r-11)playerHit(q.x,q.y);
    }
    if(q.r>405)e.echo=null;
  }
  if(e.charge>0){
    const stride=Math.min(dt,e.charge)*(late?405:349);
    e.charge=Math.max(0,e.charge-dt);e.x+=e.ax*stride;e.y+=e.ay*stride;
    if(Math.hypot(b.x-e.x,b.y-e.y)<21)playerHit(e.x,e.y);
    if(!e.charge)particles(e.x,e.y,'#faa588',16);
    return;
  }
  if(e.wind>0){
    e.wind=Math.max(0,e.wind-dt);
    if(!e.wind)professorStrike(e);
    return;
  }
  e.timer-=dt;
  const dx=b.x-e.x,dy=b.y-e.y,d=Math.hypot(dx,dy)||1;
  if(e.impact<=0&&d>49){
    let step=Math.min((late?94:73)*dt,d-49);
    e.x=clamp(e.x+dx/d*step,24,BW-24);
    e.y=clamp(e.y+dy/d*step,52,BH-15);
  }
  // Full windups are independent of hit stun, so rapid punches cannot cancel the AI.
  if(e.timer<=0){
    const order=late?['tide','rush','nova','cross','rush']:['rush','nova','wells'];
    professorPrepare(e,order[e.pattern++%order.length]);
  }
}
/* Each wing is posed independently. The top feathers unfold as the shield rises. */
const professorWing=[
  '.....................kk',
  '...................kkpk',
  '.................kkprrk',
  '...............kkprrGk.',
  '.............kkprrrGGk.',
  '.........kkkkprrrGGGk..',
  '.......kkppprrrGGkkk...',
  '.....kkpprrrrGkkk..kk..',
  '....kprrrrGGkrrrkkGk...',
  '..kkprrrGkkrrrGGGGk....',
  '.kprrGGkrrrGGkkkpk.....',
  'kprGkkrrGGkkpppkk......',
  'kpkkrrGkkpppGGk........',
  'kkrrGkkppGGkpk.........',
  'krrkkppGGkppk..........',
  'kkkppGGkpppk...........',
  '.kGGkkpppkk............',
  '..kkpppkk..............',
  '...kkk.................'
];
const professorDark={...bossPal,p:'#3c235f',d:'#100f2e',R:'#fff5bd',g:'#ff6289',G:'#ffe7a4',r:'#984577',b:'#252145',c:'#76e5fb'};
function paintBoss(c,e,t){
  const x=Math.round(e.x),y=Math.round(e.y),late=e.phase===2,s=e.clock;
  const bodyY=Math.round(Math.max(19,y-66+2*Math.sin(s*4)));
  const scale=Math.min(3,Math.max(1.6,(y+5-bodyY)/24));
  box(c,x-25,y+1,50,6,'#0b0c1ed9');box(c,x-19,y+7,38,2,'#0b0c1eb3');
  if(late){
    const spread=clamp(1.9-e.morph,0,1);
    for(const side of [-1,1]){
      c.save();c.translate(x+14*side,bodyY+scale*14);
      c.scale(side*spread,spread);c.rotate(Math.sin(s*5)*.10+(e.wind>0?-.2:0));
      sprite(c,0,-29,professorWing,professorDark,2);c.restore();
    }
    for(let i=0;i<7;i++){
      const a=i*TAU/7+s*.9,px=x+Math.cos(a)*35,py=bodyY+24+Math.sin(a)*18;
      box(c,px-2,py,5,1,'#ff93b3');box(c,px,py-2,1,5,'#fff1be');
    }
  }
  const pal=late?professorDark:bossPal;
  sprite(c,x-12.5*scale,bodyY,bossPix,e.hit>.08?{...pal,b:'#ffcbab',p:'#e3858b'}:pal,scale);
  if(e.wind>0||e.charge>0){
    const glow=professorMoves[e.move][3];
    box(c,x-7,bodyY+7*scale,14,2,glow);box(c,x-2,bodyY+7*scale-1,4,4,'#fff6c2');
  }
  if(e.morph>0){
    const cy=y-31;
    for(let i=0;i<10;i++){
      let a=TAU*i/10+s*.85;
      line(c,x+39*Math.cos(a),cy+39*Math.sin(a),x+39*Math.cos(a+.51),cy+39*Math.sin(a+.51),'#7cebf8',2);
    }
    box(c,x-8,cy-4,16,9,'#17365a');box(c,x-5,cy-8,10,3,'#a4f4fa');
    box(c,x-5,cy-6,2,3,'#a4f4fa');box(c,x+3,cy-6,2,3,'#a4f4fa');box(c,x-1,cy-2,2,4,'#fffbd1');
  }
}
function paintBossHazards(c,t){
  const e=battle.boss;
  if(!e||!e.hp)return;
  const s=e.clock,late=e.phase===2,m=professorMoves[e.move],hue=m?m[3]:'#c3a4ff';
  const p=e.wind>0?1-e.wind/e.duration:1;
  c.save();
  if(late){
    box(c,0,0,BW,BH,'#84185626');
    for(let i=0;i<30;i++){
      const x=(i*157+Math.floor(s*6))%BW,y=BH-(i*53+Math.floor(s*(14+i%6*3)))%BH;
      box(c,x,y,1+i%2,3,i%3?'#ee74a65d':'#ffd69879');
    }
  }
  if(e.echo){
    const q=e.echo;
    ring(c,q.x,q.y,q.r,'#1776b7a9',10);ring(c,q.x,q.y,q.r,'#a6faff',3);
    if(q.r>8)ring(c,q.x,q.y,q.r-8,'#6dd4f5',1);
  }
  if(e.wind>0||e.impact>0||e.charge>0){
    if(e.move==='cross'){
      const x=e.tx,y=e.ty,active=!e.wind;
      const col=active?'#ff74a5bd':'#ee456849';
      box(c,x-16,20,32,BH-20,col);box(c,0,y-16,BW,32,col);
      for(const sign of [-1,1]){
        box(c,x+sign*16,20,1,BH-20,hue);box(c,0,y+sign*16,BW,1,hue);
        const pad=(1-p)*15;
        box(c,x+sign*pad,20,active?3:1,BH-20,'#fff2bf');
        box(c,0,y+sign*pad,BW,active?3:1,'#fff2bf');
      }
      for(let i=0;i<18;i++){
        const px=i*23+Math.floor(s*38)%23;
        box(c,px,y-11,5,2,'#ffd2d8');box(c,x+10,px,2,5,'#ffd2d8');
      }
    }else if(e.move==='rush'){
      if(e.wind){
        const x=e.x+e.distance*e.ax,y=e.y+e.distance*e.ay;
        line(c,e.x,e.y,x,y,'#f84d494d',42);
        for(const sign of [-21,21])line(c,e.x-sign*e.ay,e.y+sign*e.ax,x-sign*e.ay,y+sign*e.ax,hue,1.5);
        for(let d=10+Math.floor(s*56)%18;d<e.distance;d+=18){
          const xx=e.x+d*e.ax,yy=e.y+d*e.ay;
          for(const sign of [-5,5])line(c,xx,yy,xx-5*e.ax-sign*e.ay,yy-5*e.ay+sign*e.ax,'#ffe6af',2);
        }
        ring(c,x,y,21,hue,2);
      }else if(e.charge)line(c,e.x,e.y,e.x-50*e.ax,e.y-50*e.ay,'#ff974657',25);
    }else if(e.move==='wells'){
      for(const q of e.targets){
        ring(c,q.x,q.y,12,e.wind?'#fe8b5340':'#ffe2a0b3',24);
        ring(c,q.x,q.y,24,hue,2);ring(c,q.x,q.y,23*(1-p)+1,'#fff3b2',1.5);
      }
    }else if(e.move==='nova'&&e.wind){
      for(const a of e.rays)for(let d=22;d<103;d+=12){
        const r=d+(s*25)%12;
        box(c,e.x+r*Math.cos(a)-1,e.y+r*Math.sin(a)-1,3,3,r<48+p*55?'#ffe9c9':'#db96f590');
      }
    }else if(e.move==='tide'&&e.wind){
      ring(c,e.x,e.y,52-p*47,hue,2);
      ring(c,e.x,e.y,57-p*47,'#39b6df',2);
    }
  }
  // Announce both the attack and the intended counter in the player's language.
  box(c,0,0,BW,18,'#151021f7');
  box(c,0,17,BW,1,'#854f77');
  const opening=e.morph>1.08;
  let caption=opening?L('METAMORPHOSIS','暗翼覺醒'):e.wind||e.impact||e.charge||e.echo&&e.move==='tide'?L(m[0],m[1]):'';
  const state=late?'II':'I';
  c.textAlign='left';c.font='bold 10px monospace';c.fillStyle=late?'#ff9aba':'#ffda87';
  c.fillText(L('PHASE ','階段 ')+state,6,12);
  c.textAlign='center';c.fillStyle=e.wind||e.impact?hue:'#fff2d4';c.fillText(caption,BW/2,12);
  if(e.morph>0){
    c.textAlign='right';c.fillStyle='#90f2ff';c.fillText(L('SHIELD','護盾'),BW-6,12);
  }
  if(e.wind)box(c,0,16,p*BW,2,hue);
  c.restore();
}

;
/* DR. DUCK • weapon signatures. Animation phases come from game time, so pause
   freezes the entire effect. No screen flashes or gameplay-state mutations. */
;(()=>{
  const {sin,cos,floor,round,PI,abs,max,min}=Math;
  const at=(x,y,a,r)=>[x+cos(a)*r,y+sin(a)*r];
  const mint=['#123648','#218a7c','#67edb8','#d5ffbe','#fffdeb','#ebac42','#fff38a'];
  const volt=['#141f57','#355abe','#55baff','#85ffff','#efffff','#f5bc4e','#fff6ab'];
  const ember=['#431940','#ae3450','#eb5952','#ffae54','#fffbcc','#ffda67','#fff0ae'];
  const plum=['#381d68','#874fcf','#dc7dff','#ffbdf8','#fff5ff','#f1ab65','#fff5a1'];
  const lunar=['#262364','#595cca','#5bc3fe','#a5faff','#ffffff','#b197f6','#ffd2ff'];
  const blade=[
    '.......00................',
    '.......060...............',
    '.......0560000000000000..',
    '..00...05644444444444440.',
    '.066000061322222222233340',
    '.05155564333333333333330.',
    '.0660000611111111111110..',
    '..00...056000000000000...',
    '.......056...............',
    '.......060...............',
    '.......00................'];
  const coil=[
    '.....4.....',
    '....343....',
    '...32623...',
    '..3216123..',
    '.321464123.',
    '..3216123..',
    '...32623...',
    '....343....',
    '.....4.....'];
  const glove=[
    '........000000...',
    '......002444430..',
    '....002344333230.',
    '...0233333211320.',
    '.000122222222130.',
    '0633011221111220.',
    '0643012112222130.',
    '0655011122111220.',
    '055502321112230..',
    '.0000113332210...',
    '.....01111110....',
    '......000000.....'];
  const wing=[
    '......04440......',
    '....04332110.....',
    '...04311000......',
    '..04310..........',
    '.04310.....00....',
    '.0310.....0430...',
    '04310...04310....',
    '04210..04310.....',
    '032100346410.....',
    '.031104431100....',
    '.0321100012340...',
    '..032110...00....',
    '...032110........',
    '....03221100.....',
    '.....003433100...',
    '.......00000.....'];
  // Cache each rotation as horizontal pixel runs. No sub-pixel filtering.
  const cache=new Map();
  function stamp(c,img,pal,x,y,a,scale=1){
    const steps=48,idx=(round(a*steps/TAU)%steps+steps)%steps;
    let bank=cache.get(img); if(!bank){bank=new Map();cache.set(img,bank)}
    let k=idx+scale*steps,runs=bank.get(k);
    if(!runs){
      const w=img[0].length,h=img.length,r=Math.ceil(Math.hypot(w,h)*scale/2);
      const u=cos(idx*TAU/steps)/scale,v=sin(idx*TAU/steps)/scale;
      runs=[];
      for(let j=-r;j<=r;j++){
        let prev='',start=0;
        for(let i=-r;i<=r+1;i++){
          const ch=img[floor(h/2+j*u-i*v)]?.[floor(w/2+i*u+j*v)];
          if(ch!==prev){if(prev&&prev!=='.')runs.push([start,j,i-start,+prev]);start=i;prev=ch}
        }
      }
      bank.set(k,runs);
    }
    for(let [i,j,w,n] of runs)box(c,x+i,y+j,w,1,pal[n]);
  }
  function glint(c,x,y,r,p){
    box(c,x-1,y-r,3,1+r*2,p[1]);box(c,x-r,y-1,r*2+1,3,p[1]);
    box(c,x,y-r,1,1+r*2,p[3]);box(c,x-r,y,r*2+1,1,p[3]);box(c,x-1,y-1,3,3,p[4]);
  }
  function streak(c,a,b,col,width=1){
    let dx=b[0]-a[0],dy=b[1]-a[1],n=max(1,Math.ceil(max(abs(dx),abs(dy))));
    c.fillStyle=col;
    for(let i=0;i<=n;i++)c.fillRect(round(a[0]+dx*i/n)-(width>>1),round(a[1]+dy*i/n)-(width>>1),width,width);
  }
  function ribbon(c,x,y,a,r,span,p,sz=4){
    let n=Math.ceil(abs(span*r)),px,py;
    for(let j=0;j<3;j++){
      c.fillStyle=p[[1,2,4][j]];
      for(let i=0;i<=n;i++){
        let f=i/n,h=a-(1-f)*span,d=r-(1-f)**2*sz*1.4+j*sz*.42,w=1+floor(sz*(1-j*.35)*sin(f*2.4));
        px=round(x+cos(h)*d);py=round(y+sin(h)*d);
        c.fillRect(px-(w>>1),py-(w>>1),w,w);
      }
    }
  }
  function motes(c,x,y,p,t,r,n,dir=1){
    for(let i=0;i<n;i++){
      let f=(t*1.56+.618*i)%1,a=i*2.4+f*dir*.54;
      let [xx,yy]=at(x,y,a,17+f*(r-17));
      if(i%5===0&&f>.18&&f<.8) glint(c,xx,yy,2+round(sin(f*PI)*2),p);
      else box(c,xx,yy,1+round(sin(f*PI)),1+(i%3),p[f<.3?4:f<.7?3:1]);
    }
  }
  function storm(c,b,x,y,t,pulse){
    const r=min(120,108*reachBuff()),a=t*7.3+(b.attackAngle||0)*.08;
    for(let i=0;i<3;i++){
      const q=a+i*TAU/3,rad=(r-10)*(.73+.24*sin(pulse*PI));
      ribbon(c,x,y,q,rad,1.72,mint,7);
      ribbon(c,x,y,q-.35,rad-13,1.14,mint,2);
      ribbon(c,x,y,-q,31+8*pulse,-1.12,mint,2);
      const [xx,yy]=at(x,y,q,rad-2);
      stamp(c,blade,mint,xx,yy,q+.45,1.6);
      glint(c,...at(xx,yy,q+.45,19),4,mint);
    }
    motes(c,x,y,mint,t,r+10,29);
  }
  function fork(c,a,b,t,seed){
    const n=8,jag=[a],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
    for(let j=1;j<n;j++){
      const off=sin(2.18*j+seed+t*13)*sin(j*PI/n)*min(d*.16,10);
      jag.push([a[0]+dx*j/n-dy*off/d,a[1]+dy*j/n+dx*off/d]);
    }
    jag.push(b);
    for(let h=0;h<3;h++)for(let j=1;j<=n;j++)streak(c,jag[j-1],jag[j],volt[[1,2,4][h]],[5,3,1][h]);
    for(let j of [3,5]){
      let angle=Math.atan2(dy,dx)+(j===3?.92:-.92),m=at(...jag[j],angle,8);
      streak(c,jag[j],m,volt[3],2);streak(c,m,at(...m,angle*.3+.7*Math.atan2(dy,dx),10),volt[3]);
    }
  }
  function overload(c,b,x,y,t,pulse){
    const r=62+min(50,34*reachBuff())*sin(pulse*PI);
    for(let i=0;i<4;i++){
      let a=i*PI/2+.52+t*1.26,[xx,yy]=at(x,y,a,r);
      let start=at(x,y,a,23);
      ribbon(c,x,y,a+.12,25,1.17,volt,3);
      fork(c,start,[xx,yy],t,2*i);
      if(pulse<.52){
        let end=at(xx,yy,a,13+22*pulse);
        fork(c,[xx,yy],end,t,3*i);
        glint(c,...end,3,volt);
      }
      stamp(c,coil,volt,xx,yy,0,1.65);
      const [gx,gy]=at(x,y,a-.36,r-4);
      glint(c,gx,gy,3,volt);
    }
    motes(c,x,y,volt,t,94,20);
  }
  function flurry(c,b,x,y,t,pulse){
    const a=b.attackAngle||0,dir=cos(a)<0?-1:1;
    // A staggered three-hit fan, each glove preceded by a short drawn-back pose.
    for(let i of [-1,1,0]){
      let q=a+.51*i,delay=i<0?.22:i>0?.58:0,f=(pulse+1-delay)%1;
      let reach=(i===0?50:39),r=19+reach*.62*(1-(1-f)**3),s=i===0?1.35:1;
      let [xx,yy]=at(x,y,q,r),[bx,by]=at(x,y,q,14);
      for(let d=-1;d<2;d++){
        let shift=d*4;
        let pt=at(bx,by,q+PI/2,shift),end=at(xx,yy,q+PI/2,shift);
        streak(c,pt,end,ember[d===0?2:1],4);streak(c,pt,end,ember[d===0?4:3],1);
      }
      if(f>.17&&f<.83)for(let j=-2;j<=2;j++){
        let blast=q+.63*j,len=5+12*sin(f*PI);
        streak(c,at(xx,yy,blast,9),at(xx,yy,blast,len+8),ember[3],3);
        streak(c,at(xx,yy,blast,10),at(xx,yy,blast,len+5),ember[4],1);
      }
      stamp(c,glove,ember,xx,yy,q,s);
      if(!i)glint(c,...at(xx,yy,q,12),3,ember);
    }
    for(let i=0;i<9;i++){
      const ang=a+PI+sin(i*2.3)*.78,r=16+((t*116+17*i)%47);
      streak(c,at(x,y,ang,r),at(x,y,ang,r+8+i%4),ember[i%3+1],i%2+1);
    }
    for(let i=0;i<2;i++)ribbon(c,x,y,a+dir*(pulse*2+i*PI),26,dir*1.34,ember,2);
  }
  function orbit(c,b,x,y,t,pulse){
    const r=30+19*sin(t*PI/1.35)**2;
    for(let i=0;i<5;i++){
      let q=i*TAU/5+t*3.5;
      ribbon(c,x,y,q,r,.87,plum,3);
      ribbon(c,x,y,-q,r+10,-.46,lunar,1);
      stamp(c,coil,plum,...at(x,y,q,r),-q,.96);
    }
    motes(c,x,y,plum,t,77,19,-1);
  }
  const effects={sword:[storm,mint,.47],staff:[overload,volt,.34],fist:[flurry,ember,.23],arc:[orbit,plum,1.35]};
  paintUltimate=function(c,b){
    const style=effects[b.ultId];if(!style)return;
    const [fx,p,interval]=style,total=b.ultId==='fist'?1.5:1.35,t=max(0,total-b.ultTime);
    const pulse=clamp(1-b.ultPulse/interval,0,1);
    c.save();
    c.beginPath();c.rect(0,24,BW,BH-24);c.clip();
    c.globalAlpha*=min(1,b.ultTime*8);
    fx(c,b,b.x,b.y-8,t,pulse);
    c.restore();
    if(!b.boss&&b.wave!==5){
      c.save(); c.font='bold 10px monospace';c.textAlign='center';
      let title=L(...ultNames[b.ultId]),w=Math.ceil(c.measureText(title).width/2)+11;
      let mid=BW/2;
      box(c,mid-w,3,w*2,16,'#11172d');box(c,mid-w,18,w*2,1,p[1]);
      let edge=round(w*clamp(b.ultTime/total,0,1));
      box(c,mid-edge,18,edge*2,1,p[3]);
      for(let dir of [-1,1])glint(c,mid+dir*w,10,4,p);
      c.fillStyle=p[3];c.fillText(title,mid,14);c.restore();
    }
  };
  const basicArc=paintReturningArc;
  paintReturningArc=function(c,p,t){
    if(!p.ultimate)return basicArc(c,p,t);
    const pal=p.back?lunar:plum,q=p.age*8*(p.back?-1:1);
    c.save();c.beginPath();c.rect(0,24,BW,BH-24);c.clip();
    for(let i=1;i<p.trail.length;i++){
      let a=p.trail[i-1],b=p.trail[i],u=i/p.trail.length;
      let from=[a.x,a.y],to=[b.x,b.y];
      streak(c,from,to,pal[1],1+floor(u*6));streak(c,from,to,pal[3],1+floor(u*2));
      if(i%4===2)glint(c,a.x+sin(i+q)*4,a.y+cos(i+q)*4,2,pal);
    }
    stamp(c,wing,pal,p.x,p.y,q,1.58);
    glint(c,...at(p.x,p.y,q-PI/2,11),3,pal);
    c.restore();
  };
})();

;
/* QuackOS. The assembly and dependency rules stay with the main arcade. */
(()=>{
  const originalPanel=pcDraw, limit=7, dark='#211d37', cream='#fff1c6', cyan='#73f9dd', coral='#ff765d';
  const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  const rubber=['......kkkkk...','.....kyyyyyk..','....kywwyykyk.','....kyyyyyyykk','....kyyyyyykoo','kk...kyyyyykk.','kykkkyyyyyyk..','kyyyyyyyyyyk..','kyyYyyYyyyyk..','.kYYYYYYYYk...','..kkkkkkkk....'];
  const pal={k:dark,y:'#ffda47',Y:'#ed9430',w:'#fff9c7',o:'#f97238'};
  const messages=[
    ['Tap the tower to throw.','點主機，擲橡皮鴨。'],
    ['A hairline crack. The duck is fine.','機箱裂了條縫。鴨子毫髮無傷。'],
    ['One fan has left the building.','一把風扇飛走了。'],
    ['QuackOS has stopped responding.','QuackOS 已停止回應。'],
    ['The graphics card just retired.','顯示卡提早退休了。'],
    ['Down to the last few screws.','只剩幾顆螺絲在苦苦支撐。'],
    ['One more duck should do it.','再來一鴨，就大功告成。'],
    ['Seven ducks. Zero working computers.','七次命中。能用的電腦，零部。']
  ];
  function init(p){
    Object.assign(p,{hits:0,volleys:[],cracks:[],lastAt:-1e4,launchAt:-1e4});
  }
  function launch(ev){
    const p=arcade.pc;
    if(!p.boot||p.hits+p.volleys.length>=limit)return;
    soundInit();
    const i=p.hits+p.volleys.length;
    let [x,y]=[[178,62],[244,62],[147,93],[200,113],[237,104],[135,117],[185,111]][i];
    if(ev?.currentTarget?.id==='pixel-pc'&&ev.detail){
      const rect=ev.currentTarget.getBoundingClientRect();
      x=clamp(Math.round(320*(ev.clientX-rect.left)/rect.width),120,249);
      y=clamp(Math.round(180*(ev.clientY-rect.top)/rect.height),31+i*4,129);
    }
    const start=Math.max(performance.now(),p.launchAt+170);
    p.launchAt=start;
    p.volleys.push({x,y,start,impact:start+(motion?.matches?70:255)});
    tone(330+i*45,.115,'triangle',.28,1120,sfxBus,.012);
  }
  function hit(p,q){
    p.hits++;p.lastAt=q.impact;p.cracks.push(q);
    tone(145,.15,'triangle',.7,28);
    tone(225+p.hits*18,.09,'sawtooth',.15,63);
    tone(950,.06,'square',.1,580,sfxBus,.04);
    if(p.hits===limit)[494,370,293,147,294].forEach((f,i)=>tone(f,.23,'square',.13,f*.81,sfxBus,i*.1));
    if(p.hits===limit)pcDraw();
    else status(p);
  }
  function status(p){
    const n=p.hits;
    const el=document.querySelector('#pc-condition');
    if(!el)return;
    el.textContent=L(...messages[n]);
    document.querySelector('#pc-count').textContent=limit-n+'/'+limit;
    document.querySelectorAll('#pc-meter i').forEach((s,i)=>s.classList.toggle('spent',i>=limit-n));
    ticker('pc',n===limit?L('SYSTEM OFFLINE / DUCK WINS','系統離線 / 小鴨勝利'):n?L('QUACKOS / '+n+' HITS','QUACKOS / 命中 '+n+' 次'):'QUACKOS / ONLINE');
  }
  function key(ev){
    if(ev.repeat||ev.altKey||ev.ctrlKey||ev.metaKey)return;
    const p=arcade.pc;
    if(ev.key===' '||ev.key==='Enter'){
      ev.preventDefault();ev.stopPropagation();
      if(p.boot)launch();
      else if(p.installed.length===parts.length)pcBoot();
      else if(p.selected)pcInstall();
    } else if(!p.boot&&/^[1-7]$/.test(ev.key)){
      const id=parts[Number(ev.key)-1][0];
      if(!p.installed.includes(id))pcSelect(id);
    }
  }
  const installPart=pcInstall, powerOn=pcBoot;
  pcInstall=function(){
    const p=arcade.pc;
    if(p.boot||!p.selected)return;
    const count=p.installed.length;
    installPart();
    soundInit();
    if(count<p.installed.length){
      tone(270,.075,'square',.14,420);
      tone(520,.08,'triangle',.29,950,sfxBus,.04);
    }else tone(180,.15,'triangle',.27,75);
  };
  pcBoot=function(){
    const p=arcade.pc;
    if(p.boot)return;
    powerOn();
    soundInit();
    if(p.boot){
      document.querySelector('#pixel-pc')?.focus({preventScroll:true});
      [262,392,523,659].forEach((f,i)=>tone(f,.22,'triangle',.35,f,sfxBus,i*.095));
    }else tone(180,.15,'triangle',.27,75);
  };
  pcDraw=function(){
    const p=arcade.pc, cv=document.querySelector('#pixel-pc');
    if(!cv)return;
    if(!p.volleys)init(p);
    const done=p.hits===limit;
    const previouslyFocused=document.activeElement?.id;
    cv.onclick=done?null:ev=>{cv.focus({preventScroll:true});
      if(!p.boot&&!p.selected&&p.installed.length!==parts.length)return;
      if(p.boot)launch(ev);else if(p.installed.length===parts.length)pcBoot();else pcInstall()};
    cv.onkeydown=key;
    cv.tabIndex=done?-1:0;
    cv.classList.toggle('pc-action',!!(p.boot||p.selected||p.installed.length===parts.length)&&!done);
    cv.setAttribute('role',done?'img':'button');
    cv.setAttribute('aria-label',done?L('A pile of computer parts','一堆電腦零件'):p.boot?L('Throw a rubber duck at the PC','向主機擲橡皮鴨'):L('Workshop. Press 1–7 to select, Enter to install or boot.','工作室。按 1–7 選擇零件，按 Enter 安裝或開機。'));
    if(!p.boot){
      originalPanel();
      ticker('pc',p.installed.length===7?L('Enter  /  Power on','Enter 開機'):L('1–7  Pick   /   Enter  Install','1–7 選零件 · Enter 安裝'));
      return;
    }
    panel('pc',`<div class="pc-damage">
      <div class="pc-readout"><span>${L('CASE INTEGRITY','機箱耐久度')}</span><b id="pc-count"></b></div>
      <div id="pc-meter" aria-hidden="true">${'<i></i>'.repeat(limit)}</div>
      <h4>${done?L('Duck wins!','小鴨勝利！'):L('Duck smash','橡皮鴨出擊')}</h4>
      <p id="pc-condition" class="arc-status" role="status"></p>
      ${done?'':`<p class="pc-hint">${L('Click / Space','點擊 / 空白鍵')}</p>`}
      <div class="arc-actions"><button type="button" id="pc-throw" class="arc-btn primary">${done?L('Repair & retry','修好再砸'):L('Throw duck','擲橡皮鴨')}</button>${btn('pcReset()','Rebuild','重新裝機')}</div></div>`);
    const throwButton=document.querySelector('#pc-throw');
    throwButton.onclick=done?()=>{
      // Leave time for the falling parts to settle before accepting another throw.
      if(performance.now()-p.lastAt<600)return;
      init(p);tone(330,.15,'triangle',.4,660);pcDraw()}:()=>launch();
    status(p);
    if(previouslyFocused==='pc-throw'||(done&&previouslyFocused==='pixel-pc'))throwButton.focus({preventScroll:true});
  };
  let workshop;
  function backdrop(c){
    const b=(...args)=>box(c,...args);
    b(0,0,320,180,'#554666');
    for(let x=0;x<320;x+=12){b(x,0,1,143,'#493951');b(x+1,0,1,143,'#5f506f')}
    b(0,0,320,7,'#362e4c'); b(0,7,320,2,'#775c79');
    // A sunset skyline through the workshop window.
    b(7,15,85,72,dark);b(10,18,79,66,'#ac7da2');
    ['#ce83a1','#f39991','#ffb481','#ffcf8e'].forEach((col,i)=>b(10,27+i*11,79,12,col));
    b(28,36,17,21,'#ffdfa2');b(26,39,21,15,'#ffdfa2');b(29,41,31,2,'#ffe6bd');b(55,32,22,2,'#ffc2a3');
    for(let i=0;i<12;i++){
      let x=10+i*6,y=66-(i*29%21);
      b(x,y,7,83-y,'#795b84');b(x+1,y-2,4,2,'#795b84');
      for(let j=0;j<3;j++)b(x+2,y+3+j*4,2,2,'#e9a683');
      b(x,y+12,9,72-y,'#4b436b');
    }
    b(48,18,3,66,dark);b(9,52,81,3,dark);b(4,83,92,6,dark);b(4,83,92,2,'#bb8c85');
    // Books, planter and a shelf of tools.
    for(let i=0;i<4;i++){let y=69-(i*7%9);b(12+i*6,y,5,83-y,['#c35f61','#5ab49f','#c59c5b','#8b82a5'][i]);b(13+i*6,y+3,3,1,cream)}
    b(67,69,16,14,dark);b(69,70,12,11,'#bf655d');b(65,68,20,4,'#f5926e');
    for(let i=0;i<5;i++){let x=63+5*i,y=[61,55,49,55,60][i];b(x,y,5,6,'#3e896c');b(x+1,y+1,3,3,'#90d582');b(66+i*4,y+5,3,68-y-5,'#487e73')}
    b(267,14,53,58,dark);b(269,16,51,54,'#74607c');
    for(let x=273;x<320;x+=5)for(let y=20;y<69;y+=6)b(x,y,2,2,'#554763');
    for(let i=0;i<4;i++){let x=276+i*11,y=25+i%2*9;b(x,y,3,23,dark);b(x-1,y,5,13,['#e1955b','#64cbb4','#ec7566','#a299c6'][i]);b(x+1,y+13,1,9,'#c3bdc8')}
    b(265,68,55,5,dark); b(265,68,55,2,'#c08778');
    b(0,118,320,62,'#975d58'); b(0,119,320,2,'#e59669');
    for(let i=0;i<4;i++){b(0,132+i*13,320,2,'#754554');b(0,134+i*13,320,1,'#c47a63')}
    for(let i=0;i<45;i++)b((i*71)%320,122+(i*19)%51,4+i%12,1,'#b87463');
    b(79,145,189,23,'#503a4d');b(82,147,183,18,'#466169');
    for(let j=0;j<8;j++){b(91+j*22,149,1,15,'#587374');b(90+j*22,162,4,1,'#7c9791')}
    b(15,164,47,4,dark);b(13,163,23,6,'#ef954b');b(16,164,18,1,'#ffd789');b(38,164,22,2,'#c9bbaf');
    for(let i=0;i<3;i++){b(279+i*11,152-i%2*4,5,6,dark);b(280+i*11,153-i%2*4,3,2,'#b8b5bd')}
  }
  function fan(c,x,y,r,t,on,col){
    const b=(...args)=>box(c,...args);
    b(x-r-1,y-r+3,r*2+3,r*2-5,dark);b(x-r+3,y-r-1,r*2-5,2*r+3,dark);
    for(let j=0;j<20;j++){
      let a=j*Math.PI/10;
      b(x+r*Math.cos(a)-1,y+r*Math.sin(a)-1,3,3,on?(j<10?col:'#9d89ff'):'#788199');
    }
    for(let j=0;j<5;j++){
      let a=j*1.2566+(on?t/115:0);
      for(let k=3;k<r-2;k+=2)b(x+k*Math.cos(a+k*.04)-1,y+k*Math.sin(a+k*.04)-1,3,3,on?'#78bfc4':'#4c526a');
    }
    b(x-2,y-2,5,5,on?cream:'#a39db3');
  }
  function tower(c,p,t){
    const b=(...args)=>box(c,...args), has=id=>p.installed.includes(id), n=p.hits;
    let on=p.boot&&n<5&&(n<3||t%200>80);
    b(93,142,172,16,dark);
    b(99,12,161,137,dark);b(102,15,155,131,'#877c99');b(105,18,149,125,'#43405f');
    b(110,23,114,115,dark);b(113,26,108,109,'#302d4a');
    b(228,20,23,119,dark);b(233,22,13,2,on?cyan:'#675879');
    for(let j=0;j<3;j++)if(n<2+j*2)fan(c,239,43+j*34,10,t,on,[cyan,'#ff9ccd','#f9db79'][j]);
    for(let i=0;i<6;i++)b(231+i*3,130,1,6,'#75618c');
    if(has('board')){
      b(117,30,100,87,'#32545c');b(121,34,92,78,'#3c7875');
      for(let i=0;i<8;i++){b(124+i*11,37,1,68,'#719485');b(124,38+i*9,85,1,'#719485');b(125+i*11,37+i%2*8,4,4,'#dbb272')}
      b(128,39,40,39,dark);b(130,41,36,35,'#72818c');b(133,44,30,29,'#4a4967');
      for(let i=0;i<4;i++)b(178+i*9,40,6,45,dark);
    }
    if(has('cpu')){b(134,45,28,28,'#e4c882');b(136,47,24,24,'#c5d1d3');b(140,51,16,16,'#9eaec0')}
    if(has('ram'))for(let j=0;j<2;j++){let x=178+18*j;b(x,40,6,45,'#ed9050');b(x+1,42,4,41,on?cyan:'#ead578');for(let i=0;i<6;i++)b(x+1,45+i*6,4,4,dark)}
    if(has('cooler')&&n<5)fan(c,148,58,17,t,on,cyan);
    if(has('ssd')){b(126,82,45,8,dark);b(129,84,11,4,'#cecab1');b(143,84,15,4,'#59587c');b(165,84,4,4,'#ffa875')}
    if(has('gpu')&&n<4){b(116,92,105,26,dark);b(118,94,101,22,'#565473');for(let j=0;j<3;j++)fan(c,132+j*28,105,8,t,on,'#f7ae88');b(201,99,15,3,on?cyan:'#9394ab');b(201,104,10,2,'#ada5b0')}
    if(has('psu')){b(115,121,102,13,'#70657c');b(119,123,16,9,dark);b(123,125,7,4,on?cyan:'#bda2a6');for(let i=0;i<11;i++)b(148+i*6,124,3,7,dark)}
    if(n<4){b(109,15,95,2,on?cyan:'#dfd6d6');b(102,16,2,121,'#b8a9bb')}
    if(p.boot)for(let i=0;i<7;i++)b(117+i*14,141,10,2,i<limit-n?(n<3?cyan:coral):dark);
    for(let i=0;i<p.cracks.length;i++){
      const q=p.cracks[i];
      for(let j=0;j<5;j++){
        let a=j*1.2566+i;
        for(let k=0;k<12+i*3;k++){
          let x=q.x+k*Math.cos(a)+Math.floor(k/5)%2*3,y=q.y+k*Math.sin(a);
          if(x<99||x>258||y<13||y>147)break;
          b(x,y,3,3,dark);b(x,y,1,1,'#d9e6f5');
        }
      }
    }
  }
  function rubble(c,p,t,dt){
    const b=(...args)=>box(c,...args), f=clamp(dt/480,0,1);
    b(95,140,158,13,dark);b(97,141,150,6,'#66587e');
    for(let i=0;i<23;i++){
      let x=102+i*33%140,y=129-i*23%22;
      let arc=4*f*(1-f);
      let px=x+(x-170)*arc*.85,py=y-(1-f)*((i*73)%67)-arc*(30+i*37%59);
      b(px,py,13+i%4*3,9,dark);b(px+1,py+1,10+i%4*3,5,['#73939c','#47696a','#c0aea9','#6a5d7f'][i%4]);
      b(px+2,py+2,3,3,'#393653');
    }
    fan(c,122,139,10,t,false,cyan);fan(c,226,133,8,t,false,cyan);
    if(f===1){
      for(let i=0;i<4;i++) {let y=(t/35+i*13)%45;b(158+Math.sin(t/340+i)*4,109-y,4+y*.17,6,'#c7bbd3aa')}
      sprite(c,172,85+Math.sin(t/230),rubber,pal,2);
      b(181,77,15,7,'#f6a345');
      for(let i=0;i<3;i++)b(181+i*6,74,3,7,'#ffe98c');
    }
  }
  pcArt=function(c,t){
    const p=arcade.pc;if(!p.volleys)init(p);
    while(p.volleys.length&&p.volleys[0].impact<=t)hit(p,p.volleys.shift());
    if(!workshop){workshop=document.createElement('canvas');workshop.width=320;workshop.height=180;backdrop(workshop.getContext('2d'))}
    c.drawImage(workshop,0,0);
    const b=(...args)=>box(c,...args),n=p.hits,done=n===limit,dt=motion?.matches?1100:t-p.lastAt;
    const latest=p.cracks[n-1],glitch=n>2&&t%240<120;
    b(264,83,53,39,dark);b(267,86,47,32,'#857591');b(269,88,43,28,p.boot&&!done?(n>2?'#713452':'#21626a'):'#33304d');
    b(287,122,7,12,dark);b(274,132,33,4,dark);
    if(p.boot&&!done){
      if(n<3)sprite(c,277,91,rubber,pal,2);
      else for(let i=0;i<6;i++)b(271+((i*11+(glitch?13:0))%12),91+i*4,10+(i*5)%20,2,i%2?coral:'#f3bf9d');
    }
    if(done)rubble(c,p,t,dt);
    else{
      c.save();
      if(dt<155)c.translate(Math.round(Math.sin(dt/10)*4*(1-dt/155)),Math.round(-3*(1-dt/155)));
      if(n>3){c.translate(176,148);c.rotate((n-3)*.027);c.scale(1,1-.051*(n-3));c.translate(-176,-148)}
      tower(c,p,t);c.restore();
    }
    const launchTime=p.volleys.find(v=>v.start<=t);
    b(21,145,57,5,'#55364d');
    duck(c,21-(launchTime?4:0),104-(launchTime?3:0),t,'pc');
    if(p.boot&&!done&&!launchTime)sprite(c,66,124+Math.sin(t/260),rubber,pal,1);
    for(let q of p.volleys){
      let a=(t-q.start)/(q.impact-q.start);if(a<0||motion?.matches)continue;
      let x=68+(q.x-68)*a,y=127+(q.y-127)*a-4*a*(1-a)*Math.min(47,q.y*.6);
      for(let i=1;i<4;i++)b(x-i*7,y+3-i*3,6,2,'#ffd67a');
      c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a*5.9);sprite(c,-14,-11,rubber,pal,2);c.restore();
    }
    if(latest&&dt<520){
      let a=dt/520;
      for(let i=0;i<(done?40:15);i++){
        const ang=2.4*i,r=5+a*(25+(i*23)%64);
        b(latest.x+Math.cos(ang)*r,latest.y+Math.sin(ang)*r+65*a*a,2+i%4,2+i%3,[cream,'#f89857',cyan,'#aab5cb'][i%4]);
      }
      if(dt<130){b(latest.x-15,latest.y-2,31,4,cream);b(latest.x-2,latest.y-15,4,30,cream)}
      sprite(c,latest.x-12-40*a,latest.y-20-95*a+160*a*a,rubber,pal,2,true);
    }
  };
})();

;
/* Little watersheds. The shoreline tables drive both collision and artwork.
   All terrain is painted once per change of time, weather or destination. */
const pondShores=[0,1,2].map(z=>{
  const W=(i,k,a)=>Math.sin(i/k+a);
  const left=[],right=[],toe=[],rim=[];
  for(let y=0;y<180;y++){
    left[y]=Math.max(21,Math.floor(26+6*W(y,17,z*2)+3*W(y,7,z)+1.5*W(y,2.6,0)+Math.max(0,57-y)+Math.max(0,y-117)*.86));
    right[y]=319-Math.max(21,Math.floor(26+6*W(y,14,z*3)+3*W(y,9,z)+1.5*W(y,3.5,1)+Math.max(0,57-y)+Math.max(0,y-119)*.86));
  }
  for(let x=0;x<320;x++){
    toe[x]=Math.min(158,Math.round(152+4*W(x,22,z)+2*W(x,9,z*2)+W(x,4,z)+Math.min(0,x-73,246-x)*.45));
    rim[x]=Math.round(43+1.4*W(x,19,z)+W(x,6,z)+Math.max(0,60-x,x-259)*.08);
  }
  // Keep the uppermost shore connected even at single-pixel steps.
  for(let y=49;y>=40;y--){left[y]=Math.min(left[y],left[y+1]);right[y]=Math.max(right[y],right[y+1])}
  return {left,right,toe,rim};
});
function pondTerrain(x,y,z){
  x=Math.floor(x);y=Math.floor(y);
  if(x<0||x>=320||y<0||y>=180)return 'sky';
  let {left,right,toe,rim}=pondShores[z];
  if(y<rim[x])return 'sky';
  if(x>=147&&x<=173&&y>=111&&y<=160)return 'pier';
  return x<=left[y]||x>=right[y]||y>=toe[x]?'grass':'water';
}
let pondScenery;
function pondMakeScenery(zone,period,weather){
 const bg=document.createElement('canvas');bg.width=320;bg.height=180;
 const c=bg.getContext('2d');c.imageSmoothingEnabled=false;
 const B=(x,y,w,h,col)=>box(c,x,y,w,h,col);
 const ledge=(x,y,r,h,col)=>{B(x-r,y-h+1,r*2+1,h*2-1,col);B(x-r+2,y-h,r*2-3,2*h+1,col)};
 let seed=0xadc512+zone*124;
 const R=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const {left,right,rim,toe}=pondShores[zone],night=period===3,dawn=period===0,dusk=period===2;
 const sky=[
 ['#72aebf','#99cfcc','#ffe3b1','#ffbf99','#fff4ba','#839eae','#708e91','#425f68'],
 ['#4eaed4','#81cde2','#b5e9e8','#f7f1cf','#fffac4','#70aabb','#4d8c98','#335e71'],
 ['#625997','#bf7099','#fc9469','#ffc87e','#fff1a6','#926286','#724d78','#473d66'],
 ['#10204d','#1e376c','#455391','#977eac','#fff8c6','#374775','#25335f','#1a2149']
 ][period];
 let water=[
 ['#197997','#2796aa','#33abb6','#4cc4bd','#8ee1c2','#cdf8d6'],
 ['#1b686e','#278789','#45a193','#74bb9b','#abd478','#dfefd2'],
 ['#2b568d','#2e74ac','#528ecd','#62b5d6','#80d2e3','#c5eee9']
 ][zone];
 if(night)water=[['#142f57','#1a456a','#246180','#3d8795','#63b4ac','#83d0c4'],['#102c48','#16455b','#205c69','#377577','#60a68e','#a3dfba'],['#151d4d','#222e63','#314785','#4261ae','#708dc9','#aac1ec']][zone];
 else if(dusk)water=[['#484576','#765889','#9d6b97','#bf8297','#f5a286','#ffdfa2'],['#373a65','#5c5780','#8e7284','#b08c80','#d8a478','#ffdc95'],['#3a396d','#554b89','#7863a4','#a57db3','#e496aa','#fed5b6']][zone];
 const grass=[['#205341','#35744e','#549c51','#8dbc59','#b4d562','#dfed91'],['#314736','#52643b','#778944','#a7af52','#d5c560','#f7dc8c'],['#1d4546','#2a655b','#399175','#72b88b','#92cd9b','#d9e6c1']][zone];
 const bark='#573f3a',ink='#352c3b',sand=zone===2?'#acbda6':'#e6bd7c';
 const sx=[227,185,115][zone],sy=night?12:dusk?(zone===2?17:20):dawn?19:11;
 // Layered horizons, cut-paper clouds and a pixel sun or crescent.
 for(let i=0;i<4;i++)B(0,[0,9,18,26][i],320,20,sky[i]);
 function disk(x,y,r,col){for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i));B(x-w,y+i,2*w+1,1,col)}}
 if(night)for(let i=0;i<78;i++){let x=R(320),y=R(23);B(x,y,1,1,i%4?'#96aede':sky[4]);if(!(i%17)){B(x-1,y,3,1,sky[4]);B(x,y-1,1,3,sky[4])}}
 if(weather!==2){c.globalAlpha=.13;disk(sx,sy,14,sky[4]);disk(sx,sy,11,sky[4]);c.globalAlpha=1;disk(sx,sy,8,sky[4]);if(night)disk(sx-3,sy-3,7,sky[1])}
 for(let i=0;i<(weather===1||weather===2?19:8);i++){
   let x=R(350)-20,y=4+R(18);if(Math.abs(x-sx)<29&&weather===0)continue;
   let cloud=night?'#6972a8':dusk?'#ffbb9d':'#fffae6';
   c.globalAlpha=night?.35:.8;
   B(x-7,y,24+R(22),1,cloud);B(x,y-2,18+R(9),2,cloud);B(x+4,y-4,11,2,cloud);B(x+7,y-5,5,1,cloud);B(x+24,y-1,8,1,cloud);
   c.globalAlpha=1;
 }
 for(let layer=0;layer<2;layer++){
   for(let x=0;x<320;x++){
     let i=x+layer*35+zone*27,h=zone===2?Math.max(10,34-Math.abs(x-(205+layer*19))*.56,26-Math.abs(x-47)*.46,23-Math.abs(x-157)*.56):12;
     let y=Math.floor(34+4*layer-h*(.7+.22*Math.sin(i/22))+(zone===2?-4:2)+2*Math.sin(i/7)+R(2));
     B(x,y,1,43-y,sky[5+layer]);
     if(zone===2&&y<14)B(x,y,1,Math.max(1,(14-y)*.63+R(4)),night?'#7e9bc0':dusk?'#f8b69b':'#f7f3eb');
   }
 }
 function fir(x,y,h,dark,light){
   B(x-1,y-4,2,5,ink);
   for(let j=0;j<3;j++){
     let k=Math.round(h*(.32+j*.055)),w=1+j+Math.floor(h/11);
     for(let a=0;a<k;a++){let r=Math.round(a*w/k);B(x-r,y-h+Math.round(h*.23*j)+a,r*2+1,1,dark);if(r>0)B(x-r,y-h+Math.round(h*.23*j)+a,r,1,light)}
   }
 }
 for(let i=0;i<126;i++){
   let x=R(320),y=rim[x]-1;
   if(zone===2)fir(x,y,7+R(12),sky[7],sky[6]);
   else{let r=3+R(6);ledge(x,y-3,r,r,sky[7]);ledge(x-1,y-6,r-1,r-3,sky[6])}
 }
 for(let x=0;x<320;x++){B(x,rim[x]-5,1,6,sky[7]);B(x,rim[x]-2-R(2),1,2,night?sky[6]:grass[2]);B(x,rim[x]-1,1,2,night?sky[6]:'#8d7459')}
 const lamps=[];
 function home(x,y,wide){
   let roof=zone===2?'#507076':'#b94939',w=wide?23:14;
   B(x,y-9,w,10,ink);B(x+1,y-8,w-2,8,'#d89958');B(x+w-6,y-8,5,8,'#9c5843');
   B(x+w-7,y-18,3,9,bark);B(x+w-8,y-18,5,2,ink);
   for(let j=0;j<8;j++){let a=j+2;B(x-3+a,y-8-j,w+6-a*2,1,j===0?ink:roof);if(j>0)B(x-3+a,y-8-j,2,1,zone===2?'#abbfba':'#f38e50')}
   B(x+4,y-5,3,6,bark);
   for(let i=9;i<w-1;i+=6){B(x+i-1,y-6,5,5,bark);lamps.push([x+i,y-5,3,3])}
 }
 if(zone===0){
   home(89,39,true);home(261,40,false);
   for(let j=0;j<21;j++){let a=Math.floor(j/6);B(63+a,40-j,16-a*2,1,bark);B(64+a,40-j,12-a*2,1,'#fae5ae');B(74-a,40-j,3,1,'#c39776')}
   for(let k=0;k<8;k++){B(61+k,21-k,20-k*2,1,k?'#bd4934':ink);B(61+k,21-k,3,1,'#fa9855')}
   B(68,33,5,8,ink);lamps.push([70,34,1,3]);
 }else if(zone===1){
   for(let x=-28;x<=28;x++){let j=Math.floor(x*x/89);B(105+x,34+j,1,4,ink);B(105+x,34+j,1,1,'#f3bc69');B(105+x,30+j,1,1,'#c84f37');if(!(x%5))B(105+x,30+j,1,6,'#ab4a32');if(Math.abs(x)>19)B(105+x,36+j,1,7,bark)}
   B(222,25,27,14,bark);B(225,26,21,11,'#cc7842');
   for(let j=0;j<3;j++){let q=18-4*j;for(let k=0;k<6;k++){let w=q-k*2;B(235-w,26-j*6-k,2*w+1,1,k?'#47726d':ink);if(!k){B(234-w,24-j*6,3,2,ink);B(234+w,24-j*6,3,2,ink)}}}
   B(235,5,1,5,bark);B(234,6,3,1,'#ffcc66');for(let j=0;j<4;j++)lamps.push([227+j*5,29,3,5]);
 }else{
   home(242,39,true);home(221,39,false);
   B(186,29,8,13,ink);B(188,30,4,11,'#938985');B(184,28,12,2,ink);B(186,21,8,7,bark);lamps.push([187,23,6,4]);
   for(let k=0;k<5;k++)B(184+k,21-k,12-2*k,1,'#b65341');
 }
 // Bathymetric bands follow the same irregular banks as navigation.
 for(let x=0;x<320;x++){
   for(let y=rim[x];y<180;y++){
     const d=Math.min(x-left[y],right[y]-x,toe[x]-y,y-rim[x]+6);
     if(d<=0)continue;
     let b=d+Math.sin(x*.12+y*.04)*1.5+Math.sin(y*.24+x*.17);
     const j=b<2?4:b<7?3:b<15?2:b<26?1:0;
     B(x,y,1,1,water[j]);
   }
 }
 c.globalAlpha=.24;
 for(let y=0;y<24;y++){const w=294-y*2;let k=Math.round(2*Math.sin(y*1.5));c.drawImage(bg,13+y,41-y, w,1,13+y+k,45+y,w,1)}
 c.globalAlpha=1;
 for(let i=0;i<420;i++){
   let x=19+R(283),y=46+R(109);if(pondTerrain(x,y,zone)!=='water')continue;
   c.globalAlpha=.12+R(2)*.08;B(x,y,1+R(10),1,water[R(6)]);c.globalAlpha=1;
 }
 function tuft(x,y){
   B(x-2,y,5,1,grass[1]);B(x,y-3,1,4,grass[3]);B(x-2,y-2,1,2,grass[4]);B(x+2,y-1,1,2,grass[4]);
 }
 for(let y=40;y<180;y++)for(let x=0;x<320;x++){
    const a=Math.max(left[y]-x,x-right[y],y-toe[x]);
    if(y<rim[x]||a<0)continue;
    const path=Math.abs(y-(168+Math.sin(x/31)*3+Math.cos(x/9)*1.5))<(3+R(3))||(y>=150&&Math.abs(x-160)<10+R(3));
    let color=a<1?grass[0]:a<3?bark:a<5?'#b88759':a<6+R(3)||path?sand:grass[3];
    if(a>8&&!path&&R(22)<3)color=grass[R(2)+3];
    if((path||color===sand)&&R(20)===0)color='#bf955d';
    B(x,y,1,1,color);
 }
 for(let i=0;i<480;i++){
   let x=R(320),y=50+R(130),a=Math.max(left[y]-x,x-right[y],y-toe[x]);
   if(a<9||Math.abs(x-160)<16||Math.abs(y-(168+Math.sin(x/31)*3+Math.cos(x/9)*1.5))<5)continue;
   if(!(i%7))tuft(x,y);
   else if(!(i%5)){B(x,y,1,3,grass[1]);B(x-1,y-1,3,2,['#fff9d4','#fa9371','#ec6782','#fbcc4b'][R(4)]);B(x,y-2,1,2,'#ffe691')}
   else B(x,y,2,1,grass[2+R(4)]);
 }
 // Lily pads, flowering rushes, boulders and little coves.
 for(let i=0;i<(zone===1?66:27);i++){
   let y=55+R(76),dir=i%2?1:-1,x=(dir===1?left[y]:right[y])+dir*(4+R(zone===1?27:17));
   if(pondTerrain(x,y,zone)!=='water')continue;
   B(x-4,y+1,8,2,water[1]);B(x-3,y-1,7,3,grass[1]);B(x-4,y-1,8,2,grass[3]);B(x-2,y-2,4,1,grass[4]);B(x+1,y,3,1,water[2]);
   if((i+Math.floor(i/3))%5===0&&zone!==2){B(x-2,y-3,5,2,'#e7778a');B(x-1,y-4,3,2,'#ffe7d1');B(x,y-3,1,1,'#faab42')}
 }
 for(let i=0;i<20;i++){
   let x=R(126)+(i%2?190:0),y=toe[x]+4;
   if(y<139)continue;
   if(zone!==2&&i%3){for(let j=-4;j<=4;j+=2){let h=4+R(zone===1?12:6);B(x+j,y-h,1,h,grass[1]);B(x+j-1,y-h,1,h,grass[4]);if(!(j%4))B(x+j-1,y-h-3,2,5,'#86452f')}}
   else {ledge(x,y,4,2,'#525e5a');ledge(x-1,y-1,3,2,'#899489');B(x-2,y-3,4,1,'#ced2b3')}
 }
 function tree(x,y,s){
   ledge(x,y,12,2,grass[1]);B(x-3,y-s,6,s,bark);B(x-2,y-s,2,s,'#986641');B(x-5,y-3,10,3,bark);
   if(zone===2){fir(x,y,s+17,grass[0],grass[1]);fir(x-1,y-8,s+10,grass[1],grass[2]);return}
   for(let j=0;j<12;j++){let a=Math.round(Math.sin(j*2.4)*s*.58),h=y-s-R(12),r=6+R(7);ledge(x+a,h,r,r-2,grass[0]);ledge(x+a,h-3,r-1,r-3,grass[1]);ledge(x+a-1,h-6,r-2,r-4,grass[2]);ledge(x+a-3,h-8,r-4,2,grass[3]);if(zone===1)for(let k=0;k<4;k++)B(x+a+k*2,h,1,6+R(12),grass[2+k%2]);else if(!(j%3))B(x+a+2,h-4,3,3,'#f27c44')}
 }
 for(let x of [4,315]){tree(x,53,21);tree(x===4?26:295,48,15);tree(x,113,17);tree(x,159,20)}
 tree(39,185,15);tree(286,186,14);
 const rail='#643f39';
 for(let x of [147,171])B(x,112,4,49,rail);
 B(144,112,33,48,rail);
 for(let j=0;j<10;j++){
   let y=111+j*5,x=145+R(2);
   B(x,y,30,4,j%3?'#bc7750':'#cb8656');B(x,y,30,1,'#f3be76');B(x+1,y+1,2,3,'#935d48');B(x+27,y+1,2,3,'#935d48');
   B(x+4+R(11),y+2,4+R(6),1,'#995940');
 }
 for(let x of [145,175])for(let y of [113,137,157]){
   B(x-2,y-8,5,10,rail);B(x-1,y-8,2,9,'#a9754b');B(x-3,y-8,7,3,'#e9b273');B(x-2,y-7,4,1,'#926148');
   if(y===113||y===157){B(x-2,y-15,5,7,ink);B(x-3,y-15,7,2,rail);B(x-1,y-17,3,2,rail);lamps.push([x-1,y-13,3,4])}
 }
 if(dawn||dusk||night){c.globalAlpha=night?.42:dusk?.17:.10;B(0,0,320,180,night?'#141444':dusk?'#993659':'#ffe6a5');c.globalAlpha=1}
 if(weather!==0){c.globalAlpha=[0,.19,.34,.21][weather];B(0,0,320,180,weather===3?'#d4e6da':'#354564');c.globalAlpha=1}
 for(let [x,y,w,h] of lamps){
   if(night||dusk){c.globalAlpha=.10;for(let i=4;i<=12;i+=4)disk(x+1,y+1,i,'#ffac36');c.globalAlpha=1}
   B(x,y,w,h,night||dusk?'#ffd355':'#efac62');B(x,y,1,h,'#fff3b7');
 }
 return {bg,sx,water};
}
function pondBackdrop(c,t,zone,period,weather){
 const key=zone*16+period*4+weather;
 if(!pondScenery||pondScenery.key!==key)pondScenery={key,...pondMakeScenery(zone,period,weather)};
 const {bg,sx,water}=pondScenery;
 c.drawImage(bg,0,0);c.save();
 const B=(x,y,w,h,col)=>box(c,x,y,w,h,col),night=period===3;
 if(zone===0){
   for(let i=0;i<4;i++){
      let a=t/(weather===2?1050:2200)+Math.PI*i*.5,co=Math.cos(a),si=Math.sin(a);
      for(let j=1;j<=16;j++){
         let x=71+j*co,y=23+j*si;
         if(j>5){B(x-2*si,y+2*co,3,3,night?'#8a9ec3':'#f7ead3');B(x-3*si,y+3*co,1,1,'#c99265')}
         B(x,y,2,2,'#693d39');
      }
   }
   B(70,22,4,4,'#41293a');B(71,23,2,2,'#ffac53');
 }
 if(zone===2){
    for(let j=0;j<6;j++){
      let q=(j/6+t/4700)%1;c.globalAlpha=.46*(1-q);
      B(257+q*11+Math.sin(q*6)*2,21-19*q,3+3*q,2+q*2,'#c3d1d2')
    }
 }
 if(!night&&weather!==2){
   c.globalAlpha=.76;
   for(let i=0;i<3;i++){
     let x=(t*.009+71)%380-38-i*7,y=12+i*2+Math.sin(t/850+i),w=Math.sin(t/135+i)>0?1:-1;
     B(x,y,2,1,'#3c5363');B(x-2,y+w,2,1,'#3c5363');B(x+2,y+w,2,1,'#3c5363')
   }
 }
 if(weather!==2){
   for(let i=0;i<25;i++){
     let y=49+i*3.6,x=sx+Math.sin(i*46+t/900)*(3+i*.33),w=2+(i*29%10);
     if(pondTerrain(x,y,zone)!=='water')continue;
     c.globalAlpha=(.12+.095*Math.sin(i*59+t/370))*(weather===0?1:.45);
     B(x-w,y,w*2,1,night?'#c8daff':period===2?'#ffd265':'#fff2ba');
   }
 }
 for(let j=0;j<5;j++){
   let y=67+j*13+3*Math.sin(t/1300+j),x=160+98*Math.sin(t/(5300+j*100)+j*2.7),d=Math.cos(t/(5300+j*100)+j*2.7)>0?1:-1;
   if(pondTerrain(x,y,zone)!=='water'||(y>106&&Math.abs(x-160)<26))continue;
   c.globalAlpha=.25+.14*Math.sin(t/1800+j);
   B(x-4,y-1,8,3,'#0b263c');B(x-2,y-2,4,1,'#0b263c');B(x-d*6,y-2+Math.sin(t/130+j),3,4,'#0b263c')
 }
 for(let i=0;i<72;i++){
   let x=38+(i*73)%241+Math.sin(t/1300+i*16)*5,y=51+i*113%94;
   if(pondTerrain(x,y,zone)!=='water'||(y>104&&Math.abs(x-160)<27))continue;
   let spark=Math.sin(i*22+t/540);
   c.globalAlpha=.25+spark*.24;
   B(x,y,2+i%6,1,water[5]);
   if(i%5===0&&spark>.7){B(x+2,y-1,1,3,water[5]);B(x+3,y+1,1,1,water[5])}
 }
 c.restore();
}
/* PRISM / TIDELINES. This layer uses the arcade's existing, local fish save & sound bank. */
(function(){
'use strict';
const $=s=>document.querySelector(s), f=arcade.fish;
const originalGuide=fishGuide, originalCatch=fishCatch, originalReel=fishTick;
const periods=[['Morning','清晨'],['Day','白晝'],['Dusk','黃昏'],['Night','夜晚']];
const weatherNames=[['Clear','晴朗'],['Cloudy','多雲'],['Rain','下雨'],['Mist','薄霧']];
const landmarks=[[92,89],[222,77],[116,66],[205,112],[77,109],[244,95],[166,64],[120,114]];
const windows=['05:00–17:00','17:00–20:00','20:00–05:00'];
const m={x:160,y:130,face:1,walk:false,route:[],held:new Set(),last:0,offset:0,pad:0,
  tx:220,ty:86,hot:0,clock:null,float:0,bonus:false,castAt:null,delay:0,elapsed:0,paid:0};
const pad=n=>String(n).padStart(2,'0');
const busy=()=>['wait','bite','fight'].includes(f.phase);
function sky(){
 const now=new Date(Date.now()+m.offset), hour=now.getHours(), period=hour<5?3:hour<10?0:hour<17?1:hour<20?2:3;
 const serial=Math.floor(now.getTime()/3600000);
 const weather=[0,0,1,2,1,3,0,2,1,0,3][(serial*7+f.zone*4)%11];
 return {period,hour,weather,text:pad(hour)+':'+pad(now.getMinutes())};
}
const activeLegend=({period})=>period<2?0:period-1;
const onLand=(x,y)=>x>=5&&x<=315&&y>=19&&y<=176&&['pier','grass'].includes(pondTerrain(Math.round(x),Math.round(y),f.zone));
const onWater=(x,y)=>x>0&&x<320&&y>0&&y<180&&pondTerrain(Math.round(x),Math.round(y),f.zone)==='water';
const hotspot=()=>landmarks[m.hot];
const atSpot=(x,y)=>Math.hypot(x-hotspot()[0],y-hotspot()[1])<=14;
function retarget(){
 m.hot=(m.hot+1+Math.floor(Math.random()*(landmarks.length-1)))%landmarks.length;
 [m.tx,m.ty]=hotspot();
}
function moveTo(x,y){
 // Flood-fill on a 2-pixel grid to get around both bends of the shore.
 const ax=clamp(Math.round(m.x/2),3,157),ay=clamp(Math.round(m.y/2),10,88);
 const first=ay*160+ax, seen=new Int32Array(160*90),q=[first];
 seen[first]=-1;
 let best=first,dist=Infinity;
 for(let n=0;n<q.length;n++){
  const p=q[n],u=(p%160)*2,v=Math.floor(p/160)*2;
  let d=(x-u)**2+(y-v)**2;
  if(d<dist){best=p;dist=d;if(d<=2)break}
  for(let k of [p-1,p+1,p-160,p+160]){
    if(!seen[k]&&onLand((k%160)*2,Math.floor(k/160)*2)){seen[k]=p;q.push(k)}
  }
 }
 m.route=[];
 while(best!==first&&best>0){m.route.push([best%160*2,Math.floor(best/160)*2]);best=seen[best]}
}
function clearMove(){m.held.clear();m.route=[];m.walk=false;fishRelease()}
function walk(dt){
 m.walk=false;if(busy())return;
 const down=(...ks)=>ks.some(k=>m.held.has(k))?1:0;
 const dx=down('d','arrowright')-down('a','arrowleft'),dy=down('s','arrowdown')-down('w','arrowup');
 let v=dt*57, n=Math.hypot(dx,dy)||1;
 if(dx||dy){
  m.route=[];
  if(m.held.has('shift')){
   const x=m.tx+dx*v*1.75/n,y=m.ty+dy*v*1.75/n;
   if(onWater(x,m.ty))m.tx=x;if(onWater(m.tx,y))m.ty=y;return;
  }
  let x=m.x+dx*v/n,y=m.y+dy*v/n;
  if(dx&&onLand(x,m.y)){m.x=x;m.face=dx;m.walk=true}
  if(dy&&onLand(m.x,y)){m.y=y;m.walk=true}
 }
 while(v>0&&m.route.length){
  let [x,y]=m.route[m.route.length-1],d=Math.hypot(x-m.x,y-m.y);
  if(Math.abs(x-m.x)>.1)m.face=x>m.x?1:-1;
  if(d<=v){m.x=x;m.y=y;m.route.pop();v-=d}
  else{m.x+=(x-m.x)*v/d;m.y+=(y-m.y)*v/d;v=0}
  m.walk=true
 }
 if(m.walk&&f.phase!=='idle'){f.phase='idle';fishDraw()}
}
function pin(e){
 let c=e.currentTarget,r=c.getBoundingClientRect();
 return [Math.round((e.clientX-r.left-c.clientLeft)*320/c.clientWidth),Math.round((e.clientY-r.top-c.clientTop)*180/c.clientHeight)]
}
function hookOrCast(e){
 if(e.button!==0)return;
 e.preventDefault();e.currentTarget.focus({preventScroll:true});
 if(f.phase==='fight'){fishHold(e);return}
 if(f.phase==='bite'){fishAct();return}
 if(busy())return;
 const [x,y]=pin(e);
 if(onWater(x,y)){m.tx=x;m.ty=y;fishAct()}
 else if(onLand(x,y))moveTo(x,y)
}
function press(e){
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','shift'].includes(k)){
  e.preventDefault();m.held.add(k)
 }else if([' ','f','enter'].includes(k)){
  e.preventDefault();if(e.repeat)return;
  if(f.phase==='fight')f.hold=true;else fishAct()
 }else if(k==='escape')fishReset()
}
window.addEventListener('keyup',e=>{let key=e.key.toLowerCase();m.held.delete(key);if([' ','f','enter'].includes(key))fishRelease()});
window.addEventListener('blur',clearMove);
document.addEventListener('visibilitychange',clearMove);
window.addEventListener('hashchange',clearMove);
// Also let WASD start a walk when a player has only scrolled to the fishing map.
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||!['a','s','w','d'].includes(e.key.toLowerCase()))return;
 if(typeof battle!=='undefined'&&battle.active&&battle.mode==='play')return;
 const map=$('#pixel-fish');if(!map||e.target===map||(!e.target.closest?.('#game-fish')&&e.target!==document.body))return;
 const r=map.getBoundingClientRect();if(r.top<0||r.bottom>window.innerHeight)return;
 map.focus({preventScroll:true});press(e);
});
function attach(){
 const map=$('#pixel-fish');if(!map||map.dataset.pond)return;
 map.dataset.pond='1';map.tabIndex=0;
 const bar=$('#game-fish .screen-bar');
 bar.innerHTML='<span id="pond-clock"></span><span id="pond-weather"></span>';
 map.addEventListener('pointerdown',hookOrCast);
 map.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||busy())return;
  const [x,y]=pin(e);
  if(onWater(x,y)){m.tx=x;m.ty=y;map.style.cursor='crosshair'}else map.style.cursor=onLand(x,y)?'pointer':'default'
 });
 map.addEventListener('keydown',e=>{e.stopPropagation();press(e)});
 map.addEventListener('contextmenu',e=>e.preventDefault());
 map.addEventListener('blur',()=>{m.held.clear();fishRelease()});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(evt,fishRelease);
 const command=document.createElement('div');command.id='pond-commands';
 $('#ticker-fish').after(command);
 $('#ticker-fish').setAttribute('role','status');
}
function showTime(s){
 m.clock=s;
 const rest=$('#panel-fish .pond-rest .arc-btn'),next=periods[(s.period+1)%4];
 if(rest)rest.textContent=L('Rest until '+next[0].toLowerCase(),'休息至'+next[1]);
 let a=$('#pond-clock'),b=$('#pond-weather'),c=$('#pond-legend');if(!a||!b)return;
 a.textContent=(m.offset?L('CAMP','休憩'):L('LOCAL','本地'))+' '+s.text+' · '+L(...periods[s.period]);
 b.textContent=['☀','☁','☂','≋'][s.weather]+' '+L(...weatherNames[s.weather]);
 if(c){
  let available=activeLegend(s)===f.zone;
  c.classList.toggle('pond-open',available);
  c.textContent='✦ '+L('Legend','傳說')+' '+windows[f.zone]+' · '+(available?L('Active now','現正出沒'):L('Asleep','休眠中'));
 }
}
window.pondRest=function(reset){
 if(busy())return;
 if(reset)m.offset=0;
 else{
  const now=Date.now()+m.offset,d=new Date(now),p=sky().period;
  if(p===3&&d.getHours()>=20)d.setDate(d.getDate()+1);
  d.setHours([10,17,20,5][p],0,0,0);
  m.offset+=d.getTime()-now;
 }
 clearMove();f.phase='idle';fishDraw()
};
fishGuide=function(){
 originalGuide();const i=f.selectedFish||0, info=$('#fish-guide .fish-detail>div');
 if(!info||i<5)return;
 const p=document.createElement('p');p.className='pond-tip';
 p.textContent='✦ '+(i===5?'17:00–05:00':windows[i-6])+' · '+L('Find gold ripples','尋找金色漣漪');
 info.querySelector('h4')?.after(p);
};
fishZone=function(i){
 if(busy()||i===f.zone||!fishZones[i])return;
 clearMove();cancelFish(f);f.zone=i;m.x=160;m.y=130;m.face=1;retarget();fishDraw();
};
fishBait=function(i){if(busy()||i===f.bait||!baitNames[i])return;f.bait=i;fishDraw()};
fishReset=function(){clearMove();cancelFish(f);fishDraw()};
chooseFish=function(state){
 const s=m.castAt||sky();
 const chance=.04+state.rod*.024+(state.bait===2?.036:0)+(m.bonus?.085:0)+(s.weather===2?.045:0);
 if(activeLegend(s)===state.zone&&Math.random()<chance)return 6+state.zone;
 if(state.zone===2&&s.period<2)return 4;
 const rate=state.zone===2?.14+(state.bait===2?.07:0)+(m.bonus?.08:0)+(s.weather===2?.05:0):(state.bait===2?.64:state.bait===1?.26:.43);
 return state.zone*2+(Math.random()<rate?1:0);
};
fishAct=function(){
 if(f.phase==='wait'||f.phase==='fight')return;
 soundInit();clearMove();m.elapsed=0;
 $('#pixel-fish')?.focus({preventScroll:true});
 if(f.phase==='bite'){
  f.phase='fight';f.progress=30;f.hold=false;f.token++;f.hooked=chooseFish(f);
  f.reelX=f.fishX=f.fishTarget=50;f.reelV=f.fishV=f.fishLast=f.fishClock=0;f.fishChange=.28;
  tone(540,.11,'triangle',.25,820)
 }else{
  if(!onWater(m.tx,m.ty))[m.tx,m.ty]=hotspot();
  m.face=m.tx>m.x?1:-1;m.bonus=atSpot(m.tx,m.ty);m.castAt=sky();
  m.delay=.65+rnd(1.1,2.75)*(m.bonus?.68:1)*(m.castAt.weather===2?.8:1);
  f.phase='wait';++f.token;tone(390,.16,'triangle',.17,960)
 }
 fishDraw();
};
fishCatch=function(win){
 m.elapsed=0;m.paid=win?Number(fishTypes[f.hooked][2])+f.streak*5:0;
 if(m.bonus)retarget();
 originalCatch(win);
};
fishTick=function(t){
 let dt=clamp((t-(m.last||t))/1000,0,.06);m.last=t;
 if(document.hidden||document.getElementById('arcade-help')?.open){f.fishLast=t;return;}
 if(!m.next||t>=m.next){m.next=t+800;const s=sky();if(!m.clock||s.text!==m.clock.text||s.weather!==m.clock.weather)showTime(s)}
 m.elapsed+=dt;
 walk(dt);
 if(f.phase==='wait'&&m.elapsed>=m.delay){
  f.phase='bite';m.elapsed=0;fishDraw();tone(780,.14,'square',.13,1150);
 }else if(f.phase==='bite'&&m.elapsed>4.2)fishCatch(false);
 else if(f.phase==='fight')originalReel(t);
};
fishDraw=function(){
 if(!$('#pixel-fish'))return;
 attach();
 const active=busy(), s=sky(),i=f.caught??0;
 const states={
  idle:L('Tap land to walk · Tap water to cast','點岸行走 · 點水拋竿'),
  wait:(m.bonus?'✦ '+L('Golden spot! ','黃金釣點！ '):'')+L('Wait for !','等「！」出現'),
  bite:L('Bite! Tap / Space','上鉤！點擊 / 空白鍵'),
  fight:L('Hold ↑  Release ↓  Keep the fish in the net','按住 ↑ 鬆開 ↓ · 追住魚'),
  caught:L('Landed ','捕到')+L(...fishTypes[i].slice(0,2))+'  +'+m.paid+' ◈  · '+L('In collection','已收錄'),
  miss:L('Got away!','溜走了！')
 };
 let cmd=$('#pond-commands');
 cmd.innerHTML='<div class="pond-keys">'+L('<kbd>WASD</kbd> Move · <kbd>Shift</kbd> + arrows Aim · <kbd>Space</kbd> Fish','<kbd>WASD</kbd> 行走 · <kbd>Shift</kbd> + 方向鍵 瞄準 · <kbd>空白鍵</kbd> 釣魚')+'</div><div class="pond-buttons">'+
 (f.phase==='fight'?'<button class="arc-btn primary reel-hold" id="fish-reel" onpointerdown="fishHold(event)" onpointerup="fishRelease()" onpointercancel="fishRelease()" onlostpointercapture="fishRelease()" onkeydown="fishKey(event,true)" onkeyup="fishKey(event,false)" onblur="fishRelease()">'+L('Hold / Release','長按 / 鬆開')+'</button>':
 btn("fishAct()",f.phase==='wait'?'Wait…':f.phase==='bite'?'Hook!':'Cast',f.phase==='wait'?'等待…':f.phase==='bite'?'提竿！':'拋竿','primary',f.phase==='wait'))+
 (active?btn('fishReset()','Reel in','收竿'):btn("document.getElementById('pixel-fish').focus({preventScroll:true})","Use keys","鍵盤控制"))+'</div>';
 ticker('fish',states[f.phase]);$('#ticker-fish').classList.toggle('pond-bite',f.phase==='bite');
 const map=$('#pixel-fish');map.setAttribute('aria-label',L('Fishing map. WASD to walk. Shift and arrows to aim. Space to cast, hook and reel.','釣魚地圖。WASD 行走，Shift 加方向鍵瞄準，空白鍵拋竿、提竿及收線。'));
 const next=periods[(s.period+1)%4];
 panel('fish',`<div class="pond-stats"><b>◈ ${f.coins}</b><span>${f.bag.reduce((a,b)=>a+b,0)} ${L('caught','尾')}</span><span>${L('Streak','連釣')} ${f.streak} / ${L('Best','最佳')} ${f.best}</span></div>
 <div class="scene-list">${fishZones.map(([a,b,tag,icon],z)=>`<button class="scene-card scene-${z} ${z===f.zone?'chosen':''}" aria-pressed="${z===f.zone}" ${active?'disabled':''} onclick="fishZone(${z})"><span>${icon}</span><b>${L(a,b)}</b></button>`).join('')}</div>
 <div class="pond-almanac"><b id="pond-legend"></b><div class="pond-rest">${btn('pondRest(false)','Rest until '+next[0].toLowerCase(),'休息至'+next[1],'',active)}${btn('pondRest(true)','Local time','本地時間','',active||!m.offset)}</div><small>${L('Rain + gold ripples ↑ rare fish','雨天、金色漣漪 ↑ 稀有魚')}</small></div>
 <div>${label(L('Bait','魚餌'))}<div class="arc-choices">${baitNames.map(([a,b],i)=>btn('fishBait('+i+')',a,b,f.bait===i?'chosen':'',active)).join('')}</div></div>
 <div class="fish-upgrade"><span>${L('Rod level','魚竿等級')} ${f.rod+1}/3</span>${btn('fishUpgrade()',f.rod===2?'Max level':'Upgrade ◈ '+(40+f.rod*60),f.rod===2?'已滿級':'升級 ◈ '+(40+f.rod*60),'',f.rod===2||f.coins<40+f.rod*60||active)}</div>`);
 showTime(s);fishGuide();
};
function stroke(c,x,y,u,v,col,size=1){
 const len=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
 for(let i=0;i<=len;++i)box(c,x+(u-x)*i/len,y+(v-y)*i/len,size,size,col)
}
function splash(c,x,y,r,col){
 box(c,x-r*.55,y-r*.33,r*1.1,1,col);box(c,x-r*.55,y+r*.33,r*1.1,1,col);
 for(let d of [-1,1]){box(c,x+d*r-(d===1?r*.45:0),y-r*.15,r*.45,1,col);box(c,x+d*r-(d===1?r*.45:0),y+r*.15,r*.45,1,col);box(c,x+d*r,y-1,1,3,col)}
}
function shine(c,x,y,col,size=2){
 box(c,x-size,y,2*size+1,1,col);box(c,x,y-size-1,1,2*size+3,col);box(c,x,y,1,1,'#fffbe8')
}
function fireflies(c,t,s){
 if(s.weather===2){
  for(let i=0;i<86;i++){
   const x=(i*57-Math.floor(t/23)%337+337)%337-8,y=(i*31+Math.floor(t/7)+Math.floor(i*i/8))%190-8;
   stroke(c,x,y,x-1,y+4,'#d6faff85');
   if(i<19){
    const tx=(i*41+60)%320,ty=(i*33+41)%145+35;
    if(onWater(tx,ty))splash(c,tx,ty,(t/185+i*2.6)%5,'#d1fcffc4')
   }
  }
 }else if(s.weather===3){
  for(let j=0;j<28;j++){let x=(j*47+t/145)%470-150,y=34+(j*47)%142;box(c,x,y,40+(j*19)%75,3,'#f1fff724');box(c,x+12,y-4,40+(j*17)%75,5,'#f1fff713')}
 }
 if(s.period>=2&&s.weather!==2)for(let i=0;i<18;i++){
   let x=16+((i*47)%290)+4*Math.sin(t/600+i*7),y=68+(i*37)%103+3*Math.cos(t/770+i*11);
   if(Math.sin(t/380+i*7)>.1){box(c,x-1,y-1,3,3,'#ffe88247');box(c,x,y,1,1,'#fff9a0')}
 }
}
function fishSprite(c,i,x,y,k){
 const pal={...fishPal,g:i===2?'#92d55b':i===6?'#ffd05a':fishPal.g,s:i===7?'#63d6b4':fishPal.s,m:i===8?'#aaa0ff':fishPal.m,w:i===8?'#e5e9ff':i===6?'#fff6b4':fishPal.w};
 sprite(c,x-6*k,y-4*k,fishSprites[i],pal,k);
}
function gauge(c,t){
 // A low-resolution net follows a fish up and down the depth column.
 const x=m.tx>160?10:265,y=18,w=44,h=144,inside=Math.abs(f.fishX-f.reelX)<(35+f.rod*5)/2,net=(35+f.rod*5)*1.25;
 box(c,x-3,y-3,w+6,h+6,'#192432');box(c,x-1,y-1,w+2,h+2,'#e4ca88');box(c,x,y,w,h,'#122e42');
 for(let i=0;i<7;i++){box(c,x+2,y+i*20+2,32,20,['#408a9f','#39859c','#2e7590','#2b6986','#295b78','#2a5171','#264768'][i]);box(c,x+2,y+5+i*20,4,1,'#a6e6ed')}
 for(let i=0;i<12;i++){let a=x+6+(i*9)%25,b=y+139-(t/80+i*27)%134;box(c,a,b,1+i%2,1+i%2,'#bcefe16a')}
 let cy=y+134-f.reelX*1.25,fy=y+134-f.fishX*1.25,edge=inside?'#afff8b':'#ffd296';
 box(c,x+3,cy-net/2,30,net,inside?'#5bd692ad':'#b473418a');
 for(let i=0;i<7;i++)box(c,x+5+i*4,cy-net/2+1,1,net-2,'#edffc932');
 for(let d of [-1,1])box(c,x+3,cy+net*d/2-1,30,2,edge);
 for(let i=0;i<net;i+=4)box(c,x+3,cy-net/2+i,30,1,'#fff5b033');
 if(f.hooked>=6&&!f.bag[f.hooked])sprite(c,x+11,fy-10,['.kkkkk.','kkwwwkk','kwkkkwk','kk..kwk','...kwkk','..kwkk.','..kwk..','...k...','..kwk..','...k...'],{k:'#151f3d',w:'#ffefa8'},2);
 else fishSprite(c,f.hooked,x+18,fy,2);
 box(c,x+36,y+2,6,h-4,'#131b2a');box(c,x+36,y+142-1.4*f.progress,6,1.4*f.progress,f.progress<20?'#ff7366':'#ffe282');
 for(let i=1;i<5;i++)box(c,x+36,y+2+i*28,6,1,'#243a4688');
}
fishArt=function(c,t){
 const s=m.clock||sky();
 c.save();c.imageSmoothingEnabled=false;pondBackdrop(c,t,f.zone,s.period,s.weather);
 fireflies(c,t,s);
 if(!busy()){
  const [u,v]=hotspot();
  for(let i=0;i<2;i++)splash(c,u,v,6+((t/115+i*5)%10),i?'#ffd363':'#fff2a1');
  for(let i=0;i<3;i++)shine(c,u+Math.cos(i*2+t/700)*9,v-4+3*Math.sin(i*2+t/420),'#ffdc6d',1+i%2);
  if(m.route.length){let [x,y]=m.route[0];splash(c,x,y,6+Math.sin(t/145),'#fff5ab')}
  else if(f.phase!=='caught'||m.elapsed>1.6){
   for(let d of [-1,1])for(let e of [-1,1]){
    box(c,m.tx+d*7-(d>0?3:0),m.ty+e*5,4,1,'#ffffff');
    box(c,m.tx+d*7,m.ty+e*5-(e>0?2:0),1,3,'#ffffff');
   }
   box(c,m.tx-1,m.ty-1,3,3,'#f45241');
  }
 }
 const x=Math.round(m.x),y=Math.round(m.y),flip=m.face<0,bob=m.walk?Math.round(Math.sin(t/55)*1.5):Math.round(Math.sin(t/350)*.5+.5);
 box(c,x-9,y-2,18,3,'#08273652');box(c,x-6,y+1,13,1,'#08273652');
 if(m.walk){box(c,x-5+Math.round(Math.sin(t/62)*2),y-2,4,3,'#e78f32');box(c,x+2-Math.round(Math.sin(t/62)*2),y-1,4,3,'#fb9b33')}
 sprite(c,x-10,y-14+bob,duckPix,colors,1,flip);
 const hx=x+(flip?-2:0),hy=y-14+bob;
 box(c,hx-5,hy-2,12,5,'#402d37');box(c,hx-4,hy-1,10,3,'#d69649');box(c,hx-4,hy,10,1,'#aa4531');box(c,hx-7,hy+2,16,2,'#402d37');box(c,hx-6,hy+2,14,1,'#ffdf88');
 box(c,x-4,y-6+bob,8,2,'#b73536');box(c,x-m.face*5,y-5+bob,3,2,'#f36e44');
 let wind=f.phase==='wait'?clamp(m.elapsed/.36,0,1):1;
 let rx=x+m.face*6,ry=y-5+bob,u=clamp(rx+m.face*(15*wind-4),1,318),v=ry-15+wind*5;
 stroke(c,rx,ry,u,v,'#21253d',2);stroke(c,rx,ry,u,v,['#daa263','#89eac5','#ffe272'][f.rod]);box(c,rx-1,ry-1,3,3,'#72422b');
 if(busy()){
  const w=f.phase==='wait'?clamp((m.elapsed-.14)/.4,0,1):1;
  let tx=u+(m.tx-u)*w,ty=v+(m.ty-v)*w-29*Math.sin(w*Math.PI)+(f.phase==='bite'||f.phase==='fight'?Math.sin(t/50)*2:Math.sin(t/220));
  for(let i=0,len=Math.max(Math.abs(tx-u),Math.abs(ty-v))*1.3+1;i<=len;i++){
   const k=i/len;box(c,u+k*(tx-u),v+k*(ty-v)-6*Math.sin(k*Math.PI),1,1,'#fff8de')
  }
  if(w===1)splash(c,tx,ty+1,4+(t/125)%8,'#f3fcde');
  box(c,tx-2,ty-4,5,6,'#3c2c37');box(c,tx-1,ty-5,3,5,'#ff5140');box(c,tx-1,ty-1,3,2,'#fffbe7');
  if(f.phase==='bite'){
   let ex=clamp(tx,10,309),ey=ty-25+Math.sin(t/80)*2;
   box(c,ex-7,ey-2,15,18,'#432438');box(c,ex-6,ey-1,13,16,'#ffd568');
   box(c,ex-1,ey+1,3,8,'#882134');box(c,ex-1,ey+10,3,3,'#882134');
   box(c,ex-6,ey+14,12*(1-m.elapsed/4.2),1,'#f25243');
  }
 }
 if(f.phase==='fight')gauge(c,t);
 if(f.phase==='caught'&&m.elapsed<2.8){
  const fx=clamp(x,21,298),fy=y-32-5*Math.sin(Math.min(1,m.elapsed*1.8)*Math.PI);
  box(c,fx-16,fy-11,32,22,'#183547');box(c,fx-15,fy-10,30,20,'#fff3c5');
  fishSprite(c,f.caught,fx,fy,2);
  for(let i of [-1,1])shine(c,fx+i*18,fy+Math.sin(t/105)*6,'#ffe16f');
 }
 c.restore();
};
retarget();
})();
