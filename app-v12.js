let zh=localStorage.lang==='zh',T=(a,b)=>zh?b:a
const logo='<img src="prism-painted.png" alt="" width="72" height="72">PRISM LAB'
const mail='rshao@hku.hk',email=(m=mail)=>`<a href="mailto:${m}">${m}</a>`
const head=(a,b,l='',url='')=>`<div class="head"><h2>${T(a,b)}<small>${T(b,'')}</small></h2>${l?`<a class="under" href="#${url}">${l}</a>`:''}</div>`
const page=(a,b,c)=>`<section class="page"><div class="eyebrow">PRISM LAB / HKU</div><h2>${T(a,b)}</h2><p class="lead">${c}</p></section>`
function focusAreas(){return `<section>${head('Research focus','研究方向',T('All projects','所有項目'),'research')}<div class="grid">${[
['<circle cx="30" cy="30" r="29" fill="#f0331b"/><path d="M30 1V59A29 29 0 0 0 30 1"/>','Mood disorders','情緒障礙','What do depression and bipolar disorder have in common? We look for patterns in how people process emotions and rewards across diagnoses.','抑鬱症與躁鬱症有何共通之處？我們比較患者處理情緒和獎賞的方式，尋找跨診斷的共同特徵。'],
['<path d="M5 55L55 5" stroke="#193fc4" stroke-width="13"/><circle cx="12" cy="12" r="10"/><circle cx="49" cy="49" r="10"/>','Prediction','風險預測','Can behaviour and brain activity together help us anticipate changes in mood? We test models that combine both kinds of evidence.','行為與腦部活動能否幫助我們預測情緒變化？我們結合兩類數據，測試不同的分類與預測模型。'],
['<rect x="21" width="18" height="60" fill="#ffc327"/><path d="M0 30H60" stroke="black" stroke-width="18"/>','Interventions','干預研究','We test whether exercise, games and non-invasive brain stimulation can ease low mood and help people recover from stress.','我們研究運動、遊戲和非入侵性腦刺激能否紓緩低落情緒，幫助人們從壓力中復原。']
].map(([s,a,b,c,d])=>`<article class="topic"><svg viewBox="0 0 60 60">${s}</svg><h3>${T(a,b)}</h3><p>${T(c,d)}</p></article>`).join('')}</div></section>`}
function join(){return `<section class="join"><h2>${T('Join the lab','加入實驗室')}</h2><p>${T('Studying psychology, neuroscience or cognitive science? Our fellowship welcomes undergraduate and postgraduate researchers to join ongoing projects. Write to Prof. Robin Shao with your background and the research question you would like to explore.','我們歡迎修讀心理學、神經科學或認知科學的本科生及研究生加入正在進行的研究，展開新一段學術旅程。請電郵 Robin Shao 教授，簡介你的學習背景及希望探討的研究問題。')}</p><a class="btn" href="mailto:rshao@hku.hk?subject=PRISM%20research%20internship">${T('Enquire about internships','查詢實習機會')}</a></section>`}
function list(arr){return arr.map(([y,t,a,j,u])=>`<article class="paper"><small>${y}</small><div><h3>${t}</h3><p>${a}</p><p><em>${j}</em></p></div><a class="under" href="${u||'https://scholar.google.com/scholar?q='+encodeURIComponent(t)}" target="_blank" rel="noopener">${u?T('Read paper','閱讀原文'):T('Google Scholar','搜尋論文')}</a></article>`).join('')||T('No matches. Try another year or keyword.','找不到結果，請試試其他年份或關鍵字。')}
function home(){return `<div class="hero"><div class="intro"><div class="eyebrow">${T('The University of Hong Kong','香港大學心理學系')}</div><h1>PRISM<i></i></h1><p>${T('Predictors, Resilience & Interventions<br>for Stress & Mood Disorders','壓力與情緒障礙的預測因素、<br>心理韌性及干預研究')}</p><div class="row"><a class="btn" href="#research">${T('Explore research','探索研究')}</a><a class="under" href="#about">${T('Meet the team','認識團隊')}</a></div></div>${document.querySelector('#poster').innerHTML}</div>${focusAreas()}<section>${head('Latest publications','最新論文',T('All publications','所有論文'),'publications')}${list(papers.slice(0,6))}</section>${join()}`}
function research(){return page('Research','研究',T('Why do some people recover after a major setback while others experience lasting changes in mood?','面對重大挫折，為何有些人能夠復原，有些人的情緒卻受到長遠影響？'))+researchExhibit()+`<section>${head('Current projects','進行中的研究')}${[
['Subthreshold depression','閾下抑鬱','Our General Research Fund (GRF) project tests whether transcranial direct current stimulation (tDCS) can ease depressive symptoms by changing how people respond to positive and negative experiences.','我們的優配研究金（GRF）項目探討經顱直流電刺激（tDCS）能否改變人們處理正面與負面經驗的方式，從而紓緩抑鬱症狀。','In a separate collaboration, we study how exercise affects mood and brain activity in people with symptoms below the threshold for major depression.','另一項合作研究探討運動如何影響有閾下抑鬱症狀人士的情緒及腦部活動。'],
['Major life stress','重大生活壓力','We are testing a game designed to help people cope with the emotional aftermath of major life events.','我們正測試一款遊戲能否協助人們應對重大生活事件帶來的情緒困擾。','A GRF-funded study combines tDCS with functional MRI to investigate whether changes in brain plasticity can reduce risk-taking under severe stress.','另一項獲優配研究金資助的研究結合 tDCS 與功能性磁力共振成像（fMRI），探討改變神經可塑性能否減少人在重大壓力下的冒險行為。'],
['Loneliness and chronic stress','孤獨感與慢性壓力','How does prolonged stress influence risky decisions? Our GRF-funded project examines whether tDCS can change the brain processes involved in these decisions.','長期壓力如何影響風險決策？我們透過優配研究金資助的項目，探討 tDCS 能否改變相關的腦部活動，減少高風險行為。','','']
].map(([a,b,c,d,e,f],i)=>`<details ${i?'':'open'}><summary><button class="research-heart" aria-label="${T('Like research project','喜愛此研究項目')}" aria-pressed="false" onclick="event.preventDefault();event.stopPropagation();this.classList.toggle('liked');this.setAttribute('aria-pressed',this.classList.contains('liked'))"><span class="hp-heart"></span></button>${T(a,b)}</summary><p>${T(c,d)}</p>${e?'<p>'+T(e,f)+'</p>':''}</details>`).join('')}</section><section>${head('Methods','研究方法',T('Browse publications','查閱論文'),'publications')}<p>${T('We compare how people with and without mood disorders respond to rewards, weigh risks and make social decisions. Behavioural tasks, brain imaging and computational models let us examine different parts of the same decision.','我們比較有及沒有情緒障礙的人士如何回應獎賞、權衡風險及作出社交決策。透過行為實驗、腦成像與計算模型，我們從不同角度分析同一個決定。')}</p></section>${gallery()}`}
function gallery(){return `<section>${head('Inside the lab','實驗室一隅')}<div class="grid gallery">${[4,5,6].map((i)=>`<button onclick="viewer.querySelector('img').src=this.firstChild.src;viewer.querySelector('img').alt=this.firstChild.alt;viewer.showModal()"><img src="${i}.webp" alt="${T(['Experimental setup','Lab workstation','Lab wall'][i-4],['實驗裝置','研究工作枱','實驗室牆面'][i-4])}"></button>`).join('')}</div><dialog id="viewer" onclick="this.close()"><button aria-label="Close">×</button><img alt=""></dialog></section>`}
function about(){return page('About PRISM','關於我們',T('Founded in September 2025 at HKU’s Department of Psychology, PRISM brings together researchers studying stress, mood and recovery.','PRISM 於 2025 年 9 月在香港大學心理學系成立，團隊致力研究壓力、情緒與復原的關係。'))+`<section>${head('Our team','研究團隊')}<div class="people">${[
['Prof. Robin Zhengxi SHAO','Principal Investigator · Associate Professor','首席研究員 · 副教授','<strong>Keeper of the Prism.</strong> From the ancient halls of Oxford University, Robin earned his BA/MA in Experimental Psychology and PhD in Psychiatry. He leads the fellowship into the uncharted territories of affective and cognitive neuroscience: mood disorders and high-risk populations, stress and resilience, and the plasticity of the brain through neuromodulation.','<strong>棱鏡守望者。</strong> Robin 自牛津大學古老的學院啟程，取得實驗心理學文學士及碩士（BA/MA），並獲精神醫學博士學位。他引領團隊探入情感與認知神經科學的未知疆域，研究情緒障礙與高風險群體、壓力與心理韌性，以及神經調控引發的腦可塑性。'],
['Kay Ke FANG','Research Postgraduate · Data Analyst','研究生 · 數據分析員','<strong>The Warden of Resilience.</strong> Born in Hangzhou, Kay graduated with honours from Zhejiang University before embarking on her MPhil–PhD journey at HKU under Prof. Robin Shao and Prof. Tatia Lee. Her quest is to understand the neural architecture of human resilience. She is forging a game-based intervention to help people navigate the aftermath of stress and trauma.','<strong>韌性守護者。</strong> 生於杭州，Kay 以優異成績畢業於浙江大學，繼而在香港大學展開 MPhil–PhD 研究旅程，由 Robin Shao 教授與 Tatia Lee 教授共同指導。她探尋人類抵禦逆境、重獲生機的神經機制，亦正開闢遊戲干預的新途徑，協助人們面對壓力及創傷。'],
['Viktor E. XU','Research Postgraduate · Neurostimulation Lab Manager','研究生 · 神經刺激實驗室經理','<strong>The First Apprentice.</strong> A native of Shanghai, raised between New York City and Shanghai, Vik returned from University College London with First-Class Honours. The founding student and youngest member of PRISM, he studies under the sole mentorship of Prof. Robin Shao, pursuing doctoral research in neuroscience, with a publication record averaging a journal impact factor of 7.5. Armed with neuroimaging and brain stimulation, he ventures into the neural mysteries of depression and suicidality.','<strong>棱鏡首徒。</strong> Vik 生於上海，少年歲月往返紐約與上海，後以一級榮譽畢業於倫敦大學學院。身為 PRISM 的創始學生與最年輕成員，他在 Robin Shao 教授獨立指導下從事神經科學博士研究，發表論文的平均期刊影響因子為 7.5。他以腦成像和神經刺激為工具，探入抑鬱與自殺意念及行為的神經奧秘。'],
['Angela Shuyue YANG','Research Postgraduate · Chronic Stress · Neurostimulation Expert','研究生 · 慢性壓力 · 神經刺激專家','<strong>The Veteran of the Fellowship.</strong> Born in Shenzhen and raised in Chicago, Angela began her academic journey at the University of Illinois Urbana-Champaign (UIUC), then earned her MPhil in Psychology under Prof. Tatia Lee. PRISM’s longest-serving member within HKU Psychology and its second apprentice, she pursues a PhD in Psychology under Prof. Robin Shao’s sole supervision. Through brain stimulation, she charts the terrain of chronic stress and seeks new paths towards better clinical outcomes.','<strong>遠征隊的資深旅人。</strong> Angela 生於深圳、長於芝加哥，自伊利諾伊大學厄巴納－香檳分校（UIUC）踏上學術之路，後在 Tatia Lee 教授指導下取得心理學哲學碩士學位。她是 PRISM 中在港大心理學系資歷最深的成員，亦是棱鏡第二位門徒，現由 Robin Shao 教授獨立指導攻讀心理學博士。她藉腦刺激描繪慢性壓力的疆域，探索改善臨床成效的新路。']
].map(([n,a,b,c,d],i)=>`<article class="person ${i===2?'vik-profile':''}"><div class="lab-runner" data-runner="${i}" role="group" tabindex="0" aria-label="${n} · ${T('Move the pointer or drag to run. Click to jump. Keyboard controls are arrow keys and Space.','移動滑鼠或拖曳控制小人，點一下跳躍。鍵盤可用方向鍵及空白鍵。')}" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Space Enter"><img src="${i}.webp" draggable="false" alt="${i===2?T('Vik’s cat avatar','Vik 的貓咪頭像'):n}"><i class="run-shadow" aria-hidden="true"></i><canvas width="48" height="48" class="runner-sprite" aria-hidden="true"></canvas></div><h3>${n}</h3><small>${T(a,b)}</small>${i===2?`<div class="vik-credits"><b>${T('Suicidality · Mood Research','自殺 · 情緒研究')}</b><span>${T('PRISM Lab Website · Design & Creative Direction','PRISM Lab 網站設計及創意主理')}</span></div>`: ''}<p>${T(c,d)}</p></article>`).join('')}</div></section>${join()}`}
function publications(){return `<section class="page">${head('Publications','研究論文')}<p>${T('Selected work by lab members, including papers published before PRISM was founded. Where marked, # indicates first authorship and * indicates correspondence.','團隊成員的部分著作，包括實驗室成立前發表的論文。部分條目以 # 標示第一作者，* 標示通訊作者。')}</p><div class="filters"><input type=search aria-label="Search" placeholder="${T('Search by author, topic or journal','搜尋作者、主題或期刊')}" oninput="filterList()"><select aria-label="Year" onchange="filterList()"><option value="">${T('All years','所有年份')}</option>${[...new Set(papers.map(a=>a[0]))].map(y=>'<option>'+y+'</option>').join('')}</select></div><p id="count" aria-live="polite"></p><div id="results"></div></section>`}
function filterList(){let q=document.querySelector('input').value.toLowerCase().trim(),y=document.querySelector('select').value,arr=papers.filter(a=>(!y||y==a[0])&&a.join(' ').toLowerCase().includes(q));document.querySelector('#count').textContent=arr.length+T(' publications',' 篇論文');document.querySelector('#results').innerHTML=list(arr)}
function footer(){return `<footer id="contact">${head('Contact','聯絡我們')}<div class="grid"><div><h3>Prof. Robin Shao</h3><p>${email()}<br>${T('Correspondence · Room 658','通訊地址 · 658 室')}</p></div><p>${T('Lab · Room 635, Jockey Club Tower<br>Department of Psychology<br>The University of Hong Kong<br>Pok Fu Lam Road, Hong Kong','實驗室 · 香港薄扶林道<br>香港大學心理學系<br>賽馬會教學樓 635 室')}</p><p>${T('For lab news, request updates by email.','如欲接收實驗室消息，請以電郵提出訂閱申請。')}<br><a href="mailto:rshao@hku.hk?subject=PRISM%20newsletter%20request&body=Please%20add%20me%20to%20your%20mailing%20list.">${T('Request updates','電郵訂閱')}</a></p></div><div class="row"><small>© 2026 PRISM LAB</small><small>${T('Website design & creative direction: Vik Xu','網站設計及創意主理：Vik Xu')}</small><a href="#privacy">${T('Privacy','私隱聲明')}</a><a href="#access">${T('Accessibility','無障礙聲明')}</a><a href="#home">${T('Home','首頁')}</a></div></footer>`}
function render(){
if(unmountRunners){unmountRunners();unmountRunners=null}
arcadeLeave()
document.documentElement.lang=zh?'zh-HK':'en'
const id=location.hash.slice(1).split('/')[0]||'home',pages={home,research,publications,about,games:arcadePage,privacy:()=>page('Privacy','私隱聲明',T('This site remembers your language choice in this browser. Publication searches run on your device. Email links open your mail app, and requests reach the lab only when you send the message. External publishers and search providers have their own privacy policies.','本網站在瀏覽器記住你的語言選擇，論文搜尋亦在你的裝置上進行。電郵連結會開啟郵件程式，只有在你發送郵件後，實驗室才會收到申請。外部出版商及搜尋服務各有其私隱政策。')),access:()=>page('Accessibility','無障礙聲明',T('You can navigate by keyboard, switch languages and use browser zoom. Reduced motion settings disable the cover animation. If you encounter a barrier or need another format, please email the lab with the page name and the material you need.','你可使用鍵盤瀏覽、切換語言或放大網頁。啟用減少動態效果設定即可停用封面動畫。如遇到障礙或需要其他格式，請電郵告知我們相關頁面及所需資料。'))}
const links=[['home','Home','首頁'],['research','Research','研究'],['publications','Publications','論文'],['about','About us','關於我們'],['games','Early access','搶鮮體驗']]
document.getElementById('site').innerHTML=`<header><a href="#home" class="brand">${logo}</a><nav>${links.map(([k,a,b])=>`<a class="${id===k?'active':''}" href="#${k}">${T(a,b)}</a>`).join('')}<a class="mobile" href="#contact">${T('Contact','聯絡')}</a></nav><div class="links"><button onclick="switchLanguage()">${T('繁中','EN')}</button><a class="btn" href="#contact">${T('Contact','聯絡我們')}</a><button class="mobile" aria-label="Menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'))">☰</button></div></header><main>${(pages[id]||home)()}</main>${footer()}`
if(id==='publications')filterList()
if(id==='games')initArcade()
if(id==='about')unmountRunners=mountRunners()
if(id==='research'){selectResearch(researchIndex);window.initResearchPlay()}
if(id==='contact')document.querySelector('footer').scrollIntoView()
}
window.onhashchange=()=>{window.scrollTo(0,0);render()}
document.onclick=e=>{if(e.target.closest('nav a'))document.querySelector('nav').classList.remove('open')}
function switchLanguage(){
 const q=document.querySelector('input')?.value,y=document.querySelector('select')?.value
 zh=!zh;localStorage.lang=zh?'zh':'en';render()
 if(location.hash==='#publications'&&q!==undefined){document.querySelector('input').value=q;document.querySelector('select').value=y;filterList()}
}

let researchIndex=0;
const researchTopics=[
['Mood & emotion','情緒與情感','How do people process rewards and negative experiences? PRISM studies the neural systems involved in mood disorders.','人們如何處理獎賞及負面經驗？PRISM 探索情緒障礙涉及的神經系統。'],
['Stress & resilience','壓力與心理韌性','What makes recovery possible after adversity? We examine how the brain adapts to major life stress and chronic stress.','面對逆境，甚麼令復原成為可能？我們研究大腦如何適應重大生活壓力及慢性壓力。'],
['Plasticity & intervention','可塑性與干預','Can interventions change how the brain responds? We study exercise, game-based interventions and non-invasive brain stimulation.','干預能否改變大腦的反應？我們研究運動、遊戲干預及非入侵性腦刺激。']
];
function researchExhibit(){return `<section class="research-exhibit">${head('Explore the brain','探索大腦')}<div class="research-lab"><div class="research-art" data-topic="0" id="research-art"><div class="orbit"></div><img src="cortex.webp" tabindex="0" role="button" aria-label="${T('Change research topic','更換研究主題')}" onclick="selectResearch((researchIndex+1)%3)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectResearch((researchIndex+1)%3)}" alt="${T('Illustrative brain','大腦示意圖')}">${researchTopics.map(([a,b],i)=>`<button class="marker" onclick="selectResearch(${i})" aria-label="${T(a,b)}"></button>`).join('')}<div class="cross">+</div></div><div class="research-controls"><div class="research-tabs">${researchTopics.map(([a,b],i)=>`<button onclick="selectResearch(${i})">${T(a,b)}</button>`).join('')}</div><h3 id="research-title"></h3><p id="research-copy"></p><p class="mini">${T('Select a topic or tap the brain. Illustration only — not anatomical localisation.','選擇主題或點擊大腦。圖像僅為示意，並非解剖定位。')}</p></div></div></section>`}
function selectResearch(i){researchIndex=i;const art=document.querySelector('#research-art');if(!art)return;art.dataset.topic=i;document.querySelector('#research-title').textContent=T(researchTopics[i][0],researchTopics[i][1]);document.querySelector('#research-copy').textContent=T(researchTopics[i][2],researchTopics[i][3]);document.querySelectorAll('.research-tabs button,.research-art .marker').forEach((b,j)=>{b.classList.toggle('active',j%3===i);b.setAttribute('aria-pressed',j%3===i)})}

/* Four little lab mates. The drawing grid is 48 × 48, foot contact at row 44. */
const drawRunner=(()=>{
 const ink='#201e30', outline='#fff9eb', white='#fffcf0',skin='#ffcd9d',glow='#ffe6bf',shade='#df886e',blush='#ff907f';
 const looks=[
  ['#302436','#58404a','#84616a','#89b9e2','#c7e4f4','#486696','#35599d','#ffcd50'],
  ['#3d2734','#734542','#a3654a','#46465b','#77758c','#2f2d44','#009884','#87f2cb'],
  ['#6f3429','#ba5c2f','#ffa34e','#37334a','#615a78','#252435','#1876cb','#5efaff'],
  ['#272237','#40344d','#65556c','#9995a8','#dfdae0','#666075','#bd4a6c','#ff9fb0']
 ];
 const gait=[
  [[-2,4,-6,7],[3,4,7,8]], [[-3,4,-7,6],[4,4,5,9]], [[-3,4,-6,5],[3,5,2,10]], [[-2,4,-3,6],[1,5,-2,10]],
  [[3,4,7,8],[-2,4,-6,7]], [[4,4,5,9],[-3,4,-7,6]], [[3,5,2,10],[-3,4,-6,5]], [[1,5,-2,10],[-2,4,-3,6]]
 ];
 const cache=new Map();
 function drawRunner(c,id,pose={}){
   let {dir=1,step=0,move=false,jump=false,blink=false,wave=false,rest=false,land=false}=pose;
   const s=move?step&7:0;
   let key=[id,s,+move,+jump,+blink,+wave,+rest,+land].join('/');
   let img=cache.get(key);
   if(!img){
    const [dark,mid,light,cloth,pale,fold,accent,gem]=looks[id];
    const pixels=new Array(2304).fill(null);
    let ox=0,oy=0;
    function box(x,y,w,h,col){
     x=Math.round(x)+ox;y=Math.round(y)+oy;
     for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&i<48&&j>=0&&j<48)pixels[i+j*48]=col
    }
    function span(x,y,rows,col){
      for(let i=0;i<rows.length;i++){
        const r=rows[i];if(!r)continue;
        const from=typeof r==='number'?-r:r[0],to=typeof r==='number'?r:r[1];
        box(x+from,y+i,to-from+1,1,col)
      }
    }
    function line(x,y,X,Y,w,col){
     const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
     for(let i=0;i<=n;i++)box(x+((X-x)*i/n)-Math.floor(w/2),y+(Y-y)*i/n-Math.floor(w/2),w,w,col)
    }
    const poseLift=land?2:jump?-1:move?[0,0,1,1,0,0,1,1][s]:rest?1:0;
    const torsoY=31+poseLift;
    const legs=jump?[[-2,4,-6,5],[4,2,6,5]]:move?gait[s]:[[-2,4,-3,8],[2,4,3,8]];
    function leg(b,near){
      const [x,y,xx,yy]=b,top=torsoY;
      let base=land||!move&&!jump?41:Math.min(41,31+yy+(s%4===0?0:1));
      let color=id===2?'#505378':id===3?'#4d678c':'#40425b';
      line(23,top,23+x,top+y,4,ink);line(23+x,top+y,23+xx,base,4,ink);
      line(23,top,23+x,top+y,2,near?color:'#352f4a');line(23+x,top+y,23+xx,base,2,near?color:'#352f4a');
      box(21+xx,base-1,5,4,ink);box(25+xx,base,3,3,ink);box(22+xx,base,3,1,near?accent:fold);
      box(22+xx,base+1,5,1,near?white:'#a199b0')
    }
    leg(legs[1],false);leg(legs[0],true);
    ox=move||jump?1:0;oy=poseLift;
    if(id===3||id===1){
      let sway=move?1+(s%3):0;
      span(23,5,[4,7,9,10,11,11,12,12,12,12,12,12,13,13,13,13,12,12,11,9],ink);
      span(23,6,[4,7,9,10,10,11,11,11,11,11,11,12,12,12,12,11,11,9,7],dark);
      for(let z of [-1,1]){
       const a=z>0?0:sway;
       if(id===3){
        span(23+z*9-a,16,[3,3,3,4,4,5,5,5,5,5,4,4,4,3,3,2,1],ink);
        span(23+z*9-a,17,[2,2,3,3,4,4,4,4,4,3,3,3,2,2,1],dark);
        line(23+z*10,18,23+z*12-a,24,2,mid);box(23+z*12-a,25,1,3,mid)
       }else{
        for(let i=0;i<3;i++){
         let l=23+z*(10+(i%2))-a;
         span(l,11+i*4,[2,3,3,3,3,2,1],ink);span(l,11+i*4,[1,2,2,2,2,1],dark);
         box(l-2,12+i*4,2,2,mid);box(l-1,12+i*4,1,1,light)
        }
       }
      }
    }
    const armPhase=move?[5,4,2,0,-5,-4,-2,0][s]:0;
    function arm(near){
      let sign=near?-1:1;
      let raise=(wave&&!near)||jump;
      let sx=23+sign*5,sy=25;
      let x=raise?sx+sign*5:sx+(move?armPhase*sign:sign*2),y=raise?24:29;
      let X=raise?sx+sign*(id===3?11:9):x+(move?2:0),Y=raise?19:move?29-Math.floor(Math.abs(armPhase)*.68):32;
      const short=id===3;
      line(sx,sy,x,y,5,ink);line(x,y,X,Y,4,ink);line(sx,sy,x,y,3,near?cloth:fold);line(x,y,X,Y,2,short?skin:near?cloth:fold);
      if(near)box(x-1,y-1,2,1,pale);
      box(X-2,Y-2,5,5,ink);box(X-1,Y-1,3,3,shade);box(X-1,Y-1,3,2,skin);
      if(raise&&id===3){
        box(X-3,Y-6,3,5,ink);box(X+1,Y-6,3,5,ink);box(X-2,Y-5,1,5,skin);box(X+2,Y-5,1,5,skin)
      }
    }
    arm(false);
    span(23,22,[4,6,7,7,7,6,6,6,6,6,6,6,5],ink);
    span(23,23,[4,6,6,6,5,5,5,5,5,5,5],cloth);
    box(18,26,2,6,fold);box(20,32,9,1,fold);box(20,27,1,4,pale);
    box(22,23,5,2,shade);
    if(id<2){
      // Open collars, pocket and notebook.
      span(24,23,[5,4,3,2,1],white);
      if(!id){
        box(24,25,1,8,fold);box(19,28,4,1,pale);box(21,26,1,2,accent);box(24,29,1,1,white);box(24,32,1,1,white);
        box(19,33,10,1,'#66423c');box(24,33,2,1,gem)
      }else{
        box(20,23,1,2,'#dfb394');box(27,23,1,2,'#dfb394');box(24,26,2,1,accent);
        box(22,28,5,1,pale);box(26,30,2,2,gem)
      }
    }else if(id===2){
      box(21,25,1,4,white);box(27,25,1,4,white);box(20,30,8,1,pale);
      box(22,30,5,2,fold);box(23,28,3,1,gem);box(24,29,1,1,gem)
    }else{
      span(24,23,[4,3,2],pale);box(24,26,1,2,white);box(23,28,3,1,gem)
    }
    if(!move&&!jump&&id<2){
      box(16,26,8,10,ink);box(17,27,6,8,accent);
      box(18,27,5,1,'#fff0c7');box(19,29,3,1,gem);box(17,34,6,1,fold)
    }
    arm(true);
    // Face in three-quarter view.
    if(move&&!land)ox++;
    const cat=id===2,profile=id===0;
    const hair=profile?[3,6,8,9,10,10,10,10,10,10,10,10,10,10,9,8,7,5,3]:[4,7,9,10,11,11,12,12,12,12,12,12,12,12,11,10,9,7,4];
    if(cat){
      for(const x of [13,28]){
       let q=x===13?1:-1;
       for(let j=0;j<8;j++){
        let w=2+Math.floor(j*.84);box(x+3+(q===-1?-w:0),2+j,w+1,1,ink);
        if(w>=4)box(x+3+(q===-1?-w+1:1),2+j,w-1,1,j>4?'#e39479':pale)
       }
      }
      span(23,5,hair,ink);span(23,6,[5,8,9,10,10,11,11,11,11,11,11,11,11,10,9,8,6,4],cloth);
      box(17,7,11,1,pale);box(15,8,4,1,pale);box(12,12,2,7,pale);box(14,10,3,1,pale)
    }else{
      span(23,4,hair,ink);
      span(23,5,profile?[4,7,8,9,9,9,9,9,9,9,9,9,9,8,7,5,3]:[5,8,9,10,10,11,11,11,11,11,11,11,10,9,8,7,4],dark)
    }
    span(24,10,[6,8,9,9,9,9,9,9,9,9,8,7,6,4],ink);
    span(24,11,[6,8,8,8,8,8,8,8,8,7,6,4],shade);
    span(25,12,[5,7,7,7,7,7,7,6,5,3],skin);
    box(26,13,4,1,glow);box(18,18,3,2,blush);box(30,18,2,1,blush);
    box(15,16,3,4,shade);box(15,16,2,3,skin);
    if(profile){
      span(24,6,[3,5,5,6,6,7,7,7],skin);
      box(18,6,2,3,mid);box(15,9,2,4,mid);box(14,13,2,2,light);
      box(17,8,2,4,mid);box(19,7,1,2,dark);box(22,7,4,1,glow);box(21,9,2,1,glow)
    }else{
      if(cat)span(24,9,[5,7,8,8,8,8],dark);
      for(let j=0;j<5;j++){
       let a=[10,9,10,9,11][j],w=[3,4,4,3,2][j],x=16+3*j;
       box(x,a,w,4,cat?light:dark);box(x,a+2,2,2,mid)
      }
      if(!cat){
       box(19,6,9,6,dark);box(15,8,8,5,dark);box(14,11,5,4,dark);
       box(18,7,6,1,mid);box(15,9,6,2,mid);box(14,11,2,2,light);
       box(18,9,2,1,light);box(29,8,3,2,mid);box(31,10,2,2,mid);
       box(23,11,6,3,skin);box(25,10,3,1,skin);box(19,13,4,1,skin);box(29,12,1,2,skin);
       if(id===3){box(13,14,4,5,dark);box(14,17,1,4,mid);box(15,13,2,1,'#f57993');box(15,19,2,2,'#fff5b8')}
      }
    }
    for(const x of [21,29]){
      if(blink){box(x-1,17,4,1,ink);if(jump||wave){box(x,16,2,1,ink);box(x,17,2,1,skin)}}
      else{
       box(x,15,2,3,ink);box(x,15,1,1,white);
       if(id===1||id===3)box(x-1,15,1,1,ink)
      }
      if(profile)box(x-1,13,4,1,dark)
    }
    if(id===1){
      for(let a of [18,26]){
       box(a+1,14,5,1,mid);box(a,15,1,4,mid);box(a+6,15,1,4,mid);box(a+1,19,5,1,mid);box(a+1,15,1,1,white)
      }
      box(24,15,3,1,mid); box(16,15,3,1,mid)
    }
    box(24,20,3,1,'#91434a');box(27,19,1,1,'#91434a');
    if(wave||jump){box(24,19,4,2,'#803748');box(25,20,2,1,'#ff7575')}
    // One pixel of cream edging keeps the sprite legible on fabric.
    img=document.createElement('canvas');img.width=img.height=48;
    let pen=img.getContext('2d');pen.fillStyle=outline;
    for(let i=0;i<pixels.length;i++)if(pixels[i])pen.fillRect(i%48-1,Math.floor(i/48)-1,3,3);
    for(let i=0;i<pixels.length;i++)if(pixels[i]){pen.fillStyle=pixels[i];pen.fillRect(i%48,Math.floor(i/48),1,1)}
    if(cache.size>150)cache.clear();cache.set(key,img)
   }
   c.clearRect(0,0,48,48);c.save();c.imageSmoothingEnabled=false;
   if(dir<0){c.translate(48,0);c.scale(-1,1)}
   c.drawImage(img,0,0);
   if(jump){
    const color=looks[id][7];
    const mark=[
     ['..x..','..x..','xxxxx','..x..','..x..'],
     ['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],
     ['...xx','..xx.','.xx..','xxxxx','..xx.','.xx..','xx...'],
     ['..x..','.xxx.','xxxxx','.xxx.','..x..']
    ][id];
    for(const [x,y] of [[2,6],[39,3]]){
     for(let outline=1;outline>=0;outline--){
      c.fillStyle=outline?ink:color;
      mark.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='x')c.fillRect(x+i-outline,y+j-outline,1+outline*2,1+outline*2)})
     }
    }
   }
   c.restore();
 }
 return drawRunner
})();



