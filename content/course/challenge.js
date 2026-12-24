/* The challenge that ends each level, and its badge. Ten slots with two situations each: a second try shows the ten not seen yet.
   Kept in pt-learn, the same place as the rest of the course: badges {level: time}, t1 {ids, res}, seen1 [ids] (t2, seen2...), done {lesson: 1}.
   Level 4 is different: its ten are one team, looked at in order (cases names the teams), and each answer adds a line to the reader's notes.
   Level 5 is one match against a real manager. The reader's three instructions (later: true) are locked in unmarked, with null in res, and marked when the match shows them.
   FINAL has every way the match can go (tools/build_final.mjs). The last two questions are written here, because they depend on it.
   A new level needs its questions in QS, an entry in LEVELS and a line in WHY for each lesson. */
/* scroll just far enough to see the next button, above the phone's tab bar, without losing the start of the answer */
const reach=(nx,out)=>{const low=innerHeight-(document.querySelector('.tabbar')?.offsetHeight||0),e=nx.getBoundingClientRect().bottom;if(e>low-12)scrollBy({top:Math.min(e-low+20,out.getBoundingClientRect().top-90),behavior:reduce?'auto':'smooth'})};
const openPage=(()=>{
const LEVELS={
1:{can:'follow a match without just following the ball.',opens:'Goals with the ball taken out of the picture. You work out where it is from everybody else.',next:'Level 2, Understand the principles'},
2:{can:'spot who’s free, and say how they got there.',opens:'Six teams, each with something wrong. You find it and you fix it.',next:'Level 3, Master the phases'},
3:{can:'tell when a team should press, when it should wait, and what to do once the ball is won.',opens:'Beat a manager with one rule against you, such as no crosses or a tired front line.',next:'Level 4, Decode the systems'},
4:{can:'work out what a team is trying to do, and where it will come apart.',opens:'You get the shape and nothing else. You name the manager.',next:'Level 5, Think like a manager',cases:{a:'Canal Street',b:'Hilltop'},
 about:['One team, and nobody at the table has seen them before. You get ten looks at them: a few clips, a few numbers, and the shape they play in. Work out what they’re trying to do, and where it comes apart.','If you miss, you get a different team next time. Both teams are made up.'],card:'One team you’ve never seen, and ten looks at them.'},
5:{can:'build a plan, change it during a match and explain why.',opens:'Your own page, next to the thirty-six managers on the site. Your shape, your plan, your name at the top.',cases:{a:'Aston Villa',b:'Chelsea'},
 about:['One match, and you’re the manager. Scout a real team, choose your shape, give three instructions, and see what they do on Saturday. Then say honestly why it went the way it did.','You can lose the match and still win the badge. The team is real, the moves are drawn by us, and the result comes from the same rules as Build your tactics.'],card:'One match, and you’re the manager.'}};
const BUILD='https://pitch-theory.spectre-dev-9.workers.dev/build-your-tactics/?t=';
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
 page(`<div class="sheet"><div class="t-in"><div><h1>The Level ${N} challenge</h1>${LV().cases?`<p>${LV().about[0]}</p><p>Get eight right and the ${BN()} badge is yours. There is no clock. ${LV().about[1]}</p>`:`<p>Ten new moments, drawn for this challenge. ${N>1?'Some you watch first, and in some you move a player yourself.':'Look at each one and decide.'} Get eight right and the ${BN()} badge is yours.</p><p>There is no clock. If you miss, you get ten different ones next time.</p>`}<button type="button" class="big">${on?`Carry on from ${my(p).res.length+1} of 10`:won?'Play it again':'Start'}</button></div><div></div></div></div>`);
 pin(TL().querySelector('.t-in').lastElementChild,N-1,{off:!won,move:true});wake();
 TL().querySelector('.big').onclick=()=>{if(!on)begin();else ask1()}}
const begin=()=>{save(p=>{p['t'+N]={ids:deal(),res:[],picks:{},luck:[Math.random(),Math.random()]}});ask1()};

/* the numbers from one match, and the notes the reader has made on the team */
const table=q=>`<table class="t-nums"><thead><tr><td></td><th scope="col">${esc(q.who2)}</th><th scope="col">The others</th></tr></thead><tbody>${q.nums.map(([k,a,b])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
const notes=(ids,r=my(load()))=>`<dl>${ids.map(i=>noteOf(QS[N].find(x=>x.id===i),r)).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const noteOf=(q,r)=>q.later?[q.note[0],q.opts[r.picks[parseInt(q.id)]][0]+'.']:q.review?[q.note[0],review(q,r).keep]:q.note;

/* Level 5: the match. Chances come from FINAL, and two numbers kept from the start turn them into goals, so the score stays the same after a reload */
const goals=(x,u)=>{let k=0,p=Math.exp(-x),sum=p;while(u>sum&&k<5){k++;p*=x/k;sum+=p}return k};
const sign=v=>(v<0?'−':'+')+Math.abs(v).toFixed(2);
function game(r){const c=r.ids[0].slice(-1),[you,them,a,b,d,code]=FINAL[c][[5,6,7,8].map(n=>r.picks[n]).join('')],g=[goals(you,r.luck[0]),goals(them,r.luck[1])],gap=you-them;
 return{who:LEVELS[5].cases[c],you,them,code,g,worth:[a,b,d],best:gap>.12?1:gap<-.12?-1:0,res:Math.sign(g[0]-g[1])}}
const sheet=(m,all)=>`<p class="t-score"><span>You</span><b>${m.g[0]}<i>–</i>${m.g[1]}</b><span>${m.who}</span></p><table class="t-nums"><thead><tr><td></td><th scope="col">You</th><th scope="col">${m.who}</th></tr></thead><tbody><tr><th scope="row">Chances (xG)</th><td>${m.you.toFixed(2)}</td><td>${m.them.toFixed(2)}</td></tr></tbody></table>
 ${all?`<table class="t-nums t-worth"><thead><tr><th scope="col">What each instruction was worth</th><th scope="col">In goals</th></tr></thead><tbody>${all.map((n,i)=>`<tr><th scope="row">${esc(n)}</th><td>${sign(m.worth[i])}</td></tr>`).join('')}</tbody></table><p class="t-key">Compared with the other two things you could have said. Plus helped you, minus hurt you.</p>`:''}`;
/* the last two questions; the right answer always comes first here, and the page mixes them */
function review(q,r){const m=game(r),three=[5,6,7].map(n=>QS[N].find(x=>x.id===n+q.id.slice(-1))),end=`Full time: ${m.g.join('–')}.`;
 if(q.review==='why'){const w=m.worth,top=m.best>0?Math.max(...w):m.best<0?Math.min(...w):w.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a),look=['the lowest number','the number furthest from zero','the highest number'][m.best+1],did=i=>three[i].opts[r.picks[5+i]][4],name=three.map(x=>x.note[1]);
  const mine=[0,1,2].map(i=>[did(i)+'.',w[i]===top?2:0,w[i]===top?`“${name[i]}” was worth ${sign(top)}, and that’s ${look}. ${top>0?'It’s the first thing to keep.':'It’s the first thing to look at on Monday.'}`:`“${name[i]}” was worth ${sign(w[i])}. You’re looking for ${look}.`]).sort((a,b)=>b[1]-a[1]);
  return{...q,q:`${end} ${m.best>0?'You made the better chances. What helped you most?':m.best<0?'They made the better chances. What hurt you most?':'The chances were about even. What made the biggest difference, good or bad?'}`,side:sheet(m,name),keep:mine[0][0],
   opts:[...mine,m.res>0?['Nothing special. We won, and that’s what counts.',0,'The score says who won. It doesn’t say why, and next week you’ll need the why.']:['Nothing in the plan. It was just bad luck.',0,'Luck decides which chances go in. It has much less to say about who gets them.']]}}
 const won=m.res>0,lost=m.res<0,all=['Change all three, so that they can’t prepare for us.',0,'You’d throw away what helped, together with what didn’t. And you’d never find out which was which.'];
 const opts=m.best>0?[['Keep most of the plan. We made the better chances.',2,`${won?'You won, but that isn’t the reason.':lost?'You lost, and it was still a good plan.':'A draw feels like nothing, but look at the chances.'} Make better chances than them every week, and most weeks it ends well.`],won?['Keep the plan, because we won.',0,'The right thing to do, for the wrong reason. One day you’ll win with a bad plan, and you’ll keep that one too.']:['Throw the plan away, because we didn’t win.',0,'You made the better chances. If you throw away every plan that doesn’t win once, you’ll run out of plans by Christmas.'],all]
  :m.best<0?[['Change what hurt us most. They made the better chances.',2,`${won?'You won, and it’s hard to be strict on a day like that. But they had the better chances.':'It isn’t the score that tells you, it’s the chances.'} Begin with the instruction that cost the most.`],won?['Change nothing, because we won.',0,'It would be nice. But they made the better chances, and next time they might take them.']:['Change nothing. We were unlucky.',0,'If you’d had the better chances, yes. You didn’t, so this time the luck isn’t the story.'],all]
  :[['Keep what helped, and work on the weakest part.',2,`The chances were about even, so ${won?'you won a match that could have gone either way':lost?'you lost a match that could have gone either way':'a draw is a fair story'}. Small things will decide the next one.`],won?['Change nothing. We were clearly better.',0,'The score was better. The chances were about the same, so don’t get too comfortable.']:lost?['Start again. They were clearly better.',0,'The score was better. The chances were about the same, so there’s no need to begin from nothing.']:['Nothing to learn here. A draw is a draw.',0,'There are three numbers next to your three instructions, and they aren’t all the same.'],all];
 return{...q,q:`${end} Next month you play ${m.who} again. What do you do with the plan?`,side:sheet(m,three.map(x=>x.note[1])),keep:opts[0][0],opts}}
/* an instruction, played out on the board and then marked */
function match(n){const r=my(load()),q=QS[N].find(x=>x.id===r.ids[n]),x=q.opts[r.picks[n+1]],ok=x[1]===2,last=r.res.indexOf(null,n+1)<0;
 page(`<div class="sheet"><div class="t-top"><span>${team(r.ids)}, minute ${q.minute}</span>${pips(r,n)}</div><div class="t-q"><h2>You said: ${esc(x[0][0].toLowerCase()+x[0].slice(1))}.</h2><div class="t-bd"><div></div><p class="t-key">${esc(q.board.key)}</p><p class="t-say" aria-live="polite"></p></div><div class="t-a"><div class="t-ch"><p class="t-hint">Watch what happens.</p></div><div class="t-out" aria-live="polite"></div></div></div></div>`,'h2');
 const b=board1=new Board(TL().querySelector('.t-bd').firstElementChild,q.board,{max:innerWidth<=760?innerHeight*.42:470}),cap=TL().querySelector('.t-say'),out=TL().querySelector('.t-out');
 (async()=>{await wait(reduce?0:900);if(board1!==b||!await b.play(run(q.board,x[3]).slice(1),t=>{cap.textContent=t})||board1!==b)return;TL().querySelector('.t-ch').innerHTML='';TL().querySelectorAll('.t-pips i')[n].className=ok?'y':'n';
  out.innerHTML=`<div class="t-why${ok?'':' n'}"><b>${ok?'Yes.':'Not this time.'}</b><p>${esc(x[2])}</p>${ok?'':`<p><b>What would have worked.</b> ${esc(q.opts.find(o=>o[1]===2)[0])}. ${esc(q.because)}</p>`}</div><button type="button" class="big">Play on</button>`;
  const nx=out.querySelector('.big');nx.onclick=()=>{save(p=>{my(p).res[n]=ok?1:0});ask1()};nx.focus({preventScroll:true});reach(nx,out)})()}
const pips=(r,n)=>`<span class="t-pips" role="img" aria-label="${r.res.filter(Boolean).length} right so far">${r.ids.map((_,i)=>`<i class="${i<r.res.length&&r.res[i]!==null?(r.res[i]?'y':'n'):i===n?'now':i<r.res.length?'set':''}"></i>`).join('')}</span>`;
function ask1(){const run1=my(load()),n=run1.res.length,q0=QS[N].find(x=>x.id===run1.ids[n]),due=run1.res.indexOf(null);if(!q0)return intro();
 if(due>=0&&!q0.later)return match(due);const q=q0.review?review(q0,run1):q0;
 const tap=q.type==='tap',zone=q.type==='zone',sc=q.board,st0=sc&&(q.watch?run(sc,q.watch).pop():start(sc));
 page(`<div class="sheet"><div class="t-top"><span>${team(run1.ids)?team(run1.ids)+', ':''}${n+1} of 10</span>${pips(run1,n)}</div>
 <div class="t-q${sc||q.nums||q.squad||q.side?'':' solo'}"><h2>${esc(q.q)}</h2>${sc?`<div class="t-bd"><div></div><p class="t-key">${esc(sc.key||'You are green, and you attack this way →')}</p>${q.watch?'<p class="t-say" aria-live="polite"></p>':''}</div>`:q.nums?`<div class="t-bd">${table(q)}</div>`:q.squad?`<div class="t-bd"><table class="t-nums t-squad"><tbody>${q.squad.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`:q.side?`<div class="t-bd">${q.side}</div>`:''}<div class="t-a"><div class="t-ch"></div><div class="t-out" aria-live="polite"></div></div></div>${n&&q.note?`<details class="t-notes"><summary>Your notes so far</summary>${notes(run1.ids.slice(0,n))}</details>`:''}</div>`,'h2');
 const box=TL().querySelector('.t-ch'),out=TL().querySelector('.t-out');let b=null,over=false;
 if(sc){b=board1=new Board(TL().querySelector('.t-bd').firstElementChild,sc,{max:innerWidth<=760?innerHeight*.42:470})}
 const finish=(ok,why,best)=>{over=true;TL().querySelector('.t-again')?.remove();save(p=>{my(p).res.push(ok?1:0);p['seen'+N]=[...new Set([...seenOf(p),q.id])]});
  const pip=TL().querySelectorAll('.t-pips i')[n];pip.className=ok?'y':'n';
  out.innerHTML=`<div class="t-why${ok?'':' n'}"><b>${ok?'Yes.':'Not this time.'}</b><p>${esc(why)}</p>${best?`<p>${best}</p>`:''}${q.note?`<p class="t-note"><b>In your notes</b>${esc(noteOf(q,my(load()))[1])}</p>`:''}</div><button type="button" class="big">${n===9?'See how you did':'Next'}</button>`;
  const nx=out.querySelector('.big');nx.onclick=()=>n===9?result():ask1();nx.focus({preventScroll:true});
  reach(nx,out)};
 const play=(st,list,say)=>{const go=b;setTimeout(()=>{if(board1===go){go.clear();go.play(run(null,list,st).slice(1),t=>{if(say)TL().querySelector('.t-say').textContent=t})}},reduce?0:900)};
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
  on(box,k=>{if(over)return;if(LV().cases)save(p=>{(my(p).picks??={})[parseInt(q.id)]=+k});
   if(q.later){over=true;save(p=>{my(p).res.push(null);p['seen'+N]=[...new Set([...seenOf(p),q.id])]});box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('kept',e.dataset.b===k)});TL().querySelectorAll('.t-pips i')[n].className='set';
    out.innerHTML=`<p class="t-lock">${['That’s one. Two to go.','That’s two. One to go.','That’s your team talk. Now you’ll see if it was a good one.'][n-4]}</p><button type="button" class="big">${n===6?'Kick off':'Next'}</button>`;const nx=out.querySelector('.big');nx.onclick=ask1;nx.focus({preventScroll:true});reach(nx,out);return}
   const x=q.opts[k],ok=x[1]===2,bi=q.opts.findIndex(o=>o[1]===2);box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('right',+e.dataset.b===bi);e.classList.toggle('wrong',!ok&&e.dataset.b===k)});finish(ok,x[2],ok?'':'<b>The better answer.</b> '+esc((q.board&&q.opts[bi][3]||q.review?q.opts[bi][0].replace(/\.?$/,'. '):'')+q.opts[bi][2]));if(sc&&x[3])play(st0,x[3],true)})}};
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
'the-game-model':'The one idea behind everything a team does.','positional-play':'Players who keep their places, so the others have to spread out.','relational-play':'Players who go to the ball, and play off each other.','the-high-press':'What it wins you, and the room it leaves behind.','control-without-the-ball':'Deciding where the other side can’t go.','system-against-system':'Laying one shape over the other, to find who is left over.','shots-and-xg':'What the chances were worth, and what that can’t tell you.','choosing-the-right-number':'Asking the question first, then finding the number that answers it.','how-tactics-evolved':'What problem an idea was meant to solve.',
'build-around-your-players':'First the players, then the shape.','scout-the-opponent':'One strength, one weakness, and one pattern.','the-plan-and-plan-b':'Three instructions that fit these opponents.','change-the-match':'The smallest change that helps, and what it costs.','review-it-honestly':'Judging the decision apart from the score.'};
function result(){const r=my(load()),got=r.res.filter(Boolean).length,miss=r.ids.filter((_,i)=>!r.res[i]),first=!load().badges?.[N];
 if(got<PASS){const more=QS[N].some(q=>!seenOf(load()).includes(q.id));
  page(`<div class="sheet t-back"><h1>${num2[got]} out of ten</h1><p class="sub" style="border:0;padding:0;margin-bottom:26px">${got>=6?`Close. You need eight for the badge.`:'You need eight for the badge, and there is no hurry.'} ${LV().cases?(more?'The next team is a different one.':'You have now seen both teams, so you’ll meet one of them again.'):more?'The next ten are all new.':'You have now seen all twenty, so some will come round again.'}</p><h2>Worth another look first</h2>${reread(miss)}<button type="button" class="big">${LV().cases?(more?'Try a different team':'Try again'):more?'Try ten new ones':'Try again'}</button></div>`);
  TL().querySelector('.big').onclick=begin;return}
 if(first)save(p=>{p.badges={...(p.badges||{}),[N]:Date.now()}});won(true,got,miss);shelfBadges()}
