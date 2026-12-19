/* PRISM LAB: pixel arcade. All game states and pixels generated locally. */
const L=(en,cn)=>T(en,cn), rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const fishTypes=[['Golden carp','金鯉',12,'#f3c154',0,'Common','常見','A golden fish that likes the shallows.','喜歡淺水的金色小魚。'],['Bluegill','藍鰓魚',18,'#8ac8da',0,'Common','常見','A bright little pond fish.','池塘裡亮藍色的小魚。'],['Reed perch','蘆葦鱸','24','#a8c779',1,'Uncommon','少見','Hides in the reeds.','喜歡藏在蘆葦之間。'],['Rainbow trout','虹鱒',30,'#f3a9b6',1,'Uncommon','少見','A flash of colour beneath the water.','水下閃現彩虹般的顏色。'],['Silver pike','銀梭魚',42,'#b8d6e7',2,'Rare','稀有','A swift fish of the deep lake.','深水湖中游得特別快的魚。'],['Moon fish','月光魚',60,'#d9a9ff',2,'Legendary','傳說','An imaginary fish under the moonlight.','月光下出現的幻想魚種。'],['Sun Crown','日冕魚',180,'#ffc86a',0,'Secret Legendary','隱藏傳說','A tiny sun with a crown of fins.','鰭如日冕，藏在晴日池塘深處。'],['Jade Wyrm','翡翠龍魚',220,'#6eddbb',1,'Secret Legendary','隱藏傳說','A jade serpent of the ancient marsh.','在古老蘆葦中沉睡的翡翠小龍。'],['Astral Leviathan','星海巨鯨',280,'#adabff',2,'Secret Legendary','隱藏傳說','A miniature whale that carries the night sky.','背負一整片夜空的微型小鯨。']]
const fishZones=[['Sunlit Pond','晴日池塘','POND','☀'],['Reed Marsh','蘆葦濕地','MARSH','♧'],['Moonlight Lake','月夜深湖','MOONLAKE','☾']]
const baitNames=[['Worm','蚯蚓'],['Bread','麵包'],['Lure','假餌']]
function freshFish(){let saved={};try{saved=JSON.parse(localStorage.getItem('prism-fish-v3')||'{}')}catch{};return {phase:'idle',zone:0,bait:0,charms:(Number(saved.charms)||0)&7,coins:Number(saved.coins)||0,bag:fishTypes.map((_,i)=>Number(saved.bag?.[i])||0),progress:0,tension:30,token:0,selectedFish:0,rod:Math.min(2,Number(saved.rod)||0),streak:0,best:Number(saved.best)||0,guideLine:0,hold:false,fishX:50,reelX:50,reelV:0,fishV:0,fishClock:0,fishTarget:50,fishChange:0,fishLast:0}}
function saveFish(){try{localStorage.setItem('prism-fish-v3',JSON.stringify({bag:arcade.fish.bag,charms:arcade.fish.charms,coins:arcade.fish.coins,rod:arcade.fish.rod,best:arcade.fish.best}))}catch{}}
function freshTd(){return {stage:0,checks:[false,false,false],visits:0,token:0,progress:0,log:[],screen:0,pads:[false,false],usedPads:[false,false],selectedPad:-1,powered:false,dialog:0}}

const parts=[['board','Motherboard','主機板','ATX',0],['cpu','CPU','處理器','AM5',1],['ram','Memory','記憶體','DDR5',2],['ssd','SSD','固態硬碟','NVMe',3],['gpu','Graphics card','顯示卡','PCIe',4],['psu','Power supply','電源','650W',5],['cooler','Cooling','散熱器','Air',6]]
const arcade={fish:freshFish(),pc:{installed:[],selected:null,boot:false,wrong:0},td:freshTd()}
const art=(id)=>`<canvas id="pixel-${id}" width="320" height="180" aria-label="${id==='fish'?L('Animated lake with pixel duck','像素小鴨湖景'):id==='pc'?L('Animated computer workshop','像素裝機工作室'):L('Virtual research lab','虛擬實驗室')}"></canvas>`
function btn(code,en,cn,cls='',disabled=false){return `<button class="arc-btn ${cls}" ${disabled?'disabled':''} onclick="${code.replace(/"/g,'&quot;')}">${L(en,cn)}</button>`}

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
function fishCatch(win){let f=arcade.fish;f.hold=false;f.fishLast=0;if(!win){f.phase='miss';f.streak=0;tone(310,.18,'triangle',.2,130)}else{let i=f.hooked;f.bag[i]++;portUnlock('angler');f.streak++;f.best=Math.max(f.best,f.streak);f.coins+=Number(fishTypes[i][2])+Math.max(0,(f.streak-1)*5);f.caught=i;f.selectedFish=i;f.guideLine=0;f.phase='caught';saveFish();waterSound(i)}fishDraw()}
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
function tdReset(){arcade.td=freshTd();tdDraw()}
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
function performDash(dx,dy){let b=battle;if(b.mode!=='play'||b.dashCD>0)return;let n=Math.hypot(dx,dy);if(n<.15){dx=b.face;dy=0;n=1}b.bufferDash=0;b.dashX=dx/n;b.dashY=dy/n;b.dash=.21;b.dashCD=hasPerk('glide')?.602:.86;b.evade=.19;b.dodgeSpent=false;b.dashHits=new Set();if(hasPerk('pulse'))addUlt(8);b.inv=Math.max(b.inv,.28);if(Math.abs(dx)>.1)b.face=dx>0?1:-1;particles(b.x,b.y,'#e9f4c7',14);sfx('dash')}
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
function startMusic(){soundInit();if(musicTimer)return;if(battle.boss?.supreme)return underSky();musicStep=0;const boss=!!battle.boss;musicTimer=setInterval(()=>{if(!battle.active||battle.mode!=='play'||!document.querySelector('#battle-canvas')||document.hidden)return;let i=musicStep++,mel=(boss?bossTune:tune)[i%32]+(boss?0:(battle.wave-1)%3),hz=n=>440*2**((n-69)/12);tone(hz(mel),boss?.10:.115,boss?'sawtooth':'square',boss?.22:.18,hz(mel),musicBus);if(i%2===0){let bass=(boss?[24,24,22,22,20,20,19,19]:[36,36,33,33,38,38,31,31])[Math.floor(i/4)%8];tone(hz(bass),.21,'triangle',.5,hz(bass),musicBus);if(boss&&battle.boss?.phase===2&&i%4===2)tone(hz(mel+19),.085,'triangle',.23,hz(mel+12),musicBus);if(boss)tone(hz(mel+12),.07,'square',.08,hz(mel+12),musicBus)}if(i%4===0)tone(boss?75:105,.09,'sine',.48,35,musicBus);if(i%4===2)tone(700,.045,'square',.09,100,musicBus)},boss?106:144-(battle.wave-1)*9)}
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






function damageBuff(){return (battle.heat>0?1:0)+(battle.buffs?.[0]||0)}
function reachBuff(){return 1+.18*(battle.buffs?.[2]||0)}
function addUlt(n){if(!battle.ultTime)battle.ult=Math.min(100,battle.ult+n*(1+.2*(battle.buffs?.[2]||0)))}
function arcLaunch(angle,ultimate=false){let b=battle;b.arcs.push({x:b.x,y:b.y,ox:b.x,oy:b.y,vx:Math.cos(angle)*228,vy:Math.sin(angle)*228,age:0,back:false,outHits:new Set(),backHits:new Set(),trail:[],ultimate})}
function battleUltimate(){let b=battle,w=weapon();if(b.mode!=='play'||b.notice>0||b.boss?.morph>0||b.ult<100||b.ultTime>0)return;soundInit();b.ult=0;b.ultId=w.id;b.ultTime=w.id==='fist'?1.5:1.35;b.ultPulse=0;b.inv=Math.max(b.inv,w.id==='fist'&&!b.boss?.supreme?1.6:.55);b.shake=5;sfx(w.id==='staff'?'zap':w.id==='fist'?'fist':w.id==='arc'?'arc':'sword');particles(b.x,b.y,w.color,40);if(w.id==='arc'){b.arcs=[];for(let i=0;i<5;i++)arcLaunch(i*TAU/5+b.attackAngle,true)}battleHUD()}
function ultimateTick(dt){let b=battle;if(b.ultTime<=0){addUlt(dt*6);return}b.ultTime=Math.max(0,b.ultTime-dt);b.ultPulse-=dt;if(b.ultPulse>0)return;let list=(b.boss?[b.boss]:b.enemies).filter(e=>e.hp>0),id=b.ultId;if(id==='arc')return;b.ultPulse=id==='fist'?.23:id==='staff'?.34:.47;if(id==='fist'){list.sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y));let e=list[0];if(e){let dx=e.x-b.x,dy=e.y-b.y,n=Math.hypot(dx,dy)||1;if(n>35){let d=Math.min(95,n-27);b.trail.push({x:b.x,y:b.y,life:.25});b.x=clamp(b.x+dx/n*d,14,BW-14);b.y=clamp(b.y+dy/n*d,31,BH-15)}if(Math.hypot(e.x-b.x,e.y-b.y)<59){e.hit=0;damageEnemy(e,2+damageBuff(),true)}b.flash=.17;b.attackAngle=Math.atan2(dy,dx);sfx('fist')}}else{let radius=(id==='sword'?108:145)*reachBuff();for(let e of list)if(Math.hypot(e.x-b.x,e.y-b.y)<radius){e.hit=0;damageEnemy(e,(id==='sword'?2:1)+damageBuff(),true);if(id==='staff')b.bolts.push({x:e.x,y:e.y,life:.23})}for(let q of b.shots)if(Math.hypot(q.x-b.x,q.y-b.y)<radius)q.life=0;particles(b.x,b.y,weapon().color,20);sfx(id==='staff'?'zap':'sword')}}
function battleNew(){return {active:true,mode:'ready',x:200,y:143,hp:3,wave:1,redraw:true,revive:true,draft:[],build:[],shield:false,swing:0,evade:0,perfect:0,record:0,kills:0,streak:0,chain:0,floats:[],dashHits:new Set(),arcs:[],buffs:[0,0,0],ult:35,ultTime:0,ultPulse:0,ultId:null,weapon:chosenWeapon,dash:0,dashCD:0,dashX:0,dashY:0,trail:[],attackAngle:0,cut:0,enemies:waveEnemies(1),boss:null,shots:[],mines:[],fx:[],bolts:[],cool:0,jump:0,inv:0,flash:0,last:0,elapsed:0,score:0,moveX:0,moveY:0,face:1,shake:0,hold:false,stage:0,notice:0}}
function battleEnter(){if(portArenaReady())portNav('battle')}
function battleExit(redraw=true){stopMusic();battle={active:false};keys.clear();pointerMove=null;joyID=null;let e=document.querySelector('#robin-arena');if(e){e.hidden=true;e.innerHTML='';e.classList.remove('arena-expanded')}let cabinet=document.querySelector('#game-td .arc-cabinet');if(cabinet)cabinet.hidden=false;if(redraw)tdDraw()}
function battleRestart(){soundInit();stopMusic();battle=battleNew();keys.clear();tapTimes={};lastArenaTap=lastJoyTap=0;pointerMove=null;joyID=null;battleRender()}
function battleStart(){if(battle.mode!=='ready')return;soundInit();portUnlock('s'+battle.weapon);battle.mode='play';tapTimes={};lastArenaTap=lastJoyTap=0;stageReset();battle.notice=1.35;startMusic();battleOverlay();battleHUD();document.querySelector('.battle-shell')?.scrollIntoView({block:'center',behavior:'instant'});document.querySelector('#battle-canvas')?.focus({preventScroll:true})}
function battlePause(){if(battle.mode==='play'){battle.last=0;battle.mode='pause';keys.clear();battlePointerCancel();battleRelease();battle.hold=false}else if(battle.mode==='pause'){soundInit();battle.mode='play';battle.last=0;startMusic()}battleOverlay();battleHUD()}
function battleExpand(){let e=document.querySelector('#robin-arena');if(e)e.classList.toggle('arena-expanded');battleHUD()}
function battleRender(){let e=document.querySelector('#robin-arena'),cabinet=document.querySelector('#game-td .arc-cabinet');if(!e||!cabinet)return;cabinet.hidden=true;e.hidden=false;e.innerHTML=`<div class="arena-title"><button onclick="portHome()">← ${L('Town','小鎮')}</button><strong>DR. DUCK</strong><button aria-label="${L('Controls','操作說明')}" onclick="helpArcade('fight')">?</button></div><div class="battle-shell"><div class="battle-top"><div class="battle-hud"><div id="battle-hearts" aria-label="${L('Health','生命值')}"></div><span id="battle-score"></span><span id="battle-wave"></span><span id="battle-energy"></span><span id="battle-dash"></span></div><div class="battle-tools"><button id="battle-sfx" onclick="soundToggle('sfx')" aria-label="${L('Toggle sound effects','切換音效')}">SFX</button><button id="battle-music" onclick="soundToggle('music')" aria-label="${L('Toggle background music','切換背景音樂')}">♫</button><button aria-label="${L('Pause or resume','暫停或繼續')}" id="battle-pause"  onclick="battlePause()">Ⅱ</button><button id="battle-expand" onclick="battleExpand()" aria-label="${L('Expand game','放大遊戲')}">⛶</button></div></div><div class="ultimate-hud"><span id="ultimate-name"></span><div><i id="ult-meter"></i></div><span id="ult-percent"></span><small id="buff-summary"></small></div><div id="boss-bar" hidden><strong>PROF. NEGATIVE EMOTION / ${L('BOSS','終極首領')}</strong><div><i id="boss-health"></i></div></div><div class="battle-field"><canvas width="${BW}" height="${BH}" id="battle-canvas" tabindex="0" aria-label="${L('Dr. Duck fighting arena','Dr. Duck格鬥場')}" onpointerdown="battlePointerDown(event)" onpointermove="battlePointerMove(event)" onpointerup="battlePointerUp(event)" onpointercancel="battlePointerCancel()" onlostpointercapture="battlePointerCancel()"></canvas><div id="battle-end" hidden></div><button type="button" id="secret-continue" onclick="beginAmbush()" hidden></button></div><div class="battle-mobile"><div class="joy-base" id="joy-base" role="group" aria-label="${L('Movement joystick','移動搖桿')}" onpointerdown="joyDown(event)" onpointermove="joyMove(event)" onpointerup="joyUp(event)" onpointercancel="joyUp(event)" onlostpointercapture="joyUp(event)"><div class="joy-cross">▲　<br>◀　▶<br>　▼</div><span id="joy-knob"></span></div><div class="battle-actions"><button id="ult-btn" class="ult-btn" onpointerdown="event.preventDefault();battleUltimate()" onclick="if(event.detail===0)battleUltimate()" disabled>✦ <small>${L('ULTIMATE','終極技')}</small></button><button class="dash-btn" onpointerdown="event.preventDefault();dashButton()" onclick="if(event.detail===0)dashButton()">➤ <small>${L('DASH','衝刺')}</small></button><button class="jump-btn" onpointerdown="event.preventDefault();battleJump()" onclick="if(event.detail===0)battleJump()">⬆ <small>${L('DODGE','閃避')}</small></button><button class="zap-btn" onpointerdown="zapDown(event)" onpointerup="zapUp()" onpointercancel="zapUp()" onlostpointercapture="zapUp()" onclick="if(event.detail===0)battleZap()"><span id="weapon-glyph">ϟ</span> <small id="weapon-label">${L('ATTACK','攻擊')}</small></button></div></div></div>`;battleHUD();battleOverlay()}

function battleHUD(){if(!battle.active)return;let h=document.querySelector('#battle-hearts'),score=document.querySelector('#battle-score'),energy=document.querySelector('#battle-energy');if(h&&h.dataset.hp!==String(battle.hp)){h.dataset.hp=battle.hp;h.setAttribute('aria-label',L('Health ','生命值 ')+battle.hp+'/3');h.innerHTML=Array.from({length:3},(_,i)=>`<span class="hp-heart ${i<battle.hp?'full':''}"></span>`).join('')}let un=document.querySelector('#ultimate-name'),um=document.querySelector('#ult-meter'),up=document.querySelector('#ult-percent'),ub=document.querySelector('#ult-btn'),bs=document.querySelector('#buff-summary');if(un)un.textContent='✦ '+L(...ultNames[weapon().id]);if(um)um.style.width=battle.ult+'%';if(up)up.textContent=battle.ult===100?'R ✦':Math.floor(battle.ult)+'%';if(ub)ub.disabled=battle.boss?.morph>0||battle.ult<100||battle.mode!=='play'||battle.notice>0;if(bs)bs.textContent=(battle.shield?L('◆ Guard · ','◆ 護盾 · '):'')+(battle.build.length?battle.build.map(k=>L(perks[k][1],perks[k][2])).join(' · '):'');
 
 if(score)score.textContent=battle.boss?'BOSS':battle.score+'/'+battle.enemies.length;let wave=document.querySelector('#battle-wave');if(wave)wave.textContent=battle.boss?.supreme?L('EX · Eclipse','EX · 日蝕'):'LV '+battle.wave+'/5 · '+(battle.boss?L('The palace','負面情緒宮殿'):L(...levels[battle.wave-1]));if(energy)energy.textContent=weapon().glyph+' '+(battle.cool>0?battle.cool.toFixed(1):'READY');let dash=document.querySelector('#battle-dash'),glyph=document.querySelector('#weapon-glyph'),label=document.querySelector('#weapon-label');let jumpButton=document.querySelector('.jump-btn');if(jumpButton)jumpButton.disabled=battle.evadeCD>.14;
 if(dash)dash.textContent=battle.dashCD>0?'➤ '+battle.dashCD.toFixed(1):'➤ READY';if(glyph)glyph.textContent=weapon().glyph;if(label)label.textContent=weapon().id==='staff'?L('ZAP','放電'):weapon().id==='sword'?L('SLASH','斬擊'):weapon().id==='arc'?L('THROW','電弧'):L('PUNCH','拳擊');let bar=document.querySelector('#boss-bar'),fill=document.querySelector('#boss-health');if(bar){bar.classList.toggle('void-bar',!!battle.boss?.supreme);bar.hidden=!battle.boss||['cutscene','ambush','win'].includes(battle.mode);if(battle.boss)bar.querySelector('strong').textContent=(battle.boss.supreme?'SUPREME ANHEDONIA':'PROF. NEGATIVE EMOTION')+'  /  '+['','I','II','III'][battle.boss.phase]+'    '+Math.ceil(battle.boss.hp)+' / '+battle.boss.max}if(fill&&battle.boss)fill.style.width=100*battle.boss.hp/battle.boss.max+'%';for(let [id,on] of [['battle-sfx',!muted],['battle-music',!musicMuted],['battle-pause',battle.mode==='pause'],['battle-expand',document.querySelector('#robin-arena')?.classList.contains('arena-expanded')]]){let el=document.querySelector('#'+id);if(el)el.setAttribute('aria-pressed',String(!!on))}}
function particles(x,y,color,n=12){for(let i=0;i<n;i++){let a=rnd(0,TAU),v=rnd(20,100);battle.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.18,.48),color,size:rnd(1,4)})}}
function performJump(){if(battle.mode==='play'&&battle.jump<=0&&battle.evadeCD<=0){soundInit();battle.bufferJump=0;battle.jump=.48;battle.evadeCD=.76;battle.evade=.19;battle.dodgeSpent=false;battle.inv=Math.max(battle.inv,.55);particles(battle.x,battle.y,'#b4e9fb',9);sfx('jump')}}
function damageEnemy(e,amount=1,pierce=false){if(battle.mode!=='play'||e.hp<=0||e.hit>0||e===battle.boss&&e.morph>0)return;if(!pierce&&e.type==='guard'&&e.wind<=0&&e.timer>1.1){particles(e.x,e.y,'#b8daff',7);return}const old=e.hp;
  e.hp=e===battle.boss?(e.supreme?supremeHP:professorHP)(e,amount):Math.max(0,e.hp-amount);
  // Prevent a sliver of HP from costing an extra cast against ordinary 2–3 HP enemies.
  if(e!==battle.boss&&e.hp<=.241)e.hp=0;
  postHit(e,old);e.hit=.16;addUlt(e.supreme?8:14);particles(e.x,e.y,'#ffe883',15);if(weapon().id==='staff')battle.bolts.push({x:e.x,y:e.y,life:.22});if(!e.hp){sfx('kill');particles(e.x,e.y,'#79e9f6',24);if(e===battle.boss)battleFinish(true);else{battle.score++;if(battle.score===battle.enemies.length){battle.stage=1;battle.notice=0;battle.shots=[];battle.mines=[];battle.arcs=[];battle.ultTime=0;battle.ultId=null;battle.inv=3;battle.mode='buff';draftCards();battlePointerCancel();keys.clear();battleRelease();battle.hold=false;sfx(battle.wave===4?'boss':'kill');battleOverlay();battleHUD()}}}}

function updateArcs(dt){let b=battle;for(let p of [...b.arcs]){const step=dt*(hasPerk('wing')?1.35:1);p.age+=step;p.trail.push({x:p.x,y:p.y});if(p.trail.length>11)p.trail.shift();if(!p.back&&(p.age>.66*reachBuff()||p.x<12||p.x>BW-12||p.y<28||p.y>BH-10)){p.back=true}if(p.back){let dx=b.x-p.x,dy=b.y-p.y,n=Math.hypot(dx,dy)||1;p.vx=dx/n*265;p.vy=dy/n*265;if(n<14){if(hasPerk('halo')&&!p.ultimate&&!p.satellite)addUlt(12);b.arcs=b.arcs.filter(a=>a!==p);particles(b.x,b.y,'#f6a6ff',8);continue}}p.x+=p.vx*step;p.y+=p.vy*step;let hits=p.back?p.backHits:p.outHits;for(let e of (b.boss?[b.boss]:b.enemies)){if(e.hp>0&&!hits.has(e)&&Math.hypot(p.x-e.x,p.y-e.y)<(e===b.boss?34:19)){hits.add(e);damageEnemy(e,1+damageBuff()+(p.ultimate?1:0)+(p.back&&hasPerk("recall")?2:0),p.ultimate);particles(p.x,p.y,'#ecb1ff',8)}}for(let q of b.shots)if(Math.hypot(q.x-p.x,q.y-p.y)<(hasPerk("wing")?24:13))q.life=0;if(p.age>3)b.arcs=b.arcs.filter(a=>a!==p)}}
function playerHit(x,y){let b=battle;if(b.mode!=='play')return;
 if(b.inv>0||b.jump>0){dodgeReward();return}
 if(b.shield){b.shield=false;b.inv=1;popText(b.x,b.y-24,L('BLOCK','格擋'),'#6be8ff');particles(b.x,b.y,'#91ceff',17);sfx('jump');return}
 b.chain=b.streak=0;b.hp--;b.inv=1.12;b.shake=5;particles(b.x,b.y,'#ff738a',22);sfx('hit');let a=Math.atan2(b.y-y,b.x-x);b.x=clamp(b.x+Math.cos(a)*11,14,BW-14);b.y=clamp(b.y+Math.sin(a)*11,31,BH-15);if(b.hp<=0)battleFinish(false)}
function battleFinish(win){if(win)portUnlock('crown');battle.mode=win?'cutscene':'lose';battle.arcs=[];battle.cut=0;keys.clear();battleRelease();battle.hold=false;stopMusic();if(win){battle.shots=[];battle.mines=[];battle.flash=0;battle.inv=0;battle.jump=0;battle.dash=0;victoryMusic()}else sfx('lose');battleOverlay();battleHUD()}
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
function updateEnemy(e,dt){if(e.type==='boss')return (e.supreme?tickSupreme:tickProfessor)(e,dt);if(e.hp<=0||battle.mode!=='play')return;let b=battle;dt*=1+(b.wave-1)*.12;e.hit=Math.max(0,e.hit-dt);let ex=b.x-e.x,ey=b.y-e.y,dist=Math.hypot(ex,ey)||1,dx=ex/dist,dy=ey/dist,a=Math.atan2(ey,ex);if(e.charge>0){e.charge-=dt;go(e,e.ax,e.ay,e.type==='boss'?225:175,dt);if(dist<(e.type==='boss'?28:19))playerHit(e.x,e.y);return}if(e.wind>0){e.wind-=dt;if(e.wind<=0){if(e.type==='dash'||(e.type==='boss'&&e.pattern===0)){e.charge=.48;e.timer=2.1}else if(e.type==='shoot'){shoot(e,a,100+10*(b.wave-1));if(b.wave>=4){shoot(e,a-.25,95);shoot(e,a+.25,95)}e.timer=2.1}else if(e.type==='mine'){b.mines.push({x:e.tx,y:e.ty,life:2.8,age:0});e.timer=2.6}else if(e.type==='boss'){if(e.pattern===1){for(let i=0;i<(e.hp<=8?14:10);i++)shoot(e,i*TAU/(e.hp<=8?14:10)+b.elapsed*.3,107,'#df9aff')}else{b.mines.push({x:e.tx,y:e.ty,life:1.2,age:0,large:true});}e.timer=e.hp<=8?.65:1.08}else{if(dist<(e.type==='guard'?35:29))playerHit(e.x,e.y);e.timer=e.type==='guard'?2.35:1.4}}return}
e.timer-=dt;if(e.hit>0)return;
let type=e.type;if(type==='shoot'||type==='mine'){let m=dist>110?1:dist<62?-1:0;go(e,dx*m-dy*.36,dy*m+dx*.36,type==='shoot'?32:36,dt)}else if(dist>(type==='boss'?54:18))go(e,dx,dy,type==='boss'?48:type==='rush'?40:type==='guard'?24:32,dt);
if(e.timer<=0&&(dist<(type==='rush'?33:type==='guard'?40:250)||type==='boss')){e.wind=type==='boss'?.5:type==='dash'?.65:type==='shoot'?.52:.48;e.ax=dx;e.ay=dy;e.tx=b.x;e.ty=b.y;if(type==='boss'){e.pattern=(e.pattern+1)%3;sfx('warn')}}}