/* Profile actors use local photo coordinates. One animation frame per active photo. */
function mountRunners(){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const views=[];
 document.querySelectorAll('.lab-runner').forEach((photo,id)=>{
  const sprite=photo.querySelector('canvas'),shadow=photo.querySelector('.run-shadow'),c=sprite.getContext('2d');
  if(!c)return;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const held=new Set(),bindings=[];
  function on(el,name,fn){el.addEventListener(name,fn);bindings.push(()=>el.removeEventListener(name,fn))}
  let w=0,h=0,size=0,floor=0,depth=0,left=0,right=0;
  let x=0,y=0,tx=0,ty=0,dir=id%2?-1:1,stride=0,velocity=0;
  let frame=0,last=-1,clock=0,pressed=null,visible=true,disposed=false,signature='';
  let leap=-1000,blink=-1000,wave=-1000,idleTimer=0;
  function measure(){
   const previous=right>left?(x-left)/(right-left):id%2?.82:.18;
   const distance=depth?(floor-y)/depth:.12;
   w=photo.clientWidth;h=photo.clientHeight;size=sprite.offsetWidth;
   if(!size||!h||!w)return;
   left=2;right=Math.max(left,w-size-2);
   floor=Math.max(0,h-size-Math.max(3,h*.015));
   depth=Math.min(h*.19,floor*.64);
   x=tx=left+(right-left)*clamp(previous,0,1);y=ty=floor-depth*clamp(distance,0,1);
   shadow.style.width=Math.round(size*.52)+'px';
   shadow.style.height=Math.max(4,Math.round(size*.064))+'px';
   velocity=0;renderActor(false)
  }
  function renderActor(moving){
   let elapsed=clock-leap,reduced=media.matches;
   const u=clamp(elapsed/420,0,1),arc=reduced?0:4*u*(1-u);
   const lift=Math.min(size*.39,h*.118)*arc;
   const pose={dir,step:Math.floor(stride)%8,move:moving&&!reduced,jump:arc>.04,
    wave:clock-wave<520&&!moving,blink:clock-blink<112||clock-wave<155,
    land:!reduced&&elapsed>=420&&elapsed<506,rest:false};
   if(!pose.move||pose.jump)pose.step=0;
   const key=Object.values(pose).join(',');
   if(signature!==key){drawRunner(c,id,pose);signature=key}
   sprite.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(Math.max(0,y-lift))+'px,0)';
   shadow.style.transform='translate3d('+Math.round(x+size*.24)+'px,'+Math.round(y+size*.89)+'px,0) scaleX('+(1-arc*.43).toFixed(2)+')';
   shadow.style.opacity=(.49-.25*arc).toFixed(2)
  }
  function wake(){
   if(!frame&&visible&&!disposed&&!document.hidden&&photo.isConnected)frame=requestAnimationFrame(update)
  }
  function update(t){
   frame=0;
   if(!visible||disposed||document.hidden||!photo.isConnected)return;
   let dt=last<0?.016:clamp((t-last)/1000,.001,.055);
   last=t;clock+=dt*1000;
   let speed=Math.max(380,w*1.92);
   if(held.size){
    let a=+held.has('ArrowRight')- +held.has('ArrowLeft'),b=+held.has('ArrowDown')- +held.has('ArrowUp');
    tx=clamp(tx+a*speed*dt*.67,left,right);ty=clamp(ty+b*speed*dt*.43,floor-depth,floor)
   }
   let dx=tx-x,dy=ty-y,gap=Math.hypot(dx,dy);
   if(Math.abs(dx)>.9)dir=Math.sign(dx);
   velocity=Math.min(speed,velocity+dt*speed*9);
   let delta=media.matches?gap:Math.min(gap,velocity*dt,gap*(1-Math.exp(-24*dt)));
   if(gap<=1.3){delta=gap;velocity=0}
   if(gap){x+=dx*delta/gap;y+=dy*delta/gap;stride+=delta/Math.max(size*.115,6)}
   let run=gap-delta>1.2||held.size>0&&gap>.4;
   renderActor(run);
   if(gap-delta>.02||held.size||clock-leap<515||clock-wave<530||clock-blink<120)wake();
   else last=-1
  }
  function idle(){
   clearTimeout(idleTimer);
   if(!visible||disposed||media.matches||document.hidden||!photo.isConnected)return;
   idleTimer=setTimeout(()=>{
     if(!held.size&&pressed===null&&Math.abs(tx-x)<1){
       blink=clock;wake()
     }
     idle()
   },2550+id*420+Math.random()*650)
  }
  function suspend(){
   held.clear();pressed=null;last=-1;velocity=0;tx=x;ty=y;
   clearTimeout(idleTimer);cancelAnimationFrame(frame);frame=0;photo.classList.remove('in-hand')
  }
  function point(e){
   const r=photo.getBoundingClientRect();
   const px=clamp((e.clientX-r.left)/Math.max(r.width,1),0,1);
   const py=clamp((e.clientY-r.top)/Math.max(r.height,1),0,1);
   tx=clamp(px*w-size*.5,left,right);
   ty=floor-depth*(1-py);
   wake()
  }
  function jump(){
   if(clock-leap<360)return;
   leap=clock;wave=clock;wake()
  }
  function release(e){
   if(pressed!==e.pointerId)return;
   pressed=null;photo.classList.remove('in-hand');
   if(photo.hasPointerCapture?.(e.pointerId))photo.releasePointerCapture(e.pointerId)
  }
  on(photo,'pointerenter',e=>{
   if(e.pointerType!=='touch'&&pressed===null){wave=clock;point(e)}
  });
  on(photo,'pointermove',e=>{
   if(pressed!==null?e.pointerId===pressed:e.pointerType!=='touch')point(e)
  });
  on(photo,'pointerdown',e=>{
   if(e.button!==0||pressed!==null||e.isPrimary===false)return;
   pressed=e.pointerId;held.clear();
   try{photo.setPointerCapture(e.pointerId)}catch{}
   photo.classList.add('in-hand');point(e);jump()
  });
  for(let k of ['pointerup','pointercancel','lostpointercapture'])on(photo,k,release);
  on(photo,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();held.add(e.key);wake()
    }else if(e.key===' '||e.key==='Enter'){
      e.preventDefault();if(!e.repeat)jump()
    }
  });
  on(photo,'keyup',e=>held.delete(e.key));
  on(photo,'blur',()=>held.clear());
  on(window,'blur',()=>{held.clear();if(pressed!==null)release({pointerId:pressed})});
  on(document,'visibilitychange',()=>{if(document.hidden)suspend();else{idle();wake()}});
  on(media,'change',()=>{idle();wake()});
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;
  const viewport=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(items=>{
    visible=items[0].isIntersecting;
    if(!visible)suspend();else{idle();wake()}
  }):null;
  if(resize){resize.observe(photo);resize.observe(sprite)}else on(window,'resize',measure);
  measure();viewport?.observe(photo);idle();
  views.push(()=>{
    disposed=true;suspend();resize?.disconnect();viewport?.disconnect();bindings.forEach(off=>off())
  })
 });
 return ()=>views.forEach(dispose=>dispose())
}


let unmountRunners=null;

render()
