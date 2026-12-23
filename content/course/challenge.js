/* The challenge that ends each level, and its badge. Ten slots with two situations each: a second try shows the ten not seen yet.
   Kept in pt-learn, the same place as the rest of the course: badges {level: time}, t1 {ids, res}, seen1 [ids] (t2, seen2...), done {lesson: 1}.
   Level 4 is different: its ten are one team, looked at in order (cases names the teams), and each answer adds a line to the reader's notes.
   A new level needs its questions in QS, an entry in LEVELS and a line in WHY for each lesson. */
const openPage=(()=>{
const LEVELS={
1:{can:'follow a match without just following the ball.',opens:'Goals with the ball taken out of the picture. You work out where it is from everybody else.',next:'Level 2, Understand the principles'},
2:{can:'spot who’s free, and say how they got there.',opens:'Six teams, each with something wrong. You find it and you fix it.',next:'Level 3, Master the phases'},
3:{can:'tell when a team should press, when it should wait, and what to do once the ball is won.',opens:'Beat a manager with one rule against you, such as no crosses or a tired front line.',next:'Level 4, Decode the systems'},
4:{can:'work out what a team is trying to do, and where it will come apart.',opens:'You get the shape and nothing else. You name the manager.',next:'Level 5, Think like a manager',cases:{a:'Canal Street',b:'Hilltop'}}};
const PASS=8,KEY='pt-learn';let kept={};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||kept}catch{return kept}};
const save=f=>{kept=load();f(kept);try{localStorage.setItem(KEY,JSON.stringify(kept))}catch{/* private window: it works until the page is closed */}};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let N=1;const LV=()=>LEVELS[N],my=p=>p['t'+N],seenOf=p=>p['seen'+N]||[],BN=()=>Badges.NAME[N-1];
const nameOf=k=>TITLES[k][0],num2=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
const team=ids=>LV().cases?.[ids[0].slice(-1)];
function deal(){const seen=seenOf(load()),Q=QS[N];if(LV().cases){const all=Object.keys(LV().cases),fresh=all.filter(c=>!seen.some(i=>i.endsWith(c))),last=my(load())?.ids[0].slice(-1),c=mix(fresh.length?fresh:all.filter(c=>c!==last))[0];return Q.filter(q=>q.id.endsWith(c)).map(q=>q.id)}
 const ids=[...new Set(Q.map(q=>parseInt(q.id)))].map(n=>{const two=Q.filter(q=>parseInt(q.id)===n),fresh=two.filter(q=>!seen.includes(q.id));return mix(fresh.length?fresh:two)[0].id});return mix(ids)}

/* a badge on the page; the big ones move while they can be seen */
let moving=[];
function pin(h,k,{small,off,earn,move}={}){h.classList.add('bdg');h.classList.toggle('off',!!off);h.innerHTML=Badges.badge(k,0,small,earn&&!reduce?'earn':small==='tiny'?'tiny':'');const e=h.firstElementChild,t0=performance.now()/1000-(earn?0:Badges.START[k]);Badges.tick(k,e,Badges.START[k]);if(move&&!off&&!reduce)moving.push({h,k,e,t0});return e}
let ticking=false;const spin=now=>{moving=moving.filter(m=>m.h.isConnected&&m.h.firstElementChild===m.e&&m.h.offsetParent);if(!moving.length){ticking=false;return}moving.forEach(m=>Badges.tick(m.k,m.e,Math.max(0,now/1000-m.t0)));requestAnimationFrame(spin)};
const wake=()=>{if(!ticking&&moving.length){ticking=true;requestAnimationFrame(spin)}};

const TL=()=>document.querySelector(`main[data-k="level-${N}-challenge"]`).firstElementChild;let board1=null;
const page=(html,focus='h1')=>{if(board1){board1.stop();board1=null}TL().innerHTML=html;const f=TL().querySelector(focus);if(f&&page.used){f.tabIndex=-1;f.focus({preventScroll:true});scrollTo(0,0)}page.used=true};