function battleTick(t){let cv=document.querySelector('#battle-canvas');if(!battle.active||!cv){if(musicTimer)stopMusic();return}let b=battle,delta=clamp((t-(b.last||t))/1000,0,.15);b.last=t;let steps=Math.max(1,Math.ceil(delta*90)),dt=delta/steps;for(let step=0;step<steps;step++){if(b.mode==='play'&&!document.hidden){b.elapsed+=dt;runStep(dt);for(let k of ['cool','jump','inv','flash','shake','notice','dash','dashCD'])b[k]=Math.max(0,b[k]-dt*(k==='shake'?20:1));let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+b.moveX,dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)+b.moveY,n=Math.max(1,Math.hypot(dx,dy));if(Math.abs(dx)>.05&&b.dash<=0&&b.flash<.1)b.face=dx>0?1:-1;let speed=b.jump>0?165:weapon().id==='fist'?137:121;if(hasPerk("glide"))speed*=1.15;if(b.dash>0){b.trail.push({x:b.x,y:b.y,life:.22});dx=b.dashX;dy=b.dashY;n=1;speed=345}duckJet.move(b,dt,dx/n*speed,dy/n*speed);let enemyDt=b.slow>0?dt*.45:dt;for(let q of b.trail)q.life-=dt;b.trail=b.trail.filter(q=>q.life>0).slice(-12);if(b.hold||keys.has('f')||b.bufferFire>0)performZap();if(b.mode==='play'&&b.notice<=0)ultimateTick(dt);if(b.notice<=0&&b.stage===0)for(let e of b.enemies)updateEnemy(e,enemyDt);updateArcs(dt);if(b.boss&&b.notice<=0)updateEnemy(b.boss,dt);for(let s of b.shots){s.x+=s.vx*enemyDt;s.y+=s.vy*enemyDt;s.life-=enemyDt;if(s.life>0&&Math.hypot(s.x-b.x,s.y-b.y)<11){playerHit(s.x,s.y);s.life=0}}b.shots=b.shots.filter(s=>s.life>0&&s.x>-12&&s.x<BW+12&&s.y>12&&s.y<BH+12);for(let m of b.mines){m.age+=dt;m.life-=dt;let radius=m.large?34:17;if(m.life<=0){if(Math.hypot(m.x-b.x,m.y-b.y)<radius)playerHit(m.x,m.y);particles(m.x,m.y,'#ff9259',25)}}b.mines=b.mines.filter(m=>m.life>0);let drag=.94**(60*dt);for(let p of b.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=drag;p.vy*=drag;p.life-=dt}b.fx=b.fx.filter(p=>p.life>0).slice(-180);for(let q of b.bolts)q.life-=dt;b.bolts=b.bolts.filter(q=>q.life>0)}else if(b.mode==='cutscene'&&!document.hidden){b.cut+=dt;if(b.cut>=5.8){b.mode='win';battleOverlay()}}}if(b.mode==='win'&&!b.boss?.supreme){battlePaint(cv.getContext('2d'),t)}else if(b.mode==='ready'){if(!b.titleFrame||t-b.titleFrame>=80){b.titleFrame=t;paintTitle(t);duckJet.cards(t)}}else if(b.mode==='play'||b.mode==='cutscene')battlePaint(cv.getContext('2d'),t);if(!b.hudTime||t-b.hudTime>95){b.hudTime=t;battleHUD()}}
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
function victoryScene(c,t){if(battle.boss?.supreme)return endOfNight(c,t);let b=battle,k=b.cut;if(k<1.25){bossScene(c,t);let e=b.boss;if(e){c.save();c.globalAlpha=Math.max(0,1-k/.9);paintBoss(c,e,t);c.restore();for(let i=0;i<30;i++){let a=i*2.4,r=k*80;box(c,e.x+Math.cos(a)*r,e.y-31+Math.sin(a)*r,3,3,i%2?'#f8db86':'#f6b6f4')}}}else{box(c,0,0,BW,BH,'#251d3d');let sunY=100-Math.min(50,(k-1.25)*20);ring(c,200,sunY,42,'#a56677',10);ring(c,200,sunY,32,'#edab7c',8);poly(c,[[0,150],[58,95],[102,129],[152,80],[215,140],[283,93],[334,139],[400,95],[400,224],[0,224]],'#463d61');box(c,0,170,400,54,'#1b3545');for(let i=0;i<28;i++){let x=(i*73+Math.floor(k*13))%400,y=12+(i*43+Math.floor(k*35))%180;box(c,x,y,2,3,['#f7d36e','#a9e5d8','#d8a9fc'][i%3])}let hero={...b,x:200,y:160,face:1,jump:0};paintFighter(c,hero,t,true);let title=k>3?'PRISM IS SAFE':'THE CROWN IS FREE';c.font='bold 17px monospace';c.textAlign='center';c.fillStyle='#fff0b5';c.fillText(title,200,33);c.font='10px monospace';c.fillText('PROF. NEGATIVE EMOTION DEFEATED',200,48);}}
function paintFighter(c,e,t,hero=false){if(hero)return duckJet.hero(c,e,t);if(e.type==='boss'){(e.supreme?paintSupreme:paintBoss)(c,e,t);return}let boss=e.type==='boss',sc=boss?2.9:hero?1.75:1.55,w=20*sc,h=14*sc,j=hero&&e.jump>0?Math.sin((1-e.jump/.48)*Math.PI)*18:0,xx=e.x-w/2,yy=e.y-h+5-j,flip=(hero?e.face:e.dir)<0,bob=Math.floor(Math.sin(t/95+e.x)*1.5);yy+=bob;box(c,e.x-w*.38,e.y+3,w*.76,4,'#10131f');if(!hero&&e.wind>0){ring(c,e.x,e.y,boss?29:18,'#fc6d89',2);if(e.type==='dash'||boss&&e.pattern===0){line(c,e.x,e.y,e.x+e.ax*95,e.y+e.ay*95,'#f5747f',2)}if(e.type==='mine'||boss&&e.pattern===2)ring(c,e.tx,e.ty,boss?34:17,'#ff8b6b',2)}let a=hero?['','','#f9d76a','#d99e32']:boss?['','','#bd91ff','#66569c']:archetypes[e.i];sprite(c,xx,yy,duckPix,{k:'#151627',y:e.hit?'#fff3ca':a[2],Y:a[3],o:hero?'#ff9e49':'#e59354'},sc,flip);let hx=flip?xx+10*sc:xx+6*sc;if(hero){box(c,hx,yy+3*sc,9*sc,4*sc,'#111827');box(c,hx+1*sc,yy+4*sc,3*sc,1*sc,'#9eeaff');box(c,hx+5*sc,yy+4*sc,3*sc,1*sc,'#9eeaff');box(c,xx+3*sc,yy+10*sc,5*sc,2*sc,'#de684d')}else{box(c,hx,yy+3*sc,8*sc,2*sc,'#541f40');if(e.type==='dash')box(c,xx+4*sc,yy-2,12*sc,3,'#ffcf6a');if(e.type==='shoot')box(c,xx+(flip?1:15)*sc,yy+8*sc,6*sc,3*sc,'#354c73');if(e.type==='mine')box(c,xx+6*sc,yy-3,8*sc,3,'#dd9fff');if(e.type==='guard'){box(c,e.x+(flip?-18:10),e.y-14,9,15,e.wind>0?'#e8b067':'#a0c4ee');box(c,e.x+(flip?-16:12),e.y-11,5,9,'#506f9b')}if(boss){poly(c,[[e.x-16,yy+2],[e.x-16,yy-10],[e.x-7,yy-4],[e.x,yy-14],[e.x+8,yy-4],[e.x+17,yy-10],[e.x+17,yy+2]],'#f7d769');box(c,e.x-14,yy-1,30,3,'#9a623a');box(c,e.x-2,yy-5,4,5,'#fe82c4')}box(c,e.x-w*.35,yy-9,w*.7,3,'#523447');box(c,e.x-w*.35,yy-9,w*.7*e.hp/e.max,3,boss?'#f49aff':'#ff756a')}}
function waveScene(c,t,w){let pal=[null,null,['#293d35','#344e42','#83ab70'],['#1e344b','#2f4c62','#9de2e9'],['#3d232d','#552c35','#ff7466']][w];box(c,0,24,BW,BH-24,pal[0]);for(let y=24;y<BH;y+=20)for(let x=0;x<BW;x+=20){box(c,x,y,19,19,(x/20+y/20)%2<1?pal[0]:pal[1]);if((x+y)%60===0)box(c,x+6,y+6,2,2,pal[2])}for(let i=0;i<7;i++){let x=i*60+5;box(c,x,25,35,3,pal[2]);box(c,x,216,35,3,pal[2]);if(w===2){box(c,x,29,3,13,pal[2]);box(c,x+5,29,2,19,pal[2])}if(w===3){poly(c,[[x,30],[x+10,42],[x+17,30]],pal[2])}if(w===4){box(c,x,30,28,4,'#ffb26d');box(c,x+10,36,4,4+Math.sin(t/140+i)*3,pal[2])}}ring(c,200,124,55,pal[2],1);ring(c,200,124,62,pal[2],1)}
function paintReturningArc(c,p,t){for(let i=1;i<p.trail.length;i++){let a=p.trail[i-1],b=p.trail[i];line(c,a.x,a.y,b.x,b.y,i%2?'#af74f2':'#f1a5ff',Math.max(1,i/3))}let a=t/72;for(let i=0;i<3;i++){let q=a+i*TAU/3;line(c,p.x+Math.cos(q)*4,p.y+Math.sin(q)*4,p.x+Math.cos(q+.9)*13,p.y+Math.sin(q+.9)*13,'#f8a9ff',5);box(c,p.x+Math.cos(q+.9)*12-1,p.y+Math.sin(q+.9)*12-1,3,3,'#fff3ff')}ring(c,p.x,p.y,7,'#fff3ff',1)}

function battlePaint(c,t){let b=battle;c.imageSmoothingEnabled=false;if(b.mode==='cutscene'||b.mode==='win'){victoryScene(c,t);return}box(c,0,0,BW,BH,'#13192b');c.save();duckJet.background(c,b,t);for(let m of b.mines){let rad=m.large?34:17;ring(c,m.x,m.y,rad,m.life<.45?'#fff1ac':'#f56e88',m.life<.45?3:1);box(c,m.x-4,m.y-4,8,8,'#b45a7c');box(c,m.x-2,m.y-2,4,4,'#f9df93')}for(let s of b.shots){line(c,s.x-s.vx*.09,s.y-s.vy*.09,s.x,s.y,s.color,3);box(c,s.x-2,s.y-2,4,4,'#fff4c1')}let sorted=[...b.enemies.filter(e=>e.hp>0),...(b.boss&&b.boss.hp?[b.boss]:[]),{...b,hero:true}].sort((a,b)=>a.y-b.y);for(let e of sorted){c.save();
 if(e.hero&&b.inv>0&&b.ultTime<=0&&b.jump===0&&b.notice<=0)c.globalAlpha=.81+.17*Math.cos(t/66);
 paintFighter(c,e,t,e.hero);c.restore()}if(b.flash>0&&b.ultTime<=0&&weapon().id!=='arc')attackArt(c,b,t);for(let p of b.arcs)paintReturningArc(c,p,t);if(b.ultTime>0)paintUltimate(c,b,t);for(let q of b.bolts)lightning(c,q.ox??b.x,(q.oy??b.y)-10,q.x,q.y-10,t);for(let p of b.fx)box(c,p.x,p.y,p.size,p.size,p.color);runArt(c,b,t);if(b.notice>0){c.fillStyle='#12192edc';c.fillRect(65,92,270,33);c.textAlign='center';c.font='bold 13px monospace';c.fillStyle='#f5df8b';c.fillText(b.stage===1?(b.wave===4?'WARNING / BOSS APPROACHING':'STAGE '+b.wave+' CLEAR'):b.stage===2?(b.boss?.supreme?'SUPREME ANHEDONIA':'PROF. NEGATIVE EMOTION'):L('STAGE '+b.wave+' / '+levels[b.wave-1][0].toUpperCase(),'第 '+b.wave+' 關 · '+levels[b.wave-1][1]),200,113)}c.restore()}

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
  const b=battle;duckJet.init(b);
  b.last=0;b.hold=false;b.dash=0;b.dashCD=0;b.jump=0;b.flash=0;b.shake=0;b.trail=[];b.bolts=[];b.fx=[];
  b.swing=0;b.streak=0;b.chain=0;b.evade=0;b.evadeCD=0;b.dodgeSpent=false;b.shield=hasPerk('barrier');b.floats=[];b.dashHits=new Set();
  b.save={wave:b.wave,hp:b.hp,ult:b.ult,elapsed:b.elapsed,kills:b.kills,perfect:b.perfect,record:b.record};
  keys.clear();battleRelease();battlePointerCancel();tapTimes={};lastArenaTap=lastJoyTap=0
}
function retryStage(){if(battle.mode==='lose'&&battle.boss?.supreme)return startSupreme();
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
  b.dodgeSpent=true;b.perfect++;
  if(b.boss?.supreme&&!b.boss.morph){
    b.boss.exposed=1.04;
    particles(b.boss.x,b.boss.y-22,'#fff2a6',17)
  }b.cool=0;addUlt(18);b.dashCD*=.45;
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
function performZap(){
  let b=battle,w=weapon();
  if(b.mode!=='play'||b.cool>0||b.stage===1||b.notice>0||b.boss?.morph>0)return;
  if(w.id==='arc'&&b.arcs.length)return;
  soundInit();b.bufferFire=0;b.swing++;b.cool=Math.max(.11,w.cool*.82**b.buffs[1]*(hasPerk('flurry')?.75:1));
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
function drawLoadout(){duckJet.cards(performance.now())}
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
  const next=document.getElementById('secret-continue');if(next)next.hidden=true;
  const secret=m==='win'&&!b.boss?.supreme;
  el.hidden=secret||['play','cutscene','ambush'].includes(m);el.dataset.mode=m;
  if(secret)showNextBattle();
  if(el.hidden){el.innerHTML='';return}
  if(m==='ready'){
    el.innerHTML='<div class="weapon-select"><canvas id="quack-title" width="230" height="43" aria-label="Dr. Duck"></canvas><h3>'+L('PICK A DUCK','選擇小鴨')+'</h3><div class="weapon-deck">'+weapons.map((w,i)=>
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
  let msg=won?L('TRUE ENDING','真正的結局'):paused?L('PAUSED','暫停'):L('OUT OF HEARTS','愛心耗盡');
  const note=paused?L('Perfect dodge +18%  ·  5 hits +10%','完美閃避 +18% · 五連擊 +10%'):won?L('SUPREME ANHEDONIA defeated.','已擊敗 SUPREME ANHEDONIA。'):b.boss?.supreme?L('Perfect dodge → break the blue shield.','完美閃避，擊破藍色護盾。'):b.wave===5?L('Dodge diagonally on the cross. Jump the blue wave.','斜走避開交叉攻擊，跳過藍色光環。'):L('Double-tap a direction to dash through danger.','連按兩次方向鍵，衝出攻擊範圍。');
  el.innerHTML='<div class="run-outcome"><h3>'+msg+'</h3>'+(paused?arenaHelp():loadoutStats())+'<p>'+note+'</p>'+
   (revive?'<button onclick="retryStage()">'+(b.boss?.supreme?L('Rematch','重戰首領'):L('Retry stage · 1 left','重試本關 · 餘一次'))+'</button>':'')+
   '<button onclick="'+(paused?'battlePause()':'battleRestart()')+'">'+(paused?L('Resume','繼續'):L('New run','重新闖關'))+'</button>'+
   (paused?'<button class="lab-return" onclick="battleRestart()">'+L('New run','重新闖關')+'</button>':'<button class="lab-return" onclick="battleExit(false);portHome()">'+L('Town','返回小鎮')+'</button>')+'</div>'
}
function fightKey(e){
  if(window.isArcadeRoom&&!window.isArcadeRoom('battle'))return;
  if(document.querySelector('#arcade-help')?.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||!battle.active||!document.querySelector('#battle-canvas')||e.target.closest?.('#game-fish,#game-pc,input,textarea,select'))return;
  let k=e.key.toLowerCase(),m=battle.mode;
  if(k==='escape'&&['play','pause'].includes(m)){e.preventDefault();if(!e.repeat)battlePause();return}
  if(m==='buff'&&/^[1-3]$/.test(k)){e.preventDefault();if(!e.repeat)selectBuff(+k-1);return}
  if(m==='win'&&!battle.boss?.supreme&&k==='enter'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)beginAmbush();return}
  if(m==='ready'&&k==='enter'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)battleStart();return}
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
  paintFighter(c,hero,t,true);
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
      ['E','Tap the sparkling landmark. Land a catch at the chest for a charm.','點發光地標，在寶箱處釣到魚，收集護符。'],
      ['Q','Tap the frog for a faster bite.','輕點青蛙，魚咬鈎更快。'],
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
    p.hits++;if(p.hits===limit)portUnlock('tech');p.lastAt=q.impact;p.cracks.push(q);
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
function pondBackdrop(c,t,zone,period,weather,wind=0){
 const key=zone*16+period*4+weather;
 if(!pondScenery||pondScenery.key!==key)pondScenery={key,...pondMakeScenery(zone,period,weather)};
 const {bg,sx,water}=pondScenery;
 c.drawImage(bg,0,0);c.save();
 const B=(x,y,w,h,col)=>box(c,x,y,w,h,col),night=period===3;
 if(zone===0){
   for(let i=0;i<4;i++){
      let a=wind+t/(weather===2?1050:2200)+Math.PI*i*.5,co=Math.cos(a),si=Math.sin(a);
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

// Landmarks and critters are optional. Never intercept a hook or cancel a fight.
const pondSecrets=[[71,24,'Windmill','風車'],[235,23,'Pagoda','古塔'],[190,26,'Beacon','燈塔']];
const prismBand=['#ff6988','#ffbe52','#ffee72','#6ff5b8','#61deff','#c5a0ff'];
const newExplore=()=>({scene:100,hop:100,wind:0,chest:false,tipped:false,bait:false,croaked:false,reward:''});
const explore=newExplore();
const charmCount=()=>Number(!!(f.charms&1))+Number(!!(f.charms&2))+Number(!!(f.charms&4));
window.hasRainbowScarf=()=>f.charms===7;
const frogNest=[[103,164],[211,163],[111,162]];
function pondTarget(x,y){
 const [u,v]=pondSecrets[f.zone],[a,b]=frogNest[f.zone];
 if(Math.abs(u-x)<21&&Math.abs(v-y)<20&&y<43)return 'landmark';
 if(Math.abs(a-x)<13&&Math.abs(b-6-y)<12&&!onWater(x,y))return 'frog';
 return null;
}
function pondVisit(kind){
 if(busy()||!$('#pixel-fish')||typeof window.isArcadeRoom==='function'&&!window.isArcadeRoom('fish'))return;
 clearMove();soundInit();f.phase='idle';explore.reward='';
 if(kind==='landmark'){
  explore.scene=0;explore.chest=true;
  [m.tx,m.ty]=hotspot();
  const n=[[392,494,587,784],[659,880,988,1319],[440,554,830,1108]][f.zone];
  n.forEach((a,i)=>tone(a,.24,'triangle',.31,a*1.013,sfxBus,i*.1))
 }else if(kind==='frog'){
  explore.hop=0;explore.bait=true;
  [185,245,174].forEach((a,i)=>tone(a,.094,'triangle',.42,a*.53,sfxBus,i*.113));
 }
 fishDraw();$('#pixel-fish')?.focus({preventScroll:true})
}
window.pondVisit=pondVisit;
const frogSkin=[
 '..kkk..kkk..',
 '.kwwk..kwwk.',
 '.kwkkkkkwkk.',
 '.kggggggggk.',
 'kggggggggggk',
 'kgpkggggkpgk',
 'kgggkkkkgggk',
 '.kggyyyyggk.',
 'kkgyyyyyygkk',
 'kgkgkyykgkgk',
 'kkkkkkkkkkkk'];
const chestSkin=[
 '...kkkkkkkkk...',
 '.kkhhhhhhhhhk..',
 '.khrrrryrrrrhk.',
 'khyrrrryrrrryhk',
 'khyrrrryrrrryhk',
 'kkykkkkkkkkkykk',
 'khhhhhhyyhhhhhk',
 'kyrrrryyykrrryk',
 'kyrrrrkyykrrryk',
 'kyrrrrrrrrrrryk',
 'khhhhhhhhhhhhhk',
 'kkkkkkkkkkkkkkk'];
const heartSprite=['.pp.pp.','pwwpppp','pwppppp','.ppppp.','..ppp..','...p...'];
function paintChest(c,t){
 const [x,y]=hotspot(),z=y-8+Math.sin(t/240)*1.5;
 box(c,x-8,z+10,16,3,'#00264680');
 sprite(c,x-7,z,chestSkin,{k:'#332536',r:'#bb6044',h:'#ffab43',y:'#fff493'},1);
 for(const side of [-1,1])shine(c,x+side*10,z+Math.sin(t/160+side)*5,'#fff38c',2);
}
function paintSecrets(c,t){
 const z=f.zone,[x,y]=pondSecrets[z],[a,b]=frogNest[z],h=explore.hop,E=explore.scene;
 const bpx=(...args)=>box(c,...args);
 // Every landscape has a different little puppet show.
 if(E<5.4){
   c.save();c.globalAlpha=clamp((5.4-E)*1.5,0,1);
   if(z===0){
    for(let i=0;i<30;i++){
      let d=E-i*.065;if(d<0||d>3.4)continue;
      let u=x+d*(23+((i*17)%45)),v=y-9*Math.sin(d*3+i)+d*(7+i%13);
      bpx(u,v,2,2,i%2?'#fff3cc':'#ffd568');bpx(u-1,v+2*Math.sin(d*8),1,2,'#f9bf75');
    }
   }else if(z===1){
     for(let i=0;i<12;i++){
       let d=E-.24*i;if(d<=0||d>2.9)continue;
       let u=110+(i*47)%160-4*d+3*Math.sin(i+2*d),v=53-d*22;
       bpx(u-4,v-3,9,9,'#ffb1543d');bpx(u-2,v-3,5,7,'#f36450');bpx(u-1,v-2,3,5,'#ffe191');bpx(u,v+2,1,2,'#fff0b5');bpx(u-1,v+4,3,1,'#582639')
     }
   }else{
     const end=x+Math.sin(E*2.1)*153;
     poly(c,[[x,25],[end-19,81],[end+19,81]],'#fff7a832');
     bpx(x-3,23,6,4,'#fff7a8');
     for(let i=0;i<11;i++){
       let u=E-.325*i;if(u<0||u>1.33)continue;
       let sx=(i*61%182)+95-u*62,sy=-8+u*42;
       stroke(c,sx+20,sy-12,sx,sy,'#ccffff80');stroke(c,sx+12,sy-7,sx,sy,'#fffad3');
       shine(c,sx,sy,'#fff796',2)
     }
   }
   if(E<1.2&&explore.chest){
     const [u,v]=hotspot();
     for(let j=0;j<5;j++){
       const d=clamp((E-j*.054)/.85,0,1);
       shine(c,x+(u-x)*d,y+(v-y)*d-12*Math.sin(d*Math.PI),prismBand[j],j===0?3:1)
     }
   }
   c.restore();
 }
 if(!busy()&&!explore.chest){
   let pulse=Math.sin(t/360);
   if(pulse>-.45)shine(c,x+10,y-12,'#ffe678',pulse>.6?3:1);
   if(pulse<.5)shine(c,x-10,y-4,'#fff5b9',pulse<-.5?2:1);
 }
 // A little companion lives on the bank, away from the playable water.
 const jump=h<.95?Math.abs(Math.sin(h/.95*Math.PI*2))*10:0;
 let fy=b-11-jump+(Math.sin(t/450)>0?0:1);
 bpx(a-8,b-1,16,3,'#19373891');bpx(a-7,b-2,14,3,'#446f49');bpx(a-5,b-2,10,1,'#a5d365');
 sprite(c,a-6,fy,frogSkin,{k:'#172f32',g:['#83d84e','#9bf578','#4be5b8'][z],y:'#ffeb9b',w:'#fffbe9',p:'#ff8791'},1);
 if(t%2270<105){bpx(a-4,fy+1,3,2,'#172f32');bpx(a+2,fy+1,3,2,'#172f32')}
 if(h<1.5||explore.bait){
   sprite(c,a-3,fy-9+Math.sin(t/160)*2,heartSprite,{p:'#fa5371',w:'#fff2cd'},1);
 }else if(!busy()&&Math.sin(t/590)>.12){
   bpx(a+7,fy-4,3,2,'#20203d');bpx(a+9,fy-9,1,6,'#20203d');bpx(a+10,fy-9,3,2,'#20203d');
 }
 if(h<2.5){
   const [gx,gy]=hotspot(),q=clamp(h/2.5,0,1);
   for(let j=0;j<6;j++){
    const alpha=j*Math.PI/3+q*2,rad=35-24*q;
    const u=gx+Math.cos(alpha)*rad,v=gy+Math.sin(alpha)*rad*.7;
    if(!onWater(u,v))continue;
    splash(c,u,v,4,'#bdfbfa99');bpx(u-2,v-1,5,2,'#193d53aa');bpx(u-3,v-2,1,3,'#193d53aa')
   }
 }
}

function hookOrCast(e){
 if(e.button!==0)return;
 e.preventDefault();e.currentTarget.focus({preventScroll:true});
 if(f.phase==='fight'){fishHold(e);return}
 if(f.phase==='bite'){fishAct();return}
 if(busy())return;
 const [x,y]=pin(e);
 const target=pondTarget(x,y);
 if(target){pondVisit(target);return}
 if(onWater(x,y)){m.tx=x;m.ty=y;fishAct()}
 else if(onLand(x,y))moveTo(x,y)
}
function press(e){
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','shift'].includes(k)){
  e.preventDefault();m.held.add(k)
 }else if(k==='e'||k==='q'){
  e.preventDefault();if(!e.repeat)pondVisit(k==='e'?'landmark':'frog')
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
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||!['a','s','w','d','q','e'].includes(e.key.toLowerCase()))return;
 if(typeof window.isArcadeRoom==='function'&&!window.isArcadeRoom('fish'))return;
 if(typeof battle!=='undefined'&&battle.active&&battle.mode==='play')return;
 const map=$('#pixel-fish');if(!map||e.target===map||(!e.target.closest?.('#game-fish')&&e.target!==document.body))return;
 const r=map.getBoundingClientRect();if(r.top<0||r.bottom>window.innerHeight||document.querySelector('#arcade-help')?.open)return;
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
  if(pondTarget(x,y)){map.style.cursor='pointer';return}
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
 clearMove();cancelFish(f);Object.assign(explore,newExplore());f.zone=i;m.x=160;m.y=130;m.face=1;retarget();fishDraw();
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
  explore.reward='';explore.tipped=explore.chest&&m.bonus;explore.croaked=explore.bait;explore.bait=false;
  m.delay=(.65+rnd(1.1,2.75)*(m.bonus?.68:1)*(m.castAt.weather===2?.8:1))*(explore.croaked?.55:1);
  f.phase='wait';++f.token;tone(390,.16,'triangle',.17,960)
 }
 fishDraw();
};
fishCatch=function(win){
 m.elapsed=0;m.paid=win?Number(fishTypes[f.hooked][2])+f.streak*5:0;
 if(win&&explore.tipped){
   const fresh=!(f.charms&(1<<f.zone)),pay=fresh?20:5;
   f.charms|=1<<f.zone;f.coins+=pay;m.paid+=pay;
   explore.chest=false;
   explore.reward=fresh?(window.hasRainbowScarf()?L('Rainbow scarf!','彩虹圍巾！'):L('Charm ','護符 ')+charmCount()+'/3'):L('Treasure!','寶藏！');
   [523,659,784,1046,1319].forEach((n,i)=>tone(n,.19,'triangle',.27,n,sfxBus,i*.077));
  }
  explore.tipped=false;explore.croaked=false;
  if(m.bonus)retarget();
  originalCatch(win);
};
fishTick=function(t){
 let dt=clamp((t-(m.last||t))/1000,0,.06);m.last=t;
 if(document.hidden||document.getElementById('arcade-help')?.open){f.fishLast=t;return;}
 if(!m.next||t>=m.next){m.next=t+800;const s=sky();if(!m.clock||s.text!==m.clock.text||s.weather!==m.clock.weather)showTime(s)}
 m.elapsed+=dt;
 explore.scene+=dt;explore.hop+=dt;
 if(f.zone===0&&explore.scene<3.6)explore.wind=(explore.wind+Math.max(0,3.6-explore.scene)*dt*1.96)%(Math.PI*2);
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
  idle:explore.chest?L('Cast at the chest!','往寶箱拋竿！'):explore.bait?L('Frog song · Faster bite','蛙鳴 · 上鉤加速'):L('Tap land to walk · Tap water to cast','點岸行走 · 點水拋竿'),
  wait:(explore.tipped?'★ ':explore.croaked?'♪ ':'')+(m.bonus?'✦ '+L('Golden spot! ','黃金釣點！ '):'')+L('Wait for !','等「！」出現'),
  bite:L('Bite! Tap / Space','上鉤！點擊 / 空白鍵'),
  fight:L('Hold ↑  Release ↓  Keep the fish in the net','按住 ↑ 鬆開 ↓ · 追住魚'),
  caught:L('Landed ','捕到')+L(...fishTypes[i].slice(0,2))+'  +'+m.paid+' ◈  · '+(explore.reward||L('In collection','已收錄')),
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
 <div class="pond-almanac"><b id="pond-legend"></b><div class="pond-rest">${btn('pondRest(false)','Rest until '+next[0].toLowerCase(),'休息至'+next[1],'',active)}${btn('pondRest(true)','Local time','本地時間','',active||!m.offset)}</div><div class="pond-charms"><button type="button" class="pond-magic" onclick="pondVisit('landmark')" ${active?'disabled':''}>✦ ${L(...pondSecrets[f.zone].slice(2))}</button><button type="button" class="pond-magic" onclick="pondVisit('frog')" ${active?'disabled':''} aria-pressed="${explore.bait}">♪ ${L('Frog','青蛙')}</button><span aria-label="${L('Charms','護符')}">${[0,1,2].map(z=>(f.charms&(1<<z))?'★':'☆').join('')} ${charmCount()}/3</span></div></div>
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
 c.save();c.imageSmoothingEnabled=false;pondBackdrop(c,t,f.zone,s.period,s.weather,explore.wind);
 paintSecrets(c,t);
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
 if(explore.chest&&!busy())paintChest(c,t);
 const x=Math.round(m.x),y=Math.round(m.y),flip=m.face<0,bob=m.walk?Math.round(Math.sin(t/55)*1.5):Math.round(Math.sin(t/350)*.5+.5);
 box(c,x-9,y-2,18,3,'#08273652');box(c,x-6,y+1,13,1,'#08273652');
 if(m.walk){box(c,x-5+Math.round(Math.sin(t/62)*2),y-2,4,3,'#e78f32');box(c,x+2-Math.round(Math.sin(t/62)*2),y-1,4,3,'#fb9b33')}
 sprite(c,x-10,y-14+bob,duckPix,colors,1,flip);
 const hx=x+(flip?-2:0),hy=y-14+bob;
 box(c,hx-5,hy-2,12,5,'#402d37');box(c,hx-4,hy-1,10,3,'#d69649');box(c,hx-4,hy,10,1,'#aa4531');box(c,hx-7,hy+2,16,2,'#402d37');box(c,hx-6,hy+2,14,1,'#ffdf88');
 box(c,x-4,y-6+bob,8,2,'#b73536');box(c,x-m.face*5,y-5+bob,3,2,'#f36e44');
 if(window.hasRainbowScarf()){
  for(let j=0;j<12;j++)box(c,x+(4-j)*m.face,y-6+bob+(j>=7?Math.sin(t/170+j*.6):0),1,3,prismBand[Math.floor(j/2)]);
 }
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
  if(window.hasRainbowScarf()){
   for(let j=0;j<6;j++)box(c,tx-2,ty-5+j,5,1,prismBand[j]);
   shine(c,tx+4,ty-6,prismBand[Math.floor(t/125)%6],1);
  }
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
  if(explore.reward)for(let i=0;i<12;i++){
   const a=i*Math.PI/6+m.elapsed*1.2,r=21+Math.sin(i+t/210)*3;
   shine(c,fx+Math.cos(a)*r,fy+Math.sin(a)*r,prismBand[i%6],i%3?1:2);
  }
  for(let i of [-1,1])shine(c,fx+i*18,fy+Math.sin(t/105)*6,'#ffe16f');
 }
 c.restore();
};
retarget();
})();