const after=m=>`<p class="t-after">It finished ${m.g.join('–')}, with chances of ${m.you.toFixed(2)} to ${m.them.toFixed(2)}. ${m.res<0?'You lost, and you know why. That’s what the badge is for.':m.res>0?'You won, and you know why. The second part is the harder one.':'A draw, and you know why.'}</p>`;
function won(earn,got,miss){
 page(`<div class="won"><div></div><div><small>${num2[got]} out of ten. Badge earned.</small><h1>${BN()}</h1><p class="say2">${esc(Badges.SAY[N-1])}</p><p class="can"><b>You can now</b> ${LV().can}</p><button type="button">See it again</button></div></div>
 <div class="sheet">${LV().cases?`<div class="t-notes t-full"><h2>Your notes on ${team(my(load()).ids)}</h2>${notes(my(load()).ids)}${N===5?after(game(my(load()))):''}</div>`:''}<div class="t-two"><div><h2>What it opens: ${Badges.OPENS[N-1]}</h2><p>${LV().opens} It isn’t ready yet, and it will open here when it is.</p></div>${LV().next?`<div><h2>What’s next</h2><p>${LV().next}, and the ${Badges.NAME[N]} badge.${FIRST[N+1]?'':' It isn’t ready yet.'}</p>${FIRST[N+1]?`<p><a class="big" href="#${FIRST[N+1]}">Go to Level ${N+1}</a></p>`:''}</div>`:`<div><h2>That was the last level</h2><p>Here is your plan, the way you finished the match. Open it in Build your tactics, change what you like, and try it on anybody you want.</p><p><a class="big" href="${BUILD}${game(my(load())).code}">Take your plan with you</a></p></div>`}</div>${miss.length?`<div class="t-back" style="margin-top:34px"><h2>The ${miss.length===1?'one':'two'} you missed</h2>${reread(miss)}</div>`:''}</div>`);
 const h=TL().querySelector('.won').firstElementChild,go=()=>{pin(h,N-1,{earn:true,move:true});wake()};go();TL().querySelector('.won button').onclick=go}