function intro(){const p=load(),won=p.badges?.[N],on=my(p)&&my(p).res.length<10;
 page(`<div class="sheet"><div class="t-in"><div><h1>The Level ${N} challenge</h1>${LV().cases?`<p>One team, and nobody at the table has seen them before. You get ten looks at them: a few clips, a few numbers, and the shape they play in. Work out what they’re trying to do, and where it comes apart.</p><p>Get eight right and the ${BN()} badge is yours. There is no clock. If you miss, you get a different team next time. Both teams are made up.</p>`:`<p>Ten new moments, drawn for this challenge. ${N>1?'Some you watch first, and in some you move a player yourself.':'Look at each one and decide.'} Get eight right and the ${BN()} badge is yours.</p><p>There is no clock. If you miss, you get ten different ones next time.</p>`}<button type="button" class="big">${on?`Carry on from ${my(p).res.length+1} of 10`:won?'Play it again':'Start'}</button></div><div></div></div></div>`);
 pin(TL().querySelector('.t-in').lastElementChild,N-1,{off:!won,move:true});wake();
 TL().querySelector('.big').onclick=()=>{if(!on)begin();else ask1()}}
const begin=()=>{save(p=>{p['t'+N]={ids:deal(),res:[]}});ask1()};

/* the numbers from one match, and the notes the reader has made on the team */
const table=q=>`<table class="t-nums"><thead><tr><td></td><th scope="col">${esc(q.who2)}</th><th scope="col">The others</th></tr></thead><tbody>${q.nums.map(([k,a,b])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
const notes=ids=>`<dl>${ids.map(i=>QS[N].find(x=>x.id===i).note).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
function ask1(){const run1=my(load()),n=run1.res.length,q=QS[N].find(x=>x.id===run1.ids[n]);if(!q)return intro();
 const tap=q.type==='tap',zone=q.type==='zone',sc=q.board,st0=sc&&(q.watch?run(sc,q.watch).pop():start(sc));
 page(`<div class="sheet"><div class="t-top"><span>${team(run1.ids)?team(run1.ids)+', ':''}${n+1} of 10</span><span class="t-pips" role="img" aria-label="${run1.res.filter(Boolean).length} right so far">${run1.ids.map((_,i)=>`<i class="${i<n?(run1.res[i]?'y':'n'):i===n?'now':''}"></i>`).join('')}</span></div>
 <div class="t-q${sc||q.nums?'':' solo'}"><h2>${esc(q.q)}</h2>${sc?`<div class="t-bd"><div></div><p class="t-key">${esc(sc.key||'You are green, and you attack this way →')}</p>${q.watch?'<p class="t-say" aria-live="polite"></p>':''}</div>`:q.nums?`<div class="t-bd">${table(q)}</div>`:''}<div class="t-a"><div class="t-ch"></div><div class="t-out" aria-live="polite"></div></div></div>${n&&q.note?`<details class="t-notes"><summary>Your notes so far</summary>${notes(run1.ids.slice(0,n))}</details>`:''}</div>`,'h2');
 const box=TL().querySelector('.t-ch'),out=TL().querySelector('.t-out');let b=null,over=false;
 if(sc){b=board1=new Board(TL().querySelector('.t-bd').firstElementChild,sc,{max:innerWidth<=760?innerHeight*.42:470})}
 const finish=(ok,why,best)=>{over=true;TL().querySelector('.t-again')?.remove();save(p=>{my(p).res.push(ok?1:0);p['seen'+N]=[...new Set([...seenOf(p),q.id])]});
  const pip=TL().querySelectorAll('.t-pips i')[n];pip.className=ok?'y':'n';
  out.innerHTML=`<div class="t-why${ok?'':' n'}"><b>${ok?'Yes.':'Not this time.'}</b><p>${esc(why)}</p>${best?`<p>${best}</p>`:''}${q.note?`<p class="t-note"><b>In your notes</b>${esc(q.note[1])}</p>`:''}</div><button type="button" class="big">${n===9?'See how you did':'Next'}</button>`;
  const nx=out.querySelector('.big');nx.onclick=()=>n===9?result():ask1();nx.focus({preventScroll:true});
  const r=nx.getBoundingClientRect();if(r.bottom>innerHeight-12)scrollBy({top:Math.min(r.bottom-innerHeight+24,out.getBoundingClientRect().top-90),behavior:reduce?'auto':'smooth'})};
 const play=(st,list)=>{const go=b;setTimeout(()=>{if(board1===go){go.clear();go.play(run(null,list,st).slice(1),()=>{})}},reduce?0:900)};
 const answers=()=>{if(zone){box.innerHTML='<p class="t-hint">Tap one of the fifteen parts of the pitch.</p>';const right=Object.keys(q.right)[0];
  b.tapZones(k=>{if(over)return;const ok=k===right;b.markCell(right,'yes');if(!ok)b.markCell(k,'no');b.gh.onclick=b.gh.onkeydown=null;b.gh.querySelectorAll('.cb-cell').forEach(e=>e.removeAttribute('tabindex'));finish(ok,ok?q.right[right][1]:q.wrong[k]||q.wrong[''],ok?'':'<b>It was here.</b> '+esc(q.right[right][1]))})}
 else if(tap){const ids=q.opts.map(x=>x.on),label=i=>sc.T[i][2],best=q.opts.find(x=>x.ok===2);box.innerHTML='<p class="t-hint">Tap the player on the board, or choose here.</p><div class="t-ids">'+ids.map(i=>btn(i,label(i))).join('')+'</div>';
  const pick=k=>{if(over)return;const x=q.opts.find(x=>x.on===k),ok=x.ok===2;box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('right',e.dataset.b===best.on);e.classList.toggle('wrong',!ok&&e.dataset.b===k)});
   b.gh.onclick=b.gh.onkeydown=null;b.gh.querySelectorAll('[data-k]').forEach(e=>{e.removeAttribute('tabindex');e.classList.toggle('yes',e.dataset.k===best.on);e.classList.toggle('no',!ok&&e.dataset.k===k)});
   finish(ok,x.why,ok?'':`<b>It was the ${esc(label(best.on))}.</b> ${esc(best.why)}`.replace(/It was the ([A-D])\./,'It was $1.'));
   const pl=x.play||best.play;if(pl)play(st0,pl)};
  b.tapPlayers(ids,pick);on(box,pick)}
 else if(q.type==='drag'){const who=sc.T[q.who][2],best=q.spots.find(x=>x.ok===2),at=(st,p)=>({...st,P:{...st.P,[q.who]:{...st.P[q.who],p}}});
  box.innerHTML=`<p class="t-hint">Drag the ${esc(who)}, tap where they should go, or use the arrow keys.</p><div class="t-ids"><button type="button" disabled>Put them here</button></div>`;
  const go=box.querySelector('button'),d=b.drag(q.who,()=>{go.disabled=false});
  go.onclick=()=>{if(over)return;const s=spotFor(q.spots,d.at),ok=!!s&&s.ok===2,held=b.st;d.stop();go.disabled=true;go.hidden=true;
   finish(ok,s?s.why:q.miss,ok?'':'<b>Here is a good place.</b> '+esc(best.why));
   if(ok){if(s.play)play(held,s.play)}else{const me=b;setTimeout(async()=>{if(board1!==me)return;const st={...at(held,best.at),arrows:[[held.P[q.who].p,best.at,'run',q.who]],ghosts:[held.P[q.who].p],n:1};if(await me.to(st)&&best.play)play({...st,arrows:[],ghosts:[]},best.play)},reduce?0:1100)}}}
 else{const order=mix(q.opts.map((_,i)=>i));box.innerHTML='<div class="t-opts">'+order.map(i=>btn(i,esc(q.opts[i][0]))).join('')+'</div>';
  on(box,k=>{if(over)return;const x=q.opts[k],ok=x[1]===2,bi=q.opts.findIndex(o=>o[1]===2);box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('right',+e.dataset.b===bi);e.classList.toggle('wrong',!ok&&e.dataset.b===k)});finish(ok,x[2],ok?'':'<b>The better answer.</b> '+esc(q.opts[bi][2]))})}};
 if(!q.watch)return answers();
 /* watch first, answer afterwards */
 const cap=TL().querySelector('.t-say'),show=async()=>{const me=b;b.clear();b.show(start(sc));cap.textContent='Watch…';await wait(900);if(board1!==me)return;return me.play(run(sc,q.watch).slice(1),t=>{cap.textContent=t})};
 box.innerHTML='<p class="t-hint">Watch it first. Then you can answer.</p>';
 show().then(done=>{if(!done||board1!==b)return;answers();const again=document.createElement('button');again.type='button';again.className='t-again';again.textContent='Watch again';cap.after(again);
  again.onclick=async()=>{if(over)return;again.disabled=true;const on=b.gh.innerHTML&&tap;await show();if(board1!==b)return;again.disabled=over;if(on&&!over)b.tapPlayers(q.opts.map(x=>x.on),k=>box.querySelector(`[data-b="${k}"]`).click())}})
}