;
/* Four ducks in one squad. Each pose is stamped into a tiny atlas once. */
const duckJet = (()=>{
  const atlas = new Map(), ink='#11132a';
  const lowMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const palettes=[
    ['#ffe47a','#e3a749','#358e80','#165766','#acf8b5','#f9ffe1'],
    ['#ffdb59','#df8836','#3763bd','#20346b','#62efff','#dcffff'],
    ['#fffaed','#e6cead','#c3383a','#762541','#ffad53','#fff4c5'],
    ['#ffbfd7','#e081ac','#be55be','#672e85','#ffe182','#fff6ef']
  ];
  function pose(id,step){
    let tag=id*8+step,img=atlas.get(tag);if(img)return img;
    img=document.createElement('canvas');img.width=58;img.height=42;
    const c=img.getContext('2d'), [body,shade,a,d,l,w]=palettes[id];
    const rect=(x,y,W,H,k)=>{c.fillStyle=k;c.fillRect(x,y,W,H)};
    const pen=(x,y,W,H,k)=>{rect(x-1,y-1,W+2,H+2,ink);rect(x,y,W,H,k)};
    const oval=(x,y,W,H,k)=>{
      rect(x-1,y+1,W+2,H-2,ink);rect(x+1,y-1,W-2,H+2,ink);rect(x,y,W,H,ink);
      rect(x+1,y,W-2,H,k);rect(x,y+1,W,H-2,k)
    };
    const flick=step===0?0:step===1||step===5?-1:step===3?1:0;
    const moving=step>1&&step<6,up=step===6,slide=step===7;
    const leg=moving?[2,0,-2,0][step-2]:up?2:slide?3:0;
    for(let h of [-1,1]){
      let xx=24+4*h+leg*h,yy=36-(up?2:leg*h<0?2:0);
      pen(xx-1,yy,5,2,h===1?'#f28334':'#c15a39');rect(xx+3,yy+1,2,1,'#ffb449')
    }
    c.save();c.translate(slide?2:0,slide?1:flick);
    // Flapping capes, scarf and feathers behind the silhouette.
    if(id===0||id===1){
      for(let k=0;k<13;k++){
        let yy=22+k,xx=15-Math.floor(k*.63)+Math.floor(Math.sin(k/2+flick)*1.2);
        rect(xx-1,yy,12,2,ink);rect(xx,yy,10,1,k>10?l:d);rect(xx+2,yy,2,1,k>10?w:a)
      }
    }
    if(id===3){
      for(let j=0;j<4;j++){
        let xx=4+j*2,yy=17+j*5+(j<2?flick*2:0);
        for(let k=0;k<13-j*2;k++){
          let x=xx+k,y=yy+Math.floor(k*(.57-j*.21));
          rect(x-1,y-1,3,6,d);rect(x,y,2,4,'#c1b6fb');rect(x,y,2,2,w)
        }
      }
    }
    if(id===2){
      for(let j=0;j<2;j++)for(let k=0;k<15;k++){
        let yy=13+j*4+Math.floor(Math.sin(k*.44+flick)*1.5)+(j?Math.floor(k/4):0);
        rect(18-k,yy-1,1,5,ink);rect(18-k,yy,1,3,j?d:a);rect(18-k,yy,1,1,j?a:'#ff8f54')
      }
    }
    // Feathered tail, waistcoat and rounded cheeks.
    if(id!==3){pen(12,25,5,4,shade);rect(13,24,3,2,body)}
    oval(15,23,18,12,d);rect(16,24,15,7,a);rect(18,32,12,2,id===2?ink:d);
    rect(24,25,6,6,l);rect(26,24,2,7,w);rect(27,31,3,3,'#fbb449');
    if(id===2){rect(23,24,7,7,ink);for(let j=0;j<7;j++)rect(21+j,23+j,2,1,'#f88d51')}
    oval(17,11,17,14,shade);oval(18,10,15,14,body);
    rect(17,15,17,7,body);rect(19,21,3,1,id===3?'#f75289':'#f8984f');
    rect(22,23,7,1,shade);rect(20,12,3,2,w);
    // Shades, beak, and a tiny reflected sun.
    rect(17,15,18,2,ink);rect(21,16,7,4,ink);rect(29,16,5,4,ink);
    rect(22,20,5,1,ink);rect(30,20,3,1,ink);
    rect(22,16,3,1,l);rect(22,17,2,1,w);rect(30,16,2,1,w);
    rect(26,18,1,1,a);rect(32,18,1,1,a);
    rect(30,20,8,4,ink);rect(37,21,3,2,ink);
    rect(31,20,6,1,'#ffbe56');rect(30,21,9,1,'#ff9d3d');rect(31,22,6,1,'#e56832');
    if(id===0){
      // KAY, green plumed helm.
      for(let k=0;k<16;k++){
        let y=2+Math.floor((k-5)**2*.063)+Math.floor(Math.sin(k*.4+flick));
        rect(25-k,y-1,1,6,ink);rect(25-k,y,1,4,a);rect(25-k,y,1,2,l)
      }
      oval(17,8,15,6,'#759ab0');rect(20,7,9,6,'#cde1df');pen(24,5,4,8,l);
      pen(15,12,20,2,d);rect(17,12,17,1,w);pen(15,14,4,7,'#6ca4ac');rect(17,15,2,4,l);
      rect(25,10,2,3,'#fff5a9');rect(24,12,4,1,'#fff5a9');
      oval(14,24,9,6,'#8fb0ab');rect(15,24,7,2,w);rect(15,28,7,1,d);
      pen(18,29,4,3,l)
    }else if(id===1){
      // VIK, crooked storm cap.
      for(let y=2;y<13;y++){
        let x=16+Math.floor((12-y)*.67),W=4+Math.floor((y-2)*1.34);
        rect(x-1,y-1,W+2,3,ink);rect(x,y,W,2,d);rect(x+1,y,2,2,a)
      }
      pen(22,3,6,2,a);rect(26,3,3,1,l);rect(16,10,15,2,l);pen(12,12,24,2,d);rect(13,12,21,1,a);
      rect(23,6,3,2,w);rect(21,8,4,1,l);rect(23,9,1,2,w);
      pen(15,23,9,3,d);rect(17,24,8,1,l);oval(15,27,8,6,a);rect(18,30,4,1,l);
      rect(15,29,1,2,w)
    }else if(id===2){
      // SHAO, hand-tied hachimaki and sparring gloves.
      oval(20,6,8,5,body);rect(24,5,3,5,body);
      pen(16,10,17,4,a);rect(16,13,17,1,d);rect(27,10,3,4,l);rect(28,11,1,2,a);
      oval(14,11,5,4,'#fb6549');
      for(let n of [0,1]){
        const xx=17+n*14,yy=23+n+flick*(n?1:-1);
        pen(xx,yy+5,6,3,'#ffe7b5');rect(xx+1,yy+6,5,1,'#bd8677');
        oval(xx-1,yy,8,6,d);rect(xx,yy,6,4,'#f35747');rect(xx+1,yy+1,3,1,w);rect(xx-1,yy+3,2,2,'#fd934a')
      }
    }else{
      oval(17,4,17,5,'#ec9651');rect(18,4,15,3,l);rect(20,5,11,2,ink);rect(20,4,7,1,w);
      rect(24,2,1,5,w);rect(22,4,5,1,w);
      for(let k=0;k<7;k++){rect(15+k,9+k%3,2,3,a);rect(15+k,9+k%3,2,1,w)}
      oval(14,14,6,6,d);rect(15,15,4,4,l);rect(16,16,2,2,w);
      oval(15,25,7,6,w);rect(16,28,5,2,'#d7c4ff');rect(19,31,3,1,l)
    }
    c.restore();atlas.set(tag,img);return img
  }
  function hero(c,e,t,idx=styledIndex(e),card=false){
    const moving=e.running&&e.jump<=0,angle=e.stride||0,pace=idx===2?1.1:idx===0?.90:1;
    const frame=e.dash>0?7:e.jump>0?6:moving?2+(Math.floor(angle*pace)%4):(Math.sin(t/235+idx)>0?1:0);
    const x=Math.round(e.x),lift=e.jump>0?Math.sin((1-e.jump/.48)*Math.PI)*17:0;
    const hover=idx===3?1+Math.sin(t/260)*1.5:0,y=Math.round(e.y-lift-hover);
    box(c,x-11,e.y+1,22,3,'#0e102197');box(c,x-8,e.y+2,16,2,'#100f2aa3');
    c.save();c.translate(x,y);if(e.face<0)c.scale(-1,1);
    const colors=palettes[idx],glow=colors[4],white=colors[5],swing=e.flash>0?Math.sin(Math.PI*e.flash/[.32,.28,.17,.28][idx]):0;
    if(e.dash>0)for(let n=0;n<4;n++)box(c,-15-((t/20+n*17)%14),-5-n*5,8+n,1,n%2?glow:white);
    c.drawImage(pose(idx,frame),-25,-37);
    const sparkle=(xx,yy,col)=>{box(c,xx-2,yy,5,1,col);box(c,xx,yy-2,1,5,col);box(c,xx,yy,1,1,'#fff')};
    if(idx===0){
      let off=swing*6;
      for(let j=0;j<20;j++){
        let sx=Math.round(9+j*(.45+off*.06)),sy=Math.round(-6-j+off);
        box(c,sx-1,sy,6,1,ink);box(c,sx,sy,4,2,'#69b9ad');box(c,sx,sy,2,1,'#eeffe5')
      }
      for(let j=0;j<9;j++)box(c,7+j,-13+j*.55+off,2,2,'#f7b957');
      box(c,10,-11+off,3,3,'#e5ff73');
      if(Math.sin(t/230)>.55)sparkle(18,-23+off,glow)
    }else if(idx===1){
      for(let j=0;j<21;j++){let xx=Math.round(12+j*.18+swing*j*.2);box(c,xx,-j,4,1,ink);box(c,xx+1,-j,2,1,j%5<2?'#ffc569':'#a06456')}
      let sx=Math.round(17+swing*4),sy=-24;
      for(let j=-6;j<=6;j++){
        let r=Math.floor((6-Math.abs(j))*.8);
        box(c,sx-r-1,sy+j,r*2+3,1,ink);
        box(c,sx-r,sy+j,r*2+1,1,j<0?glow:'#3383ec')
      }
      sparkle(sx-1,sy-1,white);
      for(let k=0;k<3;k++)box(c,sx+Math.cos(t/200+k*2)*7,sy+Math.sin(t/200+k*2)*5,1,2,glow)
    }else if(idx===2){
      if(swing>.1)box(c,12,-11,4+swing*8,2,'#f9774b')
    }else if(card||!e.arcs?.length){
      let sx=16+Math.round(swing*3),sy=Math.round(-10+Math.sin(t/260));
      for(let k=0;k<34;k++){let a=k*TAU/34+t/480;
        box(c,sx+Math.cos(a)*6-1,sy+Math.sin(a)*7-1,3,3,k%7?'#bc6dfe':'#ffe18b');
        box(c,sx+Math.cos(a)*5,sy+Math.sin(a)*6,1,1,'#fff')
      }
      sparkle(sx,sy,'#ffffa9')
    }
    c.restore()
  }
  function styledIndex(e){return e.weapon??battle.weapon??chosenWeapon}
  function cards(t){
    document.querySelectorAll('canvas.loadout-icon').forEach((cv,i)=>{
      if(cv.width!==58){cv.width=58;cv.height=42}
      const c=cv.getContext('2d');c.clearRect(0,0,58,42);c.imageSmoothingEnabled=false;
      const picked=battle.weapon===i;
      if(picked)for(let j=0;j<7;j++){
        box(c,3+j*8,35-((t/55+j*11)%31),j%2+1,2,weapons[i].color)
      }
      hero(c,{x:26,y:37,face:1,jump:0,weapon:i,running:picked&&!lowMotion,stride:t/140},t,i,true)
    })
  }
  // One collectible per floor, away from the starting position.
  const drops=[
    ['#ffdc64','+35% ULT','充能 +35%',['...##..','..##...','.###...','######.','...##..','..##...','..#....']],
    ['#72f5a1','GUARD','護盾',['...#...','.#####.','#######','###.###','.#####.','..###..','...#...']],
    ['#8ddaff','FREEZE','冰封',['...#...','.#.#.#.','..###..','#######','..###..','.#.#.#.','...#...']],
    ['#ff8c52','POWER +1','攻擊 +1',['..#....','..##...','..###.#','.#.####','###.###','.#####.','..###..']]
  ];
  function init(b){
    Object.assign(b,{stride:0,running:false,vx:0,vy:0,slow:0,heat:0,bufferJump:0,bufferFire:0,bufferDash:0});
    b.drop=b.wave<5?{x:[102,300,117,273][b.wave-1],y:[94,94,120,120][b.wave-1]}:null;
  }
  function move(b,dt,vx,vy){
    let dashing=b.dash>0;
    let k=dashing?1:1-Math.exp(-dt*(vx||vy?32:57));
    b.vx+=(vx-b.vx)*k;b.vy+=(vy-b.vy)*k;
    let len=Math.hypot(b.vx,b.vy);
    b.running=len>12;
    if(b.running)b.stride+=dt*len/10;
    b.x=clamp(b.x+b.vx*dt,17,BW-17);b.y=clamp(b.y+b.vy*dt,37,BH-15);
    if(dashing){b.vx=b.vy=0}
    for(const key of ['slow','heat','bufferFire','bufferJump','bufferDash'])b[key]=Math.max(0,b[key]-dt);
    if(b.bufferJump&&b.evadeCD<=0)performJump();
    if(b.bufferDash&&b.dashCD<=0)performDash(...b.bufferDir);
    const q=b.drop;
    if(!q||b.notice>0||b.stage!==0||Math.hypot(b.x-q.x,b.y-q.y)>18)return;
    let kind=b.wave===2&&b.shield?0:b.wave-1;
    if(kind===0)addUlt(35);
    if(kind===1)b.shield=true;
    if(kind===2)b.slow=4;
    if(kind===3)b.heat=4;
    b.drop=null;
    const [col,en,zh]=drops[kind];
    popText(b.x,b.y-37,L(en,zh),col);particles(q.x,q.y-12,col,20);
    tone(523,.14,'triangle',.33,1046);tone(784,.23,'triangle',.26,1568)
  }
  function background(c,b,t){
    if(!lowMotion&&b.shake>0){
      let p=Math.min(2,b.shake*.52);
      c.translate(Math.round(Math.sin(t/15)*p),Math.round(Math.cos(t/19)*p))
    }
    if(b.boss?.supreme)paintSupremeScene(c,t);else if(b.wave===5){bossScene(c,t);paintBossHazards(c,t)}
    else flightFloor(c,t,b.wave);
    if(b.drop&&!b.notice&&b.stage===0){
      const q=b.drop,x=q.x,y=q.y-12+Math.round(Math.sin(t/225)*2);
      const [col,en,zh,icon]=drops[b.wave-1];
      c.save();c.globalAlpha=.37;
      ring(c,x,y,10+(t%1150)/132,col);c.restore();
      box(c,x-7,q.y+1,14,2,col);
      for(let j=-10;j<=10;j++){let w=Math.min(10,15-Math.abs(j));box(c,x-w,y+j,w*2,1,col);box(c,x-w+1,y+j,w*2-2,1,ink)}
      box(c,x-6,y-9,12,1,col);box(c,x-6,y+9,12,1,col);
      icon.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')box(c,x+i*2-7,y+j*2-7,2,2,col)});
    }
    if(b.heat||b.slow){
      let col=b.slow?'#8ddaff':'#ff8c52';
      for(let j=0;j<14;j++){let a=t/240+j*TAU/14;box(c,b.x+Math.cos(a)*19,b.y+Math.sin(a)*6-2,2,2,col)}
      box(c,b.x-10,b.y+6,(b.heat||b.slow)*5,2,col)
    }
    if(!lowMotion)for(let i=0;i<b.trail.length;i+=4){
      const q=b.trail[i];c.save();c.globalAlpha=q.life*1.6;
      hero(c,{...b,...q,flash:0,dash:1},t);c.restore()
    }
  }
  window.paintTownHero=(c,x,y,t,dir,moving,skin)=>{
    c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(.86,.86);
    hero(c,{x:0,y:0,jump:0,face:dir,running:moving,stride:t/100},t,skin,true);
    c.restore()
  };
  return {hero,cards,init,move,background}
})();
function battleJump(){
  if(battle.mode==='play'&&battle.evadeCD>0)battle.bufferJump=.14;
  else performJump()
}
function battleDash(dx,dy){
  if(battle.mode==='play'&&battle.dashCD>0){battle.bufferDash=.14;battle.bufferDir=[dx,dy]}
  else performDash(dx,dy)
}
function battleZap(){
  if(battle.mode==='play')battle.bufferFire=.14;
  performZap()
}
// Four painted arenas. Each 400 x 224 base raster is built only on first visit.
const flightFloor=(()=>{
  const cache=[];
  function board(w){
    const pic=document.createElement('canvas');pic.width=400;pic.height=224;
    const c=pic.getContext('2d'),r=Math.round,s=Math.sin,k=Math.cos;
    let n=810+w*574;
    function pick(max){n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*max)}
    const b=(x,y,a,d,col)=>{c.fillStyle=col;c.fillRect(r(x),r(y),r(a),r(d))};
    function l(x,y,u,v,col,z=1){
      const d=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
      for(let i=0;i<=d;i++)b(x+(u-x)*i/d,y+(v-y)*i/d,z,z,col)
    }
    function disk(x,y,a,d,col){
      for(let j=-d;j<=d;j++){let f=r(Math.sqrt(1-(j/d)**2)*a);b(x-f,y+j,2*f+1,1,col)}
    }
    function circ(x,y,a,d,col){
      for(let i=0;i<580;i++)b(x+k(i*.011)*a,y+s(i*.011)*d,1,1,col)
    }
    const edge=['','#151932','#132c32','#142742','#271426'][w];
    const base=['','#252d49','#284348','#263f60','#382738'][w];
    const tiles=[null,['#2c3453','#2b3450','#2d3555','#2a3250'],['#335253','#375555','#345554','#385859'],['#304e72','#305077','#345377','#365578'],['#462f40','#422d3d','#402b3c','#432d3b']][w];
    b(0,0,400,224,base);
    // Paving, shallow seams and material-specific wear
    for(let y=27;y<224;y+=w===4?32:18){
      const cw=w===4?48:w===3?54:36,ch=w===4?32:18;
      for(let x=w===4?-16:-Math.floor(y/ch)%2*cw/2;x<400;x+=cw){
        b(x,y,cw-1,ch-1,tiles[pick(4)]);
        b(x,y,cw-1,1,'#ffffff08');
        b(x+pick(20),y+ch-2,10,1,'#12122c22');
        for(let j=0;j<4;j++)b(x+pick(cw-6),y+pick(ch-3)+1,1+pick(4),1,pick(2)?'#d6dfeb0b':'#15162b1a');
        if(w===4){
          for(let u of [2,42])for(let v of [2,26]){b(x+u,y+v,3,3,'#301e2e');b(x+u,y+v,2,1,'#735057')}
        }
        if(w===2&&pick(3)===0){let a=x+pick(21);for(let j=0;j<5;j++)b(a+pick(13),y+pick(4)-3,2+pick(4),1+pick(2),'#43634e')}
      }
    }
    if(w===1){
      // Rain-wet alley, reflections from the skyline
      for(let i=0;i<160;i++){
        let a=pick(400),y=37+pick(171);
        if(a>75&&a<312&&pick(3))continue;
        b(a,y,1+pick(19),1,pick(2)?'#d56cef1a':'#6dd3fd1a')
      }
      for(let x of [26,370]){
        b(x,28,2,185,'#746294');b(x+3,28,1,185,'#534b74');
        for(let y=36;y<215;y+=21)b(x+1,y,2,9,'#343651')
      }
      const ink='#42496e';
      circ(200,121,55,46,ink);circ(200,121,51,42,ink);
      for(let [x,y] of [[166,113],[183,98],[217,98],[234,113],[200,149]]){
        if(y===98){l(x,y,x<200?166:234,113,ink);l(x,y,x<200?191:209,113,ink)}
        l(x,y,200,149,ink)
      }
      b(166,113,69,1,ink);b(183,98,35,1,ink);l(191,113,200,149,ink);l(209,113,200,149,ink);
      for(let i=0;i<4;i++)b(0,i*7,400,7,['#46265e','#76407b','#b25980','#ee847e'][i]);
      disk(202,17,13,13,'#ffc680');b(182,12,40,1,'#ef8173');b(182,16,43,2,'#e77179');
      for(let j=0;j<2;j++){
        for(let x=-2;x<400;){
          let a=7+pick(17),y=pick(12)+(j===0?4:9)+(Math.abs(200-x)<22?10:0),col=j?'#191b38':'#4e3767';
          b(x,y,a,29-y,col);b(x+2,y-2,a-5,2,col);
          if(!pick(3)){b(x+4,y-7,1,7,col);b(x+4,y-7,1,1,'#ff8f9f')}
          for(let v=y+2;v<28;v+=4)for(let u=2;u<a-2;u+=4)if(!pick(3))b(x+u,v,2,2,['#ef7db1','#8c74ce','#7bd9dc','#ffc294'][pick(4)]);
          x+=a+pick(5)
        }
      }
      for(let x of [4,79,316,394])for(let i=0;i<55;i++){let a=x+(x<200?i:-i);b(a,3+8*s(i/55*Math.PI),1,1,edge);if(i%10===0)b(a,4+8*s(i/55*Math.PI),2,2,'#ffbf72')}
      for(let y of [28,212]){
        b(0,y,400,6,'#141632');b(0,y+1,400,1,'#64578d');
        for(let x=3;x<400;x+=40){b(x,y+2,34,3,'#303354');b(x+2,y+2,30,1,x%80>40?'#d077c1':'#72c8d4')}
      }
      for(let x of [0,386]){
        b(x,0,14,224,'#111527');
        for(let y=0;y<221;y+=36){
          b(x+1,y,12,33,'#32335a');b(x+3,y+4,8,20,'#17172d');
          for(let j=0;j<4;j++)b(x+4,y+6+j*4,6,2,'#4a4776');
          b(x+2,y+27,9,2,'#666299')
        }
        for(let y of [19,147]){
          let a=x?382:1,col=(x===0)===(y===19)?'#74f9ff':'#ff77bd';
          b(a-1,y-1,18,49,'#140d30');b(a,y,16,47,col);b(a+1,y+1,14,45,'#322955');
          for(let j=0;j<3;j++) {
            let v=y+6+j*14;l(a+4,v,a+8,v+4,col,2);l(a+8,v+4,a+12,v,col,2)
          }
        }
      }
    }
    if(w===2){
      const moss=['#2a5542','#3c714a','#5f8d4c','#86af5a'],mint='#4d7668';
      function leaf(x,y,h){disk(x,y,5,3,moss[h]);disk(x-2,y-2,3,1,moss[Math.min(3,h+1)])}
      function sprig(x,y){
        let h=5+pick(9);l(x,y,x-1,y-h,moss[2]);l(x-1,y-h,x-2,y-h-4,'#d59b56',2);
        l(x,y,x+4,y-h+4,moss[3]);l(x,y,x-5,y-h+5,moss[1])
      }
      for(let x of [16,371])for(let y=31;y<212;y+=15){
        b(x,y,13,15,'#233e41');b(x+pick(5),y+2,6,1,'#5b8e80')
      }
      circ(200,122,53,45,mint);
      for(let j=0;j<8;j++){
        let a=j*Math.PI/4;
        for(let shift of [-1,1]){
          let px=200,py=122;
          for(let i=1;i<=25;i++){
            let u=i/25,v=shift*s(u*Math.PI)*7;
            let x=200+v*k(a)+u*42*s(a),y=122+v*s(a)-u*35*k(a);l(px,py,x,y,mint);px=x;py=y
          }
        }
      }
      b(0,0,400,28,'#98b98c');disk(164,14,13,13,'#ffdc8f');
      for(let j=0;j<2;j++)for(let x=0;x<400;x++){
        let h=r(12+j*9+4*s((x+j*13)/22)+2*s(x/6)+pick(2));b(x,h,1,29-h,j?'#396558':'#6b9b7a')
      }
      for(let x of [78,200,322]){
        for(let d of [-17,13]){b(x+d,10,5,17,'#583931');b(x+d+1,10,2,17,'#bd6c4b')}
        b(x-22,14,45,3,'#723b30');b(x-23,14,46,1,'#f2925b');
        for(let h=-28;h<=28;h++){let y=3+r(6*Math.abs(s(h/13)));b(x+h,y,1,4,'#1e3c3d');b(x+h,y-1,1,1,'#60735c')}
        for(let d of [-10,10]){b(x+d,15,1,4,'#3e3030');disk(x+d,20,2,3,'#ec9567');b(x+d,18,1,4,'#ffe293')}
      }
      b(0,26,400,8,'#192d33');
      for(let x=0;x<400;x+=19){b(x,26,18,6,'#476b64');b(x,26,18,1,'#87a37d')}
      b(0,213,400,11,'#163b3d');
      for(let i=0;i<42;i++)b(pick(400),214+pick(10),2+pick(7),1,'#46776b');
      for(let x of [0,389]){
        for(let y=29;y<224;y+=18){b(x,y,11,17,'#284744');b(x,y,11,2,'#496e5d')}
        for(let j=0;j<83;j++)leaf(x+pick(16)-2,25+pick(201),pick(3));
        for(let i=0;i<16;i++)sprig(x+pick(18)-3,60+pick(160))
      }
      for(let x of [3,44,118,260,360,395])for(let i=0;i<25;i++)leaf(x+pick(32)-17,1+pick(13),pick(3));
      for(let i=0;i<25;i++){
        let x=pick(397);sprig(x,222);leaf(x,221,pick(3));if(i%4===0){disk(x,217,3,1,'#f08d9d');b(x-1,215,3,2,'#ffdbb7')}
      }
    }
    if(w===3){
      const ice='#507393';
      for(let i=0;i<14;i++){let x=pick(410)-50,y=36+pick(176);l(x,y,x+35,y-16,'#9ef4f615',2);l(x+9,y,x+42,y-15,'#aeecff0d')}
      for(let j=0;j<6;j++){
        let a=Math.PI*j/3;let P=(x,y)=>[200+k(a)*x-s(a)*y,122+(k(a)*y+s(a)*x)*.84];
        l(...P(0,0),...P(0,50),ice,2);
        for(let d of [-1,1]){
          l(...P(0,22),...P(9*d,32),ice,2);
          l(...P(0,31),...P(12*d,43),ice,2)
        }
      }
      circ(200,122,58,49,ice);
      for(let i=0;i<2;i++)for(let sign of [-1,1]){
        let y=i?195:44,x=sign>0?349:51;
        l(x-sign*60,y,x,y,ice);l(x,y,x+22*sign,y+(i?-22:22),ice);l(x+22*sign,y+(i?-22:22),x+22*sign,y+(i?-43:43),ice);
        disk(x-sign*60,y,2,2,ice);disk(x+22*sign,y+(i?-43:43),2,2,ice)
      }
      b(0,0,400,31,'#233261');
      for(let x=0;x<400;x++){
        let y=12+s(x/45)*8+s(x/21)*3;
        for(let i=0;i<8;i++)b(x,y+i,1,2,['#2c4374','#365888','#4a7e9b','#52b3b9','#52d9cd','#4aafbf','#43789a','#355082'][i]);
        if(!pick(6))b(x,pick(23),1,1,'#a7e7ff')
      }
      for(let x=-10;x<440;x+=19){
        let h=8+pick(18);
        for(let d=-h;d<=h;d++){
          const y=31-h+Math.abs(d);b(x+d,y,1,32-y,d<0?'#657eb3':'#435b95');
          if(Math.abs(d)<h*.45)b(x+d,y,1,2+pick(4),d<0?'#b9e5ff':'#89b1e3')
        }
      }
      for(let y of [30,213]){
        b(0,y,400,4,'#223354');b(1,y,398,1,'#7acbe0');
        for(let x=0;x<401;x+=23)b(x,y+2,18,1,'#487da1')
      }
      function prism(x,y,h){
        let a=r(h*.28);
        for(let d=-a;d<a;d++){
          let j=r(Math.abs(d)*1.6);
          b(x+d,y-h+j,1,h-j,d<0?'#68c7e8':'#527ac3');
          b(x+d,y-h+j,1,Math.min(h-j,h*.4-j*.3),d<0?'#cbf4ff':'#a9b8fc')
        }
        b(x,y-h,1,h,'#a6f5fa')
      }
      for(let x of [0,390]){
        b(x,20,10,204,'#172644');
        for(let i=0;i<11;i++){let y=27+i*19;prism(x+5,y,18+pick(15));prism(x?389:10,y+2,9+pick(12));disk(x+4,y+3,9,2,'#98d2e4')}
      }
      for(let x of [29,90,147,260,310,370]){prism(x,224,11+pick(8));prism(x+7,224,8)}
    }
    if(w===4){
      const brass='#654150';
      for(let x of [30,360]){
        b(x,32,10,182,'#261e30');for(let y=33;y<212;y+=5)b(x+2,y,6,2,'#503241')
      }
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        for(let h=0;h<10;h++)l(200+27*k(a+h*.013),122+23*s(a+h*.013),200+47*k(a+.28+h*.013),122+39*s(a+.28+h*.013),brass)
      }
      circ(200,122,53,45,brass);circ(200,122,24,20,brass);circ(200,122,14,12,brass);
      b(0,0,400,33,'#24182a');
      for(let x=0;x<415;x+=50){
        b(x+5,0,39,28,'#523043');b(x+10,5,29,22,'#1d1727');
        for(let i=0;i<5;i++)b(x+12,7+4*i,25,4,['#842f36','#cb4332','#f36c37','#ffa53c','#ffdb72'][i]);
        for(let j=0;j<4;j++)b(x+15+j*6,7,3,20,'#552a31');
        b(x,0,5,30,'#694353');b(x,4,5,3,'#352437');b(x,18,5,3,'#352437')
      }
      for(let y of [27,214]){
        b(0,y,400,9,'#231b2a');b(0,y,400,1,'#995440');
        for(let x=0;x<405;x+=29){
          for(let d=0;d<3;d++)l(x+d,y+6,x+d+4,y+2,'#b87945');
          b(x+12,y+3,10,2,'#65414c')
        }
      }
      for(let x of [0,383]){
        b(x,0,17,224,'#271e2e');b(x+3,0,11,224,'#d44322');b(x+6,0,5,224,'#ff9d39');
        for(let i=0;i<80;i++)b(x+4+pick(7),pick(224),3,2,pick(3)?'#ff7237':'#ffe278');
        for(let y=4;y<224;y+=36){
          b(x,y,17,11,'#241a27');b(x,y+1,17,7,'#563745');b(x,y+7,17,1,'#94534a');
          for(let dx of [1,12]){b(x+dx,y+2,3,3,'#241a27');b(x+dx,y+2,2,1,'#d89c71')}
        }
      }
      for(let x of [52,151,253,351])for(let j=0;j<4;j++){b(x+j%2,5*j,4-j%2*2,6,'#140f1e');b(x+1,1+j*5,2,3,'#59303d')}
    }
    return pic
  }
  return function flightFloor(c,t,w){
    c.drawImage(cache[w]||(cache[w]=board(w)),0,0);
    c.save();
    const b=(x,y,a,d,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),a,d)};
    if(w===1){
      for(let i=0;i<27;i++){
        let y=(i*41+t*.083)%224,x=(i*157+430-y*.16)%415;
        b(x,y,1,4,'#b8cdff32');b(x-1,y+4,1,2,'#b8cdff22')
      }
      for(let x of [0,386])for(let i=0;i<3;i++)b(x+3,82+i*14,8,2,(Math.floor(t/330)%3===i)?'#ff87e5':'#6f5373')
    }else if(w===2){
      for(let i=0;i<18;i++){
        let x=16+i*89%369+6*Math.cos(i+t/1000),y=46+i*53%161+4*Math.sin(i*3+t/660);
        if(Math.sin(i+t/490)>.32){b(x-1,y-1,3,3,'#c0ed662e');b(x,y,1,1,'#d3fb8b')}
      }
    }else if(w===3){
      for(let i=0;i<33;i++){
        let x=i*53%400+7*Math.cos(t/1100+i),y=(i*91+t*(.012+i%4*.003))%224;
        b(x,y,1+i%2,1,i%5?'#def4ff65':'#d2f1ffbb')
      }
    }else{
      for(let i=0;i<34;i++){
        let drift=(t*.018+(i*57))%51,x=5+i*31%381+4*Math.sin(t/440+i);
        let y=i%3?224-drift:28-drift;
        b(x,y,1,2,drift<22?'#ffb44cb7':'#ff795657')
      }
    }
    c.restore()
  }
})();