/* the lesson picker: the challenge card, all five badges, and which lessons have been read */
function shelfBadges(){const p=load(),b=p.badges||{};
 document.querySelectorAll('.chal').forEach(c=>{const n=+c.dataset.lv,t=p['t'+n],L=LEVELS[n],name=Badges.NAME[n-1];pin(c.querySelector('[data-pin]'),n-1,{small:true,off:!b[n]});
 c.querySelector('h3').textContent=b[n]?name+', earned':`The Level ${n} challenge`;c.querySelector('p').textContent=b[n]?'You can '+L.can:L.cases?`${L.card} Get eight right and the ${name} badge is yours.`:`Ten new moments. Get eight right and the ${name} badge is yours.`;c.querySelector('.go2').textContent=b[n]?'See the challenge':t&&t.res.length&&t.res.length<10?'Carry on':'Take the challenge'});
 document.querySelector('.mine ul').innerHTML=Badges.NAME.map((n,k)=>`<li><div></div>${n}<small>${b[k+1]?'Earned':'Level '+(k+1)}</small></li>`).join('');document.querySelectorAll('.mine li>div').forEach((h,k)=>pin(h,k,{small:true,off:!b[k+1]}));
 document.querySelectorAll('.pick a[href]').forEach(a=>a.classList.toggle('done',!!(p.done||{})[a.hash.slice(1)]))}
/* a lesson counts as read once the reader reaches its end */
const ends=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&scrollY>400){const k=e.target.closest('main').dataset.k;save(p=>{p.done={...(p.done||{}),[k]:1}});ends.unobserve(e.target)}}));
document.querySelectorAll('main[data-k] .next').forEach(e=>ends.observe(e));
return k=>{const m=k.match(/^level-(\d)-challenge$/);if(board1){board1.stop();board1=null}if(m){N=+m[1];page.used=false;intro()}else if(!k)shelfBadges()};
})();
