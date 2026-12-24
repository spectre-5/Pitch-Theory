"""Writes the course into the website: a page for each lesson and challenge, the course home, the glossary and the sources, with
css/course.css, js/course.js and js/course-links.js. The words, drawings and boards come from the other files in this folder (see build.py).
Run: npm run course, then npm run pages. The header, phone tab bar and footer are cut from template.html, so they always match the site."""
import html as H,json,re,shutil,sys
sys.dont_write_bytecode=True
import build as B
from pathlib import Path
here=Path(__file__).parent; root=here.parents[1]; out=root/'course'
R=lambda f:(here/f).read_text()
SITE=re.search(r"SITE = '([^']+)'",(root/'js/util.js').read_text())[1]
def swap(s,*pairs):
    """replace text that must be there exactly once, so a change in the shared files can't be missed"""
    for a,b in pairs:
        assert s.count(a)==1,f'{s.count(a)} of: {a[:80]}'
        s=s.replace(a,b)
    return s
url=lambda k:f'/course/{k}/' if k else '/course/'
links=lambda s:re.sub(r'href="#([a-z0-9-]+)"',lambda m:f'href="{url("" if m[1]=="lessons" else m[1])}"',s)
strip=lambda s:H.unescape(re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',re.sub(r'<svg.*?</svg>',' ',s,flags=re.S)))).strip()

# ---------- the site around it
T=(root/'template.html').read_text()
part=lambda a,b:T[T.index(a):T.index(b,T.index(a))+len(b)]
top=(part('<header class="top">','</header>')+part('<nav class="tabbar"','</nav>')).replace('data-nav="course"','data-nav="course" aria-current="page"')
foot=part('<footer>','</footer>')

# ---------- links between the course and the rest of the site
data=json.loads((root/'data/site.json').read_text()); ART={k:v['name'] for k,v in json.loads((root/'data/articles.json').read_text())['C'].items()}
READ={'pitch-map':['half-spaces','positional-play'],'centre-and-half-spaces':['half-spaces'],'positions-and-roles':['inverted-full-back'],'why-the-shape-keeps-changing':['build-up-shapes'],'the-four-moments':['counter-pressing'],
 'make-the-pitch-big':['positional-play'],'help-the-player-on-the-ball':['positional-play'],'press-delay-cover':['pressing-traps'],'compact-and-balanced':['low-block'],'offside-as-a-weapon':['high-line'],'more-better-placed-or-better':['overload-to-isolate','false-nine'],'two-against-one':['overload-to-isolate'],'third-man':['third-man'],'what-formations-give-and-cost':['back-three'],
 'the-spare-player':['build-up-shapes'],'through-around-or-over':['build-up-shapes'],'between-the-lines':['half-spaces','false-nine'],'overload-and-switch':['overload-to-isolate'],'breaking-a-low-block':['low-block'],'high-mid-or-low':['low-block','high-line'],'triggers-and-traps':['pressing-traps'],'man-or-zone':['man-oriented-pressing'],'counter-press-or-drop':['counter-pressing'],'rest-defence':['rest-defence'],'the-counter-attack':['low-block'],'attacking-set-plays':['set-pieces'],'defending-set-plays':['set-pieces'],
 'the-game-model':['counter-pressing'],'positional-play':['positional-play','half-spaces'],'the-high-press':['high-line','pressing-traps'],'control-without-the-ball':['low-block'],'system-against-system':['back-three'],'how-tactics-evolved':['total-football','false-nine']}
LINKS={}; MORE={}
for k in B.ORDER:
    text=strip(' '.join(B.N[k])); who=[(m['id'],m['name']) for m in data['M'] if m['name'].removeprefix('Sir ') in text]
    for a in READ.get(k,[]): assert a in ART,a
    for key in ['c-'+a for a in READ.get(k,[])]+['m-'+i for i,_ in who]: LINKS.setdefault(key,[]).append([k,B.INFO[k][0]])
    MORE[k]=[(f'/tactics/{a}/',ART[a]) for a in READ.get(k,[])]+[(f'/managers/{i}/',n) for i,n in who]
(root/'js/course-links.js').write_text('/* Written by content/course/build_site.py: which lessons go with a manager (m-…) or an article (c-…). */\nexport const LINKS = '+json.dumps(LINKS,ensure_ascii=False,separators=(',',':'))+';\n')

# ---------- one page
def page(k,title,desc,body,data=None,start=False):
    d=json.dumps(dict({'M':{},'L1':{},'QS':{},'FIRST':FIRST,'TITLES':TITLES,'ORDER':B.ORDER,'LEVELS':B.LEVELS},**(data or {})),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    a=lambda s:H.escape(s,quote=True)
    p=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{a(title)} · Pitch Theory</title>
<meta name="description" content="{a(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pitch Theory">
<meta property="og:title" content="{a(title)}">
<meta property="og:description" content="{a(desc)}">
<meta property="og:url" content="{SITE}{url(k)}">
<meta property="og:image" content="{SITE}/img/og/course.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{SITE}{url(k)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/newsreader-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/fonts.css">
<script>{THEME}</script>
<link rel="stylesheet" href="/css/course.css">
<script type="module" src="/js/course.js"></script>
</head>
<body data-at="{'start' if start else 'page'}">
<a class="skip" href="#content">Skip to content</a>
<canvas class="lx-bg" aria-hidden="true"></canvas>
{B.marks}{top}
<div class="bar"><div>{'' if k=='' else '<a href="/course/" id="back"><span>All</span>lessons</a>'}<button type="button" id="easy" role="switch" aria-checked="false">Easy read<i></i></button></div></div>
<span id="content" tabindex="-1"></span>
{body}
{foot}
<script type="application/json" id="page">{d}</script>
</body>
</html>
'''
    f=out/k/'index.html'; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(p)
# light or dark follows the device until the reader picks one, as on the rest of the site
THEME='{let t=null;try{t=localStorage.getItem("pt-theme")}catch{}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}'
FIRST={n:ks[0] for n,ks in B.LEVELS.items()}; TITLES={k:B.INFO[k][:2] for k in B.ORDER}
if out.exists(): shutil.rmtree(out)

# ---------- the lessons
BOARDS={**json.loads(R('level1.json')),**json.loads(R('level2.json')),**json.loads(R('level3.json')),**json.loads(R('level4.json')),**json.loads(R('level5.json'))}; MOVES=json.loads(R('moves.json'))
level=lambda k:next(n for n,ks in B.LEVELS.items() if k in ks)
for k in B.ORDER:
    t,sub=B.INFO[k][:2]; p=links(B.book(k,t,B.N[k],B.S[k],B.FACTS[k])).replace(' hidden>','>',1)
    if MORE[k]:
        m='<p class="more">More on the site: '+', '.join(f'<a href="{u}">{H.escape(n)}</a>' for u,n in MORE[k])+'</p>'
        p=swap(p,('<a class="next"',m+'<a class="next"')) if '<a class="next"' in p else p.replace('</main>',m+'</main>')
    used={s:BOARDS[s] for s in re.findall(r'data-s="([^"]+)"',p)}
    page(k,f'{t}: a football tactics lesson',f'{sub}{"" if sub.endswith("?") else "."} Lesson {B.ORDER.index(k)+1} of the football tactics course, with drawings and boards you can play.',p,{'L1':used,'M':MOVES if k in ('pitch-map','third-man') else {}})
# ---------- the challenges
for n in B.LEVELS:
    page(f'level-{n}-challenge',f'The Level {n} challenge',f'Ten new football situations. Get eight right and you earn the Level {n} badge.',f'<main data-k="level-{n}-challenge"><div class="test"></div></main>',{'QS':{n:B.QS[n]},**({'FINAL':B.FINAL} if n==5 else {})})
# ---------- what the badges open (js/course-rewards.js)
RW=json.loads(R('rewards.json'))
for k,n,name,what,d in [('ball-hidden',1,'Ball Hidden','Seven real goals with the ball taken out. Work out who has it from the way everybody else moves.',{'ball':RW['ball']}),
 ('repair-shop',2,'The Repair Shop','Six football teams, each with one player in the wrong place. Find the player, then move them.',{'repair':json.loads(R('repair.json'))}),
 ('tied-hands',3,'Tied Hands','Six matches against real football managers, each with a rule against you.',{'tied':RW['tied']}),
 ('mystery-manager',4,'Mystery Manager','You get the shape of a football team and nothing else. Name the manager.',{'mystery':RW['mystery'],'labs':RW['labs'],'schools':RW['schools']}),
 ('manager-37',5,'Manager No. 37','Your own page next to the thirty-six managers on the site, with your shape and your plan.',{'codes':{c:{p:g[5] for p,g in v.items()} for c,v in B.FINAL.items()}})]:
    page(k,name,what,f'<main data-k="{k}"><div class="test"><div class="sheet"><h1>{name}</h1><p>{what}</p></div></div></main>',{'reward':['ball','repair','tied','mystery','me'][n-1],'data':d})
# ---------- the course home
k0=B.ORDER[0]
home=f'''<main data-k=""><section class="pick"><h1>The course</h1><p>Learn to read a football match, one short lesson at a time. Start from nothing, or jump in anywhere.</p>
<a class="now" href="{url(k0)}"><span>Start here</span><b>{B.INFO[k0][0]}</b></a>{links(B.shelf)}{B.MINE}
<p class="also"><a href="/course/glossary/">Glossary</a> <a href="/course/sources/">Sources</a></p><p class="fine">These are lessons for fans, not a coaching qualification. The moves are examples we drew, unless a lesson names the match.</p></section></main>'''
BEST=[q for q in B.QS[1] if q['id'] in ('9a','2a','5a','4a','1b','1a','10a')] # the ones the coat's moment can play back
page('','Learn football tactics: the course',f'Learn to read a football match in {len(B.ORDER)} short lessons, with drawings, boards you can play, and a badge to earn at the end of each level.',home,{'best':BEST},start=True)
# ---------- the glossary: a term, what it means, and the lesson that teaches it
terms=json.loads(R('terms.json')); rows=''
for i,(t,d,l,*x) in sorted(terms.items(),key=lambda e:e[1][0].lower()):
    x=x[0] if x else {}; assert l in B.ORDER,(i,l)
    rows+=f'<div id="{i}"><dt>{t}</dt><dd>{d}'+(f' <span>{x["note"]}</span>' if 'note' in x else '')+(f' <span>Also called: {x["also"]}.</span>' if 'also' in x else '')+f' <a href="{url(l)}">{B.INFO[l][0]}</a></dd></div>'
page('glossary','Football tactics glossary','Football tactics words in plain English, each with the lesson that explains it.',f'<main data-k="glossary"><section class="pick list"><h1>Glossary</h1><p>{len(terms)} words in plain English, each with the lesson that explains it.</p><label>Find a word<input type="search" id="find" autocomplete="off"></label><p id="none" hidden>That word isn’t here yet.</p><dl>{rows}</dl></section></main>')
# ---------- the sources
src=json.loads(R('sources.json')); used=src['used']; S=src['list']; rows=''
for k in B.ORDER:
    li=[tuple(S[i]) for i in used.get(k,[])]
    for f in B.FACTS[k].values():
        u,n=re.search(r'<a href="([^"]+)">(.*?)</a>',f).groups(); t=re.search('<h3>(.*?)</h3>',f)[1]
        if u not in [x[1] for x in li]: li.append((f'{n}: “{t}”',u))
    if li: rows+=f'<h2><a href="{url(k)}">{B.INFO[k][0]}</a></h2><ul>'+''.join(f'<li><a href="{H.escape(u)}" target="_blank" rel="noopener">{t}</a></li>' for t,u in li)+'</ul>'
page('sources','Sources for the course','What we read to write the football tactics course, lesson by lesson.',f'<main data-k="sources"><section class="pick list"><h1>Sources</h1><p>What we read to write the lessons.</p>{rows}</section></main>')

# ---------- one script and one stylesheet for every course page
notes=R('notes.js')
notes=notes[:notes.index('/* light by default, whatever the device is set to')]
notes=swap(notes,("document.querySelector('main:not([hidden])')","document.querySelector('main')"))
chal=swap(R('challenge.js'),('href="#${k}"','href="/course/${k}/"'),('href="#${FIRST[N+1]}"','href="/course/${FIRST[N+1]}/"'),("'https://pitch-theory.spectre-dev-9.workers.dev/build-your-tactics/?t='","'/build-your-tactics/?t='"),("a.hash.slice(1)","a.pathname.split('/')[2]"),
 ("won(true,got,miss);shelfBadges()}","shelfBadges();const end=()=>won(true,got,miss);if(N!==1)return end();MO().then(m=>m.play(KIT,{questions:QS[1],right:r.ids.filter((_,i)=>r.res[i]),got},end)).catch(end)}\n/* on a preview, ?moment=1 plays the moment without the challenge */\nconst tryIt=()=>{if(location.hostname==='pitch-theory.spectre-dev-9.workers.dev'||N!==1||new URLSearchParams(location.search).get('moment')!=='1')return;save(p=>{p.badges={...p.badges,1:Date.now()}});MO().then(m=>m.play(KIT,{questions:QS[1],right:['9a'],got:8},()=>won(true,8,[])))};"),
 ("page.used=false;intro()}","page.used=false;intro();tryIt()}"),
 ("What it opens: ${Badges.OPENS[N-1]}","Something to play: ${Badges.OPENS[N-1]}"),
 ("const h=TL().querySelector('.won').firstElementChild,go=()=>{","const h=TL().querySelector('.won').firstElementChild;if(N===1){const b=TL().querySelector('.won button');b.textContent='Live it again';b.onclick=()=>MO().then(m=>{const r=my(load());m.play(KIT,{questions:QS[1],right:r?r.ids.filter((_,i)=>r.res[i]):['9a'],got},()=>won(true,got,miss))});MO().then(m=>m.hang(KIT,h));return}const go=()=>{"),
 ("It isn’t ready yet, and it will open here when it is.</p>",'</p><p><a class="big" href="/course/${OPEN[N-1]}/">Open ${Badges.OPENS[N-1]}</a></p>'),
 ("<small>${b[k+1]?'Earned':'Level '+(k+1)}</small></li>","<small>${b[k+1]?'Earned':'Level '+(k+1)}</small><a href=\"/course/${OPEN[k]}/\">${b[k+1]?'Play':'Unlocks'} ${Badges.OPENS[k].replace(' 37','\\u00a037')}</a></li>"),
 ("const PASS=8,","const MO=()=>import('./course-moment.js'),KIT={Board,start,run,esc,Badges},OPEN=['ball-hidden','repair-shop','tied-hands','mystery-manager','manager-37'],PASS=8,"),
 ("function shelfBadges(){","function shelfBadges(){const mine=document.querySelector('.mine');if(!mine)return;let g=mine.querySelector('.pegs');if(!g){g=document.createElement('div');g.className='pegs';mine.querySelector('p').after(g)}const me=load(),again=()=>MO().then(m=>m.play(KIT,{questions:PAGE.best,right:me.t1?.res.length===10?me.t1.ids.filter((_,i)=>me.t1.res[i]):['9a'],got:Math.max(8,(me.t1?.res||[]).filter(Boolean).length)},()=>shelfBadges()));MO().then(m=>m.peg(KIT,g,again)).catch(()=>{});"))
js=f'''/* Written by content/course/build_site.py from the files in content/course/. Edit those, then run npm run course.
   What a page needs (its boards or its questions) sits in the page itself, in #page. */
const PAGE=JSON.parse(document.getElementById('page').textContent),{{M,L1,QS,FINAL,FIRST,TITLES}}=PAGE;
{R("board.js")}
{R("stands.js")}
{notes}
{R("badges.js")}{chal}{R("site.js")}'''
(root/'js/course.js').write_text(js)
(root/'css/course.css').write_text('/* Written by content/course/build_site.py from notes.css, challenge.css, site.css, rewards.css and moment.css in content/course/. Edit those, then run npm run course. */\n'+R('notes.css')+R('challenge.css')+R('site.css')+R('rewards.css')+R('moment.css'))
print(f'{len(B.ORDER)} lessons, {len(B.LEVELS)} challenges, {len(terms)} glossary terms, {len(LINKS)} managers and articles linked.')