;
/* SUPREME ANHEDONIA. The boss and every hurtbox live in the same 400 x 224 world. */
const supremeVoid = (()=>{
  const {sin,cos,hypot,atan2,min,max,round,floor,abs,PI}=Math;
  const body=[
  '.......G......G.......',
  '......GY......YG......',
  '......GYSSSSSSYG......',
  '.....SGGYYYYYYGGS.....',
  '....SNNNGGGGGGNNNS....',
  '...SNVVVNNNNNNVVVNS...',
  '...SNWVVVVVVVVVVVNS...',
  '..SNWYVVVVVVVVVVVVNS..',
  '..SNVVSSSVVVVSSSVVNS..',
  '..SNVVKRRKVVKRRKVVNS..',
  '..SNVVKKRKVVKRKKVVNS..',
  '...SNVVVGGGGGGVVVNS...',
  '...SSNNGOYYYYOGNNSS...',
  '..SGGSSOGGGGGGOSSGGS..',
  '.SGVGGSSOOOOOOSSGGVGS.',
  '.SNVVGYYYYYYYYYYGVVNS.',
  'SNVVNNNGGGGGGGGNNNVVNS',
  'SNVVNNSNNNNNNNNSNNVVNS',
  'SGWNNNSNKKKKKKNSNNNWGS',
  '.SYNNNSNKKKKKKNSNNNYS.',
  '.SGVNNSSKKKKKKSSNNVGS.',
  '..SNNNVSGGGGGGSVNNNS..',
  '..SNVNVVSSGGSSVVNVNS..',
  '.SNNVNVNNNYYNNNVNVNNS.',
  '.SNNSNNYNNGGNNYNNSNNS.',
  '.SN.SNGGNGYYGNGGNS.NS.',
  '.S..SNG.SGYYGS.GNS..S.',
  '....SN..SGGGS...NS....',
  '....S....SGS.....S....'
  ];
  const wing=[
    '........................Y',
    '......................YYW',
    '....................YYWWG',
    '.................SGGWWVGS',
    '...............SGYWWVVNS.',
    '.............SGYVVVVNGS..',
    '...........SGYVVVVNGGS.YY',
    '........SGGYVVVNNGGSSYYG.',
    '......SGYVVVNNNGSVVVVGS..',
    '....SGYVVNVNGGSNVVNNGS...',
    '...SYVVVNGGSSNVVNNGS.....',
    '..SYVVNGGSSNVVNNGGSSYYGG.',
    '.SYVNGGSVVVNNGGSVVNNGSS..',
    '.SGGSVVNNGGGSVVNNNGS.....',
    'SGSSNNNGSSVVVNGSSS.......',
    'SNNNGSSVVNNGGSSVVVYGG....',
    'SNGSSVVNGGSSVVVNNGSS.....',
    'SNSVVNGSSVVNNGGSS........',
    'SSNNGSSVNNGGSS...........',
    'SSGSSNNGSSSSSS..........',
    '.SSVNGSGVVNGG............',
    '.SNGSNNGSS...............',
    '..SSVNGS.................',
    '..SNGS...................'
  ];
  const colors=[
    {S:'#100923',N:'#302056',V:'#8f63bd',Y:'#ffe696',W:'#fffae0',R:'#ff356f',K:'#080519',O:'#d75d60',G:'#b27b45'},
    {S:'#11081c',N:'#451643',V:'#b24278',Y:'#ffcca6',W:'#fff6d6',R:'#77ffff',K:'#090414',O:'#e54e4b',G:'#d6655d'},
    {S:'#050a1c',N:'#152448',V:'#4679aa',Y:'#9bf7fc',W:'#fffbe7',R:'#ffe847',K:'#070418',O:'#e68c53',G:'#468eca'}
  ];
  const moves={
    bars:['SUNDER / FIND A GAP','斷光 · 移到空隙',.8,'#ff739b'],
    needles:['NEEDLE STORM / WEAVE','星刺 · 穿過縫隙',.78,'#f8b156'],
    wake:['ECHOES / KEEP MOVING','殘響 · 保持移動',1.05,'#f5a8f9'],
    dive:['WINGFALL / SIDESTEP','墜翼 · 側身避開',.68,'#ff8c68'],
    tide:['COLLAPSE / JUMP THE RING','坍縮 · 跳過光環',.6,'#8ff7ff'],
    haven:['ECLIPSE / ENTER THE LIGHT','日蝕 · 躲進光圈',1.15,'#93f8e1']
  };
  const orders=[['bars','dive','needles','wake','dive'],['tide','wake','bars','needles','dive'],['haven','needles','bars','dive','tide','wake','dive']];
  const make=()=>({type:'boss',supreme:true,exposed:0,x:200,y:103,hp:66,max:66,phase:1,clock:0,morph:0,hit:0,
    wind:0,duration:0,impact:0,charge:0,dir:1,move:'',timer:.52,turn:0,points:[],echo:null});
  function damage(e,amount){
    if(e.morph>0)return e.hp;
    // The halo takes glancing hits until the boss strikes. A perfect dodge overloads it.
    const guard=(e.wind>0||e.charge>0)&&e.exposed<=0;
    const factor=(guard?.24:e.exposed>0?1.12:.82)*(battle.weapon===2?.67:1);
    const loss=Math.max(.1,round(amount*factor*10)/10);
    const next=max(0,round(10*(e.hp-loss))/10),gate=66-22*e.phase;
    if(e.phase<3&&next<=gate){
      e.phase++;e.exposed=0;e.morph=1.04;e.turn=0;e.move='';e.echo=null;e.wind=e.charge=e.impact=e.timer=0;
      e.homeX=e.x;e.homeY=e.y;
      battle.shots=[];battle.mines=[];battle.shake=3;
      particles(e.x,e.y-30,colors[e.phase-1].Y,22);
      for(let i=0;i<4;i++)tone([123,185,246,370][i],.25,'triangle',.28,70,sfxBus,i*.1);
      return gate;
    }
    return next;
  }
  function prepare(e){
    const b=battle,order=orders[e.phase-1],move=order[e.turn++%order.length];
    const a=atan2(b.y-e.y,b.x-e.x);
    e.move=move;e.wind=e.duration=moves[move][2]*(1-.072*(e.phase-1));e.impact=0;
    e.tx=b.x;e.ty=b.y;e.ax=cos(a);e.ay=sin(a);
    if(move==='dive'){
      let cap=(pos,d,lo,hi)=>abs(d)<.001?1e5:((d<0?lo:hi)-pos)/d;
      e.len=max(0,min(215,cap(e.x,e.ax,22,378),cap(e.y,e.ay,64,201)));
    }else if(move==='bars'){
      e.crosswise=(e.turn+e.phase)%2===0;
      e.pitch=70-6*(e.phase-1);
      e.centers=[];
      for(let i=-8;i<=8;i++){
        const v=(e.crosswise?e.ty:e.tx)+i*e.pitch;
        if(v>=-20&&v<=(e.crosswise?BH:BW)+20)e.centers.push(v)
      }
    }else if(move==='needles'){
      e.rays=Array.from({length:7+e.phase*2},(_,i)=>a+TAU*i/(7+2*e.phase));
    }else if(move==='wake'){
      e.points=[{x:b.x,y:b.y}];
    }else if(move==='haven'){
      // The sanctuary is always reachable without a dash.
      e.tx=clamp(b.x+(b.x<200?1:-1)*68,36,BW-36);
      e.ty=clamp(b.y+(b.y<120?1:-1)*32,48,BH-32)
    }
    const hz=[247,330,277,175,131,523][Object.keys(moves).indexOf(move)];
    tone(hz,.15,'triangle',.38,hz*1.3);tone(hz*1.5,.14,'triangle',.32,hz*1.5,sfxBus,.13)
  }
  function strike(e){
    const b=battle;
    e.timer=[.54,.41,.32][e.phase-1];e.impact=.17;
    if(e.move==='dive'){
      e.speed=385+e.phase*45;e.charge=e.len/e.speed;
      if(e.len<1&&hypot(b.x-e.x,b.y-e.y)<=19)playerHit(e.x,e.y);
      sfx('dash')
    }else if(e.move==='bars'){
      if(e.centers.some(v=>abs((e.crosswise?b.y:b.x)-v)<=15))playerHit(e.tx,e.ty);
      tone(530,.26,'sawtooth',.2,67)
    }else if(e.move==='needles'){
      for(const a of e.rays)shoot(e,a,102+e.phase*15,'#ffb873');
      tone(880,.17,'triangle',.4,126)
    }else if(e.move==='wake'){
      for(const p of e.points){
        if(hypot(b.x-p.x,b.y-p.y)<25)playerHit(p.x,p.y);
        particles(p.x,p.y,'#eb9cfa',11);
      }
      tone(196,.3,'square',.2,42);
    }else if(e.move==='haven'){
      if(hypot(b.x-e.tx,b.y-e.ty)>33)playerHit(e.x,e.y);
      particles(e.tx,e.ty,'#d3fff4',19);
      tone(75,.5,'sawtooth',.22,30);
    }else if(e.move==='tide'){
      e.echo={x:e.tx,y:e.ty,r:123,passed:false};
      e.timer=.78;tone(670,.54,'triangle',.22,42)
    }
  }
  function tick(e,dt){
    if(!e.hp||battle.mode!=='play')return;
    const b=battle;
    e.exposed=max(0,e.exposed-dt);e.clock+=dt;e.hit=max(0,e.hit-dt);e.impact=max(0,e.impact-dt);
    if(e.morph>0){
      e.morph=max(0,e.morph-dt);const p=1-(e.morph/1.04)**2;
      e.x=e.homeX+(200-e.homeX)*p;e.y=e.homeY+(103-e.homeY)*p;
      if(!e.morph)prepare(e);
      return
    }
    if(e.charge>0){
      const step=min(e.charge,dt)*e.speed;
      e.x+=e.ax*step;e.y+=e.ay*step;e.charge=max(0,e.charge-dt);
      if(hypot(e.x-b.x,e.y-b.y)<19)playerHit(e.x,e.y);
      return
    }
    if(e.echo){
      const q=e.echo;
      const prev=q.r;q.r=max(0,q.r-dt*(e.phase===3?246:211));
      const r=hypot(b.x-q.x,b.y-q.y);
      if(!q.passed&&r>=q.r-4&&r<=prev+8){q.passed=true;playerHit(q.x,q.y)}
      if(!q.r)e.echo=null;
    }
    if(e.wind>0){
      e.wind=max(0,e.wind-dt);
      // Sample the last echo early enough to sidestep it at walking speed.
      if(e.move==='wake'&&e.points.length<3&&e.duration-e.wind>=e.points.length*.235)e.points.push({x:b.x,y:b.y});
      if(!e.wind)strike(e);return
    }
    e.timer-=dt;
    const dx=b.x-e.x,dy=b.y-e.y,d=hypot(dx,dy)||1;
    if(!e.impact&&d>46){
      let v=min((91+15*e.phase)*dt,d-46);
      e.x=clamp(e.x+dx/d*v,22,378);e.y=clamp(e.y+dy/d*v,64,201)
    }
    if(e.timer<=0)prepare(e)
  }
  function spark(c,x,y,col,n=2){
    box(c,x-n,y,2*n+1,1,col);box(c,x,y-n,1,2*n+1,col);
  }
  function draw(c,e){
    const s=e.clock,x=round(e.x),y=round(e.y),p=colors[e.phase-1],bob=round(2*sin(s*4));
    const bodyY=max(17,y-63+bob),k=min(2,(y-bodyY+2)/29);
    c.save();
    if(battle.mode==='play'&&battle.y<y&&abs(battle.x-x)<58&&y-battle.y<64)c.globalAlpha*=.55;
    box(c,x-22,y-2,44,5,'#08041c90');box(c,x-15,y+3,30,2,'#07051c70');
    const wingGlow=e.wind>0?moves[e.move][3]:p.Y;
    for(let d of [-1,1]){
      c.save();c.translate(x+d*11,bodyY+35);
      c.scale(d,1);c.rotate(.09*sin(s*4)+.15-(e.wind>0?.23:0));
      sprite(c,0,-36,wing,p,2);
      if(e.phase>1){c.scale(.74,.74);c.rotate(.67);sprite(c,0,-31,wing,p,2)}
      if(e.phase>2){c.scale(.75,.75);c.rotate(.43);sprite(c,0,-20,wing,p,2)}
      c.restore();
      for(let i=0;i<4;i++){
        const a=PI*(i+1)/5;
        let px=x+d*(31+i*8),py=y-15-i*4+sin(s*2+a)*4;
        box(c,px-1,py-4,3,8,p.N);box(c,px,py-2,1,4,wingGlow)
      }
    }
    sprite(c,x-k*11,bodyY,body,e.hit>.075?{...p,V:'#fff4dd',N:'#e18e8b'}:p,k);
    for(let j=0;j<38;j++){
      const a=j*TAU/38+s*.65;
      if((j%12)<3)continue;
      const u=x+cos(a)*24,v=bodyY+2+sin(a)*5+cos(a)*3;
      box(c,u-1,v-1,4,3,p.G);box(c,u-1,v-1,3,1,p.Y)
    }
    const cy=bodyY+19.3*k;
    for(let j=0;j<18;j++){
      let a=j*TAU/18+s*2;
      box(c,x+cos(a)*10-1,cy+sin(a)*9-1,3,3,p.G)
    }
    for(let j=-6;j<=6;j++){
      let hw=round(Math.sqrt(43-j*j));box(c,x-hw,cy+j,hw*2+1,1,p.K);
    }
    for(let j=-13;j<14;j++)box(c,x+j,cy-j*.24,1,1,abs(j)<5?p.W:wingGlow);
    if(!e.morph&&battle.mode==='play'){
      if(e.exposed>0){
        for(let j=0;j<6;j++){let a=j*TAU/6+s;spark(c,x+cos(a)*24,cy+sin(a)*23,'#ffeb8b',2)}
        ring(c,x,cy,13,'#ffdf6c',2)
      }else if(e.wind>0||e.charge>0){
        for(let j=0;j<18;j++){
          let a=j*TAU/18+s*1.9,r=20+sin(s*5);
          let u=x+cos(a)*r,v=cy+sin(a)*r;
          box(c,u-2,v-2,5,5,'#111135');box(c,u-1,v-1,3,3,'#94eaff')
        }
      }
    }
    if(e.morph){
      ring(c,x,y-31,37+e.morph*17,p.Y,2);
      for(let i=0;i<10;i++)spark(c,x+42*cos(i*TAU/10+s),y-31+42*sin(i*TAU/10+s),p.W)
    }
    c.restore()
  }
  function sky(c,s,phase){
    const hues=[['#100f2e','#281646','#482153','#a34a70','#ec867b'],['#160c25','#461536','#7a204b','#cc4566','#fa8d70'],['#0c1129','#121b42','#203b67','#357095','#86ced7']][phase-1];
    const p=colors[phase-1];
    box(c,0,0,400,224,'#151028');
    for(let j=0;j<5;j++)box(c,0,j*16,400,16,hues[j]);
    for(let j=0;j<50;j++){
      let x=(j*43+9)%400,y=(j*j*11+13)%73;
      if(j%7===0)spark(c,x,y,p.Y,1);else box(c,x,y,1+(j%3),1,p.W)
    }
    const sx=200,sy=48;
    for(let y=-38;y<38;y++){
      const w=round(Math.sqrt(38*38-y*y));
      box(c,sx-w,sy+y,2*w,1,y%3===1?hues[3]:p.Y);
      if(abs(y)<34){const u=round(Math.sqrt(34*34-y*y));box(c,sx-u+2,sy+y-2,2*u,1,'#08051c')}
    }
    for(let j=0;j<26;j++){
      let a=s*.25+j*TAU/26;
      box(c,sx+cos(a)*62-4,sy+sin(a)*7-12*cos(a),9,2,j%2?p.G:p.Y)
    }
    for(let j=0;j<13;j++){
      let x=j*33-6,h=9+j*53%29;
      if(j===6)continue;
      box(c,x,78-h,19,h,'#221237');box(c,x+3,76-h,13,3,'#311644');
      for(let k=0;k<2;k++)box(c,x+5+k*7,82-h,2,6,hues[3]);
      for(let k=0;k<7;k++)box(c,x+k+3,78-h-2*k,13-2*k,2,'#1d142f')
    }
    for(let j=0;j<15;j++){
      const y=78+j*10;
      box(c,0,y,400,10,j%2?'#171532':'#15152e');
      box(c,0,y,400,1,j%4?'#302248':'#47305e');
      let width=15+j*4;
      for(let k=0;k<11;k++)box(c,(k*43+floor(s*7)+j*13)%(width*2)+200-width,y+(k*23)%9,k%5+2,1,j%3?hues[2]:hues[3]);
    }
    for(let i=-6;i<=6;i++)line(c,200+i*26,78,200+i*76,224,'#3a254957',1);
    for(let d of [-1,1])for(let i=0;i<6;i++){
      let x=200+(191-i*7)*d,y=198-21*i;
      box(c,x-4,y,8,4,'#8c5f8f');box(c,x-3,y-1,6,2,p.Y);
      box(c,x-1,y-7,2,5,p.G);spark(c,x,y-8,p.Y)
    }
    for(let i=0;i<30;i++){
      let x=(i*57+floor(s*4))%400,y=224-(i*51+floor(s*(i%5+14)))%224;
      box(c,x,y,1,2,i%2?'#efc5ff9a':'#ff988499')
    }
  }
  function scene(c){
    const e=battle.boss,s=e.clock,phase=e.phase;
    sky(c,s,phase);
    c.save();
    const m=moves[e.move],live=e.wind>0||e.impact>0||e.charge>0||e.echo;
    const progress=e.wind>0?1-e.wind/e.duration:1;
    const col=m&&live?m[3]:colors[phase-1].Y;
    if(live){
      const fill=col+(e.wind>0?'42':'aa'),edge=e.wind>0?col:'#ffffef';
      if(e.move==='bars'){
        for(const v of e.centers){
          if(e.crosswise){
            box(c,0,v-15,BW,30,fill);
            for(const d of [-1,1])box(c,0,v+15*d,BW,1,edge);
            box(c,0,v,BW,e.wind?1:4,edge);
          }else{
            box(c,v-15,0,30,BH,fill);
            for(const d of [-1,1])box(c,v+15*d,0,1,BH,edge);
            box(c,v,0,e.wind?1:4,BH,edge)
          }
        }
      }else if(e.move==='dive'){
        const r=e.charge?e.charge*e.speed:e.len;
        const tx=e.x+e.ax*r,ty=e.y+e.ay*r;
        if(e.wind||e.charge){
          c.lineCap='round';line(c,e.x,e.y,tx,ty,fill,38);
          for(let d of [-19,19])line(c,e.x+e.ay*d,e.y-e.ax*d,tx+e.ay*d,ty-e.ax*d,edge,1);
          line(c,e.x,e.y,tx,ty,edge,2);ring(c,tx,ty,19,edge,1);
          c.lineCap='butt';
        }
      }else if(e.move==='needles'){
        for(let a of e.rays){
          line(c,e.x,e.y,e.x+cos(a)*400,e.y+sin(a)*400,col+'80',1);
          let r=18+progress*39;
          spark(c,e.x+cos(a)*r,e.y+sin(a)*r,col,2);
        }
      }else if(e.move==='wake'){
        for(let p of e.points){
          ring(c,p.x,p.y,25,edge,2);
          c.fillStyle=fill;c.fill();
          ring(c,p.x,p.y,24*(1-progress),edge,1)
        }
      }else if(e.move==='tide'){
        let r=e.echo?e.echo.r:123;
        ring(c,e.tx,e.ty,r,col,e.wind?1:8);
        ring(c,e.tx,e.ty,r,'#fff',1);
        for(let j=0;j<22;j++){
          const a=s+j*TAU/22;
          spark(c,e.tx+cos(a)*r,e.ty+sin(a)*r,col);
        }
      }else if(e.move==='haven'){
        c.beginPath();c.rect(0,0,BW,BH);c.moveTo(e.tx+33,e.ty);
        c.arc(e.tx,e.ty,33,0,TAU);c.fillStyle=e.wind?'#f632894c':'#fc348ec0';c.fill('evenodd');
        ring(c,e.tx,e.ty,33,col,3);c.fillStyle='#55ede03a';c.fill();
        ring(c,e.tx,e.ty,30,'#fff',1);
        spark(c,e.tx,e.ty,col,7);
        for(let i=0;i<4;i++){
          let a=i*PI/2,r=48-progress*14;
          line(c,e.tx+cos(a)*r,e.ty+sin(a)*r,e.tx+cos(a)*(r+7),e.ty+sin(a)*(r+7),col,3)
        }
      }
    }
    const text=e.morph?L('PHASE ','階段 ')+['I','II','III'][phase-1]:live?L(m[0],m[1]):'';
    if(text){
      c.font='bold 11px monospace';c.textAlign='center';c.textBaseline='middle';
      let w=round(c.measureText(text).width/2)+14;
      box(c,200-w,0,w*2,17,'#0d091ef0');
      c.fillStyle=col;c.fillText(text,200,8);
      let r=w*(e.morph?1-e.morph/1.04:progress);
      box(c,200-r,16,2*r,1,col)
    }
    c.restore();
  }
  function arrival(c,t){
    c.save();
    const start=clamp((t-.14)/.93,0,1);
    if(t<1.14){
      c.beginPath();
      for(let d of [1,-1])for(let i=0;i<=28;i++){
        let y=(d===1?i:28-i)*8,x=200+sin(y*.086)*6+sin(y*.42)*4+d*(start*start*246+2);
        c.lineTo(x,y)
      }
      c.closePath();c.strokeStyle='#ffe1a2';c.lineWidth=3;c.stroke();c.clip();
    }
    sky(c,t,1);
    if(t>.58){
      let k=clamp((t-.58)/.59,0,1),scale=1-(1-k)**3+.23*sin(k*PI);
      const e=make();e.clock=t;
      c.save();c.translate(200,87-48*(1-k)**2);c.scale(scale,scale);c.translate(-200,-82);
      draw(c,e);c.restore();
    }
    if(t>1.12){
      let k=clamp((t-1.12)*4,0,1);
      c.globalAlpha=k;
      let w=148*k;
      box(c,200-w,130,2*w,39,'#0b061ff0');
      for(let y of [130,168])box(c,200-w,y,2*w,1,'#e8b479');
      c.font='bold 20px monospace';c.textBaseline='middle';c.textAlign='center';
      c.fillStyle='#b33463';c.fillText('SUPREME ANHEDONIA',201,153);
      c.fillStyle='#ffedb0';c.fillText('SUPREME ANHEDONIA',200,151);
      for(let d of [-1,1])spark(c,200+d*124,150,'#fff4d0',5);
    }
    c.restore();
  }
  return {make,tick,damage,scene,draw,arrival};
})();
function makeSupreme(){return supremeVoid.make()}
function tickSupreme(e,dt){supremeVoid.tick(e,dt)}
function supremeHP(e,amount){return supremeVoid.damage(e,amount)}
function paintSupremeScene(c,t){supremeVoid.scene(c)}
function paintSupreme(c,e,t){supremeVoid.draw(c,e)}
function paintSupremeArrival(c,time){supremeVoid.arrival(c,time)}