const reread=ids=>{const by={};ids.forEach(i=>{const q=QS[N].find(x=>x.id===i);by[q.idea]=(by[q.idea]||0)+1});return '<ul>'+Object.keys(by).map(k=>`<li><a href="#${k}">${esc(nameOf(k))}</a><span>${esc(nameOf.why[k])}</span></li>`).join('')+'</ul>'};
nameOf.why={'space-time-numbers':'Who has room, and where the extra player is.','pitch-map':'Naming a place on the pitch, whichever way a team is going.','centre-and-half-spaces':'The gap between defenders, and what opens when one of them leaves.','positions-and-roles':'Where a player starts, and the job they do from there.','reading-a-formation':'Counting the rows from the back.','why-the-shape-keeps-changing':'One team, two shapes, and the player who moves.','the-four-moments':'Who has just won it, who has just lost it, and what to do about it.','how-to-watch-a-match':'Looking where the ball isn’t.',
'make-the-pitch-big':'Standing far apart, so the defenders have to as well.','help-the-player-on-the-ball':'A clear straight line to the ball, and not too much company.','when-to-go-forward':'What a pass wins, and what it costs if it goes wrong.','press-delay-cover':'One goes to the ball, the next one waits behind.','compact-and-balanced':'Staying close together, and one eye on the far side.','offside-as-a-weapon':'Where the line is, and who decides.','more-better-placed-or-better':'The three ways to have the upper hand.','two-against-one':'Making one defender choose, and which way to run.','third-man':'Reaching the player you can’t pass to.','what-formations-give-and-cost':'Laying one shape over another, and counting.',
'the-spare-player':'Having one more than the players who press, keeper included.','through-around-or-over':'Three ways past a press, and how they stand tells you which.','between-the-lines':'The space behind their midfield, and how to be found in it.','overload-and-switch':'Crowd one side, then get the ball to the other in time.','breaking-a-low-block':'Moving a packed defence until somebody is late.','cutbacks-and-crosses':'Which last pass leads to the better shot.','high-mid-or-low':'Where the whole team defends, and what it gives away.','triggers-and-traps':'When to press, and which pass to block on the way.','man-or-zone':'Following a person, or guarding a place.','counter-press-or-drop':'Win it straight back, or get home.','rest-defence':'Who stays behind while the others attack.','the-counter-attack':'The first pass after you win it, and the runs around it.','attacking-set-plays':'Running one way so that somebody else is free.','defending-set-plays':'Who guards what, and where the ball lands next.',
'the-game-model':'The one idea behind everything a team does.','positional-play':'Players who keep their places, so the others have to spread out.','relational-play':'Players who go to the ball, and play off each other.','the-high-press':'What it wins you, and the room it leaves behind.','control-without-the-ball':'Deciding where the other side can’t go.','system-against-system':'Laying one shape over the other, to find who is left over.','shots-and-xg':'What the chances were worth, and what that can’t tell you.','choosing-the-right-number':'Asking the question first, then finding the number that answers it.','how-tactics-evolved':'What problem an idea was meant to solve.'};
function result(){const r=my(load()),got=r.res.filter(Boolean).length,miss=r.ids.filter((_,i)=>!r.res[i]),first=!load().badges?.[N];
 if(got<PASS){const more=QS[N].some(q=>!seenOf(load()).includes(q.id));
  page(`<div class="sheet t-back"><h1>${num2[got]} out of ten</h1><p class="sub" style="border:0;padding:0;margin-bottom:26px">${got>=6?`Close. You need eight for the badge.`:'You need eight for the badge, and there is no hurry.'} ${LV().cases?(more?'The next team is a different one.':'You have now seen both teams, so you’ll meet one of them again.'):more?'The next ten are all new.':'You have now seen all twenty, so some will come round again.'}</p><h2>Worth another look first</h2>${reread(miss)}<button type="button" class="big">${LV().cases?(more?'Try a different team':'Try again'):more?'Try ten new ones':'Try again'}</button></div>`);
  TL().querySelector('.big').onclick=begin;return}
 if(first)save(p=>{p.badges={...(p.badges||{}),[N]:Date.now()}});won(true,got,miss);shelfBadges()}
