
/* on the website every lesson is its own page */
const here=document.querySelector('main').dataset.k,saved0=()=>{try{return JSON.parse(localStorage.getItem('pt-learn'))||{}}catch{return{}}};
/* one clear next step: the first lesson not read yet, or the challenge that closes the level */
const nextUp=()=>{const p=saved0(),done=p.done||{},won=p.badges||{},now=document.querySelector('.now');if(!now)return;let to=null;
 for(const[n,ks]of Object.entries(PAGE.LEVELS)){if(won[n])continue;const k=ks.find(k=>!done[k]);to=k?[`/course/${k}/`,TITLES[k][0]]:[`/course/level-${n}-challenge/`,`The Level ${n} challenge`];break}
 const begun=Object.keys(done).length||Object.keys(won).length;now.hidden=!to;if(to){now.href=to[0];now.firstElementChild.textContent=begun?'Carry on':'Start here';now.lastElementChild.textContent=to[1]}};
if(PAGE.TITLES[here])plates(document.querySelector('main'));
nextUp();openPage(here);
/* the pages the badges open have their own script */
if(PAGE.reward)import('./course-rewards.js').then(m=>m.open(PAGE.reward,{data:PAGE.data,Board,start,run,spotFor,esc,Badges,reach}));
/* a page brought back with the Back button shows what has been read since */
addEventListener('pageshow',e=>{if(e.persisted){nextUp();openPage(here)}});
/* the site's own light and dark button */
document.getElementById('themeBtn').onclick=()=>{const m=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=m;try{localStorage.setItem('pt-theme',m)}catch{}};
/* the glossary's search box */
{const f=document.getElementById('find');if(f)f.oninput=()=>{const q=f.value.trim().toLowerCase();let n=0;document.querySelectorAll('.list dl>div').forEach(d=>{d.hidden=!!q&&!d.textContent.toLowerCase().includes(q);n+=!d.hidden});document.getElementById('none').hidden=n>0}}
fieldArt(document.querySelector('.lx-bg'),2);