;

/* Leave the victory scene on the screen. The next encounter opens inside it. */
function underSky(){
 stopMusic();
 let seq=[62,69,74,77,73,69,64,67,62,65,69,74,77,76,73,69,60,67,72,75,79,75,72,67,58,65,70,74,73,70,65,61];
 musicStep=0;
 musicTimer=setInterval(()=>{
  if(document.hidden||battle.mode!=='play'||!battle.boss?.supreme||portState.room!=='battle')return;
  let i=musicStep++,n=seq[i%32],v=battle.boss.phase,f=n=>440*2**((n-69)/12);
  if(i%2===0||v===3)tone(f(n),.13,'triangle',.42,f(n),musicBus);
  if(i%4===0){
    let a=f([38,38,36,34][(i>>3)%4]);
    tone(a,.35,'sawtooth',.19,a,musicBus);tone(118,.17,'sine',.53,35,musicBus)
  }
  if(v>1&&i%4===3)tone(f(n+12),.105,'square',.11,f(n+12),musicBus);
  if(i%8===4||v===3&&i%8===6)tone(840,.082,'triangle',.28,85,musicBus)
 },108)
}
function showNextBattle(){
 const next=document.getElementById('secret-continue');
 if(!next)return;
 next.textContent=L('CONTINUE','繼續')+'  ▸';next.hidden=false;
 next.focus({preventScroll:true})
}
function beginAmbush(){
 const b=battle;
 if(!b.active||b.mode!=='win'||b.boss?.supreme||portState.room!=='battle')return;
 soundInit();stopMusic();keys.clear();b.mode='ambush';b.arrival=0;b.last=0;
 battleOverlay();battleHUD();document.querySelector('#battle-canvas')?.focus({preventScroll:true});
 tone(659,.22,'triangle',.22,493)
}
function arenaFrame(t,dt){
 let b=battle;
 if(!b.active)return;
 if(b.mode==='ambush'||b.mode==='win'&&!b.boss?.supreme){
   let cv=document.querySelector('#battle-canvas');if(!cv)return;
   let c=cv.getContext('2d');c.save();victoryScene(c,t);c.restore();
   if(b.mode==='win')return;
   let past=b.arrival;
   b.arrival=Math.min(2.8,b.arrival+dt);
   if(past<.22&&b.arrival>=.22){
    tone(970,.5,'sawtooth',.27,50);tone(115,.82,'triangle',.55,32)
   }
   if(past<1.35&&b.arrival>=1.35){
    [74,110,139,207].forEach((f,j)=>tone(f,.88,'sawtooth',.18,f*.5,sfxBus,j*.03))
   }
   paintSupremeArrival(c,b.arrival);
   if(b.arrival>=2.8)startSupreme();
   return
 }
 battleTick(t)
}
function startSupreme(){
 const old=battle;
 if(old.mode!=='ambush'&&!(old.mode==='lose'&&old.boss?.supreme))return;
 const save=old.mode==='ambush'?{weapon:old.weapon,build:old.build.slice(),buffs:old.buffs.slice(),elapsed:old.elapsed,record:old.record,perfect:old.perfect,kills:old.kills,ult:Math.max(55,old.ult)}:old.voidSave;
 stopMusic();soundInit();
 battle={...battleNew(),...save,voidSave:save,mode:'play',wave:5,stage:2,inv:1.2,x:200,y:175,hp:3,
  boss:makeSupreme(),enemies:[],notice:0,revive:true};
 stageReset();battleOverlay();battleHUD();startMusic();
 document.querySelector('#battle-canvas')?.focus({preventScroll:true})
}
function endOfNight(c,t){
 const b=battle,k=b.cut;
 c.save();c.textAlign='center';c.textBaseline='alphabetic';c.imageSmoothingEnabled=false;
 if(k<1.25){
  paintSupremeScene(c,t);
  c.save();c.globalAlpha=Math.max(0,1-k/.96);paintSupreme(c,b.boss,t);c.restore();
  for(let i=0;i<75;i++){
   let a=i*2.4,r=k*(55+i*1.64);
   box(c,b.boss.x+Math.cos(a)*r,b.boss.y-26+Math.sin(a)*r,3,3,['#fffbdc','#83fbf2','#f1adff'][i%3])
  }
 }else{
  c.save();c.scale(BW/640,BH/320);paintVillage(c,t,-1);
  for(let i=0;i<4;i++){
   window.paintTownHero(c,230+i*59,248-Math.max(0,Math.sin(k*7-i*.8))*16,t,i<2?1:-1,true,i)
  }
  c.restore();
  c.fillStyle='#17162dd9';c.fillRect(0,0,BW,64);
  c.fillStyle='#ffdf94';c.font='bold 11px monospace';c.fillText('SUPREME ANHEDONIA   /   0 HP',200,21);
  c.font='bold 20px monospace';c.fillStyle='#fff5de';c.fillText(L('WELCOME HOME','歡迎回家'),200,46);
  for(let i=0;i<64;i++)box(c,(i*79+Math.sin(k+i)*26+400)%400,66+(i*21+k*38)%160,2,3,['#ff6988','#ffee72','#6ff5b8','#fff'][i%4]);
  if(k<1.65){c.globalAlpha=1-(k-1.25)/.4;box(c,0,0,BW,BH,'#fce6d3')}
 }
 c.restore()
}