function won(earn,got,miss){
 page(`<div class="won"><div></div><div><small>${num2[got]} out of ten. Badge earned.</small><h1>${BN()}</h1><p class="say2">${esc(Badges.SAY[N-1])}</p><p class="can"><b>You can now</b> ${LV().can}</p><button type="button">See it again</button></div></div>
 <div class="sheet">${LV().cases?`<div class="t-notes t-full"><h2>Your notes on ${team(my(load()).ids)}</h2>${notes(my(load()).ids)}</div>`:''}<div class="t-two"><div><h2>What it opens: ${Badges.OPENS[N-1]}</h2><p>${LV().opens} It isn’t ready yet, and it will open here when it is.</p></div><div><h2>What’s next</h2><p>${LV().next}, and the ${Badges.NAME[N]} badge.${FIRST[N+1]?'':' It isn’t ready yet.'}</p>${FIRST[N+1]?`<p><a class="big" href="#${FIRST[N+1]}">Go to Level ${N+1}</a></p>`:''}</div></div>${miss.length?`<div class="t-back" style="margin-top:34px"><h2>The ${miss.length===1?'one':'two'} you missed</h2>${reread(miss)}</div>`:''}</div>`);
 const h=TL().querySelector('.won').firstElementChild,go=()=>{pin(h,N-1,{earn:true,move:true});wake()};go();TL().querySelector('.won button').onclick=go}

