/* Every picture in the book. A plate is <figure class="plate" data-p="name">; the matching function here draws it.
   Gold always marks the thing being passed: the note, the ball, the baton, the cake. */
const wait=ms=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,60):ms));
const tween=(ms,f,ok=()=>true)=>new Promise(r=>{if(reduce){f(1);return r(true)}const t0=performance.now(),go=n=>{if(!ok())return r(false);const u=clamp((n-t0)/ms,0,1);f(eIO(u),u);u<1?requestAnimationFrame(go):r(true)};requestAnimationFrame(go)});
const mv=(e,x,y,r=0)=>e.setAttribute('transform',`translate(${x} ${y}) rotate(${r})`),lerp=(a,b,t)=>a+(b-a)*t,bold=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const svg=(w,h,alt,x)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${x}</svg>`;
/* people: from above (shoulders and head) and from the front */
const top=(x,y,r=0,c='pp',id='')=>`<g ${id?`data-id="${id}"`:''} class="${c}" transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="8" ry="17"/><circle cx="1" r="8.5"/></g>`;
const front=(x,y,s,c='pp',n='',arm='')=>`<g class="${c}" transform="translate(${x} ${y}) scale(${s})"><path d="M-5 -14L-6 0H-1L0 -12L1 0H6L5 -14Z"/>${arm}<path d="M-10 -30Q0 -36 10 -30L8 -11H-8Z"/><circle cy="-42" r="7"/>${n?`<text class="num" y="-17" style="font-size:12px">${n}</text>`:''}</g>`;
const disc=(x,y,n,c='me',id=n)=>`<g data-id="${id}" class="${c}" transform="translate(${x} ${y})"><circle r="${c==='me'?14:12.5}"/>${n?`<text class="num" y="4.7">${n}</text>`:''}</g>`;
const heads='<defs><marker id="hk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path class="inkf" d="M0 0L10 5L0 10Z"/></marker><marker id="hg" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path class="acc" d="M0 0L10 5L0 10Z"/></marker></defs>';
const cap=(txt,btns='')=>`<div class="cap"><p aria-live="polite">${txt}</p><div class="btns">${btns}</div></div>`;
const btn=(k,t,c='')=>`<button type="button" class="${c}" data-b="${k}">${t}</button>`;
const G=(h,id)=>h.querySelector(`[data-id="${id}"]`);
const on=(h,f)=>h.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled)f(b.dataset.b,b)});

/* a picture the reader steps through */
function steps(h,n,show,first='Play the move'){let i=0,busy=false;const b=h.querySelector('[data-b]'),pips=document.createElement('span');pips.className='pips';pips.setAttribute('aria-hidden','true');pips.innerHTML='<i></i>'.repeat(n);b.before(pips);b.parentNode.style.alignItems='center';b.parentNode.style.gap='14px';
 const paint=()=>{[...pips.children].forEach((e,k)=>e.classList.toggle('on',k<=i));b.textContent=i===0?first:i===n-1?'Again':'Next'};
 const go=async()=>{if(busy)return;busy=true;const from=i;i=i===n-1?0:i+1;paint();await show(i,from);busy=false};b.onclick=go;show(0,-1);paint();return go}
/* one of the course's boards, step by step */
function moves(h,sc,first,names,max=500){h.innerHTML=`<div class="bd-host"></div>${cap('',btn('n','Next','go'))}${h.dataset.note?`<p class="note">${h.dataset.note}</p>`:''}`;
 const b=new Board(h.firstChild,sc,{max:h.dataset.p==='directions'?270:9999}),L=states(sc),p=h.querySelector('.cap p');
 if(names)for(const id in names){const[t,dx,dy]=names[id],e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','nm');e.setAttribute('dy',dy);e.setAttribute('x',dx);e.textContent=t;b.el[id].insertBefore(e,b.el[id].lastChild)}
 steps(h,L.length,async(i,from)=>{p.innerHTML=bold(L[i].say);if(from===i-1&&from>=0)await b.to(L[i]);else b.show(L[i])},first);return b}

const P={
park(h){const T=[[60,50],[120,80],[185,45],[250,85],[318,48],[380,82],[446,46],[500,88],[556,50], [215,150],[170,232],[235,226], [300,146],[392,152],[372,236], [505,205], [50,330],[120,346],[205,328],[275,350],[345,330], [430,346],[492,322],[560,344]];
 const tree=([x,y],i)=>`<g class="tree" data-t="${i}"><circle cx="${x}" cy="${y}" r="19"/><circle cx="${x-5}" cy="${y-6}" r="9"/></g>`,ppl=[[30,112],[90,292],[262,112],[330,292],[410,112],[470,292],[150,112],[545,285],[210,292],[330,205],[440,190]];
 h.innerHTML=svg(600,400,'A park from above, with a pond at one end, a café at the other, two paths across it, a river and 24 trees.',
 '<rect class="wash" width="600" height="400"/><path d="M0 382Q75 366 150 382T300 382T450 382T600 382V400H0Z" fill="none" stroke="var(--soft)"/><path class="k t" d="M0 103H600M0 121H600M0 281H600M0 299H600"/><ellipse cx="82" cy="200" rx="58" ry="44" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/><rect class="k f" x="544" y="160" width="46" height="70"/><path class="k" d="M544 183H590M544 207H590"/><circle class="k f" cx="318" cy="200" r="20"/><path class="k t" d="M298 200H338M318 180V220M304 186L332 214M332 186L304 214"/>'
 +'<rect data-id="z1" x="410" y="0" width="190" height="400" fill="var(--accent)" opacity="0"/><rect data-id="z2" x="410" y="122" width="190" height="158" fill="none" stroke="var(--accent)" stroke-width="2" opacity="0"/>'
 +T.map(tree).join('')
 +'<text class="lb bd" x="82" y="206" style="paint-order:stroke;stroke:var(--paper);stroke-width:5px">Pond</text><text class="lb bd" x="560" y="150">Café</text><g data-id="maya" opacity="0">'+top(505,238,-90,'me')+'<circle class="ringd" cx="505" cy="222" r="46"/></g>')+cap('',btn('n','Next','go'));
 const tr=[...h.querySelectorAll('.tree')],p=h.querySelector('.cap p'),S=[['**Maya:** “I’m in the park. I’m by a tree.”  That leaves 24 trees.',()=>true],['**Maya:** “I’m at the café end.”  Better. Seven trees.',i=>T[i][0]>410],['**Maya:** “Between the two paths.”  **One tree.** Found her.',i=>T[i][0]>410&&T[i][1]>122&&T[i][1]<280]];
 steps(h,3,async i=>{p.innerHTML=bold(S[i][0]);tr.forEach((e,k)=>e.classList.toggle('off',!S[i][1](k)));G(h,'z1').setAttribute('opacity',i?.1:0);G(h,'z2').setAttribute('opacity',i>1?1:0);G(h,'maya').setAttribute('opacity',i>1?1:0)},'Ask where')},
map(h){moves(h,M.map,'Now the lanes',null,540)},
cake(h){const guests=[[232,302,1.5],[268,308,1.6],[306,300,1.5],[344,308,1.6],[376,301,1.5]];
 h.innerHTML=svg(600,336,'A pitch above, and a house below with a kitchen, a crowded hall and a dining room. A ball crosses the pitch as a cake crosses the house.',
 '<rect class="wash" width="600" height="130"/><rect data-id="hi" y="0" width="200" height="130" fill="var(--accent)" opacity=".13"/><path class="wl" d="M8 8H592V122H8ZM300 8V122M8 30H92V100H8M592 30H508V100H592"/><circle class="wl" cx="300" cy="65" r="30"/><path d="M200 0V130M400 0V130" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="6 5"/><text class="lb bd" x="100" y="24">Own third</text><text class="lb bd" x="300" y="24">Middle third</text><text class="lb bd" x="500" y="24">Final third</text><circle class="gold" data-id="b" r="9"/>'
 +'<rect class="pap" y="130" width="600" height="206"/><rect class="wash" x="200" y="140" width="200" height="172" opacity=".6"/><path class="k" stroke-width="3" d="M0 138H600M0 312H600M200 138V196M400 138V196"/>'
 +'<g><rect class="k f" x="20" y="238" width="62" height="74"/><rect class="k w" x="29" y="262" width="44" height="34"/><path class="k" d="M29 250h6M41 250h6M53 250h6M20 186H88M34 186v-14h12v14M58 186v-20h9v20"/></g>'
 +'<g><path class="k t" d="M404 152Q450 184 500 156T596 152"/>'+[[424,163],[450,169],[476,166],[504,155],[530,152],[556,157],[580,158]].map(([x,y],i)=>`<path d="M${x-7} ${y}h14l-7 13z" fill="${i%2?'var(--accent)':'var(--tint)'}" stroke="var(--ink)"/>`).join('')+'<path class="k f" d="M470 272H592V280H470ZM482 280V312M580 280V312"/>'+front(560,270,1.05,'pp')+front(584,272,1,'pp')+'<path class="k f" d="M470 272H592V280H470Z"/></g>'
 +guests.map(([x,y,s])=>front(x,y+4,s,'pp')).join('')
 +'<g data-id="me">'+front(0,312,1.9,'me','','<path d="M6 -28L24 -24L23 -19L5 -20Z"/>')+'<g transform="translate(48 262)"><path class="k f" d="M-22 4H22V8H-22Z"/><rect class="cakeb" x="-16" y="-14" width="32" height="18" rx="2"/><path class="k" d="M-16 -6Q-12 -1 -8 -6T0 -6T8 -6T16 -6M-7 -14v-8M0 -14v-9M7 -14v-8"/></g></g>')
 +'<div class="slide"><input type="range" min="0" max="100" value="6" aria-label="Carry the cake across the house"></div>'+cap('');
 const r=h.querySelector('input'),p=h.querySelector('.cap p'),T=['<b>Kitchen, own third.</b> You’ve just baked it. Drop it here and the party is over. The job: don’t lose it.','<b>Hall, middle third.</b> Everybody is in the way. The job: get past people.','<b>Dining room, final third.</b> You’re nearly there. The job: find a gap on the table and make a chance.'];let was=-1;
 const f=()=>{const u=r.value/100,x=lerp(36,520,u),X=x+26,z=X<200?0:X<400?1:2;mv(G(h,'me'),x,0);mv(G(h,'b'),X,66);G(h,'hi').setAttribute('x',z*200);if(z!==was){was=z;p.innerHTML=T[z]}};r.oninput=f;f()},
table(h){const S=[[150,82,90],[220,82,90],[300,82,90],[380,82,90],[450,82,90],[150,238,-90],[220,238,-90],[300,238,-90],[380,238,-90],[450,238,-90]],ray=(a,b)=>{const[x1,y1]=S[a],[x2,y2]=S[b],d=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/d*22,v=(y2-y1)/d*22;return`M${x1+u} ${y1+v}L${x2-u} ${y2-v}`};
 h.innerHTML=svg(600,320,'A dinner table from above, pushed against a wall at one end.','<rect class="wash" width="600" height="320"/><path class="k" stroke-width="3" d="M100 20V300"/><path class="k t" d="M100 40L76 64M100 80L76 104M100 120L76 144M100 160L76 184M100 200L76 224M100 240L76 264"/><rect class="k f" x="102" y="108" width="390" height="104"/>'+[150,220,300,380,450].map(x=>`<circle class="k w" cx="${x}" cy="130" r="13"/><circle class="k w" cx="${x}" cy="190" r="13"/>`).join('')+'<path class="ray" data-id="r"/>'+S.map((s,i)=>`<g data-s="${i}">${top(...s)}</g>`).join('')+'<text class="lb bd" x="42" y="168">Wall</text>')+cap('',btn('n','Next','go'));
 const p=h.querySelector('.cap p'),D=[[0,[1,5,6],'You’re in the corner, by the wall. You can talk to **three people**. The wall isn’t very chatty.'],[2,[0,1,3,4,5,6,7,8,9],'Now you’re in the middle. You can talk to **all nine**. Of course, they can all steal your chips too.']];
 steps(h,2,async i=>{const[m,l,t]=D[i];p.innerHTML=bold(t);G(h,'r').setAttribute('d',l.map(k=>ray(m,k)).join(''));h.querySelectorAll('[data-s]').forEach((e,k)=>e.firstElementChild.setAttribute('class',k===m?'me':'pp'))},'Move to the middle')},
directions(h){moves(h,M.directions,'Move to the centre',null,440)},
goals(h){const sc=M.goals;h.innerHTML='<div class="bd-host"></div>'+cap('A is just outside the penalty area, B is inside it, and C is out wide. Where were most of the 78 shot from?',btn('A','A')+btn('B','B')+btn('C','C'))+'<p class="note">Each dot is one goal, drawn in the right zone but not on its exact spot. How the nine outside the area are shared between A and C is our guess.</p>';
 const b=new Board(h.firstChild,sc,{max:340}),p=h.querySelector('.cap p');let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647,D=[];
 for(let n=0;D.length<69&&n<9e3;n++){const x=89.5+Math.pow(rnd(),.75)*14.3,y=34+(rnd()+rnd()+rnd()-1.5)*22;if(y>15.2&&y<52.8&&D.every(d=>Math.hypot(d[0]-x,d[1]-y)>1.75))D.push([x,y])}
 [[86,30],[84.5,37],[86.6,40],[80,33],[82,26],[85,22],[78,38],[90,10],[88,59]].forEach(d=>D.push(d));
 b.gh.insertAdjacentHTML('beforebegin','<g class="dots"></g>');const g=b.svg.querySelector('.dots');let me=0;
 on(h,async k=>{const m=++me;h.querySelectorAll('.btns button').forEach(x=>x.className=x.dataset.b===k?(k==='B'?'right':'wrong'):'');p.textContent='Counting…';g.innerHTML='';b.gz.style.opacity=.35;for(const d of D){g.insertAdjacentHTML('beforeend',`<circle class="gdot" cx="${d[0]}" cy="${d[1]}" r=".95"/>`);await wait(20);if(m!==me)return}
 p.innerHTML=(k==='B'?'<b>You were right.</b> ':k==='A'?'<b>That’s where the famous ones come from.</b> ':'<b>Plenty are made there, but few are shot from there.</b> ')+'88 in every 100 came from inside the penalty area.'})},
paint(h){moves(h,{alt:'Three teammates stand in the same strip. Lines are painted on, and one of them moves to an empty strip.',lx:17.5,view:[0,0,105,68],T:{a:[40,19,'6'],b:[54,20,'8'],c:[74,18,'10'],d:[50,4,'11'],e:[62,63,'7'],f:[84,34,'9']},O:{},ball:'a',steps:[{say:'Something is wrong here. Can you see it?'},{say:'Paint the lanes, and you can. **Three players in one strip**, and nobody in the one below the centre.',zones:['L1','L2','L3','L4','L5'],focus:['a','b','c']},{say:'So one of them moves. Every lane has somebody in it, and the 6 has more places to pass.',zones:['L1','L2','L3','L4','L5'],move:{c:[74,48]}}]},'Paint the lanes')},
mirror(h){const arm=s=>`<path d="M${9*s} -29L${21*s} -48L${16*s} -51L${4*s} -31Z"/>`,back=(x,c,s)=>front(x,196,2.7,c,'',arm(s));
 h.innerHTML=svg(600,230,'Two friends face each other. Each raises their right hand, but the hands are on opposite sides.','<rect class="wash" width="600" height="230"/><rect class="pap" y="196" width="600" height="34"/><path class="k" d="M0 196H600"/>'+back(200,'me',1)+back(400,'pp',-1)+'<circle cx="388" cy="78" r="2.200" class="inkf"/><circle cx="400" cy="78" r="2.200" class="inkf"/><path class="k" d="M388 90q6 5 12 0"/><text class="lb bd" x="200" y="219">You, from behind</text><text class="lb bd" x="400" y="219">Friend, facing you</text><text class="lb" x="292" y="52">Right</text><text class="lb" x="318" y="26">Right</text>')+'<p class="note">You both put up your right hand. You’re both correct.</p>'},
flip(h){moves(h,{alt:'The same end of the pitch, first as your final third, then as the opponents’ own third after they win the ball.',view:[0,0,105,68],zones:{F:[70,0,35,68,'Your final third'],F2:[0,0,35,68,'Your own third'],H:[70,0,35,68,'Their own third'],H2:[0,0,35,68,'Their final third']},T:{a:[78,38,'10'],b:[62,16,'11'],c:[60,54,'7'],d:[44,34,'6']},O:{x:[84,36],y:[86,18],z:[85,52],g:[101,34]},ball:'a',steps:[{say:'Your team has the ball. This end is **your final third**.',zones:['F2','F']},{say:'You lose it. Same grass, same people, but now it is **their own third**.',pass:'x',zones:['H2','H']},{say:'They’re going the other way, so everything has swapped, left and right too.',carry:[66,30],zones:['H2','H']}]},'Lose the ball')},
radio(h){const R=M.address;let i=0,m=0;h.innerHTML='<div class="bd-host"></div>'+cap('',btn('n','Next call','go'));const host=h.firstChild,p=h.querySelector('.cap p'),q=h.querySelector('[data-b]');
 const open=()=>{const r=R[i],id=++m;host.innerHTML='';q.hidden=true;p.innerHTML=`<b>Call ${i+1} of ${R.length}.</b> ${esc(r.q)}`;const b=new Board(host,r.board,{max:9999});
 b.tapZones(async k=>{const ok=r.right[k],no=r.wrong[k]||r.wrong[''];b.gh.querySelectorAll('.no').forEach(e=>e.classList.remove('no'));if(!ok){b.markCell(k,'no');p.innerHTML=`<b>Not there.</b> ${esc(no)}`;return}
 b.gh.querySelectorAll('.yes').forEach(e=>e.classList.remove('yes'));b.markCell(k,'yes');p.innerHTML=(ok[0]===1?'<b>Good, but there’s better.</b> ':'<b>That’s it.</b> ')+esc(ok[1].replace(/^(That is it|Yes)\. /,''));if(ok[2]&&r.board.ball)await b.play(run(null,ok[2],start(r.board)).slice(1),()=>{});if(id===m&&ok[0]===2){q.hidden=false;q.textContent=i===R.length-1?'Start again':'Next call'}})};
 q.onclick=()=>{i=(i+1)%R.length;open()};open()}
};

/* Level 1: one plate for each kind of board in the course. data-s names the scene in level1.json */
const say=(p,t)=>{p.innerHTML=t};
const tone=['Not quite.','Good, but there’s better.','Yes.'];
function choices(h,sc,q,done){/* boards the reader answers: ask, react, try again */
 h.innerHTML=`<div class="bd-host"></div>${sc.board.key?`<p class="t-key">${esc(sc.board.key)}</p>`:''}${cap(q)}`;
 return{b:new Board(h.firstChild,sc.board,{max:9999}),p:h.querySelector('.cap p'),row:h.querySelector('.btns')}}
Object.assign(P,{
bd(h){moves(h,L1[h.dataset.s],h.dataset.first)},
explore(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q)),seen=new Set();row.innerHTML=sc.opts.map((o,i)=>btn(i,o.t)).join('');
 on(h,async(k,x)=>{row.querySelectorAll('button').forEach(e=>e.classList.toggle('right',e===x));seen.add(k);const o=sc.opts[k];b.show(start(sc.board));if(await b.play(run(null,o.play,start(sc.board)).slice(1),t=>say(p,bold(t)))&&seen.size===sc.opts.length)say(p,bold(sc.done))})},
tap(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q)),ids=sc.opts.map(o=>o.on);
 const ask=()=>{b.show(start(sc.board));row.innerHTML=ids.map(i=>btn(i,i)).join('');say(p,esc(sc.q));b.tapPlayers(ids,pick)},
 pick=k=>{const o=sc.opts.find(o=>o.on===k);b.clear();say(p,`<b>${tone[o.ok]}</b> ${esc(o.why)}`);row.innerHTML=btn('again',o.ok===2?'Start again':'Try again');b.show(start(sc.board));if(o.play)b.play(run(null,o.play,start(sc.board)).slice(1),()=>{})};
 on(h,k=>k==='again'?ask():pick(k));ask()},
drag(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q));let d;
 const ask=()=>{b.show(start(sc.board));say(p,esc(sc.q));row.innerHTML=btn('go','Check');row.firstChild.disabled=true;d=b.drag(sc.who,()=>{row.firstChild.disabled=false})};
 on(h,k=>{if(k==='again')return ask();const s=spotFor(sc.spots,d.at);d.stop();say(p,s?`<b>${tone[s.ok]}</b> ${esc(s.why)}`:`<b>Not quite.</b> ${esc(sc.miss)}`);row.innerHTML=btn('again',s&&s.ok===2?'Start again':'Try again');if(s&&s.play)b.play(run(null,s.play,b.st).slice(1),()=>{})});ask()}
});
/* a lesson's boards are drawn the first time it is opened */
const plates=m=>{if(m.dataset.ready)return;m.dataset.ready=1;m.querySelectorAll('[data-p]').forEach(h=>P[h.dataset.p](h))};
/* The first version's drawings, set moving. The still picture already tells the story; Play only shows it happening.
   A play is a list of beats. Each beat moves named parts along named paths at the same time; a final string is the caption. */
const at=e=>{const m=(e.getAttribute('transform')||'').match(/translate\(([-\d.]+) ([-\d.]+)/);return m?[+m[1],+m[2]]:[0,0]};
function player(f){const home=new Map(),cones=[...f.querySelectorAll('[data-cone]')],part=id=>f.querySelector(`[data-id="${id}"]`);let tok=0,out;
 const aim=(x,y)=>cones.forEach(c=>{const[a,b]=c.dataset.cone.split(',').map(Number);mv(c,a,b,Math.atan2(y-b,x-a)*180/Math.PI)});
 return async list=>{const me=++tok,ok=()=>me===tok,beats=list.filter(Array.isArray),end=list.find(x=>typeof x==='string');
 beats.flat().forEach(([id])=>{const e=part(id);if(!home.has(id))home.set(id,at(e));mv(e,...home.get(id))});
 /* everybody starts where their own first path starts */
 const seen=new Set();beats.flat().forEach(([id,p,dx=0,dy=0])=>{if(seen.has(id))return;seen.add(id);const q=part(p).getPointAtLength(0);if(typeof dx!=='number'){dx=dy=0}mv(part(id),q.x+dx,q.y+dy)});
 if(cones.length){const q=at(part('b'));aim(...q)}if(out)out.textContent='';await wait(250);
 for(const b of beats){if(!ok())return;const T=b.map(([id,p,dx,dy])=>{const e=part(id),q=part(p),L=q.getTotalLength();return{e,q,L,ball:id==='b'&&typeof dx!=='number'&&!b.some(o=>o[0]!=='b'&&o[1]===p),from:at(e),z:q.getPointAtLength(0),c:dx==='cones',dx:typeof dx==='number'?dx:0,dy:dy||0}});
  if(!await tween(clamp(400+Math.max(...T.map(t=>t.L))*3.4,600,1300),(e,raw)=>T.forEach(t=>{/* a ball that is played on its own rolls off at once; people, and a ball at their feet, speed up and slow down */const u=t.ball?roll(raw):e,p=t.q.getPointAtLength(t.L*u),x=p.x+t.dx+(t.from[0]-t.z.x-t.dx)*(1-u),y=p.y+t.dy+(t.from[1]-t.z.y-t.dy)*(1-u);mv(t.e,x,y);if(t.c)aim(x,y)}),ok))return;await wait(200)}
 if(end&&ok()){if(!out){out=document.createElement('p');out.setAttribute('aria-live','polite');out.style.cssText='flex:1 0 100%;margin:0;min-height:0';f.querySelector('.ctl').append(out)}out.textContent=end}}}
document.querySelectorAll('figure').forEach(f=>{const b=f.querySelectorAll('[data-play]');if(!b.length)return;const go=player(f);b.forEach(x=>x.onclick=()=>go(JSON.parse(x.dataset.play)))});
document.querySelectorAll('.timing').forEach(h=>{/* when to run */
const b=G(h,'b'),e=G(h,'8'),cb=G(h,'cb'),c2=G(h,'c2'),r=G(h,'run'),p=h.querySelector('p'),q=h.querySelector('button');let st='idle',tok=0,t0=0,ran=0;
const reset=()=>{mv(b,54,107);mv(e,134,150);mv(cb,270,56);mv(c2,312,142);r.classList.add('hide');st='idle'},end=t=>{p.innerHTML=t;q.textContent='Try again';q.disabled=false;st='idle'};
q.onclick=async()=>{
 if(st==='wait'){++tok;st='over';q.disabled=true;r.classList.remove('hide');await Promise.all([tween(900,u=>mv(e,lerp(134,230,u),150)),tween(900,u=>mv(c2,lerp(312,256,u),lerp(142,148,u)))]);end('<b>Too early.</b> The ball hadn’t moved, so a defender saw the run and came to meet you.');return}
 if(st==='pass'){st='ran';ran=performance.now()-t0;q.disabled=true;return}
 if(st!=='idle')return;reset();const me=++tok;st='wait';q.textContent='Run!';p.textContent='Wait for the pass…';
 await new Promise(z=>setTimeout(z,900+Math.random()*1500));if(me!==tok)return;
 st='pass';t0=performance.now();let gone=false,run=Promise.resolve();const D=1500;
 await new Promise(z=>{const f=n=>{const u=clamp((n-t0)/D,0,1);mv(b,lerp(54,230,u),lerp(107,74,u));if(st==='ran'&&!gone&&ran<D*.72){gone=true;r.classList.remove('hide');run=tween(1300,v=>mv(e,lerp(134,262,v),150))}if(u<1)requestAnimationFrame(f);else z()};requestAnimationFrame(f)});
 if(gone){await Promise.all([run,(async()=>{await wait(Math.max(0,ran-300));await tween(600,u=>mv(b,lerp(230,272,u),lerp(74,160,u)))})()]);await tween(650,u=>{mv(e,lerp(262,322,u),lerp(150,106,u));mv(b,lerp(272,334,u),lerp(160,116,u))});end('<b>On time.</b> You left with the first pass, and you’re through.')}
 else{st='late';q.disabled=true;await tween(450,u=>{mv(cb,lerp(270,246,u),lerp(56,84,u));mv(b,lerp(230,258,u),lerp(74,98,u))});end('<b>Too late.</b> The 9 had nobody to pass to and has been tackled.')}};
});
document.querySelectorAll('.quiz').forEach(box=>{/* your turn */
const why={A:'Not this time. The 4 can already pass to A directly, so there is no need for the 10. Look for somebody the 4 can’t reach.',B:'Not quite. B is marked, and the 10 is facing the other way and can’t see B. Look for somebody in front of the 10.',C:'Yes, C. An opponent blocks the line from the 4, but the 10 can see C, and C is facing the goal with room to run.',D:'Not quite. D is marked, and it is a long pass for one touch. Look closer to the 10.'};
const at=box.parentNode,all=at.querySelectorAll('.quiz [data-k],.opts [data-k]'),go=player(box);
all.forEach(e=>e.addEventListener('click',()=>{const k=e.dataset.k;all.forEach(x=>{const me=x.dataset.k===k,B=x.tagName==='BUTTON';x.classList.toggle(B?'right':'on',me&&(!B||k==='C'));x.classList.toggle(B?'wrong':'no',me&&k!=='C');if(B)x.setAttribute('aria-pressed',me)});
box.classList.toggle('done',k==='C');at.querySelector('.say').textContent=why[k];if(k==='C')go([[['b','l1']],[['b','l2']],[['C','run'],['b','run',14,10]]])}));
});

/* easy read: one tap swaps the notes for the slides. Both carry the same topic numbers, so the reader lands on the idea they were reading. */
const sw=document.getElementById('easy'),root=document.documentElement;
const setEasy=v=>{root.classList.toggle('easy',v);sw.setAttribute('aria-checked',v)};
let saved=false,was=null;try{saved=localStorage.getItem('pt-easy')==='1'}catch{}setEasy(saved);
sw.onclick=()=>{const v=!root.classList.contains('easy'),book=document.querySelector('main:not([hidden])'),find=s=>[...book.querySelectorAll(s+' [data-t]')];
 const deep=scrollY>120,seen=find(v?'.notes':'.slides').find(e=>e.getBoundingClientRect().bottom>140),t=was&&Math.abs(was.y-scrollY)<4?was.t:seen?.dataset.t;setEasy(v);was=null;
 if(deep&&t){const e=find(v?'.slides':'.notes').find(e=>e.dataset.t===t);(e.closest('.top')||e).scrollIntoView();was={t,y:scrollY}}
 try{localStorage.setItem('pt-easy',v?'1':'0')}catch{}};
/* light by default, whatever the device is set to; the reader's choice is remembered */
const dk=document.getElementById('dark');dk.setAttribute('aria-checked',root.dataset.theme==='dark');
dk.onclick=()=>{const v=dk.getAttribute('aria-checked')!=='true',m=v?'dark':'light';root.style.colorScheme=m;root.dataset.theme=m;dk.setAttribute('aria-checked',v);try{localStorage.setItem('pt-dark',v?'1':'0')}catch{}};
const V=[...document.querySelectorAll('main[data-k]')].map(m=>m.dataset.k).filter(Boolean),turn=()=>{const h=location.hash.slice(1),k=V.includes(h)?h:'';document.querySelectorAll('main').forEach(b=>{b.hidden=b.dataset.k!==k;if(k&&!b.hidden)plates(b)});document.getElementById('back').hidden=!k;document.body.dataset.at=k?'page':'start';openPage(k)};
addEventListener('hashchange',()=>{turn();scrollTo(0,0)});turn();fieldArt(document.querySelector('.lx-bg'),2);