;
/* Three little shops on the PRISM harbour walk. 640×320, painted on a square pixel grid. */
;var paintVillage=(()=>{
  const W=640,H=320,pi=Math.PI,C=[112,320,528],I='#342b48',G='#ffde86',WHT='#fff4c5';
  let g,seed,sky,front,clouds,glimmers=[],lamps=[],plumes=[];
  const R=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
  const pick=a=>a[R(a.length)];
  function layer(){let c=document.createElement('canvas');c.width=W;c.height=H;g=c.getContext('2d');g.imageSmoothingEnabled=false;return c}
  function b(x,y,w,h,color){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function line(x,y,xx,yy,col,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));
    for(let i=0;i<=n;i++)b(x+(xx-x)*i/n,y+(yy-y)*i/n,w,w,col)
  }
  function p(pts,col){
    let ys=pts.map(a=>a[1]),miny=Math.floor(Math.min(...ys)),maxy=Math.ceil(Math.max(...ys));
    for(let y=miny;y<maxy;y++){
      let points=[];
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){
        let [ax,ay]=pts[i],[bx,by]=pts[j];
        if((ay<=y&&by>y)||(by<=y&&ay>y))points.push(Math.round(ax+(bx-ax)*(y-ay)/(by-ay)))
      }
      points.sort((a,b)=>a-b);for(let i=0;i<points.length;i+=2)b(points[i],y,points[i+1]-points[i],1,col)
    }
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){let r=Math.round(w*Math.sqrt(1-(i/(h+.36))**2));b(x-r,y+i,2*r+1,1,c)}
  }
  function frame(x,y,w,h,cut,col){b(x+cut,y,w-2*cut,h,col);b(x,y+cut,w,h-2*cut,col);if(cut>2){b(x+2,y+cut-2,w-4,h-2*cut+4,col);b(x+cut-2,y+2,w-2*cut+4,h-4,col)}}
  function cloud(x,y,r){
    let color=pick(['#ffe6ae','#ffeabe','#fff3ca']);
    let cl=[[0,0,r,2],[-r*.54,-3,r*.39,3],[-r*.2,-7,r*.32,7],[r*.16,-5,r*.31,5],[r*.53,-2,r*.25,3]];
    for(let [dx,dy,w,h] of cl)oval(x+dx,y+dy,w,h,'#edad98');
    for(let [dx,dy,w,h] of cl)oval(x+dx-3,y+dy-2,w,h,color);
    for(let j=0;j<14;j++)b(x-r+R(2*r),y+R(7)-7,4+R(18),1+R(2),j%4?color:'#f5c2a0');
    b(x-r-9,y+4,19,1,color);b(x-r+16,y+6,r*.8,1,'#ffe1ae')
  }
  function backdrop(){
    sky=layer();
    const gradient=g.createLinearGradient(0,0,0,116);
    ['#527eac','#75b7ca','#f4c79a','#ffc285','#ed9078'].forEach((c,i)=>gradient.addColorStop(i/4,c));
    g.fillStyle=gradient;g.fillRect(0,0,W,150);
    for(let i=0;i<85;i++)b(R(640),R(86),8+R(65),1+R(2),'#fff1c51c');
    for(const r of [66,50,36,27,21])oval(214,48,r,r,'#ffde791f');
    oval(214,48,17,17,'#ffde85');oval(214,48,15,15,'#fff6bd');
    clouds=layer();for(let [x,y,r] of [[-10,42,57],[89,22,40],[149,47,41],[277,33,42],[364,61,62],[435,24,52],[517,39,31],[607,23,49],[644,42,42]])cloud(x,y,r);
    front=layer();
    // Ridge lines. The setting sun catches the western-facing slopes.
    for(let k=0;k<3;k++){
      let col=['#cc8884','#946e8c','#526283'][k],light=['#e7a285','#b3808d','#786586'][k];
      let yy=66+14*k;
      for(let x=0;x<640;x++){
        let base=yy+Math.sin(x/39+k*7)*8+Math.cos(x/15-k*6)*4+Math.sin(x/4+k*3)*2+R(2);
        let y=base+8*Math.cos((x-210)/47)-Math.abs(x-230)*.045;
        b(x,y,1,125-y,col);if((Math.cos(x/39+k*7)*8/39-Math.sin(x/15-k*6)*4/15)<-.08)b(x,y,1,4+R(4),light);
      }
    }
    for(let x=-6;x<W;x+=4+R(6)){
      let h=8+R(15)+(x>380?R(21):0),y=121-h,w=4+R(9);
      let shade=pick(['#5a587b','#6b6283','#75607e','#83657b']);
      b(x,y,w,h,shade);b(x,y,2,h,'#e39b7f');b(x-1,y,w,1,'#ffc783');
      if(!R(3)){b(x+2,y-3,3,3,shade);b(x+2,y-6,1,6,shade)}
      for(let i=0;i<7;i++)b(x+2+R(w-2),y+R(h),1+R(2),1,pick(['#ffbf7b','#c99989','#898ca7']));
    }
    // A faceted tower and a stepped harbour tower along the distant skyline.
    b(223,84,11,35,'#58506d');b(223,83,5,36,'#b98080');
    p([[223,85],[234,78],[234,86]],'#846680');
    line(223,85,233,79,'#ffca8e');line(223,85,223,76,'#f2a478');line(233,79,233,69,'#f5ac7c');
    for(let y=85;y<113;y+=12){line(223,y,233,y+12,'#dec198');line(233,y,223,y+12,'#d5aa93')}
    b(404,77,12,42,'#645576');b(404,76,3,43,'#bd8782');
    for(let y=78;y<117;y+=4){b(405,y,10,1,'#998098');b(408,y,1,2,'#ffbf87')}
    b(405,73,10,4,'#645576');b(406,71,8,4,'#6e5776');b(407,69,5,2,'#996c80');
    b(406,72,1,46,'#ebb38f');b(411,72,1,46,'#514e70');
    b(0,119,W,50,'#478ca2');b(0,119,W,2,'#ffd296');b(0,122,W,1,'#9cc9bd');
    for(let i=0;i<340;i++){
      let x=R(W),y=121+R(44);b(x,y,R(15)+2,1,pick(['#67acb2','#34446a70','#95c7bd','#a4d5c7','#729baa']));
      if(i<38)glimmers.push([x,y,R(6)])
    }
    for(let i=0;i<80;i++)b(192+R(41),122+R(37),R(12)+1,1,pick(['#f4a777','#ffda92','#ffefb9']));
    // Two little sailing boats between the shops.
    for(let [x,y,f] of [[217,144,1],[424,141,-1]]){
      b(x-11,y+2,22,2,'#514967');b(x-8,y+4,16,2,'#393852');b(x,y-17,1,20,I);
      p([[x+2*f,y-17],[x+2*f,y],[x+11*f,y]],'#fff3c8');
      p([[x-2*f,y-10],[x-8*f,y],[x-2*f,y]],'#ffc285');
      b(x-4,y-17,4,2,'#ed6653');b(x-12,y+6,25,1,'#a4cdc4')
    }
    b(0,162,W,20,'#735368');b(0,162,W,3,'#df9972');b(0,162,W,1,'#ffd09b');
    for(let x=-3;x<W;x+=21){b(x,154,6,18,'#553c55');b(x,154,3,18,'#ae6b57');b(x-1,153,8,3,'#ffcf85')}
  }
  const treeColors=[
    ['#1f434e','#28645c','#4e905e','#87b651','#c8d36a'],
    ['#253e55','#296267','#498e70','#70aa64','#afd170'],
    ['#443751','#805454','#b66b48','#ed973e','#ffd26e']
  ];
  function bush(x,y,r,k=0){
    const [dark,deep,mid,hi,top]=treeColors[k];
    oval(x,y,r,Math.round(r*.72),dark);
    oval(x-1,y-2,r-1,Math.round(r*.68),deep);
    for(let j=0;j<r*.66;j++){
      let a=j/(r*.66)*pi,X=x+Math.cos(a)*r*.68,Y=y-3-Math.sin(a)*r*.43;
      oval(X,Y,r*.34,Math.ceil(r*.28),deep);oval(X-1,Y-2,r*.31,Math.ceil(r*.26),mid);
      oval(X-2,Y-3,r*.28,Math.ceil(r*.18),hi)
    }
    for(let i=0;i<r*2.3;i++){
      let a=R(628)/100,d=.91*Math.sqrt(R(100)/100),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
      let col=dy+.4*dx+R(5)/9;
      let shade=col<-.48?top:col<.06?hi:col<.49?mid:col<.94?deep:dark;
      let X=x+dx*r,Y=y+dy*r*.74-2;b(X,Y,2+R(4),1+R(3),shade);b(X+1,Y-1,2,1,shade)
    }
  }
  function tree(x,y,s,k){
    oval(x,y,18,4,'#543b514d');b(x-5,y-s,11,s,'#362e48');b(x-3,y-s,6,s,'#765048');b(x-3,y-s,2,s,'#bd794d');
    for(let i of [-1,1])line(x-2,y-23,x+18*i,y-47,'#48334b',4);
    bush(x,y-s+14,32,k);bush(x-18,y-s+11,19,k);bush(x+17,y-s+5,20,k);bush(x-4,y-s-7,25,k);

  }
  function flowers(x,y,n,r){
    for(let i=0;i<n;i++){
      let xx=x+R(r*2)-r,yy=y+R(9)-4;
      b(xx,yy,1,4,'#317051');b(xx-2,yy+2,2,1,'#9fbc53');b(xx-1,yy,4,2,pick(['#ff7d62','#ffb451','#fff1ba','#ffbec0']));b(xx,yy-1,2,2,'#ffe17f')
    }
  }
  function plaza(){
    b(0,169,W,120,'#9dae59');
    b(0,174,W,12,'#6a964e');
    for(let i=0;i<350;i++)b(R(640),174+R(37),2+R(6),1+R(2),pick(['#dfcb77','#5c924c','#c6cb76']));
    for(let x of C){
      p([[x-24,181],[x+24,181],[x+48,235],[x-48,235]],'#dfac72');
      p([[x-23,181],[x+23,181],[x+45,235],[x-45,235]],'#f3cd89');
    }
    for(let i=0;i<640;i++){
      let y=216+Math.sin(i/11)*1.3+Math.sin(i/29)*2+R(3);
      b(i,y,1,294-y,'#e3b171');b(i,y+3,1,290-y,'#f2cd8c');
    }
    // Worn paving. A quiet, bright central band keeps the playable lane readable.
    for(let row=0;row<7;row++)for(let x=-14*(row%2);x<640;x+=29){
      let y=222+row*10;
      if(R(3))b(x+2,y+1,25,8,pick(['#f5d293','#f8d99c','#edc68a','#efd196','#f4cf8a']));
      b(x+1,y+9,7+R(18),1,'#e4b67a');b(x+2,y,3+R(19),1,'#ffe1a2');
      if(R(2))b(x,y+4,1,5,'#e9bc80')
    }
    for(let i=0;i<720;i++){
      let xx=R(W),yy=207+R(79);
      let path=(xx+2)%208>78&&(xx+2)%208<144;
      if(yy<221&&!path)continue;
      b(xx,yy,1+R(4),1,pick(['#e7ad71','#fff0b5','#e9c087','#ffe5aa']))
    }
    for(let [x,w] of [[0,72],[156,123],[363,123],[571,73]]){
      for(let j=0;j<w;j+=9){
        let yy=213+R(4);b(x+j,yy,9,3,'#ae8b58');b(x+j,yy,8,2,'#f4d28a');b(x+j+3,yy-5,2,4,'#86a84c');
      }
    }
    tree(8,195,85,0);tree(632,194,90,1);
    tree(164,183,53,2);tree(474,187,51,0);
    bush(20,191,19);bush(621,190,21,1);
    for(let x of [4,171,260,381,474,632]){bush(x,200,23,x%2);flowers(x,203,16,23)}
  }
  function base(x,w,y,wall){
    p([[x-w,196],[x+w,196],[x+w+19,207],[x-w+21,207]],'#6e485156');
    b(x-w,y,w*2,201-y,I);b(x-w+3,y,w*2-6,196-y,wall);
    b(x-w+2,190,w*2-4,9,'#573b51');
    for(let a=x-w+3;a<x+w-7;a+=11){
      b(a,191,10,4,'#a36c60');b(a,191,9,1,'#dda075');b(a+4,196,10,3,'#855256')
    }
  }
  function windows(x,y,w,h,frost=false){
    frame(x-2,y-2,w+4,h+4,2,I);b(x,y,w,h,'#4f4865');b(x+1,y+1,w-2,h-2,frost?'#90e9e0':'#ffd06b');
    b(x+1,y+1,w-2,5,frost?'#5599c2':'#ef9053');
    for(let j=0;j<3;j++){b(x+2+j*5,y+h-3-R(4),4,3,frost?'#afe4ee':'#fff6af')}
    b(x+w*.5-1,y,2,h,'#694557');b(x,y+h*.43,w,2,'#775565');
    b(x-4,y+h+1,w+8,4,I);b(x-3,y+h+1,w+6,2,'#edb46d')
  }
  function lantern(x,y){
    b(x,y,2,4,I);frame(x-4,y+3,10,14,2,I);b(x-2,y+5,6,9,'#f98944');b(x-1,y+6,4,7,'#ffeb8e');
    b(x-5,y+5,12,1,'#ad6750');b(x-2,y+17,6,2,I);lamps.push([x+1,y+9])
  }
  function fish(x,y){
    const rows=[
    '...................kkkkk.................',
    '................kkkttttkk................',
    '..............kkttttttttk................',
    '...........kkkkkkkkkkkkkkk............kk.',
    '........kkkwhhhhhhhhhhhhbbkk........kkbk.',
    '......kkwhhccccccccccccccbbbkk....kkbcbk.',
    '....kkhhcccccccbcccbbccccccbbbkkkkbcccbk.',
    '...khhcccccccccbbcccbbccccccbbbbbbcccbk..',
    '..kwhcckkkccccccbccccbcccccccbbbbcccbk...',
    '.kwwccckwkcccbcccccbbbbhhhccccbbcccbk....',
    'kwwhhcckkkcccbcccbbkkktthhccccbbcccbk....',
    'kwwwcccccccccbccckttthhccccccbbbbbccbk...',
    '.kkkkwhhccccbchhhktttccccchhhbbkkkbccbk..',
    '..kwwwwhhhhbhhwwwkttthhhhhwwwkk...kkccbk.',
    '...kkwwwwwwwwwwwwwkkwwwwwwkkk.......kkbk.',
    '.....kkkwwwwwwwwwwwwwwwkkk............kk.',
    '........kkkkkkkwwwwkkkk..................',
    '...............kkkk......................'
    ];
    const pal={w:WHT,h:'#9bf4d9',b:'#187891',t:'#ff784d',c:'#46c6bb',k:I};
    for(let pass=0;pass<3;pass++)rows.forEach((row,j)=>[...row].forEach((z,i)=>{
      if(z!=='.'){let a=x-41+2*i,d=y-18+2*j;if(!pass)b(a-2,d+1,6,6,'#592e43');else if(pass===1)b(a-1,d-1,4,4,G);else b(a,d,2,2,pal[z])}
    }))
  }
  function lodge(x){
    // Cedar planks, red shingle gable and a gilded wooden fish.
    base(x,67,117,'#ac5b3e');
    for(let j=0;j<9;j++){b(x-63,119+8*j,126,6,'#cf7646');b(x-63,119+8*j,125,2,'#ed9f5d')}
    for(let j of [-64,-58,-28,25,56,61]){b(x+j,117,5,77,'#522e3b');b(x+j+1,118,2,73,'#884034')}
    for(let z of [-1,1]){windows(x+z*43-10,156,20,23);lantern(x+z*24,156)}
    b(x-45,49,15,51,I);b(x-43,50,11,49,'#b54b3a');b(x-42,50,4,48,'#ec8750');
    for(let i=0;i<5;i++)b(x-43,56+i*7,10,1,'#7f3a3d');
    b(x-48,46,21,7,I);b(x-47,46,19,4,'#ed8551');plumes.push([x-39,43]);
    for(let i=0;i<7;i++){
      let d=i*4;
      b(x-57-d,82+i*7,2*(57+d),12,I);b(x-56-d,82+i*7,2*(56+d),8,'#782f3a');
      for(let j=-55-d;j<54+d;j+=10){
        b(x+j,83+7*i,9,6,pick(['#d44836','#c9423f','#e56236','#c33f3c']));b(x+j,83+i*7,9,1,'#ff9357');b(x+j,89+i*7,8,1,'#8d2c39')
      }
    }
    b(x-82,129,164,6,I);b(x-81,129,162,2,'#ffad5b');
    p([[x-74,128],[x,54],[x+74,128]],I);
    p([[x-68,127],[x,60],[x+68,127]],'#934536');
    for(let i=0;i<10;i++){let a=3+6*i;b(x-a,66+i*6,2*a,5,'#c87242');b(x-a,66+i*6,2*a,1,'#ee9851')}
    for(let f of [-1,1]){
      line(x-3,53,x+f*77-3,124,I,8);line(x-2,54,x+f*77-2,125,'#d44335',6);line(x-2,54,x+f*77-2,125,'#ff9c49',2);
      line(x-2,63,x+f*65-2,125,'#ffbf6b',2);
      b(x+f*77-4,125,10,6,'#7b3433');b(x+f*77-4,124,10,3,'#f27b42');
      let u=x+f*63;line(u-3,134,u-f*14-3,153,I,4)
    }
    b(x-3,48,6,12,I);b(x-2,48,3,10,'#f69749');fish(x,100);
    for(let u of [x-50,x+46]){b(u-11,183,25,9,'#78404a');b(u-11,184,25,2,'#fab765');flowers(u,181,11,12)}
    oval(x-65,172,9,9,I);oval(x-65,172,8,8,'#ffdd90');oval(x-65,172,6,6,'#ed6842');oval(x-65,172,4,4,'#492e43');
    for(let s of [-1,1]){b(x-66,171+s*6,3,3,WHT);b(x-66+s*6,171,3,3,WHT)}
  }
  function workshop(x){
    const neon='#8dffeb',aqua='#31cfc6',red='#ff6483';
    base(x,68,115,'#404778');
    frame(x-69,99,138,91,7,I);frame(x-66,100,132,90,5,'#425380');
    frame(x-61,112,122,81,4,'#30355d');
    for(let u of [-1,1]){
      let a=x+u*60;
      b(a-4,127,8,63,I);b(a-3,128,5,62,'#6569a2');b(a-3,128,2,54,'#9fa6c2');
      b(a-1,142,2,30,neon);
      for(let j=0;j<3;j++)b(a-4,177+j*5,8,2,'#242242');
      let v=x+u*40;frame(v-14,152,28,30,3,'#211e44');frame(v-12,154,24,26,2,'#534581');
      for(let j=0;j<3;j++){b(v-10,157+j*7,20,6,'#201c42');b(v-9,158+j*7,10+j,1,'#85639f');b(v+7,159+j*7,2,2,j===2?red:aqua)}
      b(v-15,182,30,3,I);b(v-12,182,24,1,red);b(v-11,184,22,2,'#915685');
      b(x+u*20-2,151,4,39,'#191d3e');b(x+u*20-1,151,2,37,aqua)
    }
    // A swept neon canopy with rounded end caps.
    for(let j=0;j<4;j++){
      let hw=50+j*6,y=89+j*7;
      frame(x-hw,y,hw*2,17,5,I);frame(x-hw+2,y+2,hw*2-4,13,4,'#765590');
      b(x-hw+5,y+2,hw*2-10,2,'#bd83ac');b(x-hw+4,y+5,hw*2-8,2,'#684676')
    }
    frame(x-77,110,154,25,7,I);frame(x-75,112,150,20,6,'#583970');frame(x-74,113,148,17,5,red);frame(x-72,115,144,13,4,'#361f50');
    for(let j=0;j<20;j++){b(x-66+j*7,119,4,4,'#a44375');b(x-66+j*7,119,4,2,'#ff8e91')}
    for(let u of [-1,1]){
      const v=x+u*60;frame(v-10,132,20,16,3,I);frame(v-8,134,16,12,2,'#875b9b');b(v-5,137,10,6,'#39275d');b(v-4,138,8,3,neon);
      b(x+u*47-4,80,8,21,I);b(x+u*47-2,81,4,18,'#eb6a89');b(x+u*47-1,61,2,22,I);
      oval(x+u*47,60,3,3,I);oval(x+u*47,60,2,2,red)
    }
    // CRT mascot with a curved phosphor screen.
    frame(x-40,47,80,64,7,I);frame(x-38,49,76,60,6,'#9c5a79');
    frame(x-38,48,73,55,5,'#f2b77f');frame(x-36,49,69,48,4,'#ffe0a0');
    frame(x-32,54,61,43,6,'#9f5d64');frame(x-30,55,59,41,5,'#352449');
    frame(x-27,58,53,35,6,'#204164');frame(x-26,59,51,32,5,'#23708a');
    frame(x-24,60,47,28,4,'#309796');
    for(let j=0;j<12;j++)b(x-23,62+j*2,45,1,'#3db1ae52');
    b(x-22,62,12,2,'#69d4b5');b(x-23,64,4,3,'#69d4b5');
    for(let u of [-1,1]){
      b(x+u*10-2,69,4,8,'#204760');b(x+u*10-2,68,4,7,neon);b(x+u*10-2,68,3,2,WHT);b(x+u*14-3,78,6,2,'#ffadc4')
    }
    b(x-6,80,3,3,neon);b(x+4,80,3,3,neon);b(x-4,82,9,2,neon);
    b(x-31,99,10,2,'#c77b62');b(x+17,99,8,2,'#725167');b(x+28,98,3,3,'#67f7a7');
    p([[x-34,106],[x+31,106],[x+44,121],[x-47,121]],I);
    p([[x-33,107],[x+30,107],[x+40,118],[x-43,118]],'#e9977e');
    for(let j=0;j<3;j++)for(let i=0;i<11;i++)b(x-32+i*6-j,108+j*3,5,2,'#ffde9c');
    b(x-11,114,21,2,'#ffeec5')
  }
  function lab(x){
    const mint='#9dd4c6',teal='#3a7e88',peach='#ffaa78',metal='#ebe3bf',light='#fff2cd';
    base(x,66,119,metal);
    frame(x-65,119,130,71,5,'#acabc1');b(x-62,119,117,70,metal);
    for(let j=0;j<8;j++)b(x-62,127+8*j,117,1,'#d4c7aa');
    for(let z of [-1,1]){
      let a=x+z*59;b(a-5,128,10,62,'#555572');b(a-3,129,7,61,'#8795a8');b(a-3,128,3,57,light);
      b(a-6,180,12,11,I);b(a-4,181,9,8,teal);b(a-4,181,9,2,mint);
      let v=x+z*39;
      oval(v,168,15,15,I);oval(v,168,13,13,teal);oval(v,168,11,11,mint);oval(v,168,9,9,'#345479');oval(v,169,8,7,'#4c9cb6');
      b(v-4,164,6,3,'#baffde');b(v-6,167,3,4,'#baffde');b(v-1,159,2,19,'#385679');b(v-9,167,19,2,'#385679')
    }
    // Observatory dome, panel seams follow the curve.
    for(let j=0;j<59;j++){
      let w=Math.round(66*Math.sqrt(1-((58-j)/58)**2)),y=60+j;
      b(x-w,y,w*2,1,I);
      if(j<3)continue;
      b(x-w+3,y,w*2-6,1,'#375574');b(x-w+3,y,w*1.74-6,1,'#387f8a');b(x-w+4,y,w*1.47-6,1,'#55a39b');b(x-w+5,y,w*.94-4,1,'#81c6a6');
      for(let k of [-.72,-.31,.31,.72]){
        let l=x+k*w;
        b(l,y,3,1,'#284960');b(l,y,1,1,'#badbc0')
      }
      if(j%13===11)b(x-w+3,y,w*2-6,1,'#204b6966')
    }
    frame(x-77,113,154,21,5,I);frame(x-75,115,150,15,4,'#867ca0');b(x-71,115,142,7,metal);b(x-70,115,140,2,light);
    b(x-71,123,142,3,teal);
    for(let i=0;i<2;i++){let a=x+(i?60:-60);b(a-6,119,12,4,I);b(a-4,119,8,2,peach)}
    // A tracking dish and its receiver.
    b(x+34,62,9,19,I);b(x+35,60,5,16,'#939ab4');
    p([[x+15,37],[x+62,63],[x+50,71],[x+37,72],[x+25,67],[x+18,55]],I);
    p([[x+18,40],[x+59,63],[x+50,68],[x+38,69],[x+26,64],[x+20,54]],'#999bb1');
    p([[x+18,40],[x+43,54],[x+40,66],[x+28,62],[x+22,55]],light);
    p([[x+27,44],[x+58,60],[x+62,64],[x+54,63],[x+25,49],[x+15,37]],I);
    line(x+22,42,x+55,60,'#5696aa',2);line(x+39,53,x+51,34,I,3);line(x+39,53,x+51,34,metal);
    oval(x+52,33,5,5,I);oval(x+52,33,3,3,'#f35c4a');b(x+50,31,3,2,G);
    // Golden lightning badge on a ceramic face.
    oval(x,96,31,31,I);oval(x,96,28,28,'#9786a3');oval(x,95,27,27,light);oval(x,95,24,24,'#3e385f');oval(x,95,21,21,'#296481');
    for(let j=0;j<12;j++){let a=j*pi/6;b(x+Math.cos(a)*19-1,94+Math.sin(a)*19,2,2,'#7ec4b4')}
    for(let [off,col] of [[3,I],[1,'#ff8547'],[0,'#ffd95f']]){
      let y=95+off;p([[x+1,y-18],[x+12,y-18],[x+3,y-3],[x+15,y-3],[x-8,y+19],[x-2,y+3],[x-14,y+3]],col)
    }
    line(x+2,78,x-9,94,WHT,2);line(x+3,92,x+12,92,WHT);
    b(x-45,70,9,12,I);b(x-42,50,3,28,I);b(x-42,51,1,26,light);oval(x-41,49,4,4,I);oval(x-41,49,2,2,peach)
  }
  function entrance(x,i,open){
    let body=['#7e4140','#463065','#335a78'][i],bright=['#ed9257','#ed749f','#f5daab'][i],top=['#fed582','#90fbff','#aff9e6'][i];
    frame(x-22,143,44,56,4,I);frame(x-20,146,40,54,3,bright);frame(x-18,147,36,53,4,body);
    frame(x-16,148,32,52,4,I);
    if(open){
      b(x-14,151,28,48,'#ff9344');b(x-13,153,26,45,'#ffcb52');b(x-11,154,22,43,'#fff2a6');b(x-8,159,16,39,'#fffad6');
      p([[x-14,201],[x+14,201],[x+27,224],[x-27,224]],'#fff5a664')
    }else{
      b(x-14,151,28,47,body);
      for(let j=0;j<5;j++)b(x-14+6*j,154,2,43,'#ffffff23');
      b(x-12,155,24,20,I);b(x-10,156,20,16,top);
      b(x-10,156,20,4,bright);b(x-1,155,2,20,body);b(x-10,163,20,2,body);
      for(let f of [-1,1]){
        let u=x+f*6;b(u-5,178,10,16,I);b(u-4,179,8,14,bright);b(u-4,181,7,12,body)
      }
      b(x+8,179,6,6,I);b(x+8,179,4,4,G);b(x+8,179,2,2,WHT)
    }
    b(x-23,197,46,6,I);b(x-22,197,44,3,open?WHT:'#dba47c');b(x-26,201,52,4,'#865967');b(x-25,201,50,2,open?G:'#fcd59a')
  }
  function quay(){
    b(0,285,640,35,'#4989a0');b(0,285,640,13,'#2d4662');b(0,298,640,7,'#2c6681');
    for(let i=0;i<250;i++){
      let x=R(640),y=298+R(22);
      b(x,y,3+R(12),1,pick(['#68afaf','#89cec4','#326585','#3e758f','#e4c88c']));
      if(i<35)glimmers.push([x,y,R(6)])
    }
    for(let x=0;x<640;x+=25){
      b(x,283,24,10,'#af745e');b(x,284,24,5,'#e8ad73');b(x+1,284,22,2,'#ffdd8f');b(x+3,290,14,1,'#805060')
    }
    for(let x of [35,174,261,379,466,605]){
      b(x-7,282,14,27,I);b(x-5,285,10,22,'#774359');b(x-5,286,3,17,'#ae6d57');
      frame(x-9,278,18,11,3,I);frame(x-8,279,16,7,2,'#da935e');b(x-6,280,12,2,'#ffe19a');b(x-6,291,13,3,'#e8b46a')
    }
    for(let x of [0,29,57,103,132,500,531,577,609,639]){
      bush(x,300,25,R(2));bush(x+7,315,22,R(2));flowers(x,292,20,20)
    }
    for(let x of [0,639]){bush(x,265,26);bush(x,282,25,1);flowers(x,267,19,20)}
    for(let x of [190,427]){
      for(let i=0;i<11;i++){let yy=282-R(7);line(x+i*2,292,x+i*2-2+R(5),yy,pick(['#8fbc58','#b0cb63','#639553']))}
      for(let i=0;i<3;i++){let u=x+R(20),y=286+R(5);b(u,y,6,3,'#6a606b');b(u+1,y-1,4,2,'#bd9c7a')}
    }
  }
  function init(){
    seed=4818425;backdrop();plaza();
    // Pennants hung on the drying lines.
    for(let [x1,y1,x2,y2] of [[169,94,274,79],[370,79,476,89]]){
      function sag(u){return y1+(y2-y1)*u+18*Math.sin(Math.PI*u)}
      for(let i=0;i<=x2-x1;i++)b(x1+i,sag(i/(x2-x1)),1,1,'#4a3b5c');
      for(let i=1;i<9;i++){
        const t=i/9,xx=Math.round(x1+(x2-x1)*t),yy=Math.round(sag(t));
        p([[xx-4,yy+1],[xx+4,yy+1],[xx+1,yy+10]],['#f57653','#ffd373','#a8e0c6'][i%3]);b(xx-4,yy+1,8,1,'#ffdea0')
      }
    }
    lodge(112);workshop(320);lab(528);
    for(let [x,y] of [[201,200],[603,202],[39,202]]){
      b(x-7,y-19,14,20,I);b(x-6,y-17,12,16,'#a9573b');b(x-5,y-17,4,16,'#de8a46');b(x-8,y-16,16,3,'#5b4052');b(x-8,y-6,16,3,'#5b4052');
      if(x===201){b(x-1,y-38,2,20,I);lantern(x,y-39)}
      else flowers(x,y-20,10,7)
    }
    quay();
    for(const x of C)entrance(x,C.indexOf(x),false);
    glimmers=glimmers.filter(([x,y])=>y>=200||!C.some(u=>Math.abs(x-u)<78))
  }
  return function paintVillage(c,t=0,door=-1){
    if(!front)init();g=c;c.save();c.imageSmoothingEnabled=false;
    c.drawImage(sky,0,0);
    let shift=Math.floor(t/190)%640;
    c.drawImage(clouds,shift,0);c.drawImage(clouds,shift-640,0);c.drawImage(front,0,0);
    for(let [x,y,a] of glimmers){
      const u=t/470+a+x,V=Math.sin(u);
      if(V>.15){b(x+Math.floor(3*Math.cos(u)),y,2+V*6,1,V>.85?'#ffe79e':'#88d4c9');if(V>.95)b(x+3,y-1,1,3,WHT)}
    }
    for(let [x,y] of lamps){oval(x,y,9,9,'#ffab4022');if(Math.cos(t/210+x)>.3)b(x,y,2,4,WHT)}
    for(let [x,y] of plumes)for(let j=0;j<4;j++){
      let u=(t/4600+j/4)%1;c.globalAlpha=(1-u)*.75;
      oval(x+Math.round(u*u*27),y-Math.round(39*u),3+Math.floor(u*8),2+Math.floor(u*5),'#ffefce')
    }
    c.globalAlpha=1;
    for(let i=0;i<20;i++)if((i+Math.floor(t/162))%5<=1)b(254+i*7,119,4,4,i%2?'#ffdd92':'#c5ffff');
    if(t%4500<185)for(let x of [310,330]){b(x-3,68,6,10,'#329e99');b(x-3,74,6,2,'#a5fff5')}
    if(t%1800<650){oval(580,33,7,7,'#ffb37955');b(578,31,4,4,WHT)}
    for(let j=0;j<3;j++){
      let u=1+(Math.sin(t/225+j*2)>0?2:-2),x=(t/125+j*16)%716-43,y=30+j%2*6+Math.sin(t/970+j)*3;
      line(x,y,x-4,y-u,'#60485d');line(x,y,x+4,y-u,'#60485d')
    }
    if(door>=0&&door<3){
      entrance(C[door],door,true);
      for(let j=0;j<8;j++){let h=(t/50+j*9)%41;b(C[door]+Math.sin(h/6+j)*12,197-h,1+j%2,2,'#fffdf0')}
    }
    for(let i=0;i<10;i++){
      let v=(t/5300+i*.31)%1;
      let x=(i*193+v*39+11*Math.sin(v*9+i))%640,y=200+v*79;
      c.globalAlpha=Math.min(1,Math.min(v,1-v)*6)*.8;
      b(x,y+5,4,1,'#ba8656');b(x,y,3,1,'#d58548');b(x+1,y-1,2,1,i%3?'#e4a33d':'#a7ac45')
    }
    c.restore()
  };
})();