/* the lesson picker: the challenge card, all five badges, and which lessons have been read */
function shelfBadges(){const p=load(),b=p.badges||{};
 document.querySelectorAll('.chal').forEach(c=>{const n=+c.dataset.lv,t=p['t'+n],L=LEVELS[n],name=Badges.NAME[n-1];pin(c.querySelector('[data-pin]'),n-1,{small:true,off:!b[n]});
 c.querySelector('h3').textContent=b[n]?name+', earned':`The Level ${n} challenge`;c.querySelector('p').textContent=b[n]?'You can '+L.can:L.cases?`One team you’ve never seen, and ten looks at them. Get eight right and the ${name} badge is yours.`:`Ten new moments. Get eight right and the ${name} badge is yours.`;c.querySelector('.go2').textContent=b[n]?'See the challenge':t&&t.res.length&&t.res.length<10?'Carry on':'Take the challenge'});
 document.querySelector('.mine ul').innerHTML=Badges.NAME.map((n,k)=>`<li><div></div>${n}<small>${b[k+1]?'Earned':'Level '+(k+1)}</small></li>`).join('');document.querySelectorAll('.mine li>div').forEach((h,k)=>pin(h,k,{small:true,off:!b[k+1]}));
 document.querySelectorAll('.pick a[href]').forEach(a=>a.classList.toggle('done',!!(p.done||{})[a.hash.slice(1)]))}
/* a lesson counts as read once the reader reaches its end */
const ends=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&scrollY>400){const k=e.target.closest('main').dataset.k;save(p=>{p.done={...(p.done||{}),[k]:1}});ends.unobserve(e.target)}}));
document.querySelectorAll('main[data-k] .next').forEach(e=>ends.observe(e));
return k=>{const m=k.match(/^level-(\d)-challenge$/);if(board1){board1.stop();board1=null}if(m){N=+m[1];page.used=false;intro()}else if(!k)shelfBadges()};
})();
