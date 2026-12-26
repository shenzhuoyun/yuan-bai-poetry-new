'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],html=(s,t)=>$(s).innerHTML=t,
names=['元稹','白居易'],line=i=>L[i][2],title=i=>L[i][1],nameOf=i=>names[L[i][0]],fmt=n=>n.toLocaleString('en-US'),pct=e=>(e[2]/100).toFixed(2)+'%',rand=a=>a[Math.floor(Math.random()*a.length)],btn=(s,f)=>'<button onclick="'+f+'">'+s+'</button>',dlg=$('dialog'),small=()=>innerWidth<=740;
const links=L.map(()=>[]),books=new Map(),works=[new Map(),new Map()],key=i=>L[i][0]+'-'+L[i][3];
L.forEach((r,i)=>{let k=key(i);if(!books.has(k))books.set(k,[]);books.get(k).push(i)});
books.forEach(a=>a.sort((i,j)=>L[i][4]-L[j][4]));
E.sort((a,b)=>b[2]-a[2]);E.forEach(e=>[0,1].forEach(a=>{let i=e[a],k=key(i);links[i].push(e);if(!works[a].has(k))works[a].set(k,[]);works[a].get(k).push(e)}));
let page='',prev='lake',pool=E,pos=E.findIndex(([u,v,s])=>s===9018&&line(u)==='吟君怀我诗。'&&line(v)==='吟我赠君诗，'),current=()=>pool[pos],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function popup(t){html('article',t);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
function menu(b){$('aside').hidden=!b;$('#more').setAttribute('aria-expanded',b)}
document.addEventListener('click',e=>menu(!!e.target.closest('#more')&&$('aside').hidden));
document.body.classList.toggle('still',reduce);
function animate(el,k,d=600){if(reduce)return;el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());el.animate(k,{duration:d,easing:'ease-out'})}
function fade(el){animate(el,[{opacity:.1,translate:'0 10px'},{opacity:1,translate:'0 0'}])}
function go(id){dlg.close();if(location.hash!=='#'+id)location.hash=id;else route()}
function route(){
 dlg.close();menu(false);if(location.hash==='#word'){history.replaceState(null,'','#lake');resetCloud()}page=all('section').find(e=>e.id===location.hash.slice(1))?.id||'home';
 all('section').forEach(s=>s.hidden=s.id!==page);all('header a').forEach(a=>a.classList.toggle('active',a.hash==='#'+page));
 scrollTo(0,0);if(page==='letters')renderPair();if(page==='tree')grow();if(page==='stats'&&!$('#numbers').children.length)stats();
 if(page==='records'&&!$('#rows').children.length)searchRows();
 document.title='元白诗笺 · '+(page==='home'?'Yuan & Bai: Verse notes':$('header a[href="#'+page+'"]').textContent)
}
onhashchange=route;
function openSet(a,i=0){if(!a.length)return;if(page!=='letters')prev=page;pool=a;pos=i;go('letters')}
function flip(d){pos=(pos+d+pool.length)%pool.length;renderPair()}
function randomPair(){if(page==='letters')flip(1+Math.floor(Math.random()*Math.max(1,pool.length-1)));else openSet(E,Math.floor(Math.random()*E.length))}
onkeydown=e=>{if(e.key==='Escape')menu(false);if(dlg.open||page!=='letters')return;if(e.key==='ArrowLeft')flip(-1);if(e.key==='ArrowRight')flip(1)};
function renderPair(){
 let e=current();$('#backlink').textContent='← '+$('header a[href="#'+prev+'"]').textContent;$('#backlink').onclick=()=>go(prev);
 html('#pair',[e[0],e[1]].map(i=>'<div class="verse"><button class="source" onclick="detail()">《'+title(i)+'》</button><div>'+[...line(i)].map(c=>/\p{Script=Han}/u.test(c)?'<button class="char" data-ch="'+c+'">'+c+'</button>':'<span>'+c+'</span>').join('')+'</div></div>').join('')+'<svg id="ink"></svg>');
 $('#pair').style.setProperty('--len',Math.max(6,line(e[0]).length,line(e[1]).length));
 html('#score','文本相似度　<strong>'+pct(e)+'</strong><small>'+(pos+1)+' / '+fmt(pool.length)+' · 点字寻诗</small>');
 fade($('#pair'));all('.char').forEach(b=>{b.onpointerenter=b.onfocus=()=>connect(b);b.onpointerleave=b.onblur=()=>connect();b.onclick=()=>charBox(b.dataset.ch)})
}
function connect(b){
 html('#ink','');all('.char').forEach(t=>t.classList.toggle('marked',!!b&&t.textContent===b.textContent));if(!b)return;
 let r=$('#ink').getBoundingClientRect();
 for(let t of all('.marked'))if(t.parentNode!==b.parentNode){
 let [x,y,X,Y]=[b,t].flatMap(n=>{let a=n.getBoundingClientRect();return [a.left+a.width/2-r.left,a.top+a.height/2-r.top]});
 let m=(x+X)/2;$('#ink').innerHTML+='<path pathLength="1" d="M'+x+' '+y+' C'+m+' '+y+' '+m+' '+Y+' '+X+' '+Y+'"/>'}
}
const both=w=>E.filter(e=>line(e[0]).includes(w)&&line(e[1]).includes(w));
function charBox(w){let set=both(w);popup('<h2>'+w+'</h2>'+(['君','我'].includes(w)?'<p>读一读两句里的「君」和「我」，谁在说话，谁在读诗？</p>':'')+'<p>两句同含「'+w+'」 · '+set.length+' 组</p><div class="tools">'+(set.length?btn('随机对读','readWord()'):'')+btn('两人用词对比','wordJump()')+'</div>');window.readWord=()=>openSet(set,set.indexOf(rand(set)));window.wordJump=()=>{go('lake');analyze(w)}}
function context(i,n=1){
 let r=L[i],a=books.get(key(i)),j=a.indexOf(i);return '<div><h3>'+nameOf(i)+' · 《'+title(i)+'》</h3><small>作品 ID '+r[3]+'　句 ID '+r[4]+'</small><div class="lines">'+a.map((v,k)=>'<div '+(k>=j&&k<j+n?'class="selected"':'')+'>'+line(v)+'</div>').join('')+'</div>'+(links[i].length?btn('从此句生长 ↗','seed('+i+')'):'')+'</div>'
}
function locate(){all('.lines').forEach(d=>{d.scrollTop=d.querySelector('.selected').offsetTop-d.clientHeight*.4})}
function detail(e=current()){popup('<h2>诗笺出处</h2><p>文本相似度 '+pct(e)+' · 仅列语料收录的上下文</p><div class="cols">'+context(e[0])+context(e[1])+'</div>');locate()}
function story(a){let i=L.findIndex(r=>r[3]===(a?40142:51287)&&r[4]===(a?2:0));popup('<h2>'+(a?'衣袖里的牵挂':'鬓边的几丝白发')+'</h2><p>'+(a?'元稹遥想好友的腰围，连寄衣的难处也写进了诗里。':'元稹在诗中写自己三十二岁时，鬓边已见白发。')+'立绘据诗意想象。</p>'+context(i,2));locate()}
function author(a){popup('<h2>'+names[a]+'</h2><p>从一篇作品开始 · 按关联记录数排列</p>'+ranking(a,10)+btn('搜索更多作品','chooseAuthor('+a+')'))}
function chooseAuthor(a){$('#who').value=a;$('#needle').value='';go('tree');setTimeout(()=>$('#needle').focus(),80)}
function method(){popup('<h2>数据说明</h2><p>互文表「白居易-元稹.csv」共 '+fmt(E.length)+' 组。相似度取原始分值除以 10000，保留 70% 及以上。相似不等于有史料佐证的唱和或影响。</p><p>「元稹.csv」「白居易.csv」分别收录 11,734、33,262 个诗句位置。按作者、作品 ID 和句 ID 区分位置，同文异处分别计数。仅展示实际收录内容。</p><p>画中寻诗按双方同含某字检索，如「月」也包括月份。用词对比按各自语料计数，不能直接推断意象偏好。作品排行按参与配对的记录数统计。</p><p>人物为艺术演绎。白鬓、衣袖和清瘦形象分别取意于元稹《寄隐客》、寄衣酬答诗和白居易《白发》。</p>')}
const subjectsMap={水:[49,58,51,40],云:[25,8,36,21],山:[50,25,50,27],鸟:[66,36,30,10],月:[67,11,13,15],舟:[76,54,17,18],花:[0,57,47,36]};
function subjects(){popup('<h2>画中寻诗</h2><p>轻触景物，寻找两句都含有这个字的记录。</p><div class="tools">'+Object.keys(subjectsMap).map(c=>btn(c,"pick('"+c+"')")).join('')+'</div>')}
function viewLake(showWords){
 clearTimeout(selectGlyph.timer);
 $('#lexicon').hidden=!showWords;$('#found').hidden=showWords;
 $('#lake').classList.toggle('study',showWords)
}
function resetLake(){viewLake(false);$('#keyword').value='';html('#found','<p>轻点月亮、小舟或花枝，读一读他们笔下的同一个字。</p>')}
let lastLake,foundSet;
function pick(c){
 dlg.close();foundSet=both(c);if(!foundSet.length){analyze(c);return}viewLake(false);term=c;$('#keyword').value=c;
 let e=c==='月'&&!lastLake?foundSet.find(e=>line(e[0])==='明月满帆青草湖。'&&line(e[1])==='满湖明月小船回。'):rand(foundSet);
 if(!e||e===lastLake)e=foundSet[(foundSet.indexOf(lastLake)+1)%foundSet.length];lastLake=e;
 html('#found','<small>两句同含「<span id="picked"></span>」　·　'+foundSet.length+' 组</small>'+[0,1].map(a=>'<div><small>'+names[a]+'</small>'+line(e[a])+'</div>').join('')+'<div class="tools">'+btn('再读一组','pick(term)')+btn('用词对比','analyze(term)')+btn('对读与出处 →','openSet(foundSet,foundSet.indexOf(lastLake))')+btn('收起','resetLake()')+'</div>');$('#picked').textContent=c;fade($('#found'));if(!Object.hasOwn(subjectsMap,c))return;
 const art=$('#lake .art'),[x,y,w,h]=subjectsMap[c];let u=x+w/2,v=y+h/2;
 if(c==='月'){u=69;v=61}
 ripple(art,u,v);
 if(c==='花')for(let j=0;j<9;j++)leaf(art,6+Math.random()*32,65+Math.random()*14,true);
 if(c==='舟')animate($('.boat'),[{rotate:'0deg'},{rotate:'3deg',translate:'0 3px'},{rotate:'-2deg'},{rotate:'0deg'}],1300)
}
function ripple(el,x,y){if(reduce)return;let r=document.createElement('i');r.className='ripple';r.style.cssText='left:'+x+'%;top:'+y+'%';el.append(r);setTimeout(()=>r.remove(),2200)}
function leaf(el,x,y,p=false){if(reduce)return;let t=document.createElement('i');t.className=p?'petal':'leaf';t.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:'+Math.random()+'s';el.append(t);setTimeout(()=>t.remove(),6700)}
function decorate(){
 resetLake();
 let art=$('#lake .art');for(let [c,[x,y,w,h]] of Object.entries(subjectsMap)){
 let b=document.createElement('button');b.className='hot';b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';b.setAttribute('aria-label','寻'+c);b.onclick=()=>pick(c);b.onpointerenter=()=>ripple(art,x+w/2,y+h/2);art.append(b)}
 for(let el of [art,$('#home .art')]){
 let layer=el.firstElementChild.cloneNode();layer.alt='';layer.className=el===art?'boat':'canopy';el.append(layer);
 el.insertAdjacentHTML('beforeend','<div class="mist"></div><svg class="bird" viewBox="0 0 60 22"><path d="M0 3 Q17 1 30 15 Q42 2 60 4 Q39 6 30 21 Q21 7 0 3" fill="#fffff6"/></svg>');
 el.parentNode.onpointermove=e=>{if(!reduce)el.style.translate=((e.clientX/innerWidth-.5)*9)+'px 0'}
 }
 setInterval(()=>{if(document.hidden||reduce)return;if(page==='home')leaf($('#home .art'),51+Math.random()*32,35+Math.random()*15);if(['home','lake'].includes(page))ripple($('#'+page+' .art'),48+Math.random()*24,70+Math.random()*19)},3200)
}
const words=[...'月花山水风春秋雪雨夜愁思梦心别酒茶舟灯书'],corpus=names.map((_,a)=>L.flatMap((r,i)=>r[0]===a?[i]:[]));
function cloud(){let counts=words.map(c=>L.filter(r=>r[2].includes(c)).length),max=Math.max(...counts);
 html('#cloud',words.map((c,i)=>'<button style="--s:'+Math.sqrt(counts[i]/max)+';--d:-'+i*.83+'s" title="两表共 '+counts[i]+' 句" onclick="selectGlyph(this)">'+c+'</button>').join(''))}
let matches,term;
function discover(w){w=w.trim();if(w)pick(w)}
function analyze(w){w=w.trim();if(!w)return;viewLake(true);term=w;$('#keyword').value=w;$('#cloud').hidden=true;matches=corpus.map(a=>a.filter(i=>line(i).includes(w)));let freq=matches.map((a,i)=>a.length/corpus[i].length),set=both(w);
 html('#analysis','<h1></h1><div class="cols">'+matches.map((a,i)=>'<div><h3>'+names[i]+'</h3><strong>'+fmt(a.length)+' 句</strong> · '+fmt(new Set(a.map(key)).size)+' 首<p>占 '+fmt(corpus[i].length)+' 句的 '+(100*freq[i]).toFixed(3)+'%</p><div class="band" style="width:'+100*freq[i]/(Math.max(...freq)||1)+'%"></div>每千句 <strong>'+(1000*freq[i]).toFixed(2)+'</strong> 句<br>'+(a.length?btn('读相关诗句','samples('+i+',0)'):'')+'</div>').join('')+'</div><p>按个人语料中的诗句位置统计，色带按每千句频率同比缩放。</p><div class="tools">'+(set.length?btn('读一组诗','pick(term)'):'')+btn('回到画中','resetLake()')+btn('两句同含 · '+set.length+' 组','records(term,term)')+''+'</div>');$('#analysis h1').textContent=w;fade($('#analysis'))}
function resetCloud(){viewLake(true);if(!$('#cloud').children.length)cloud();$('#cloud').hidden=false;html('#analysis',btn('回到画中','resetLake()'));$('#keyword').value=''}
$('#query').onsubmit=e=>{e.preventDefault();discover($('#keyword').value)};
function samples(a,p){let arr=matches[a];popup('<h2>'+names[a]+'</h2>'+arr.slice(p,p+12).map(i=>btn(line(i)+'　<small>'+title(i)+'</small>','sample('+i+','+a+','+p+')')).join('<br>')+'<div class="tools">'+(p?btn('上一页','samples('+a+','+(p-12)+')'):'')+(p+12<arr.length?btn('下一页','samples('+a+','+(p+12)+')'):'')+'</div>')}
function sample(i,a,p){popup(btn('← 返回','samples('+a+','+p+')')+context(i));locate()}
function ranking(a,n){let sorted=[...works[a]].sort((u,v)=>v[1].length-u[1].length);return sorted.slice(0,n).map(([k,arr],j)=>'<button class="rank" style="--w:'+arr.length/sorted[0][1].length*100+'%" onclick="openSet(works['+a+'].get(\''+k+'\'))">'+(j+1)+'　'+title(arr[0][a])+'<b>'+arr.length+'</b></button>').join('')}
function stats(){
 html('#numbers','<span>元稹 <strong>'+fmt(works[0].size)+'</strong> 首</span><span><strong>'+fmt(E.length)+'</strong> 组配对</span><span>白居易 <strong>'+fmt(works[1].size)+'</strong> 首</span>');
 const bins=Array.from({length:15},(_,i)=>E.filter(e=>e[2]>=7000+i*200&&e[2]<=(i===14?10000:7199+i*200)).length);
 html('#tides','<h3>相似度分布</h3><small>点击波峰查阅记录 · 每档 2 个百分点，左闭右开，末档含 100%</small><div class="bars">'+bins.map((v,i)=>'<button style="--h:'+v/Math.max(...bins)*100+'%" onclick="records(\'\',\'\','+(70+2*i)+','+(i===14?100:71.99+2*i).toFixed(2)+')"><span>'+v+'</span><i></i>'+(70+i*2)+'%</button>').join('')+'</div>');
 html('#ranks',names.map((n,a)=>'<div><h3>'+n+' · 作品配对数前十</h3>'+ranking(a,10)+'</div>').join(''));$('#tides').insertAdjacentHTML('beforeend',btn('完整记录 →','records()')+btn('统计口径','method()'))
}
for(let id of ['#rangeT','#rangeR'])html(id,'<input aria-label="最低相似度" type="number" min="70" max="100" step=".01" value="70"> 至 <input aria-label="最高相似度" type="number" min="70" max="100" step=".01" value="100"> %');
function range(id){let [a,b]=all(id+' input').map((x,i)=>Math.round((x.value||[70,100][i])*100));return e=>e[2]>=a&&e[2]<=b}
let results;
function records(y='',b='',lo=70,hi=100){$('#filters').reset();all('#filters input').forEach((x,i)=>x.value=[y,b,lo,hi][i]);searchRows();go('records')}
function searchRows(){
 let q=all('#filters input').slice(0,2).map(x=>x.value.trim()),[order,lim]=all('#filters select'),ok=range('#rangeR');
 results=E.filter(e=>ok(e)&&q.every((w,a)=>!w||line(e[a]).includes(w)));
 if(order.selectedIndex)results.reverse();let total=results.length;if(+lim.value)results=results.slice(0,+lim.value);
 html('#count','匹配 '+fmt(total)+' 组 · 显示 '+fmt(results.length)+' 组 · 轻点诗句对读');showRows(0)}
function showRows(p){let n=Math.ceil(results.length/12),k=p*12;
 html('#rows',results.slice(k,k+12).map((e,j)=>'<button class="row" onclick="openSet(results,'+(k+j)+')">'+[0,1].map(a=>'<span>'+line(e[a])+'<small>'+names[a]+' · '+title(e[a])+'</small></span>').join('')+'<b>'+pct(e)+'</b></button>').join('')||'未找到配对，请检查关键词和相似度范围。');
 html('#pager',n?((p?btn('上一页','showRows('+(p-1)+')'):'')+'<input aria-label="跳页" type="number" value="'+(p+1)+'" min="1" max="'+n+'" onchange="showRows(Math.max(0,Math.min('+n+'-1,Math.floor(this.value)-1)))"> / '+n+(p+1<n?btn('下一页','showRows('+(p+1)+')'):'')):'');if(page==='records')scrollTo(0,0)}
$('#filters').onsubmit=e=>{e.preventDefault();searchRows()};$('#filters').onchange=searchRows;
let node=L.findIndex(r=>r[0]===0&&r[3]===20768&&r[4]===6),path=[],offset=0,branch=[],scale=1,dx=0,dy=0,drag,ignore=false;
const filtersT=()=>all('#rangeT input'),plot=$('#plot');
function snapshot(){return {node,offset,r:filtersT().map(x=>x.value)}}
function seed(i,reset=true){if(reset)filtersT().forEach((x,j)=>x.value=[70,100][j]);node=i;offset=0;path=[snapshot()];go('tree')}
function rewind(i){if(!path[i])return;path.length=i+1;let h=path[i];node=h.node;offset=h.offset;filtersT().forEach((x,j)=>x.value=h.r[j]);grow()}
function grow(from){
 if(page!=='tree')return;
 zoom(0);let mobile=small(),limit=mobile?4:8;
 let edges=links[node].filter(range('#rangeT'));if(offset>=edges.length)offset=0;
 branch=edges.slice(offset,offset+limit);if(!path.length)path.push(snapshot());path[path.length-1]=snapshot();
 $('#who').value=L[node][0];
 let svg='',nodes='',who=L[node][0],box=plot.getBoundingClientRect();
 branch.forEach((e,j)=>{
 let side=j%2?1:-1,k=Math.floor(j/2),strength=(e[2]-7000)/3000,i=e[1-who];
 let x=50+side*((mobile?29:34)-strength*(mobile?4:9)),y=mobile?[16,84][k]:[12,37,63,88][k];
 let bend=k%2?7:-7;
 svg+='<path id="br'+j+'" pathLength="1" style="opacity:'+(.45+strength*.55)+';stroke-width:'+(1+strength*2)+'" d="M50 50 C'+(50+side*17)+' '+(50+bend)+' '+(x-side*13)+' '+y+' '+x+' '+y+'"/>';
 nodes+='<button class="bud p'+(1-who)+'" style="left:'+x+'%;top:'+y+'%" onpointerenter="if(event.pointerType===\'mouse\')preview('+j+')" onfocus="preview('+j+')" onclick="if(!ignore){if(small())preview('+j+');else ascend('+j+')}">'+line(i)+'<small>'+pct(e)+'</small></button>'});
 plot.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+svg+'</svg>'+nodes+'<button class="core p'+who+'" onclick="sampleCore()"><small>'+nameOf(node)+'</small>'+line(node)+'<small>《'+title(node)+'》</small></button>';
 if(from)animate($('.core'),[{transform:'translate('+from[0]+'px,'+from[1]+'px) scale(.7)'},{transform:'none'}],620);
 html('#batch','共 '+edges.length+' 处回响'+(edges.length?' · 当前 '+(offset+1)+'–'+(offset+branch.length):' · 请放宽相似度')+(edges.length>limit?btn('换一枝 ↻','offset=(offset+'+limit+')%'+edges.length+';if(offset<'+limit+')offset=0;grow()'):''));
 html('#trail',path.map((h,i)=>btn(line(h.node),'rewind('+i+')')).join(' → '));$('#trail').scrollLeft=1e7;preview(-1)
}
function sampleCore(){popup(context(node));locate()}
function preview(j){all('.bud').forEach((el,k)=>{el.classList.toggle('focus',k===j);$('#br'+k).classList.toggle('focus',k===j)});plot.classList.toggle('inspect',j>=0);
 if(j<0){html('#preview',small()?'轻点诗句预览，再选择继续生长':'悬停看出处 · 点击诗句继续生长 · 拖动平移');return}
 let e=branch[j],i=e[1-L[node][0]];html('#preview',nameOf(i)+'《'+title(i)+'》 · '+pct(e)+btn('诗笺详情','detail(branch['+j+'])')+btn('继续生长','ascend('+j+')'))}
function ascend(j){let a=all('.bud')[j].getBoundingClientRect(),b=$('#canvas').getBoundingClientRect();node=branch[j][1-L[node][0]];offset=0;path.push(snapshot());grow([a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2])}
function zoom(f){if(!f){scale=1;dx=dy=0}else scale=Math.max(.65,Math.min(3,scale*f));plot.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'}
const canvas=$('#canvas');canvas.onpointerdown=e=>{if(e.target.closest('.zoom'))return;ignore=false;drag=[e.clientX-dx,e.clientY-dy,e.clientX,e.clientY]};
canvas.onpointermove=e=>{if(!drag||!e.buttons)return;if(Math.hypot(e.clientX-drag[2],e.clientY-drag[3])>6){ignore=true;canvas.setPointerCapture(e.pointerId);dx=e.clientX-drag[0];dy=e.clientY-drag[1];zoom(1)}};
window.onpointerup=window.onpointercancel=()=>{drag=null;setTimeout(()=>ignore=false,50)};
canvas.onwheel=e=>{if(e.ctrlKey||e.shiftKey){e.preventDefault();zoom(e.deltaY<0?1.1:.91)}};
$('#plot').onpointermove=e=>{if(e.target.closest('.bud')||small())return;if(e.target===plot||e.target.tagName==='svg')plot.classList.remove('inspect')};$('#tree').onpointerleave=()=>{if(!small())preview(-1)};
filtersT().forEach(x=>x.onchange=()=>{offset=0;grow()});
let candidates;
function findSeed(random){let a=+$('#who').value,s=$('#needle').value.trim(),ok=range('#rangeT');candidates=corpus[a].filter(i=>(!s||line(i).includes(s)||title(i).includes(s))&&links[i].some(ok)).sort((i,j)=>links[j].length-links[i].length);
 if(!candidates.length){popup('没有符合条件的起点，请检查关键词或范围。');return}if(random)seed(rand(candidates),false);else choicesPage(0)}
function choicesPage(p){popup('<h2>选择起点</h2>'+candidates.slice(p,p+10).map(i=>btn(line(i)+' <small>'+title(i)+'</small>','seed('+i+',false)')).join('<br>')+'<div class="tools">'+(p?btn('上一页','choicesPage('+(p-10)+')'):'')+(p+10<candidates.length?btn('下一页','choicesPage('+(p+10)+')'):'')+'</div>')}
$('#seeds').onsubmit=e=>{e.preventDefault();findSeed(false)};onresize=()=>{if(page==='tree')grow()};
decorate();route();


function selectGlyph(b){
 let r=b.getBoundingClientRect(),w=b.textContent;
 if(reduce){discover(w);return}
 let dx=$('#cloud').getBoundingClientRect().left+$('#cloud').clientWidth/2-r.left-r.width/2,dy=innerHeight*.48-r.top-r.height/2;
 animate(b,[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(1.4)'}],430);
 all('#cloud button').filter(t=>t!==b).forEach(t=>animate(t,[{opacity:1},{opacity:0}],430));
 clearTimeout(selectGlyph.timer);selectGlyph.timer=setTimeout(()=>{if(page==='lake'&&!$('#cloud').hidden)discover(w)},405)
}