;
/* PRISM Arcade • Port Prism. Each destination owns its animation frame. */
const portDoors=[
 {x:112,id:'fish',name:['Duck Lake','釣魚屋']},
 {x:320,id:'pc',name:['PC Shop','電腦店']},
 {x:528,id:'td',name:['tDCS Lab','實驗室']},
 {x:424,id:'battle',name:['Dr. Duck','Dr. Duck']}
];
const portMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const portStore={
 read(k,def){try{return JSON.parse(localStorage.getItem('prism-port-'+k))??def}catch{return def}},
 write(k,v){try{localStorage.setItem('prism-port-'+k,JSON.stringify(v))}catch{}}
};
const portState={room:'',x:320,y:251,last:0,frame:0,face:1,walking:false,step:0,trail:[],keys:new Set(),route:null,
  target:-1,near:-1,hover:-1,entry:0,entering:-1,bounce:0,quip:0,lastStamp:0,saved:portStore.read('closet',{}),outfit:portStore.read('outfit','plain')};
const portLooks=[
 ['plain','Pip','皮普','Free','初始'],
 ['angler','Angler','釣魚帽','Catch a fish','釣到一尾魚'],
 ['tech','Hi-Fi','耳機','Smash the PC','砸碎主機'],
 ['pilot','Dr. Duck','墨鏡鴨','Power up the lab','實驗室開機'],
 ['s0','KAY','KAY','Play as KAY','使用 KAY'],
 ['s1','VIK','VIK','Play as VIK','使用 VIK'],
 ['s2','SHAO','SHAO','Play as SHAO','使用 SHAO'],
 ['s3','ANGEL','ANGEL','Play as ANGEL','使用 ANGEL'],
 ['crown','Sun king','金冠','Win the crown','奪得王冠']
];
function portUnlock(key){
 const st=portState;
 if(st.saved[key])return;
 st.saved[key]=true;portStore.write('closet',st.saved);
 if(st.room!=='town')st.lastStamp=key
}
function portArenaReady(){
 try{if(localStorage.getItem('prism-duck-unlocked')==='yes')return true}catch{}
 return !!(arcade.td.completed||portState.saved.pilot)
}
function portClosetInit(){
 let s=portState;
 s.saved.plain=true;
 if(arcade.fish.bag.some(n=>n>0))portUnlock('angler');
 if(portArenaReady())portUnlock('pilot');
 if(!portLooks.some(([k])=>k===s.outfit&&s.saved[k]))s.outfit='plain';
}
function portLocation(){
 const id=location.hash.split('/')[1];
 if(id==='battle'&&!portArenaReady())return 'td';
 return portDoors.some(d=>d.id===id)?id:'town';
}
window.isArcadeRoom=(id)=>portState.room===id;
function portHome(){if(location.hash!=='#games')location.hash='games'}
function portNav(id){if(location.hash==='#games/'+id){render();return}location.hash='games/'+id}
function portStop(){
 const s=portState;
 s.keys.clear();s.route=null;s.entering=-1;s.target=-1;s.hover=-1;s.near=-1;s.walking=false;s.last=0
}
function arcadeLeave(){
 const s=portState;if(!s.room)return;
 cancelAnimationFrame(arcFrame);arcFrame=0;
 if(s.room==='battle'){
   if(battle.active){arenaBlur();battle.last=0}
   stopMusic()
 }
 if(s.room==='fish'){fishRelease();arcade.fish.fishLast=0}
 if(s.room==='td'){
   tdPointer=null;
   if(arcade.td.running)arcade.td.savedTime=Math.max(0,performance.now()-arcade.td.started)
 }
 if(s.room!=='town'){
   const d=portDoors.find(x=>x.id===s.room);
   if(d){s.x=d.x;s.y=236;s.face=d.x>320?-1:1;s.trail=[]}
 }
 portStop();s.room=''
}
function arcadePage(){
 portClosetInit();const s=portState;
 s.room=portLocation();
 let help='<dialog id="arcade-help"></dialog>';
 if(s.room==='town'){
  const doors=portDoors.slice(0,portArenaReady()?4:3).map((d,i)=>`<button type="button" class="quay-door door-${i}" style="--x:${100*d.x/640}%" aria-label="${L(...d.name)}" data-door="${i}" onclick="portRoute(${i})"><span>${L(...d.name)}</span></button>`).join('');
  return `<section id="port-arcade">
    <div class="quay-head"><h2>PRISM <em>ARCADE</em></h2><div class="quay-tools"><button class="quay-closet" onclick="showCloset()"><canvas id="quay-portrait" width="56" height="46" aria-hidden="true"></canvas>${L('Wardrobe','衣櫥')}${s.lastStamp?'<i></i>':''}</button>
    <button id="quay-sfx" onclick="portSound()" aria-label="${L('Sound effects','音效')}" aria-pressed="${!muted}"><canvas id="quay-speaker" width="20" height="18"></canvas></button>
    <button id="quay-full" aria-label="${L('Expand town','放大小鎮')}" aria-pressed="false" onclick="portFull()">⛶</button></div></div>
    <div class="quay-case"><div class="quay-map">
      <canvas width="640" height="320" id="quay-canvas" tabindex="0" aria-label="${L('Port Prism. Move with WASD or arrow keys. Walk up to a door or select a building.','棱鏡港。用 WASD 或方向鍵移動，走進門或點選建築。')}"></canvas>${doors}
    </div>
    <div class="quay-strip"><div class="quay-tips"><span class="keyboard-hint"><kbd>WASD</kbd> ${L('Walk','行走')} <kbd>Space</kbd> ${L('Jump','跳躍')}</span><span>${L('Tap a building to enter','點建築入內')}</span></div>
    <button id="quay-interact" onclick="portInteract()">${L('Quack','呱呱')} ♪</button></div>
    </div>
    <div class="quay-touch"><div class="quay-pad">${['←','↑','↓','→'].map((k,i)=>`<button data-move="${['a','w','s','d'][i]}" aria-label="${L(['Left','Up','Down','Right'][i],['左','上','下','右'][i])}">${k}</button>`).join('')}</div><button class="quay-hop" onclick="portJump()">${L('Jump','跳躍')} ↑</button></div>
    <dialog id="port-closet" aria-label="${L('Wardrobe','衣櫥')}"></dialog>
    </section>`
 }
 const d=portDoors.find(r=>r.id===s.room);
 const name={fish:['Duck Lake','小鴨釣魚'],pc:['QuackOS','小鴨裝機'],td:['Duck Lab','小鴨實驗室'],battle:['Dr. Duck','Dr. Duck']}[s.room];
 const room=game(s.room==='battle'?'td':d.id,...name);
 return room.replace('<div class="game-title">','<div class="game-title"><button class="port-back" onclick="portHome()">← '+L('Town','小鎮')+'</button>')+help;
}
function portFull(){
 const town=document.querySelector('#port-arcade');if(!town)return;
 const full=town.classList.toggle('big-port');
 document.querySelector('#quay-full').setAttribute('aria-pressed',String(full));
 portFocus()
}
function portFocus(){document.querySelector('#quay-canvas')?.focus({preventScroll:true})}
function portSound(){
 soundToggle('sfx');const btn=document.querySelector('#quay-sfx');
 btn.setAttribute('aria-pressed',String(!muted));portIcons();if(!muted)portQuack();
}
function portIcons(){
 const cv=document.querySelector('#quay-speaker');if(!cv)return;
 const c=cv.getContext('2d');c.clearRect(0,0,20,18);
 for(let j=0;j<5;j++)box(c,2+j*1.5,6-j,2,6+j*2,'#27263a');
 if(muted){for(let j=0;j<6;j++){box(c,12+j,6+j,2,2,'#b83634');box(c,12+j,11-j,2,2,'#b83634')}}
 else{
  for(let j of [0,1]){box(c,12+j*4,6-2*j,2,6+j*4,'#27263a');for(let m of [-1,1])box(c,11+j*4,8+m*(4+j*2),2,2,'#27263a')}
 }
 let face=document.querySelector('#quay-portrait')?.getContext('2d');
 if(face){face.clearRect(0,0,56,46);portDuck(face,28,40,0,1,false,portState.outfit,!!window.hasRainbowScarf?.())}
}
function showCloset(){
 const s=portState,dlg=document.querySelector('#port-closet');if(!dlg)return;
 portStop();s.lastStamp=0;document.querySelector('.quay-closet i')?.remove();
 dlg.innerHTML=`<div class="closet-head"><strong>${L('Wardrobe','衣櫥')}</strong><button aria-label="${L('Close','關閉')}" onclick="this.closest('dialog').close()">×</button></div><div class="closet-styles">${portLooks.map(([key,a,b,desc,dc])=>
 `<button class="look" data-look="${key}" aria-pressed="${s.outfit===key}" ${s.saved[key]?'':'disabled'} onclick="wearLook('${key}')"><canvas width="60" height="48" aria-hidden="true"></canvas><b>${L(a,b)}</b>${s.saved[key]?'':'<small>'+L(desc,dc)+'</small>'}</button>`).join('')}</div>`;
 dlg.querySelectorAll('[data-look]').forEach(btn=>portDuck(btn.querySelector('canvas').getContext('2d'),30,42,0,1,false,btn.dataset.look,!!window.hasRainbowScarf?.()));
 dlg.onclose=()=>{portFocus();portIcons()};dlg.showModal()
}
function wearLook(key){
 if(!portState.saved[key])return;
 portState.outfit=key;portStore.write('outfit',key);document.querySelector('#port-closet')?.close();portQuack()
}
function portQuack(){
 const s=portState;
 s.quip=.8;s.bounce=Math.max(s.bounce,.25);soundInit();
 let note=355+Math.floor(Math.random()*65);
 for(let i=0;i<2;i++){
   tone(note*(1+i*.18),.115,'sawtooth',.13,note*.70,sfxBus,i*.135);
   tone(note*1.92,.095,'triangle',.19,note*1.24,sfxBus,i*.135)
 }
}
function portJump(){
 const s=portState;if(s.bounce>0||s.entering>=0)return;
 soundInit();s.bounce=.42;tone(320,.15,'triangle',.35,750)
}
function portInteract(){
 let s=portState;
 if(s.near>=0)portRoute(s.near);else portQuack()
}
function portRoute(i){
 let s=portState,d=portDoors[i];
 if(!d||s.room!=='town'||s.entering>=0||i===3&&!portArenaReady())return;
 soundInit();s.keys.clear();s.hover=-1;s.target=i;s.route={x:d.x,y:202};portFocus()
}
function portAim(e){
 let r=e.currentTarget.getBoundingClientRect();
 return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*320/r.height}
}
function portTap(e){
 const s=portState,p=portAim(e);if(s.entering>=0)return;portFocus();
 if(Math.hypot(p.x-s.x,p.y-s.y+14)<22){portQuack();return}
 soundInit();s.keys.clear();s.target=-1;s.route={x:clamp(p.x,16,624),y:clamp(p.y,205,285)};
}
function portControl(e,down){
 let s=portState,k=e.key.toLowerCase();
 if(!down){s.keys.delete(k);return}
 if(s.room!=='town'||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||document.querySelector('#port-closet')?.open||s.entering>=0)return;
 if(e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 const button=e.target.closest?.('button,a');
 if(k==='escape'){if(document.querySelector('#port-arcade')?.classList.contains('big-port'))portFull();else portStop();return}
 if(k===' '||k==='enter'){
   if(button)return;
   e.preventDefault();if(!e.repeat)(k===' '?portJump:portInteract)();return
 }
 if(!dashKeys[k])return;
 if(!e.target.closest?.('#port-arcade')&&e.target!==document.body)return;
 e.preventDefault();if(!e.repeat)soundInit();portFocus();s.keys.add(k);s.target=-1;s.route=null
}
function portWalkIn(i){
 const s=portState;
 document.querySelector('.quay-map')?.classList.add('entering');s.entering=i;s.keys.clear();s.route=null;s.entry=0;s.bounce=0;s.quip=0;s.x=portDoors[i].x;s.y=202;
 [392,523,659].forEach((n,j)=>tone(n,.17,'triangle',.36,n*1.02,sfxBus,.065*j))
}
function portWalk(s,dt){
 let before=s.near;
 if(s.entering>=0){
  s.entry+=dt;
  if(s.entry>=.33||portMotion?.matches)portNav(portDoors[s.entering].id);
  return
 }
 s.bounce=Math.max(0,s.bounce-dt);s.quip=Math.max(0,s.quip-dt);
 let dx=0,dy=0;for(let key of s.keys){let m=dashKeys[key];if(m){dx+=m[0];dy+=m[1]}}
 let dist=Math.hypot(dx,dy),step=dt*157;
 if(s.route){
  dx=s.route.x-s.x;dy=s.route.y-s.y;dist=Math.hypot(dx,dy);
  step=Math.min(dist,dt*(portMotion?.matches?800:225));
  if(dist<.01)s.route=null
 }
 let px=s.x,py=s.y;
 if(dist>0){
  s.x=clamp(s.x+dx/dist*step,15,625);s.y=clamp(s.y+dy/dist*step,202,285);
  if(Math.abs(dx)>.05)s.face=Math.sign(dx)
 }
 let walked=Math.hypot(s.x-px,s.y-py);
 s.walking=walked>.01;s.step+=walked;
 if(s.step>=15){
   s.step%=15;s.foot=!s.foot;s.trail.push({x:s.x+(s.foot?-5:5),y:s.y-1,life:.57});
   tone(s.foot?125:104,.055,'triangle',.085,66)
 }
 s.trail=s.trail.filter(p=>(p.life-=dt)>0);
 s.near=-1;
 for(let [i,d] of portDoors.entries()){
  if(i===3&&!s.saved.pilot)continue;
  if(Math.abs(s.x-d.x)<32&&s.y<234)s.near=i;
  if(Math.abs(s.x-d.x)<19&&s.y<=202.7&&((s.target===i&&Math.abs(s.x-d.x)<1)||(dy<0&&s.target===-1))){
   portWalkIn(i);return
  }
 }
 if(before!==s.near){
  let el=document.querySelector('#quay-interact');
  if(el)el.textContent=s.near<0?L('Quack','呱呱')+' ♪':L('Enter','進入')+' ↵'
 }
}


function portDuck(c,x,y,t,face,moving,look,scarf){
 let k='#302337',f=Math.round(Math.sin(t/75)*2),blink=t>0&&t%3900<113;
 x=Math.round(x);y=Math.round(y);
 if(/^s[0-3]$/.test(look))window.paintTownHero(c,x,y,t,face,moving,Number(look[1]));
 else{
  c.save();c.translate(x,y);c.scale(face,1);
  for(let i of [-1,1]){
    let dx=i*(moving?f:0),h=moving&&dx<0?-2:0;
    box(c,i*4-3+dx,-5+h,8,5,k);box(c,i*4-2+dx,-4+h,6,3,'#fc8d38')
  }
  c.translate(0,moving?-Math.abs(f):Math.round(Math.sin(t/320)));
  sprite(c,-18,-29,duckPix.slice(0,13),{k,y:'#ffdc4c',Y:'#ffbd29',o:'#ff8b30'},2);
  box(c,-3,-27,7,2,'#fff5aa');box(c,-15,-12,5,2,'#ffe685');box(c,-13,-10,7,2,'#ffd940');
  box(c,1,-19,4,2,'#ff9255');box(c,2,-23,3,blink?1:4,k);
  if(!blink)box(c,3,-23,1,1,'#fff');
  box(c,10,-19,5,2,'#ffba53');box(c,11,-15,5,1,'#b8522c');
  box(c,-6,-16,14,3,'#af3a42');box(c,-6,-16,14,2,'#fc5145');box(c,-9,-16,4,4,'#ea3e41');
  if(look==='angler'){
    box(c,-10,-28,23,3,k);box(c,-6,-33,15,6,k);box(c,-4,-32,11,4,'#f8cb81');box(c,-5,-29,13,2,'#55a396');box(c,-9,-27,21,1,'#e5a364');
    box(c,-8,-34,2,6,'#367660');box(c,-10,-35,3,4,'#6fbd87')
  }
  if(look==='tech'){
    box(c,-6,-31,14,3,k);box(c,-8,-29,3,9,k);box(c,6,-29,4,4,k);
    box(c,-10,-25,9,8,k);box(c,-9,-24,6,6,'#7662c8');box(c,-8,-23,4,4,'#6bf6dd')
  }
  if(look==='pilot'){
    box(c,-7,-24,18,3,k);box(c,0,-24,7,6,k);box(c,9,-24,4,5,k);box(c,3,-23,3,1,'#62cfeb')
  }
  if(look==='crown'){
    box(c,-7,-32,16,7,k);box(c,-6,-31,14,5,'#ff9f27');
    for(let i of [-5,1,7]){box(c,i-2,-35,4,5,k);box(c,i-1,-34,2,5,'#fff495')}
    box(c,-1,-31,4,4,'#ef4168');box(c,-5,-27,12,1,'#fff8af')
  }
  c.restore()
 }
 if(scarf){
  let p=['#ff6988','#ffbe52','#ffee72','#6ff5b8','#61deff','#c5a0ff'];
  for(let i=0;i<6;i++){
   let a=x+(-6+i*2)*face;
   box(c,a,y-15,3,3,p[i]);box(c,x+(-7-i*2)*face,y-15+Math.round(Math.sin(t/122+i/2)*1.4),3,4,p[i])
  }
 }
}
function portMachine(c,t,hot){
 c.save();c.translate(424,149);
 const rim=hot?'#fff491':'#332341';
 box(c,-24,48,48,6,'#986550');box(c,-18,0,36,54,rim);box(c,-16,2,32,50,'#46264a');
 box(c,-13,6,26,22,'#a2457e');box(c,-11,7,22,19,'#191831');
 let h=Math.round(Math.sin(t/230));
 for(let j=0;j<9;j++)box(c,(j<4?1:-3)+Math.floor((4-j)/2),9+j*1.6+h,j===4?8:4,2,'#ffe55c');
 box(c,-21,28,42,9,rim);box(c,-19,29,38,6,'#db5478');box(c,-10,24,2,7,'#301b3a');box(c,-12,23,6,5,'#ff7752');
 box(c,4,29,5,2,'#ffef72');box(c,11,29,5,2,'#66ffcc');box(c,-10,38,20,12,'#26223f');box(c,0,40,2,6,'#ffab56');
 for(let i of [-1,1])box(c,14*i-1,37,2,15,'#79edef');
 c.restore()
}
function paintPort(c,t){
 let s=portState,door=s.entering>=0?s.entering:s.near>=0?s.near:s.hover;
 if(s.lit!==door){
  s.lit=door;
  document.querySelectorAll('.quay-door').forEach(btn=>btn.classList.toggle('is-near',Number(btn.dataset.door)===door))
 }
 let time=portMotion?.matches?900:t;
 paintVillage(c,time,door);
 if(s.saved.pilot)portMachine(c,time,door===3);
 c.save();
 for(let p of s.trail){c.globalAlpha=.6*p.life;box(c,p.x-2,p.y-1,5,3,'#985339')}
 c.globalAlpha=1;
 if(s.route&&s.target===-1)ring(c,s.route.x,s.route.y,5+Math.sin(t/120)*2,'#fffcd1',2);
 let v=s.entering>=0?clamp(s.entry/.33,0,1):0;
 let lift=s.bounce>0?Math.sin(s.bounce*Math.PI/.42)*15:0;
 let x=Math.round(s.x),y=Math.round(s.y-lift-v*9);
 c.globalAlpha=1-v;
 box(c,x-16,s.y-2,32,4,'#9f51536e');box(c,x-11,s.y-3,22,6,'#8c404338');
 portDuck(c,x,y,time,s.face,s.walking,s.outfit,!!window.hasRainbowScarf?.());
 if(s.quip>0){
  box(c,x-14,y-55,29,17,'#352741');box(c,x-12,y-53,25,13,'#fffbe6');box(c,x-3,y-39,6,4,'#fffbe6');
  c.fillStyle='#352741';c.font='bold 12px monospace';c.textAlign='center';c.fillText(L('Q!','呱!'),x,y-43)
 }else if(!v&&!s.walking){
  let a=y-44+Math.round(2*Math.sin(time/200));
  for(let i=0;i<4;i++){box(c,x-7+i*2,a+i*2,14-i*4,3,'#29213f');if(i===1)box(c,x-4,a+2,8,2,'#ffca44')}
 }
 c.restore()
}
function initArcade(){
 const s=portState,d=arcade.td;
 if(arcFrame)cancelAnimationFrame(arcFrame);
 s.last=0;s.lit=-2;
 switch(s.room){
  case 'town':{
   const cv=document.querySelector('#quay-canvas');
   cv.onpointerdown=portTap;
   document.querySelectorAll('.quay-door').forEach(btn=>{
     btn.onpointerenter=()=>{s.hover=Number(btn.dataset.door)};
     btn.onpointerleave=()=>{s.hover=-1}
   });
   document.querySelectorAll('.quay-pad [data-move]').forEach(btn=>{
    let key=btn.dataset.move;
    btn.onpointerdown=e=>{
     e.preventDefault();btn.setPointerCapture?.(e.pointerId);s.route=null;s.target=-1;s.keys.add(key);soundInit()
    };
    btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>s.keys.delete(key);
    btn.onclick=e=>{if(!e.detail){const [x,y]=dashKeys[key];s.target=-1;s.route={x:clamp(s.x+x*36,15,625),y:clamp(s.y+y*36,202,285)}}}
   });
   portIcons();break
  }
  case 'fish':fishDraw();break;
  case 'pc':pcDraw();break;
  case 'td':
   if(d.running)d.started=performance.now()-(d.savedTime||0);
   tdDraw();break;
  case 'battle':
   if(!battle.active)battle=battleNew();
   battleRender();break;
 }
 arcFrame=requestAnimationFrame(drawArc)
}
function drawArc(t){
 const s=portState,id=s.room;
 if(!id){arcFrame=0;return}
 arcFrame=requestAnimationFrame(drawArc);
 const dt=clamp((t-(s.last||t))/1000,0,.11);s.last=t;
 if(document.hidden)return;
 if(id==='battle'){arenaFrame(t,dt);return}
 if(id==='town'){
  let cv=document.querySelector('#quay-canvas');if(!cv)return;
  portWalk(s,dt);
  if(cv.getBoundingClientRect().bottom>0)paintPort(cv.getContext('2d'),t);
  return
 }
 const cv=document.querySelector('#pixel-'+id);if(!cv)return;
 let c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 if(id==='fish'){fishTick(t);fishArt(c,t)}
 else if(id==='pc')pcArt(c,t);
 else if(id==='td'){
  tdArt(c,t);
  const d=arcade.td;
  if(d.running&&t-arcUpdate>95){
   arcUpdate=t;d.progress=clamp((t-d.started)/52,0,100);
   let meter=document.querySelector('#panel-td .arc-meter i');
   if(meter)meter.style.width=d.progress+'%';tdSpeech();
   if(d.progress>=100){
    d.running=false;d.completed=true;d.powered=false;
    try{localStorage.setItem('prism-duck-unlocked','yes')}catch{}
    portUnlock('pilot');battleEnter()
   }
  }
 }
}
document.addEventListener('keydown',e=>portControl(e,true));
document.addEventListener('keyup',e=>portControl(e,false));
window.addEventListener('blur',()=>{if(portState.room==='town'&&portState.entering===-1)portStop()});


;
/* Research room. All interaction handlers belong to this view's elements. */
;(()=>{
  'use strict';
  const TAU=Math.PI*2;
  const clamp01=n=>Math.max(0,Math.min(1,n));
  // A 105 × 76 sprite. Contours specify inclusive pixel runs; no vector smoothing.
  function drawRubberDuck(c,force=0,swing=0,flash=0,blink=false,angle=0){
    const {round:R,sin,cos}=Math;
    const ink='#261a39',rim='#a74a21',red='#ef3c22',blue='#1945c7',cream='#fff9d1',
          sun='#ffdc25',ray='#fff27c',ochre='#f49913',glow='#ffbf14',peel='#e96713';
    c.save();c.imageSmoothingEnabled=false;c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.setTransform(c.canvas.width/105,0,0,c.canvas.height/76,0,0);
    const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),w,h)};
    function star(x,y,z,col){
      r(x-z,y,2*z+1,1,col);r(x,y-z,1,2*z+1,col);
      if(z>=3)r(x-1,y-1,3,3,col);
      if(z>=4)r(x,y,1,1,cream)
    }
    // Suprematist backdrop, kept on the same pixel grid.
    for(let j=-30;j<=30;j++){
      let q=R(Math.sqrt(30.25**2-j*j));r(58-q,36+j,2*q+1,1,blue)
    }
    for(let i=0;i<76;i++)r(10+i,54-R(i*.46),1,7,red);
    for(let i=0;i<8;i++)r(84+i,17+R(i*.28),1,8,sun);
    r(61,7,1,5,cream);r(59,9,5,1,cream);
    star(70,19,3,cream);star(9,23,3,ink);star(14,15,1,red);star(95,44,2,blue);
    if(flash>0){
      for(let i=0;i<13;i++){
        const a=i*TAU/13+.23,rad=1-flash;
        const x=52+(42+rad*9)*cos(a),y=37+(26+rad*9)*sin(a);
        if(i%3===0)star(x,y,R(4*flash),'#ffa70c');
        else if(i%3===1)r(x-1,y-1,2,R(3*flash)+1,red);
        else star(x,y,R(2*flash),blue)
      }
    }
    const spread=R(force*3);
    r(23-spread,67,58+spread*2,3,'#dcc8ae');r(15-spread,67,74+spread*2,2,'#dcc8ae');
    r(30-spread,67,44+spread*2,2,'#a58077');
    const sx=1+force*.109-swing*.024,sy=1-force*.246+swing*.085;
    let head=false;
    // Endpoints are re-snapped as the toy flattens and the bill springs up.
    function run(x,x2,y,col,h=1){
      let widen=sx+(head ? .045*force : 0);
      let tx=R((x-50)*widen+50+R(angle*(head?2:1)));
      let end=R((x2+1-50)*widen+50+R(angle*(head?2:1)));
      let ty=R(67+(y-67)*sy+(head?force*3:0));
      let ey=R(67+(y+h-67)*sy+(head?force*3:0));
      r(tx,ty,Math.max(1,end-tx),Math.max(1,ey-ty),col)
    }
    function layers(col,...rows){
      for(let i=0;i<rows.length;i+=4)run(rows[i+1],rows[i+2],rows[i],col,rows[i+3])
    }
    // Upturned tail and broad moulded base.
    layers(ink,34,82,85,1,35,80,86,1,36,79,87,2,38,22,88,2,40,20,89,2,
      42,18,90,3,45,17,91,4,49,16,91,6,55,17,90,3,58,18,89,2,60,20,87,2,
      62,22,85,2,64,25,82,1,65,28,78,1,66,33,73,1,67,41,66,1);
    layers(ink,35,55,59,1,36,55,62,1,37,55,65,1,37,76,78,1);
    layers(glow,36,55,59,1,37,55,62,1,38,55,65,1);
    layers(sun,37,55,59,1,38,55,62,1);
    layers(peel,36,81,85,1,37,80,86,2,39,22,87,2,41,21,88,2,43,20,89,2,
      45,19,89,2,47,18,90,7,54,18,89,3,57,19,88,2,59,21,86,2,61,23,84,2,
      63,26,81,1,64,29,77,1,65,33,72,1,66,41,65,1);
    layers(ochre,38,78,85,1,39,24,86,2,41,22,87,2,43,21,87,3,46,19,88,3,
      49,18,88,4,53,18,87,3,56,19,86,2,58,20,84,2,60,23,82,1,61,25,79,1,
      62,27,77,1,63,32,72,1,64,40,68,1);
    layers(glow,39,24,85,3,42,22,85,2,44,21,86,2,46,20,87,2,48,19,87,5,
      53,19,85,2,55,20,83,2,57,21,81,1,58,22,79,1,59,24,76,1,60,26,72,1,
      61,29,66,1,62,34,58,1);
    layers(sun,38,79,84,1,39,56,84,2,41,53,85,2,43,22,85,3,46,20,85,2,
      48,19,84,6,54,20,81,2,56,21,78,1,57,22,74,1,58,24,69,1,59,27,66,1,60,31,50,1);
    layers(ray,37,81,84,1,38,79,83,1,39,76,81,1,40,73,79,1,41,62,74,1,
      45,23,34,2,47,21,29,1,48,20,28,3,51,20,27,3,54,21,25,1,55,22,24,1);
    layers(cream,37,82,84,1,38,80,81,1,48,22,24,2,50,21,22,3,54,23,23,1);
    layers(glow,62,40,58,1,60,75,76,1,58,82,82,1);
    layers(ochre,45,30,53,2,47,33,52,1,48,38,49,1);
    // Three scalloped wing tips and an inset shine.
    layers(rim,43,73,77,1,44,70,78,1,45,50,78,2,47,46,77,1,48,44,76,1,
      49,43,74,1,50,42,77,1,51,42,78,3,54,43,77,1,55,44,75,1,56,45,72,2,
      58,47,71,1,59,49,69,1,60,52,66,1);
    layers(ochre,44,73,77,2,46,50,77,1,47,47,76,1,48,45,75,1,49,44,73,1,
      50,43,72,1,51,43,77,3,54,44,75,1,55,45,72,1,56,46,70,2,58,48,68,1,59,51,65,1);
    layers(sun,44,74,76,1,45,71,76,2,46,53,76,1,47,47,75,1,48,45,73,1,
      49,44,71,1,50,44,68,1,51,43,65,1,52,44,76,1,53,44,74,1,54,45,71,1,
      55,46,67,1,56,48,69,1,57,50,67,1,58,54,62,1);
    layers(ray,45,72,75,1,46,64,73,1,47,51,70,1,48,47,61,1,49,45,55,1,
      50,45,49,1,51,44,47,2,53,45,46,1,52,68,74,1,56,62,67,1);
    layers(cream,48,50,56,1,49,48,50,1,48,59,60,1);
    head=true;
    layers(ink,9,32,43,1,10,28,47,1,11,26,49,1,12,24,51,2,14,22,53,2,
      16,20,55,2,18,19,56,2,20,18,57,3,23,17,58,4,27,16,59,6,
      33,17,58,4,37,18,57,3,40,20,55,2,42,22,53,2,44,25,50,1,45,28,47,1,46,32,43,1);
    layers(ochre,10,32,43,1,11,29,46,1,12,27,48,1,13,25,50,2,15,23,52,2,
      17,21,54,2,19,20,55,2,21,19,56,3,24,18,57,4,28,17,58,4,
      32,18,57,4,36,19,56,3,39,21,54,2,41,23,52,2,43,26,49,1,44,29,46,1,45,32,43,1);
    layers(glow,10,32,42,1,11,29,46,1,12,27,48,1,13,25,50,2,15,23,52,2,
      17,21,53,2,19,20,54,2,21,19,55,3,24,18,56,4,28,17,56,4,
      32,18,55,3,35,19,54,2,37,20,52,2,39,22,50,2,41,25,47,1,42,28,44,1,43,32,41,1);
    layers(sun,11,30,45,1,12,27,47,1,13,25,49,2,15,23,51,2,
      17,21,52,2,19,20,53,3,22,19,54,3,25,18,54,3,28,17,53,3,
      31,18,52,3,34,19,50,2,36,20,47,2,38,23,44,2,40,28,40,1);
    layers(ray,12,31,42,1,13,27,45,1,14,26,47,1,15,24,41,1,16,23,38,1,17,22,35,1,
      18,22,33,1,19,21,31,1,20,21,29,1,21,20,27,1,22,20,24,1,23,19,21,2,25,19,20,1);
    layers(cream,13,31,37,1,14,28,34,1,15,26,32,1,16,25,30,1,17,24,28,1,18,24,26,1,
      19,24,25,1,14,40,42,2,15,43,43,1,20,29,30,1);
    layers(glow,21,51,51,1,22,52,52,1,24,51,51,1,23,50,50,1,39,43,43,1,40,44,44,1,39,45,45,1);
    layers('#ff8d57',34,39,44,1,35,38,45,2,37,39,44,1,32,18,20,2);
    layers('#ffb270',35,39,40,1,35,42,43,1);
    if(blink||force>.42){
      layers(ink,25,33,34,2,26,35,36,2,27,37,38,3,29,35,36,2,30,33,34,2,
        25,22,23,2,26,20,21,3,28,22,23,2)
    }else{
      layers(ink,24,20,22,1,25,19,23,4,29,20,22,1,
        24,34,38,1,25,33,39,1,26,32,40,5,31,33,39,1,32,34,38,1);
      layers('#755067',29,34,38,2,31,35,37,1,28,20,21,1);
      layers('#fff',25,20,21,2,25,34,35,1,26,33,35,2,30,38,38,1)
    }
    // The mouth opens on a separate pixel hinge.
    let gap=R(force*3+flash*2);
    layers(ink,32,18,23,1,33,16,25,1,34,13,28,1,35,9,31,1,36,8,32,3,
      39,9,31,1,40,11,30,gap+1,41+gap,13,28,1,42+gap,15,26,1,43+gap,18,23,1);
    if(gap){
      layers(ink,39,30,31,gap);
      layers('#751e36',39,12,29,gap);
      layers('#f04a45',39+gap,16,25,1,38+gap,18,22,1)
    }
    layers('#ed5722',40+gap,13,28,1,41+gap,15,26,1,42+gap,18,23,1);
    layers('#ff9b38',41+gap,17,22,1);
    layers('#ee5923',33,18,23,1,34,16,25,1,35,13,28,1,36,9,31,2,38,10,30,1,39,13,27,1);
    layers('#ff9531',33,19,22,1,34,16,24,1,35,13,26,1,36,10,29,1,37,11,26,1,38,15,23,1);
    layers('#ffda81',36,11,16,1,35,16,19,1);
    run(22,23,35,rim);
    if(flash>.1||force>.5){
      layers(red,30,7,9,1,31,9,10,1,42,4,7,1,43,3,5,1);
      layers(ink,35,2,5,2)
    }
    c.restore()
  }
  // AUDIO. A short filtered, pitch-bending reed tone with a breathy attack.
  // The existing sound-effects bus honors the player's mute preference.
  function squeak(release,pressure,variation){
    try{
      soundInit();
      if(!audioCtx||!sfxBus||muted)return;
      const ac=audioCtx,now=ac.currentTime;
      const base=(release?535:430)*(1+variation*.036);
      const dur=release?.125+pressure*.1:.175;
      const gain=ac.createGain(),band=ac.createBiquadFilter(),osc=ac.createOscillator();
      gain.connect(sfxBus);band.connect(gain);osc.connect(band);
      osc.type='sawtooth';band.type='bandpass';band.Q.value=2.35;
      const pitch=osc.frequency,f=band.frequency,vol=gain.gain;
      pitch.setValueAtTime(base*.78,now);
      pitch.exponentialRampToValueAtTime(base*(release?1.07:1.38),now+.036);
      pitch.exponentialRampToValueAtTime(base*(release?1.34:.8),now+dur*.81);
      pitch.exponentialRampToValueAtTime(base*(release?.98:.63),now+dur);
      f.setValueAtTime(release?1050:840,now);
      f.linearRampToValueAtTime(base*3.4,now+.047);
      f.exponentialRampToValueAtTime(base*(release?2.3:1.6),now+dur);
      vol.setValueAtTime(.0001,now);vol.linearRampToValueAtTime(.58,now+.012);
      vol.linearRampToValueAtTime(.41,now+dur*.58);vol.exponentialRampToValueAtTime(.0001,now+dur);
      const length=Math.max(2,Math.round(ac.sampleRate*dur));
      const air=ac.createBuffer(1,length,ac.sampleRate),samples=air.getChannelData(0);
      for(let i=0;i<length;i++)samples[i]=(Math.random()-.5)*(.39-.25*i/length);
      const src=ac.createBufferSource();src.buffer=air;src.connect(band);
      src.start(now);osc.start(now);osc.stop(now+dur+.012);
      osc.onended=()=>{src.disconnect();osc.disconnect();band.disconnect();gain.disconnect()};
    }catch{/* No audio support: the squeeze remains visual. */}
  }
  function toy(hero){
    const tap=document.createElement('button');
    tap.type='button';tap.className='rs-rubber';tap.setAttribute('aria-label',T('Squeeze the rubber duck','捏捏橡皮鴨'));
    tap.innerHTML='<canvas width="840" height="608" aria-hidden="true"></canvas><span aria-hidden="true"></span>';
    hero.append(tap);
    const canvas=tap.querySelector('canvas'),tag=tap.querySelector('span'),c=canvas.getContext('2d');
    if(!c){tap.remove();return}
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let start=-2000,end=-2000,over=-2000,held=false,origin=0,amount=0,angle=0;
    let frame=0,owner=null,count=0,captionTimer=0;
    function caption(){tag.textContent=T('Squeeze me','捏捏我');tap.classList.remove('rs-quack')}
    function wake(){if(!frame)frame=requestAnimationFrame(step)}
    function step(t){
      frame=0;if(!tap.isConnected)return;
      let motion=!reduce.matches,elapsed=Math.max(0,t-start),after=Math.max(0,t-end);
      let flash=0,swing=0;
      if(held){
        amount=.65*clamp01(elapsed/82)+.32*clamp01(elapsed/550);
        if(motion)flash=clamp01(1-elapsed/340)
      }else if(end>start&&after<640){
        amount=origin*clamp01(1-after/94);
        if(motion){
          swing=Math.sin(after/44)*Math.exp(-after/153)*1.6;
          flash=clamp01(1-after/365)
        }
      }else amount=0;
      if(t-over<110&&!held&&motion)swing+=Math.sin((t-over)/110*Math.PI)*.25;
      drawRubberDuck(c,motion?amount:(held?.3:0),swing,flash,!held&&motion&&t-over<85,angle*amount);
      if(held?elapsed<560:after<650||t-over<135)wake()
    }
    function press(which,x){
      if(held)return;
      start=performance.now();held=true;owner=which;amount=0;count++;
      angle=x===undefined?0:Math.min(1,Math.max(-1,x));
      clearTimeout(captionTimer);
      tag.textContent=count%3===0?T('Quack quack!','呱呱！'):T('Quack!','呱！');
      tap.classList.add('rs-quack');squeak(false,0,count%4);wake()
    }
    function release(which){
      if(!held||owner!==which)return;
      end=performance.now();origin=Math.max(amount,.63);held=false;owner=null;
      if(end-start>190)squeak(true,origin,count%4);
      captionTimer=setTimeout(caption,580);wake()
    }
    tap.addEventListener('pointerenter',()=>{over=performance.now();wake()});
    tap.addEventListener('pointerdown',e=>{
      if(e.button!==0||held)return;
      try{tap.setPointerCapture(e.pointerId)}catch{}
      const bounds=tap.getBoundingClientRect();press(e.pointerId,2*(e.clientX-bounds.left)/bounds.width-1);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])tap.addEventListener(type,e=>release(e.pointerId));
    tap.addEventListener('keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press('key')}
    });
    tap.addEventListener('keyup',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();release('key')}
    });
    tap.addEventListener('click',e=>{
      if(e.detail===0&&!held&&performance.now()-end>110){press('assist');setTimeout(()=>release('assist'),130)}
    });
    tap.addEventListener('blur',()=>release(owner));
    caption();drawRubberDuck(c);
  }
  const topics=[
    /mood|depress|anhedonia|bipolar/i,
    /stress|resilien|loneliness|adversity/i,
    /stimulation|intervention|exercise|breathing|training|therapy/i
  ];
  let pages=[0,0,0],hearts=new Set();
  function related(exhibit){
    const panel=exhibit.querySelector('.research-controls'),art=exhibit.querySelector('#research-art'),brain=art.querySelector('img');
    const projects=[...exhibit.nextElementSibling.querySelectorAll('details')];
    const slots=topics.map(rx=>papers.filter(p=>rx.test(p[1])));
    const nav=document.createElement('div');nav.className='rs-desk';
    nav.innerHTML='<div class="rs-desk-head"><b>'+T('Related papers','相關論文')+'</b><span></span><button type="button" class="rs-back" aria-label="'+T('Previous paper','上一篇論文')+'">←</button><button type="button" class="rs-next" aria-label="'+T('Next paper','下一篇論文')+'">→</button></div><div aria-live="polite" aria-atomic="true"><a target="_blank" rel="noopener noreferrer"></a><div class="rs-source"></div></div><button type="button" class="rs-jump"></button>';
    const note=panel.querySelector('.mini');
    note.textContent=T('Illustration only. Markers represent topics, not brain regions.','大腦僅為示意，圓點代表主題。');
    panel.insertBefore(nav,note);
    const back=nav.querySelector('.rs-back'),next=nav.querySelector('.rs-next'),source=nav.querySelector('.rs-source');
    const paper=nav.querySelector('a'),counter=nav.querySelector('span'),jump=nav.querySelector('.rs-jump');
    const select=()=>Number(art.dataset.topic)||0;
    const targetProject=()=>projects[select()===0?0:1];
    function show(change=0){
      const idx=select(),set=slots[idx],max=set.length;
      nav.hidden=!max;if(!max)return;
      let pointer=pages[idx]=(pages[idx]+change+max)%max;
      const [year,title,,journal,url]=set[pointer];
      counter.textContent=String(pointer+1)+' / '+max;
      paper.textContent=title+' ↗';
      paper.href=url||'https://scholar.google.com/scholar?q='+encodeURIComponent(title);
      source.textContent=year+' · '+journal.split(',')[0];
      next.disabled=back.disabled=max<2;
      const project=targetProject();
      jump.hidden=!project;
      if(project)jump.textContent=T('Project','項目')+'  ·  '+project.querySelector('summary').textContent.trim()+' ↓';
    }
    jump.addEventListener('click',()=>{
      let details=targetProject();if(!details)return;
      details.open=true;details.querySelector('summary').focus({preventScroll:true});
      details.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    });
    back.addEventListener('click',()=>show(-1));next.addEventListener('click',()=>show(1));
    nav.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(e.key==='ArrowLeft'?-1:1)}
    });
    exhibit.addEventListener('click',e=>{
      if(e.target===brain||e.target.closest('.research-tabs button,.research-art .marker'))show()
    });
    brain.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')show()});
    // Keep project hearts through a language switch for this page session only.
    projects.forEach((p,i)=>{
      let b=p.querySelector('.research-heart');if(!b)return;
      b.classList.toggle('liked',hearts.has(i));b.setAttribute('aria-pressed',String(hearts.has(i)));
      b.addEventListener('click',()=>{
        if(b.classList.contains('liked'))hearts.add(i);else hearts.delete(i);
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate?.([{transform:'scale(.93)'},{transform:'scale(1.22) rotate(-9deg)'},{transform:'scale(1)'}],{duration:260})
      })
    });
    show()
  }
  window.initResearchPlay=function(){
    const exhibit=document.querySelector('.research-exhibit'),hero=exhibit?.previousElementSibling;
    if(!exhibit||!hero||hero.classList.contains('rs-play'))return;
    hero.classList.add('rs-play');toy(hero);related(exhibit)
  };
})();
