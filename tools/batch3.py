"""Batch 3: the Legends (retired or late coaches) and two leading coaches of the women's game.
Profiles, phase shapes, step-by-step moves (SEQ), analyst views with links, season numbers and sources.
Every figure was checked against the linked sources in December 2026. Roles only on the pitch, never names.
Coordinates: 105 x 68, team in focus attacks right (low y = its left).
4-3-3:  0 GK 1 LB 2 CB 3 CB 4 RB 5 6 6 8 7 8 8 LW 9 9 10 RW
4-4-2:  0 GK 1 LB 2 CB 3 CB 4 RB 5 LM 6 CM 7 CM 8 RM 9 9 10 9
3-5-2:  0 GK 1 CB 2 CB 3 CB 4 LWB 5 8 6 6 7 8 8 RWB 9 9 10 9
4-2-3-1: 0 GK 1 LB 2 CB 3 CB 4 RB 5 6 6 6 7 10 8 LW 9 9 10 RW
3-4-2-1: 0 GK 1 CB 2 CB 3 CB 4 LWB 5 6 6 6 7 RWB 8 10 9 9 10 10
3-4-3 diamond (new family '343d'): 0 GK 1 CB 2 CB 3 CB 4 6 5 8 6 8 7 10 8 LW 9 9 10 RW"""
import json

P = 'data/site.json'
d = json.load(open(P))
OS = d['OS']
CV = 'Coaches’ Voice'

d['FAM']['343d'] = {'name': '3-4-3 (diamond)', 'lab': ['GK', 'CB', 'CB', 'CB', '6', '8', '8', '10', 'LW', '9', 'RW'],
                    'p': '5,34 20,18 18,34 20,50 32,34 44,18 44,50 56,34 68,8 72,34 68,60'}
d['SCHOOLS']['pressing']['name'] = 'Pressing'
d['SCHOOLS']['pressing']['note'] = 'Win the ball high and attack before the opponent can organise. From Sacchi’s zonal Milan to the Rangnick and Klopp tradition and the coaches it shaped.'


def ph(t, p, b, hl=(), rest=(), man=False):
    return {'t': t, 'p': p, 'b': list(b), 'hl': [list(h) for h in hl], 'rest': list(rest), 'man': man}


def stats(title, rows, note=''):
    return {'title': title, 'rows': rows, 'note': note}


NEW = []


def manager(**m):
    NEW.append(m)


# ====================================================================== LEGENDS
manager(id='michels', legend=True, name='Rinus Michels', school='positional', fam='433', form='4-3-3',
  ver='Netherlands 1974', now='Died in 2005', honours='European Cup 1971 with Ajax; La Liga 1974 with Barcelona; World Cup final 1974 and Euro 1988 with the Netherlands. Named FIFA Coach of the Century in 1999.',
  thesis='Michels built teams in which any player could fill any space, and pressed opponents as a pack.',
  idea='Total Football: players swap positions as the move develops, the team stays compact, and the ball is won back high.',
  trans='Lose the ball and hunt it at once, with the back line stepping up for offside.',
  setp='', infl='Jack Reynolds and Vic Buckingham at Ajax', rel=['cruyff', 'van-gaal', 'guardiola'],
  roles=[['Sweeper-keeper', 'Jan Jongbloed left his box to play as an extra defender behind a high line.'],
         ['Free 9', 'Cruyff started at centre-forward but dropped and drifted wherever space opened.'],
         ['Overlapping full-backs', 'Krol and Suurbier attacked like wingers, and someone always covered behind them.']],
  evo='Ajax 1965–71: four Dutch titles and the 1971 European Cup. Barcelona 1971–75 and 1976–78, with the 1974 league title. Netherlands 1974 (World Cup final) and 1988 (European champions).',
  matches=[['Ajax 2–0 Panathinaikos', 'European Cup final, June 1971', 'Rebuilt from match data in the Real move tab.'],
           ['Netherlands 2–0 Brazil', 'World Cup, July 1974', 'Total Football beating the world champions; also a Real move.'],
           ['Netherlands 1–2 West Germany', 'World Cup final, July 1974', 'Ahead after two minutes, then beaten.']],
  str='Pressing, positional freedom and a team that attacked with eight or nine players.',
  weak='It needed exceptional, intelligent players; against a disciplined side that refused to be pressed, the high line was exposed.',
  read=['Rinus Michels, Teambuilding: The Road to Success (book)', 'David Winner, Brilliant Orange (book)', 'Jonathan Wilson, Inverting the Pyramid (book)'],
  ph={
   'build': ph('The keeper and centre-backs start it. Jongbloed played like a sweeper, the centre-backs split, a full-back pushes on, and Cruyff drops from the 9 into midfield to collect.',
               '10,34 30,8 18,26 18,44 34,60 32,34 44,22 46,46 64,10 48,34 64,58', (18, 26), [[9, '9 drops into midfield'], [1, 'Full-back pushes on']]),
   'attack': ph('Anyone can turn up anywhere: full-backs overlap, midfielders run beyond the 9, and whoever leaves a position has it filled by the nearest team-mate.',
                '28,34 82,10 54,26 54,42 70,58 62,34 84,26 76,46 92,20 86,36 92,50', (82, 10), [[1, 'Full-back overlaps'], [6, '8 runs beyond the 9']], [2, 3, 5]),
   'press': ph('The hunt: three or four players chase the ball together while the back line steps up for offside, sometimes 40 metres from goal.',
               '38,34 62,12 60,28 60,40 62,56 72,34 80,22 80,46 88,14 90,34 88,54', (92, 44), [[2, 'Back line steps up'], [9, 'Hunt in packs']]),
   'block': ph('Rarely deep. When pushed back the line still holds high and squeezes, with the keeper sweeping behind it.',
               '20,34 40,14 38,28 38,40 40,54 48,34 54,22 54,46 64,16 66,34 64,52', (58, 34), [[0, 'Keeper sweeps behind']])},
  views=[['UEFA', 'Describes Michels as the architect of Total Football, whose versatile Ajax and Netherlands sides offered an antidote to defensive play in the 1970s.', 'https://www.uefa.com/uefachampionsleague/news/0230-0e94a8068d01-a93b114660e2-1000--in-profile-rinus-michels'],
         ['FIFA', 'Calls him the watchmaker behind the Clockwork Orange, and notes he had only three friendlies to prepare the Netherlands for the 1974 World Cup.', 'https://inside.fifa.com/news/the-watchmaker-behind-the-clockwork-oranje'],
         ['These Football Times', 'Links his ideas to the Dutch way of thinking about space, and recalls that his keeper played as a libero outside the area.', 'https://thesefootballtimes.co/rinus-michels/']],
  stats=stats('World Cup 1974', [['Result', 'Runners-up'], ['Record', 'W5 D1 L1'], ['Goals', '15 for, 3 against'], ['Biggest win', '4–0 v Argentina']],
              'The Netherlands scored from a penalty in the second minute of the final, then lost 2–1 to West Germany.'),
  src=[['UEFA: in profile, Rinus Michels', 'https://www.uefa.com/uefachampionsleague/news/0230-0e94a8068d01-a93b114660e2-1000--in-profile-rinus-michels'],
       ['UEFA: the greatest teams of all time, Ajax 1971–73', 'https://www.uefa.com/uefachampionsleague/news/0253-0d7ff54908f6-5927d0a16600-1000--the-greatest-teams-of-all-time-ajax-1971-73'],
       ['FIFA: the watchmaker behind the Clockwork Oranje', 'https://inside.fifa.com/news/the-watchmaker-behind-the-clockwork-oranje'],
       ['These Football Times: Rinus Michels', 'https://thesefootballtimes.co/rinus-michels/']])

manager(id='cruyff', legend=True, name='Johan Cruyff', school='positional', fam='343d', form='3-4-3 (diamond)',
  ver='Barcelona 1991–92', now='Died in 2016', honours='European Cup 1992 and four La Liga titles in a row (1991–94) with Barcelona; Cup Winners’ Cups with Ajax (1987) and Barcelona (1989). Three Ballon d’Or awards as a player.',
  thesis='Cruyff gave Barcelona an idea that outlived him: keep the ball, make the pitch big, and always have a free man.',
  idea='A 3-4-3 with a midfield diamond: more players than the opponent in midfield, wingers holding the touchlines, and passing triangles everywhere.',
  trans='Win it back quickly with the front players, while the back three hold their positions near halfway.',
  setp='', infl='Rinus Michels', rel=['michels', 'guardiola', 'van-gaal', 'arteta'],
  roles=[['The 6', 'Guardiola at the base of the diamond: the player everything passed through.'],
         ['Touchline wingers', 'They stayed wide to stretch the back four and went one against one.'],
         ['Ball-playing back three', 'Koeman stepped into midfield and played long passes; the back three often defended a huge space alone.']],
  evo='Ajax 1985–88 (Cup Winners’ Cup 1987). Barcelona 1988–96: the Dream Team, four straight titles and the club’s first European Cup. Built La Masia’s way of playing, later carried on by Guardiola.',
  matches=[['Barcelona 1–0 Sampdoria', 'European Cup final, May 1992', 'Koeman’s free kick at Wembley.'],
           ['Barcelona 5–0 Real Madrid', 'La Liga, January 1994', 'The diamond at its best.'],
           ['Barcelona 4–0 Manchester United', 'Champions League, November 1994', 'Running at a flat 4-4-2.']],
  str='Control of midfield and width at the same time.',
  weak='A back three left alone against fast counter-attacks; the 4–0 defeat by Milan in the 1994 final.',
  read=['Johan Cruyff, My Turn (book)', 'Jonathan Wilson, Inverting the Pyramid (book)'],
  ph={
   'build': ph('Three at the back with the 6 in front: the diamond gives a free man at every line. The wingers hold the touchlines to stretch the pitch.',
               '6,34 20,14 16,34 20,54 30,34 42,18 42,50 54,34 66,4 70,34 66,64', (16, 34), [[4, 'The 6 at the base of the diamond'], [8, 'Wingers on the touchline']]),
   'attack': ph('Triangles everywhere. The 10 joins the 9, the wingers go one against one, and the wide midfielders arrive late in the box.',
                '24,34 52,18 50,34 52,50 62,34 78,20 78,48 88,36 92,6 94,30 92,62', (92, 62), [[10, 'Winger one against one'], [7, '10 joins the 9']], [1, 2, 3, 4]),
   'press': ph('Lose it, win it back high: the front three and the 10 press at once, and the back three stay up near halfway.',
               '40,34 58,20 56,34 58,48 68,34 76,18 76,50 82,34 88,14 90,34 88,54', (92, 44), [[4, '6 steps up'], [9, 'Press at once']]),
   'block': ph('Without the ball the shape becomes a 4-3-3: one wide midfielder drops to make a back four.',
               '18,34 36,24 34,36 36,48 46,34 40,12 52,50 54,34 62,14 64,34 62,54', (58, 34), [[5, 'Drops to make a back four']])},
  views=[[CV, 'Explains that Cruyff relied on two systems at Barcelona, the 3-4-3 and the 4-3-3, and that it all started with how he composed his defence.', 'https://learning.coachesvoice.com/johan-cruyff-barcelona-coach-tactics-pep-guardiola/'],
         ['UEFA', 'Notes that Cruyff shunned the dominant 4-4-2 for an almost unheard-of 3-4-3, with Guardiola prowling in front of the back three.', 'https://www.uefa.com/uefachampionsleague/news/0231-0e94ebe5ab9f-dd3d40b55d6c-1000--in-profile-johan-cruyff'],
         ['Breaking the Lines', 'Analyses the diamond midfield as the team’s centre of gravity, with functional roles more important than fixed positions.', 'https://breakingthelines.com/historical/johan-cruyffs-liquid-diamond-midfield-the-engine-that-demolished-los-blancos/']],
  stats=stats('La Liga 1991–92', [['Finish', '1st'], ['Record', 'W23 D9 L6'], ['Points', '55 (two for a win)'], ['Goals', '87 for, 37 against']],
              'Barcelona also won their first European Cup that season, 1–0 against Sampdoria at Wembley.'),
  src=[['Coaches’ Voice: Johan Cruyff at Barcelona', 'https://learning.coachesvoice.com/johan-cruyff-barcelona-coach-tactics-pep-guardiola/'],
       ['UEFA: in profile, Johan Cruyff', 'https://www.uefa.com/uefachampionsleague/news/0231-0e94ebe5ab9f-dd3d40b55d6c-1000--in-profile-johan-cruyff'],
       ['Breaking the Lines: Cruyff’s liquid diamond', 'https://breakingthelines.com/historical/johan-cruyffs-liquid-diamond-midfield-the-engine-that-demolished-los-blancos/'],
       ['1991–92 FC Barcelona season (league table)', 'https://en.wikipedia.org/wiki/1991%E2%80%9392_FC_Barcelona_season']])

manager(id='sacchi', legend=True, name='Arrigo Sacchi', school='pressing', fam='442', form='4-4-2',
  ver='AC Milan 1988–89', now='Retired', honours='Serie A 1988 and European Cups in 1989 and 1990 with Milan; World Cup final 1994 with Italy.',
  thesis='Sacchi killed the sweeper: a zonal 4-4-2, a high line and a team that pressed together.',
  idea='Zonal defending and collective pressing in a compact block, no more than about 25 metres from front to back.',
  trans='Press on the ball at once; when the team needs to recover, “fake” pressing that shows intent without the full sprint.',
  setp='', infl='Valeriy Lobanovskyi’s Dynamo Kyiv and Michels’ Ajax', rel=['ancelotti', 'klopp', 'michels'],
  roles=[['Line leader', 'Baresi ran an offside line that stepped up together.'],
         ['Two screening midfielders', 'Rijkaard and Ancelotti kept the distance between the lines short.'],
         ['Attacking pair', 'Gullit and Van Basten pressed first and finished moves.']],
  evo='Rimini and Parma, then Milan 1987–91: the 1988 title and back-to-back European Cups. Italy 1991–96, reaching the 1994 World Cup final.',
  matches=[['Milan 5–0 Real Madrid', 'European Cup semi-final, April 1989', 'Pressing and compactness at their peak.'],
           ['Milan 4–0 Steaua Bucharest', 'European Cup final, May 1989', 'Gullit and Van Basten scored two each.'],
           ['Milan 1–0 Benfica', 'European Cup final, May 1990', 'Rijkaard’s goal kept the trophy.']],
  str='Compactness and pressing that suffocated opponents.',
  weak='Physically and mentally exhausting: Sacchi’s cycles were short, and he won only one league title.',
  read=['Arrigo Sacchi, Calcio totale (autobiography)', 'Jonathan Wilson, Inverting the Pyramid (book)', 'The FA Boot Room: the philosophy of Arrigo Sacchi'],
  ph={
   'build': ph('A 4-4-2 that passes forward early: the full-backs push up, the two central midfielders stay connected, and the ball goes into a striker’s feet.',
               '6,34 30,8 18,26 18,42 30,60 46,10 36,30 38,40 46,58 64,30 66,40', (18, 26), [[1, 'Full-backs push up'], [9, 'Into the striker’s feet']]),
   'attack': ph('Width from the full-backs and wide midfielders, and two strikers attacking the box.',
                '24,34 66,8 50,26 50,42 72,60 84,14 66,30 70,42 88,54 92,30 94,40', (84, 14), [[5, 'Wide midfielder crosses'], [9, 'Both strikers in the box']], [2, 3, 6]),
   'press': ph('Collective pressing in a block about 25 metres deep: the back line pushes right up and the nearest players close the ball together.',
               '34,34 52,14 50,28 50,40 52,54 66,14 64,30 64,40 66,54 78,30 78,40', (92, 44), [[2, 'Line pushed right up'], [6, 'Compact front to back']]),
   'block': ph('Zonal, compact and still high: the four defenders move as one line and step up to play opponents offside.',
               '18,34 36,16 34,29 34,40 36,52 48,16 46,30 46,40 48,52 58,30 58,40', (58, 34), [[2, 'Line steps up as one']])},
  views=[[CV, 'Describes a short, compact block with no more than 25 metres between the defensive and front lines, and zonal defending that created numbers to press the ball.', 'https://learning.coachesvoice.com/?p=37534'],
         ['UEFA', 'Ancelotti recalls that Italian teams used to focus on defending, while Sacchi’s Milan defended by attacking and pressing.', 'https://uefa.com/uefachampionsleague/news/0253-0d7ff547ca01-af062fb1225f-1000--the-greatest-teams-of-all-time-ac-milan-1988-90'],
         ['The FA Boot Room', 'Quotes Sacchi: if you are far away from your team-mates, you are not a team.', 'https://www.thefa.com/bootroom/resources/coaching/the-philosophy-of-arrigo-sacchi']],
  stats=stats('Serie A 1987–88', [['Finish', '1st, three points ahead of Napoli'], ['Record', 'W17 D11 L2'], ['Points', '45 (two for a win)'], ['Goals', '43 for, 14 against']],
              'Sacchi’s first season at Milan. They then won the European Cup in 1989 and 1990.'),
  src=[['Coaches’ Voice: Arrigo Sacchi tactics', 'https://learning.coachesvoice.com/?p=37534'],
       ['UEFA: the greatest teams of all time, AC Milan 1988–90', 'https://uefa.com/uefachampionsleague/news/0253-0d7ff547ca01-af062fb1225f-1000--the-greatest-teams-of-all-time-ac-milan-1988-90'],
       ['FIFA: Sacchi the revolutionary turns 75', 'https://inside.fifa.com/news/sacchi-the-revolutionary-turns-75'],
       ['The FA Boot Room: the philosophy of Arrigo Sacchi', 'https://www.thefa.com/bootroom/resources/coaching/the-philosophy-of-arrigo-sacchi'],
       ['1987–88 Serie A (league table)', 'https://en.wikipedia.org/wiki/1987%E2%80%9388_Serie_A']])

manager(id='ferguson', legend=True, name='Sir Alex Ferguson', school='hybrid', fam='442', form='4-4-2',
  ver='Manchester United 1998–99', now='Retired (left Manchester United in 2013)', honours='13 league titles, five FA Cups and the Champions League in 1999 and 2008 with Manchester United; the Cup Winners’ Cup with Aberdeen in 1983.',
  thesis='Ferguson built and rebuilt winning teams for 26 years, changing the tactics whenever the game changed.',
  idea='In 1998–99, a fluid 4-4-2: width and crosses, a front two who linked, and a team that never stopped attacking until the end.',
  trans='Fast and direct: the ball goes forward quickly, often to the wide players.',
  setp='', infl='Jock Stein', rel=['wenger', 'mourinho'],
  roles=[['Crossing wide midfielder', 'Beckham crossed from deep on the right.'],
         ['Inverted runner', 'Giggs ran at defenders from the left and came inside.'],
         ['Dropping striker', 'Yorke dropped off to link with Cole, who ran beyond.'],
         ['Box-to-box captain', 'Keane covered the ground and the space in front of the centre-backs.']],
  evo='Aberdeen 1978–86 (league titles and the 1983 Cup Winners’ Cup). Manchester United 1986–2013: 4-4-2 in the 1990s, 4-3-3 and 4-2-3-1 around Ronaldo and Rooney in 2007–09, and 38 trophies.',
  matches=[['Manchester United 2–1 Bayern Munich', 'Champions League final, May 1999', 'Two goals in stoppage time.'],
           ['Barcelona 3–1 Manchester United', 'Champions League final, May 2011', 'Rooney’s equaliser is a Real move.'],
           ['Arsenal 1–1 Manchester United', 'Premier League, March 2004', 'A late equaliser against the Invincibles; also a Real move.']],
  str='Wide play, late goals and constant renewal of the squad.',
  weak='The flat 4-4-2 could be outnumbered in midfield by the best European sides, which is why he moved away from it.',
  read=['Alex Ferguson with Michael Moritz, Leading (book)', 'Alex Ferguson, My Autobiography (book)'],
  ph={
   'build': ph('Quick and forward: the centre-backs find the central midfielders or go long to the strikers, and the wide players are always open.',
               '6,34 26,8 16,26 16,42 26,60 46,6 32,30 40,40 46,62 62,30 66,40', (16, 42), [[8, 'Wide man always open'], [6, 'Into midfield quickly']]),
   'attack': ph('Crosses from the right, a winger running at defenders on the left, and a front two that link: one drops off, the other runs beyond.',
                '22,34 60,10 46,26 46,42 70,58 84,14 62,30 74,40 86,60 92,32 86,40', (86, 60), [[8, 'Crosses from the right'], [10, 'Second striker drops off']], [2, 3, 6]),
   'press': ph('Not a constant high press: the strikers screen the midfield and the team presses when the ball goes wide.',
               '20,34 42,16 40,29 40,40 42,52 60,14 58,29 58,40 60,54 74,30 74,42', (92, 44), [[9, 'Strikers screen midfield']]),
   'block': ph('A solid 4-4-2 behind the ball, with a central midfielder covering the space in front of the centre-backs.',
               '8,34 20,18 19,30 19,39 21,50 34,18 32,30 32,39 35,50 48,30 50,40', (58, 34), [[6, 'Covers in front of the back four']])},
  views=[['Premier League', 'Recalls how United pipped Arsenal to the 1998–99 title by a single point, as part of the first treble by an English club.', 'https://www.premierleague.com/en/news/693623'],
         ['Yahoo Sport', 'Describes the treble side as a fluid 4-4-2, with Yorke dropping off the front and Giggs floating inside to make it closer to a 4-2-3-1.', 'https://uk.sports.yahoo.com/news/compare-manchester-united-1998-99-120053788.html'],
         ['Eurosport (Rob Smyth)', 'Retells the 1999 final in Barcelona and how Ferguson’s team, comfortable on the European stage by then, came back in stoppage time.', 'https://www.eurosport.co.uk/football/champions-league/2018-2019/manchester-united-and-the-1998-99-treble-that-night-in-barcelona_sto7286033/story.shtml']],
  stats=stats('Premier League 1998–99', [['Finish', '1st, one point ahead of Arsenal'], ['Record', 'W22 D13 L3'], ['Points', '79'], ['Goals', '80 for, 37 against']],
              'Part of the treble: United also won the FA Cup and, with two stoppage-time goals against Bayern Munich, the Champions League.'),
  src=[['Premier League: 1998–99 season review', 'https://www.premierleague.com/en/news/693623'],
       ['Yahoo Sport: Manchester United 1998–99 and Manchester City 2022–23 compared', 'https://uk.sports.yahoo.com/news/compare-manchester-united-1998-99-120053788.html'],
       ['Eurosport: that night in Barcelona', 'https://www.eurosport.co.uk/football/champions-league/2018-2019/manchester-united-and-the-1998-99-treble-that-night-in-barcelona_sto7286033/story.shtml']])

manager(id='wenger', legend=True, name='Arsène Wenger', school='hybrid', fam='442', form='4-4-2',
  ver='Arsenal 2003–04', now='Retired from coaching; FIFA’s chief of global football development', honours='Three Premier League titles (1998, 2002 and the unbeaten 2004) and seven FA Cups with Arsenal; Ligue 1 with Monaco in 1988.',
  thesis='Wenger’s Invincibles were a 4-4-2 that never stood in flat lines: fast, technical and unbeaten for a whole season.',
  idea='A staggered 4-4-2: a holding midfielder, a driving one, a striker who drops between the lines and a forward who drifts wide, with quick, direct passing.',
  trans='Counter-attacks at speed, usually through Henry and the wide midfielders.',
  setp='', infl='Max Hild, his mentor at Strasbourg', rel=['ferguson', 'arteta'],
  roles=[['Drifting forward', 'Henry started from the left and ran at defenders.'],
         ['Dropping 10', 'Bergkamp played between the lines, so the 4-4-2 had a 10 in it.'],
         ['Inside wide midfielder', 'Pires came inside from the left, with the full-back overlapping.'],
         ['Holder and driver', 'Gilberto held while Vieira carried the ball forward.']],
  evo='Monaco 1987–94 (Ligue 1 1988), Nagoya Grampus in Japan, then Arsenal 1996–2018: doubles in 1998 and 2002, the unbeaten title in 2004, a move to the Emirates and seven FA Cups. FIFA’s chief of global football development since 2019.',
  matches=[['Arsenal 2–1 Charlton', 'Premier League, February 2004', 'A 22-pass opening goal; a Real move.'],
           ['Tottenham 2–2 Arsenal', 'Premier League, April 2004', 'The draw that sealed the title; also a Real move.'],
           ['Arsenal 4–2 Liverpool', 'Premier League, April 2004', 'Came from 2–1 down with an Henry hat-trick.']],
  str='Speed, technique and a front four that interchanged.',
  weak='The later, more possession-heavy Arsenal sides were less robust without the ball.',
  read=['Arsène Wenger, My Life in Red and White (book)', 'Amy Lawrence, Invincible (book)'],
  ph={
   'build': ph('A staggered 4-4-2: one central midfielder holds, the other drives forward, and the second striker drops between the lines to give an angle a flat midfield cannot reach.',
               '6,34 30,8 16,26 16,42 30,60 46,12 32,34 44,42 48,58 66,24 56,36', (16, 26), [[10, 'Second striker drops between the lines'], [7, 'Midfielder drives forward']]),
   'attack': ph('Fast and direct once the ball goes forward: the main striker drifts left, the left midfielder comes inside, the left-back overlaps and the right midfielder runs into the box.',
                '22,34 76,6 46,26 46,42 70,60 80,26 58,34 70,44 90,50 86,14 80,36', (86, 14), [[9, 'Striker drifts left'], [8, 'Right midfielder runs into the box']], [2, 3, 6]),
   'press': ph('A mid-block press: the front two screen, and the central midfielders jump on passes into midfield.',
               '22,34 44,16 42,29 42,40 44,52 60,16 58,30 58,40 60,52 74,30 74,40', (92, 44), [[7, 'Midfielder jumps on the pass']]),
   'block': ph('Two banks of four with pace behind: quick centre-backs could defend big spaces, so the line sat at a medium height.',
               '10,34 24,18 23,30 23,39 25,50 38,18 36,30 36,39 39,50 52,30 54,40', (58, 34), [[2, 'Quick centre-backs']])},
  views=[['Premier League', 'Its season review records 26 wins and 12 draws, and a title won by 11 points at White Hart Lane.', 'https://www.premierleague.com/en/news/59016'],
         ['Breaking the Lines', 'Shows how staggering the 4-4-2 put players between the lines against teams that also played 4-4-2, and gave passing angles to beat a press.', 'https://breakingthelines.com/tactical-analysis/breaking-down-arsenals-2003-04-invincible-season/'],
         ['GOAL', 'Notes that the shape could be called a 4-2-3-1 because Bergkamp dropped into the No. 10 position between midfield and attack.', 'https://www.goal.com/en-gb/news/arsenal-invincibles-how-wengers-2003-04-gunners-went-a/1xkm3tgyvsbjj1wzrewhqz0liu']],
  stats=stats('Premier League 2003–04', [['Finish', '1st, 11 points clear'], ['Record', 'W26 D12 L0'], ['Points', '90'], ['Goals', '73 for, 26 against']],
              'The first unbeaten top-flight season in England since Preston North End in 1888–89.'),
  src=[['Premier League: 2003–04 season review', 'https://www.premierleague.com/en/news/59016'],
       ['Breaking the Lines: Arsenal’s 2003–04 invincible season', 'https://breakingthelines.com/tactical-analysis/breaking-down-arsenals-2003-04-invincible-season/'],
       ['GOAL: how Wenger’s 2003–04 Gunners went a season without defeat', 'https://www.goal.com/en-gb/news/arsenal-invincibles-how-wengers-2003-04-gunners-went-a/1xkm3tgyvsbjj1wzrewhqz0liu']])

manager(id='zagallo', legend=True, name='Mário Zagallo', school='hybrid', fam='433', form='4-3-3 (from 4-2-4)',
  ver='Brazil 1970', now='Died in 2024', honours='World Cup 1970 as coach; World Cups 1958 and 1962 as a player; World Cup 1994 as assistant coach.',
  thesis='Zagallo fitted five No. 10s into one team and made it work.',
  idea='A fluid 4-3-3 built around talent: a deep playmaker, a false 9, two creative forwards and a right-back who attacked.',
  trans='Patient in the heat: let opponents come, then break with speed and numbers.',
  setp='', infl='Vicente Feola’s 1958 Brazil', rel=['menotti'],
  roles=[['Deep playmaker', 'Gérson dictated from the left of midfield with long passes.'],
         ['False 9', 'Tostão dropped and drifted, pulling centre-backs out of position.'],
         ['Attacking right-back', 'Carlos Alberto charged into the space Jairzinho left.'],
         ['Inside forward', 'Rivelino started on the left and came inside to shoot.']],
  evo='World Cup winner as a player in 1958 and 1962. Took over Brazil months before the 1970 World Cup and won it; more defensive in 1974. Assistant to Parreira when Brazil won in 1994; head coach again for the 1998 final.',
  matches=[['Brazil 4–1 Italy', 'World Cup final, June 1970', 'Carlos Alberto’s goal is a Real move.'],
           ['Brazil 1–0 England', 'World Cup, June 1970', 'Against the holders in the heat of Guadalajara.'],
           ['Brazil 4–1 Czechoslovakia', 'World Cup, June 1970', 'Their opening game; also a Real move.']],
  str='Individual brilliance organised into a team.',
  weak='A defence that conceded seven goals in six games.',
  read=['Jonathan Wilson, Inverting the Pyramid (book)', 'Alex Bellos, Futebol: The Brazilian Way of Life (book)'],
  ph={
   'build': ph('The deep playmaker takes the ball from the centre-backs and switches play with long left-footed passes, with the 6 shuttling beside him.',
               '6,34 26,10 16,26 16,42 30,60 32,40 34,26 50,38 56,12 60,34 62,60', (34, 26), [[6, 'Playmaker dictates from deep'], [9, '9 drops to make space']]),
   'attack': ph('The false 9 drags centre-backs away; the 10 and the right winger attack the space, the left winger cuts in, and the right-back storms up the right.',
                '22,34 62,12 46,26 46,42 88,62 56,34 66,26 84,36 82,16 78,40 92,50', (84, 36), [[4, 'Right-back storms forward'], [9, 'False 9 drags defenders']], [2, 3, 5]),
   'press': ph('Little high pressing in the heat of Mexico: Brazil retreated, saved energy and let opponents come.',
               '16,34 36,16 34,29 34,40 36,52 48,32 50,22 54,44 58,12 66,34 60,58', (92, 44), [[5, 'Shape first, then go']]),
   'block': ph('A mid-to-low block where the two central midfielders protect the centre and the left winger tucks in, waiting to start the counter.',
               '8,34 20,18 18,30 18,40 20,52 30,34 32,24 36,44 40,14 52,34 44,56', (58, 34), [[8, 'Wide man tucks in']])},
  views=[[CV, 'Notes that a Brazil side featuring Zagallo won the 1958 World Cup with the same shape, and that he built the 1970 team’s legend as head coach.', 'https://learning.coachesvoice.com/?p=52149'],
         ['These Football Times', 'Explains how centre-backs following Tostão’s runs created space for Pelé or Jairzinho, with Jairzinho cutting in from the right.', 'https://thesefootballtimes.co/2018/06/17/brazil-1970-and-the-most-beautiful-football-in-history/'],
         ['ESPN (Tim Vickery)', 'Describes the 1970 squad as pioneers of physical preparation, with Parreira on the staff.', 'https://global.espn.com/football/story/_/id/37582937/brazil-1970-world-cup-squad-were-pioneers-physical-preparation']],
  stats=stats('World Cup 1970', [['Result', 'Winners'], ['Record', 'W6 D0 L0'], ['Goals', '19 for, 7 against'], ['Final', '4–1 v Italy']],
              'Brazil’s third World Cup, which let them keep the Jules Rimet trophy.'),
  src=[['Coaches’ Voice: Mário Zagallo', 'https://learning.coachesvoice.com/?p=52149'],
       ['These Football Times: Brazil, 1970 and the most beautiful football in history', 'https://thesefootballtimes.co/2018/06/17/brazil-1970-and-the-most-beautiful-football-in-history/'],
       ['ESPN: Brazil’s 1970 squad were pioneers of physical preparation', 'https://global.espn.com/football/story/_/id/37582937/brazil-1970-world-cup-squad-were-pioneers-physical-preparation']])

manager(id='menotti', legend=True, name='César Luis Menotti', school='positional', fam='433', form='4-3-3',
  ver='Argentina 1978', now='Died in 2024', honours='World Cup 1978 and World Youth Championship 1979 with Argentina; Copa del Rey 1983 with Barcelona.',
  thesis='Menotti believed a team is above all an idea, and that Argentina should win by playing.',
  idea='Possession and short passing in a 4-3-3, with full-backs giving width and a forward arriving from deep.',
  trans='Press in midfield to win the ball where short passing can start again.',
  setp='', infl='La Nuestra, Argentina’s traditional style of skill and flair', rel=['bilardo', 'guardiola'],
  roles=[['Anchor', 'Gallego held the middle so others could play.'],
         ['Link midfielder', 'Ardiles connected defence and attack with short passes.'],
         ['Arriving forward', 'Kempes ran from deep into the box and was the tournament’s top scorer.']],
  evo='Huracán, champions in 1973. Argentina 1974–83: the 1978 World Cup, the 1979 youth title with Maradona. Then Barcelona, Boca Juniors, Atlético Madrid and others. Director of Argentina’s national teams from 2019 until his death in 2024.',
  matches=[['Argentina 3–1 Netherlands', 'World Cup final, June 1978', 'After extra time in Buenos Aires.'],
           ['Argentina 6–0 Peru', 'World Cup, June 1978', 'The win that took them to the final.'],
           ['Barcelona 2–1 Real Madrid', 'Copa del Rey final, June 1983', 'With Maradona; rebuilt in the Real move tab.']],
  str='Technical, attacking football with a clear identity.',
  weak='Critics said his idealism left his teams open; his successor Bilardo built the opposite.',
  read=['Jonathan Wilson, Angels with Dirty Faces (book)', 'Jonathan Wilson, Inverting the Pyramid (book)'],
  ph={
   'build': ph('Short passing from the back, with the 6 as the anchor and an 8 as the link; the full-backs give width and a centre-back steps into midfield.',
               '6,34 30,8 18,28 18,42 30,60 32,34 44,26 50,44 64,10 70,34 64,58', (18, 28), [[2, 'Centre-back steps in'], [5, '6 anchors']]),
   'attack': ph('Possession and patience, then speed: a forward arrives from deep into the box, the wingers stretch and the 9 works the centre-backs.',
                '24,34 70,8 50,26 50,42 72,60 62,34 76,26 86,44 90,14 92,34 88,58', (76, 26), [[7, 'Forward arrives from deep'], [8, 'Winger stretches']], [2, 3, 5]),
   'press': ph('Pressing in midfield rather than at the front, to win the ball where short passing can start again.',
               '26,34 48,14 46,28 46,40 48,54 58,34 64,22 64,46 72,14 76,34 72,56', (92, 44), [[6, 'Pressing in midfield']]),
   'block': ph('A compact 4-3-3 that keeps the ball in front, with the wingers dropping to help the full-backs.',
               '10,34 24,16 22,29 22,40 24,52 34,34 38,22 38,46 46,12 54,34 46,56', (58, 34), [[8, 'Wingers help the full-backs']])},
  views=[['FIFA', 'Its tribute says Menotti was widely admired for the way his teams played, and that many coaches have followed his vision of the game.', 'https://inside.fifa.com/about-fifa/organisation/news/a-tribute-to-cesar-luis-menotti-1938-2024'],
         ['These Football Times', 'Quotes his central idea, that a team above all is an idea, and describes his blend of philosophy and artistry.', 'https://thesefootballtimes.co/cesar-luis-menotti-and-the-style-that-galvanised-argentina/'],
         ['Buenos Aires Herald', 'Describes the move from Menotti’s idealism to Bilardo’s pragmatism as a tectonic, controversial shift for Argentina.', 'https://buenosairesherald.com/politics/40-years-from-mexico-1986-maradonas-greatest-hour-and-how-it-nearly-never-happened']],
  stats=stats('World Cup 1978', [['Result', 'Winners'], ['Record', 'W5 D1 L1'], ['Goals', '15 for, 4 against'], ['Final', '3–1 v Netherlands (after extra time)']],
              'Mario Kempes was the tournament’s top scorer with six goals.'),
  src=[['FIFA: a tribute to César Luis Menotti, 1938–2024', 'https://inside.fifa.com/about-fifa/organisation/news/a-tribute-to-cesar-luis-menotti-1938-2024'],
       ['These Football Times: Menotti and the style that galvanised Argentina', 'https://thesefootballtimes.co/cesar-luis-menotti-and-the-style-that-galvanised-argentina/'],
       ['Buenos Aires Herald: 40 years on from Mexico 1986', 'https://buenosairesherald.com/politics/40-years-from-mexico-1986-maradonas-greatest-hour-and-how-it-nearly-never-happened']])

manager(id='bilardo', legend=True, name='Carlos Bilardo', school='back3', fam='352', form='3-5-2',
  ver='Argentina 1986', now='Retired', honours='World Cup 1986 and runners-up in 1990 with Argentina; Copa Libertadores 1968, 1969 and 1970 as an Estudiantes player.',
  thesis='Bilardo built a 3-5-2 so that seven players could defend and Maradona could be free.',
  idea='A sweeper behind two man-markers, wing-backs, a screening midfielder, and Maradona playing off one striker.',
  trans='Win it, find Maradona, and run beyond him.',
  setp='', infl='Osvaldo Zubeldía’s Estudiantes', rel=['menotti', 'simeone'],
  roles=[['Sweeper', 'Brown covered behind two man-markers.'],
         ['Wing-backs', 'Giusti and Olarticoechea gave width and dropped into a back five.'],
         ['Free 10', 'Maradona played off Valdano with no defensive job.'],
         ['Runner', 'Burruchaga ran beyond Maradona; he scored the winner in the final.']],
  evo='Estudiantes as a player and coach. Argentina 1983–90: the 1986 World Cup and the 1990 final. Later Sevilla (with Maradona) and director of national teams in 2008–10.',
  matches=[['Argentina 2–1 England', 'World Cup quarter-final, June 1986', 'Both Maradona goals; the second is a Real move.'],
           ['Argentina 3–2 West Germany', 'World Cup final, June 1986', 'Burruchaga’s winner from Maradona’s pass; also a Real move.'],
           ['Argentina 1–0 Brazil', 'World Cup, June 1990', 'Caniggia’s goal from Maradona’s run.']],
  str='Defensive solidity that freed the best player in the world.',
  weak='Criticised in Argentina as anti-football; without Maradona at his peak, the 1990 side scored few goals.',
  read=['Jonathan Wilson, Angels with Dirty Faces (book)', 'Carlos Bilardo, Así ganamos (book)'],
  ph={
   'build': ph('A sweeper behind two markers and a 6 screening: the ball goes quickly into the free 10 between the lines, or to the 9.',
               '6,34 18,20 12,34 18,48 40,6 42,24 30,34 42,44 40,62 64,30 56,38', (12, 34), [[2, 'Sweeper behind two markers'], [10, 'Into the 10 between the lines']]),
   'attack': ph('Seven to defend, three to attack: the 10 with the ball, the 9 and an 8 running beyond, the wing-backs joining when it is safe.',
                '24,34 46,22 40,34 46,46 70,8 84,26 54,34 66,44 72,60 92,40 80,32', (80, 32), [[10, '10 on the ball'], [5, 'Runner beyond him']], [1, 2, 3, 6]),
   'press': ph('No high press: a 5-3-2 waits around halfway and marks man-to-man in its own half.',
               '16,34 30,22 26,34 30,46 34,8 50,24 46,34 50,44 34,60 62,30 60,40', (92, 44), [[4, 'Wing-backs drop into a back five']]),
   'block': ph('A deep 5-3-2: the markers follow the strikers, the sweeper covers, and the 10 stays forward for the counter.',
               '6,34 16,26 12,34 16,42 20,10 30,24 28,34 30,44 20,58 48,32 56,38', (58, 34), [[2, 'Sweeper covers'], [10, '10 stays forward']])},
  views=[['FourFourTwo', 'Describes a revolutionary 3-5-2 with a sweeper in front of two central markers and five across midfield, later copied around the world.', 'https://www.fourfourtwo.com/features/el-capitan-gamble-won-1986-world-cup-argentina'],
         ['Sports Illustrated (Jonathan Wilson)', 'Notes that West Germany used their own 3-5-2 in the final and had Matthäus mark Maradona, who still played a part in all three goals.', 'https://www.si.com/more-sports/2010/05/27/argentina-1986'],
         ['The Guardian (Jonathan Wilson)', 'Traces the birth of the 3-5-2 to Bilardo, who kept changing the shape before using it at the World Cup.', 'https://www.inkl.com/news/the-question-is-3-5-2-dead']],
  stats=stats('World Cup 1986', [['Result', 'Winners'], ['Record', 'W6 D1 L0'], ['Goals', '14 for, 5 against'], ['Final', '3–2 v West Germany']],
              'Bilardo first used his 3-5-2 at the tournament from the quarter-final against England.'),
  src=[['FourFourTwo: the gamble that won the 1986 World Cup for Argentina', 'https://www.fourfourtwo.com/features/el-capitan-gamble-won-1986-world-cup-argentina'],
       ['Sports Illustrated: Argentina 1986', 'https://www.si.com/more-sports/2010/05/27/argentina-1986'],
       ['The Guardian: the Question, is 3-5-2 dead?', 'https://www.inkl.com/news/the-question-is-3-5-2-dead']])

manager(id='heynckes', legend=True, name='Jupp Heynckes', school='hybrid', fam='4231', form='4-2-3-1',
  ver='Bayern Munich 2012–13', now='Retired', honours='Champions League with Real Madrid (1998) and Bayern Munich (2013); Bundesliga titles in 1989, 1990, 2013 and 2018; the first German treble in 2013.',
  thesis='Heynckes turned a gifted Bayern into a team that pressed together, and won everything in 2013.',
  idea='A balanced 4-2-3-1: a calm build-up, wingers cutting inside, and a coordinated press that pushed opponents wide.',
  trans='Counter-press around the ball, with Martínez sweeping up second balls.',
  setp='', infl='Hennes Weisweiler, his coach at Mönchengladbach', rel=['flick', 'kompany', 'ancelotti'],
  roles=[['Inverted wingers', 'Robben cut in from the right and Ribéry from the left.'],
         ['Holding pair', 'Schweinsteiger dictated; Martínez won the ball back.'],
         ['Pressing 9', 'Mandžukić curved his runs to push the ball wide.'],
         ['Space-finder', 'Müller found gaps between the lines and in the box.']],
  evo='Mönchengladbach, Bayern (1987–91), Athletic, Real Madrid (Champions League 1998), Benfica, Schalke and Leverkusen. Bayern 2011–13: the treble. Came out of retirement in 2017–18 to win another title.',
  matches=[['Bayern Munich 4–0 Barcelona', 'Champions League semi-final, April 2013', '7–0 on aggregate.'],
           ['Borussia Dortmund 1–2 Bayern Munich', 'Champions League final, May 2013', 'Two goals; both are Real moves.'],
           ['Bayern Munich 1–1 Chelsea', 'Champions League final, May 2012', 'Lost on penalties at home.']],
  str='Balance: pressing, control and individual quality.',
  weak='Before his last season his Bayern sides lost big finals; fatigue in long seasons.',
  read=['Raphael Honigstein, Das Reboot (book)', 'Spielverlagerung: Bayern Munich’s pressing in 2012–13'],
  ph={
   'build': ph('A calm 4-2-3-1: one 6 drops next to the centre-backs when needed, the other screens, and the full-backs push on to free the wingers to come inside.',
               '7,34 34,8 16,26 16,42 34,60 26,34 38,40 56,34 60,14 70,34 60,54', (16, 26), [[5, '6 drops between the centre-backs'], [1, 'Full-backs push on']]),
   'attack': ph('The right winger cuts inside onto his left foot, the left winger does the same, the 10 finds the gaps and the 9 works the centre-backs.',
                '24,34 72,8 52,26 52,42 76,62 62,30 64,42 82,40 84,20 92,34 86,52', (86, 52), [[10, 'Winger cuts inside'], [7, '10 finds the gap']], [2, 3, 5, 6]),
   'press': ph('A coordinated press: the 9 curves his run to push the ball wide, then the whole team shifts and squeezes that side.',
               '38,34 62,14 60,28 60,42 64,56 72,30 72,44 82,34 84,14 90,40 86,56', (92, 44), [[9, '9 curves his run'], [6, '6 wins it back']]),
   'block': ph('When pushed back, a compact 4-4-1-1 with a 6 winning the second balls.',
               '16,34 36,16 34,29 34,40 37,52 46,29 46,40 56,34 50,15 64,36 52,53', (58, 34), [[6, 'On the second ball']])},
  views=[['Spielverlagerung', 'Examines Bayern’s 2012–13 pressing in detail, including how Ribéry pressed while Schweinsteiger blocked the centre.', 'https://spielverlagerung.com/2013/07/08/english-bayern-munichs-pressing-201213/'],
         ['Breaking the Lines', 'Describes how Mandžukić’s angled runs forced the ball wide and shifted the whole team towards it, suffocating opponents in their own half.', 'https://breakingthelines.com/@btl/analyzing-jupp-heynckes-treble-winning-2012-13-bayern-munich-side'],
         ['FC Bayern', 'Lists the records of the season: most points, the biggest lead over second place and the fewest goals conceded.', 'https://fcbayern.com/en/news/2013/05/super-bayern-rewrite-the-history-books']],
  stats=stats('Bundesliga 2012–13', [['Finish', '1st, 25 points clear'], ['Record', 'W29 D4 L1'], ['Points', '91, a league record'], ['Goals', '98 for, 18 against']],
              'Bayern also won the Champions League and the German Cup: the first German treble.'),
  src=[['Spielverlagerung: Bayern Munich’s pressing in 2012–13', 'https://spielverlagerung.com/2013/07/08/english-bayern-munichs-pressing-201213/'],
       ['Breaking the Lines: Heynckes’ treble-winning Bayern', 'https://breakingthelines.com/@btl/analyzing-jupp-heynckes-treble-winning-2012-13-bayern-munich-side'],
       ['FC Bayern: Super Bayern rewrite the history books', 'https://fcbayern.com/en/news/2013/05/super-bayern-rewrite-the-history-books'],
       ['Bundesliga: 2012–13 season review', 'https://www.bundesliga.com/en/news/Bundesliga/0000257111.jsp']])

manager(id='van-gaal', legend=True, name='Louis van Gaal', school='positional', fam='343d', form='3-4-3 (diamond)',
  ver='Ajax 1994–95', now='Retired (last job: Netherlands, 2021–22)', honours='Champions League 1995 with Ajax; league titles in the Netherlands, Spain and Germany; FA Cup 2016 with Manchester United; World Cup semi-final 2014 with the Netherlands.',
  thesis='Van Gaal gave every player a zone and a job, and his young Ajax went a whole season unbeaten.',
  idea='Positional play with fixed zones: a back three, a 6, wingers on the touchlines, a 10 joining the 9, and quick switches of play.',
  trans='Press at once with the nearest players while the back three hold a high line.',
  setp='', infl='Rinus Michels and the Ajax tradition', rel=['cruyff', 'guardiola', 'mourinho', 'michels'],
  roles=[['Keeper as a defender', 'Van der Sar took part in the build-up like a fourth defender.'],
         ['The 6', 'Rijkaard sat in front of the back three and played vertical passes.'],
         ['Touchline wingers', 'Overmars and Finidi stayed wide and took on full-backs.'],
         ['Free 10', 'Litmanen joined the 9 to make a front four.']],
  evo='Ajax 1991–97 (Champions League 1995), Barcelona twice, AZ (2009 title), Bayern (2010 double), the Netherlands at the 2014 and 2022 World Cups, and Manchester United (FA Cup 2016). Retired after the 2022 World Cup.',
  matches=[['Ajax 1–0 AC Milan', 'Champions League final, May 1995', 'Kluivert’s late goal.'],
           ['Ajax 5–2 Bayern Munich', 'Champions League semi-final, April 1995', 'The young team at full speed.'],
           ['Netherlands 3–1 USA', 'World Cup, December 2022', 'A long passing move for the first goal; a Real move.']],
  str='Structure, coaching detail and trust in young players.',
  weak='Rigid at times; his later teams kept the ball without always creating much.',
  read=['Maarten Meijer, Louis van Gaal: The Biography (book)', 'David Winner, Brilliant Orange (book)'],
  ph={
   'build': ph('Every player has a fixed zone and a fixed job. The keeper plays as an extra defender, the 6 sits in front of the back three, and the wingers stay glued to the touchlines.',
               '8,34 20,16 16,34 20,52 30,34 42,20 42,48 54,34 66,4 70,34 66,64', (16, 34), [[0, 'Keeper as an extra defender'], [8, 'Winger on the touchline']]),
   'attack': ph('Width, then a switch: if one side is closed the ball goes quickly to the other winger, who takes on his full-back while the 10 joins the 9.',
                '26,34 52,20 50,34 52,48 62,34 76,22 76,46 88,30 92,6 94,38 92,62', (92, 6), [[8, 'Winger takes on his full-back'], [7, '10 joins the 9']], [1, 2, 3, 4]),
   'press': ph('High pressing and a high line: lose the ball and the nearest players press at once while the back three hold near halfway.',
               '40,34 58,20 56,34 58,48 68,34 76,20 76,48 82,34 88,14 90,34 88,54', (92, 44), [[4, '6 steps up'], [9, 'Press at once']]),
   'block': ph('Without the ball it becomes a 4-3-3: the right centre-back moves out to right-back and a midfielder covers the left side.',
               '18,34 34,22 34,36 36,52 46,34 40,12 52,50 54,34 62,14 64,34 62,54', (58, 34), [[3, 'Becomes a back four']])},
  views=[['Spielverlagerung', 'Its review of the 1995 final shows Litmanen leaving the 10 position to join a front four, which gave Rijkaard space for vertical passes.', 'https://spielverlagerung.com/?p=2536'],
         ['FourFourTwo', 'Describes his philosophy as a turbo-charged version of Michels’ Total Football, with tactical demands that read like an instruction manual.', 'https://www.fourfourtwo.com/features/when-ajax-ruled-world-how-louis-van-gaal-nurtured-his-glorious-mid-90s-empire'],
         ['These Football Times', 'Tells how Van Gaal, as youth co-ordinator, followed Seedorf, Davids and Reiziger closely before he became head coach.', 'https://thesefootballtimes.co/2015/01/15/the-ajax-utopia-under-louis-van-gaal/']],
  stats=stats('Eredivisie 1994–95', [['Finish', '1st, unbeaten'], ['Record', 'W27 D7 L0'], ['Points', '61 (two for a win)'], ['Goals', '106 for, 28 against']],
              'Ajax also won the Champions League unbeaten, beating Milan 1–0 in the final.'),
  src=[['Spielverlagerung: 1995 Champions League final, Ajax 1–0 Milan', 'https://spielverlagerung.com/?p=2536'],
       ['FourFourTwo: when Ajax ruled the world', 'https://www.fourfourtwo.com/features/when-ajax-ruled-world-how-louis-van-gaal-nurtured-his-glorious-mid-90s-empire'],
       ['These Football Times: the Ajax utopia under Louis van Gaal', 'https://thesefootballtimes.co/2015/01/15/the-ajax-utopia-under-louis-van-gaal/'],
       ['1994–95 AFC Ajax season (league record)', 'https://en.wikipedia.org/wiki/1994%E2%80%9395_AFC_Ajax_season']])

# ====================================================================== THE WOMEN'S GAME
manager(id='wiegman', name='Sarina Wiegman', school='hybrid', fam='433', form='4-3-3',
  ver='England 2022', now='England women’s national team (contract to 2029)', honours='Euro 2017 with the Netherlands; Euro 2022 and Euro 2025 with England; World Cup finals in 2019 and 2023.',
  thesis='Wiegman wins tournaments with clarity: a settled team, clear roles and substitutes who change games.',
  idea='A 4-3-3 (often a 4-2-3-1): build-up through a deep 6, wingers who attack full-backs, a 10 between the lines and runners into the box.',
  trans='Quick forward passes into the forwards when the ball is won; a compact 4-4-2 when it is lost.',
  setp='', infl='The Dutch coaching school', rel=['hayes'],
  roles=[['Deep 6', 'Walsh dropped beside the centre-backs to start every move.'],
         ['Direct wingers', 'Mead and Hemp attacked their full-backs one against one.'],
         ['10 between the lines', 'Kirby drifted into the gaps; Toone came on to do the same.'],
         ['Finishers from the bench', 'Russo and Toone scored decisive goals as substitutes.']],
  evo='Netherlands 2017–21: Euro 2017 and the 2019 World Cup final. England since September 2021: Euro 2022, the 2023 World Cup final, Euro 2025, with a switch to more direct play and back-three options along the way.',
  matches=[['England 4–0 Sweden', 'Women’s Euro semi-final, July 2022', 'Russo’s backheel; a Real move.'],
           ['England 2–1 Germany', 'Women’s Euro final, July 2022', 'Kelly’s extra-time winner at Wembley.'],
           ['England 2–1 Spain', 'Women’s Euro quarter-final, July 2022', 'Came from behind; also a Real move.']],
  str='Consistency, game management and a strong bench.',
  weak='Against the very best possession sides, such as Spain in the 2023 World Cup final, England could struggle to keep the ball.',
  read=['Suzanne Wrack, A Woman’s Game (book)', 'UEFA Women’s Euro technical analysis'],
  ph={
   'build': ph('The 6 drops between or beside the centre-backs, a centre-back plays long diagonals, and the full-backs and wingers form pairs on each side.',
               '6,34 30,8 16,26 16,42 32,60 24,34 42,26 50,44 64,8 70,34 64,60', (16, 26), [[5, '6 drops to start it'], [2, 'Long diagonals']]),
   'attack': ph('The wingers attack their full-backs, the 10 drifts between the lines and the 9 attacks crosses.',
                '24,34 74,10 50,26 50,42 76,58 60,34 70,24 80,42 88,8 92,36 90,58', (88, 8), [[8, 'Winger attacks her full-back'], [7, '10 between the lines']], [2, 3, 5]),
   'press': ph('A 4-4-2 press: the 10 steps up beside the 9 and the wingers jump onto the full-backs.',
               '36,34 60,14 58,28 58,40 60,54 70,34 74,22 84,36 80,10 90,30 80,58', (92, 44), [[7, '10 steps up beside the 9']]),
   'block': ph('A compact 4-4-2 mid-block, patient and disciplined, with the 10 beside the 9.',
               '14,34 34,16 32,29 32,40 34,52 44,29 44,40 58,36 46,14 62,30 46,54', (58, 34), [[7, '10 joins the 9']])},
  views=[[CV, 'Its analysis of the 4–0 semi-final against Sweden shows England in a 4-3-3 and the first goal coming from a rotation down the left.', 'https://learning.coachesvoice.com/cv/england-sweden-womens-euro-2022-semi-final-tactics/'],
         ['Sky Sports', 'Notes that Wiegman named the same starting eleven in all six games at Euro 2022, with substitutes used the same way each time.', 'https://www.skysports.com/football/news/12040/12660718/euro-2022-how-sarina-wiegmans-ruthless-european-style-has-changed-englands-fortunes'],
         ['UEFA', 'A technical observer’s analysis of Euro 2025 highlights England’s intelligent direct play and the influence of the 9, Russo.', 'https://www.uefa.com/womenseuro/news/029b-1e3429582fd9-59f981c578c6-1000--womens-euro-2025-analysis-england-s-intelligent-direct-/']],
  stats=stats('Women’s Euro 2022', [['Result', 'Winners'], ['Record', 'W6 D0 L0'], ['Goals', '22 for, 2 against'], ['Final', '2–1 v Germany (after extra time)']],
              'England’s first major tournament win; Wiegman started the same eleven in every game.'),
  src=[['Coaches’ Voice: England 4 Sweden 0, Euro 2022 analysis', 'https://learning.coachesvoice.com/cv/england-sweden-womens-euro-2022-semi-final-tactics/'],
       ['Sky Sports: how Wiegman’s style changed England’s fortunes', 'https://www.skysports.com/football/news/12040/12660718/euro-2022-how-sarina-wiegmans-ruthless-european-style-has-changed-englands-fortunes'],
       ['UEFA: Women’s Euro 2025 analysis, England’s intelligent direct play', 'https://www.uefa.com/womenseuro/news/029b-1e3429582fd9-59f981c578c6-1000--womens-euro-2025-analysis-england-s-intelligent-direct-/'],
       ['ITV: Wiegman’s contract extended to the 2029 Euros', 'https://www.itv.com/news/2026-10-19/englands-lionesses-extend-contract-with-sarina-wiegman-until-end-of-2029-euros']])

manager(id='hayes', name='Emma Hayes', school='hybrid', fam='3421', form='3-4-2-1, later 4-4-2',
  ver='Chelsea 2023–24', now='USA women’s national team', honours='Seven WSL titles and five FA Cups with Chelsea; Olympic gold with the USA in 2024.',
  thesis='Hayes won with three at the back and with four, changing shape to stay a step ahead of her rivals.',
  idea='Dominate the ball and the box: wing-backs or full-backs for width, two 10s between the lines, and strikers who attack crosses.',
  trans='A front three that presses the back line, and wing-backs that jump onto full-backs.',
  setp='', infl='Coaching in the United States before joining Chelsea', rel=['wiegman'],
  roles=[['Ball-carrying centre-backs', 'The outside centre-backs carried the ball into midfield.'],
         ['High wing-backs', 'They gave the width so the 10s could stay inside.'],
         ['Two 10s', 'Creators between the lines who arrived in the box.']],
  evo='Chelsea 2012–24: seven WSL titles, five FA Cups and the 2021 Champions League final. Started 2023–24 with a back three and moved towards a back four and a 4-4-2 late in the season. USA head coach since 2024, winning Olympic gold.',
  matches=[['Manchester United 0–6 Chelsea', 'WSL, May 2024', 'Title on goal difference in her last game; a Real move.'],
           ['Chelsea 3–0 Arsenal', 'WSL, February 2021', 'Also a Real move.'],
           ['USA 1–0 Brazil', 'Olympic final, August 2024', 'Gold in her first tournament with the USA.']],
  str='Flexibility, a ruthless streak and dominance of the box at both ends.',
  weak='Against Barcelona, Chelsea often struggled to keep the ball.',
  read=['Suzanne Wrack, A Woman’s Game (book)', 'Opta Analyst: Chelsea’s WSL titles in numbers'],
  ph={
   'build': ph('A back three with the wing-backs high and two 6s in front: the outside centre-backs carry the ball into midfield.',
               '6,34 18,14 14,34 18,54 46,6 30,28 30,40 46,62 56,22 66,34 56,46', (18, 14), [[1, 'Outside centre-back carries'], [4, 'Wing-backs high']]),
   'attack': ph('Width from the wing-backs and two 10s between the lines; the 9 runs in behind and the 10s arrive in the box.',
                '24,34 52,18 48,34 52,50 82,8 60,30 62,42 84,62 84,24 92,36 86,46', (82, 8), [[4, 'Wing-back crosses'], [8, '10 arrives in the box']], [1, 2, 3, 5]),
   'press': ph('The front three press the back line and the wing-backs jump onto the full-backs.',
               '38,34 58,20 56,34 58,48 72,10 66,30 66,42 72,58 86,24 90,34 86,44', (92, 44), [[9, 'Front three press']]),
   'block': ph('A 5-4-1 when pushed back; late in the season Hayes often switched to a 4-4-2 to add a second striker.',
               '8,34 20,24 18,34 20,44 24,8 34,28 34,40 24,60 40,14 52,34 40,54', (58, 34), [[4, 'Wing-backs make a back five']])},
  views=[['Sky Sports', 'Shows how Hayes switched systems, from a back three to a 4-4-2, as she won a fifth straight title; she says she has won with three at the back and with four.', 'https://www.skysports.com/football/story-telling/11095/13140828/how-emma-hayes-tactical-evolution-kept-chelsea-one-step-ahead-of-their-wsl-rivals'],
         ['Opta Analyst', 'Notes that Hayes kept the back three into the start of a WSL season, then moved away from it as the season went on.', 'https://theanalyst.com/articles/chelseas-wsl-title-in-numbers'],
         ['Sky Sports', 'Chelsea averaged nearly 60 per cent possession in the 2023–24 WSL.', 'https://www.skysports.com/football/story-telling/11095/13140828/how-emma-hayes-tactical-evolution-kept-chelsea-one-step-ahead-of-their-wsl-rivals']],
  stats=stats('WSL 2023–24', [['Finish', '1st on goal difference'], ['Record', 'W18 D1 L3'], ['Points', '55, level with Manchester City'], ['Goals', '71 for, 18 against']],
              'Decided on the final day by a 6–0 win at Manchester United, in Hayes’s last game in charge.'),
  src=[['Sky Sports: how Hayes’ tactical evolution kept Chelsea one step ahead', 'https://www.skysports.com/football/story-telling/11095/13140828/how-emma-hayes-tactical-evolution-kept-chelsea-one-step-ahead-of-their-wsl-rivals'],
       ['Opta Analyst: Chelsea’s WSL title in numbers', 'https://theanalyst.com/articles/chelseas-wsl-title-in-numbers'],
       ['Sky Sports: Manchester United 0–6 Chelsea report', 'https://www.skysports.com/share/13137790'],
       ['U.S. Soccer: Emma Hayes, head coach', 'https://www.ussoccer.com/coaches/emma-hayes/uswnt']])

# ---------------------------------------------------------------- write managers
ids = {m['id'] for m in d['M']}
for m in NEW:
    m.setdefault('legend', False)
    if m['id'] in ids:
        d['M'] = [m if x['id'] == m['id'] else x for x in d['M']]
    else:
        d['M'].append(m)
M = {m['id']: m for m in d['M']}


# ====================================================================== MOVES
def seq(mid, phase, side, opp, steps, **kw):
    s = {'side': side, 'opp': OS[opp], 'base': M[mid]['ph'][phase]['p'], 'steps': steps}
    s.update(kw)
    return s


def st(b, beat, cap, **kw):
    x = {'b': b, 'beat': beat, 'cap': cap}
    x.update(kw)
    return x


def press(mid, fam, c, k=(0.3, 0.4)):
    """shared pressing shapes by formation; captions per manager"""
    if fam == '433':
        S = [st(0, *c[0], spot=[8, 9, 10]), st(2, *c[1], mv='10:90,49 9:88,37', spot=[10, 9]),
             st(7, *c[2], mv='7:73,47 5:73,40', spot=[7]), st([72, 45], *c[3])]
        key = 1
    elif fam == '442':
        S = [st(0, *c[0], spot=[9, 10]), st(2, *c[1], mv='10:90,45 9:86,32', spot=[10, 9]),
             st(4, *c[2], mv='8:80,60 4:66,58', spot=[8, 4]), st([79, 61], *c[3])]
        key = 1
    elif fam == '352':
        S = [st(0, *c[0], spot=[9, 10]), st(2, *c[1], mv='10:88,45 9:84,32', spot=[10, 9]),
             st(4, *c[2], mv='8:76,60 7:70,50', spot=[8, 7]), st([76, 61], *c[3])]
        key = 1
    elif fam == '343d':
        S = [st(0, *c[0], spot=[8, 9, 10]), st(2, *c[1], mv='10:90,49 9:88,37', spot=[10, 9]),
             st(7, *c[2], mv='6:73,47 4:74,40', spot=[6]), st([72, 45], *c[3])]
        key = 1
    elif fam == '4231':
        S = [st(0, *c[0], spot=[7, 9]), st(2, *c[1], mv='7:91,44 9:86,34', spot=[7, 9]),
             st(4, *c[2], mv='10:80,60 4:64,58', spot=[10, 4]), st([79, 61], *c[3])]
        key = 1
    elif fam == '3421':
        S = [st(0, *c[0], spot=[8, 9, 10]), st(2, *c[1], mv='10:88,46 9:86,36', spot=[10, 9]),
             st(4, *c[2], mv='7:76,60 3:60,58', spot=[7, 3]), st([75, 61], *c[3])]
        key = 2
    return seq(mid, 'press', 'def', 'A_BUILD', S, key=key, k=list(k))


def block(mid, fam, c):
    if fam in ('433', '4231'):
        S = [st(5, *c[0], spot=[8, 9]), st(3, *c[1], mv='8:46,10 1:34,13', spot=[8, 1]),
             st(8, *c[2], mv='1:33,11 5:39,17', spot=[1, 5]), st([34, 11], *c[3], mv='9:60,36 7:58,26', spot=[9])]
    elif fam == '442':
        S = [st(5, *c[0], spot=[9, 10]), st(3, *c[1], mv='5:46,10 1:34,13', spot=[5, 1]),
             st(8, *c[2], mv='1:33,11 6:39,17', spot=[1, 6]), st([34, 11], *c[3], mv='9:60,36 10:58,28', spot=[9])]
    elif fam == '352':
        S = [st(5, *c[0], spot=[9, 10]), st(3, *c[1], mv='4:34,10 5:40,16', spot=[4, 5]),
             st(8, *c[2], mv='4:32,10 1:28,18', spot=[4, 1]), st([32, 10], *c[3], mv='10:58,34', spot=[10])]
    elif fam == '343d':
        S = [st(5, *c[0], spot=[8, 9]), st(3, *c[1], mv='8:46,10 5:36,12', spot=[8, 5]),
             st(8, *c[2], mv='5:33,11 4:39,18', spot=[5, 4]), st([34, 11], *c[3], mv='9:60,36 7:58,28', spot=[9])]
    elif fam == '3421':
        S = [st(5, *c[0], spot=[4, 7]), st(3, *c[1], mv='8:44,12 4:32,10', spot=[8, 4]),
             st(8, *c[2], mv='4:33,10 5:40,18', spot=[4, 5]), st([34, 10], *c[3], mv='9:58,36', spot=[9])]
    return seq(mid, 'block', 'def', 'A_MID', S, key=1)


SQ = {}
SQ['michels'] = {
 'build': seq('michels', 'build', 'att', 'D_HIGH', [
   st(0, 'Keeper as a sweeper', 'The keeper has it outside his box, playing like an extra defender. The centre-backs split wide.', spot=[0]),
   st(2, 'Centre-back steps out', 'Into the left centre-back, who steps out with the ball because nobody presses him.', mv='2:28,24', spot=[2]),
   st(9, '9 drops into midfield', 'The 9 drops into midfield. His marker follows him and leaves a hole in the back line.', mv='9:44,30', om='2:54,30', spot=[9]),
   st(7, '8 runs into the hole', 'He lays it off and an 8 runs from midfield into the space the centre-back left.', mv='7:70,36', spot=[7]),
 ], key=2),
 'attack': seq('michels', 'attack', 'att', 'D_LOW', [
   st(6, 'Rotations start', 'An 8 has it in midfield. The left-back sets off up the touchline while the left winger comes inside.', mv='1:84,8 8:86,24', spot=[1, 8]),
   st(1, 'Full-back overlaps', 'Out to the overlapping full-back, now playing as a winger.', spot=[1]),
   st(9, 'Cut back to the 9', 'He cuts it back to the 9 on the edge of the box, with the winger and an 8 arriving.', mv='9:88,30 7:90,42', spot=[9, 7]),
   st([104.6, 36], 'Shot · everyone up', 'Shot. Even the centre-backs have pushed up into the opponent’s half.'),
 ], key=1, rest=[2, 3, 5]),
 'press': press('michels', '433', [('The hunt begins', 'Their keeper has it. The front three press in a line, with the back four already near halfway.'),
                                   ('Winger curves · 9 screens', 'Pass to a centre-back. The right winger curves his run to cut out the full-back; the 9 screens the 6.'),
                                   ('Forced inside → the pack closes', 'Forced inside, where two midfielders close him together.'),
                                   ('Won high', 'Won about 30 m from goal.')]),
 'block': block('michels', '433', [('High even when pushed back', 'Pushed back, the line still holds high and the keeper sweeps behind it.'),
                                   ('Ball wide → squeeze', 'The ball goes wide and the whole team squeezes that side.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
                                   ('Won → go', 'Won, and the team goes forward together.')]),
}
SQ['cruyff'] = {
 'build': seq('cruyff', 'build', 'att', 'D_HIGH', [
   st(2, 'Three against two', 'The middle centre-back has it. Three defenders against two forwards: one is always free.', spot=[1, 3]),
   st(4, 'Into the 6', 'Into the 6 at the base of the diamond, who turns before the press arrives.', mv='4:32,30', spot=[4]),
   st(8, 'Long to the winger', 'A long pass out to the left winger, who has stayed on the touchline to stretch the back four.', mv='8:70,4', om='3:72,8', spot=[8]),
   st(7, 'Into the 10', 'He comes inside and finds the 10 between the lines.', mv='7:66,30', spot=[7]),
 ], key=1),
 'attack': seq('cruyff', 'attack', 'att', 'D_LOW', [
   st(7, 'Triangles', 'The 10 has it between the lines with triangles all around him.', spot=[7, 5, 9]),
   st(5, 'Wide midfielder arrives', 'He plays the left-sided midfielder, arriving late.', mv='5:86,24', spot=[5]),
   st(9, '9 in behind', 'A first-time pass for the 9 running in behind the centre-backs.', mv='9:96,34', spot=[9]),
   st([104.6, 32], 'Shot · back three up', 'Shot, with the back three still holding near halfway.'),
 ], key=1, rest=[1, 2, 3, 4]),
 'press': press('cruyff', '343d', [('Press at once', 'Their keeper has it. The front three and the 10 go straight away.'),
                                   ('Winger curves · 9 screens', 'Pass to a centre-back. The right winger curves to block the full-back; the 9 screens the 6.'),
                                   ('Inside → midfield closes', 'Forced inside, where the right-sided midfielder and the 6 close him.'),
                                   ('Won high', 'Won high, close to goal.')]),
 'block': block('cruyff', '343d', [('Back four from a back three', 'Without the ball a wide midfielder drops to make a back four.'),
                                   ('Ball wide → winger and midfielder', 'The ball goes wide: the left winger and the left midfielder close it.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled.'),
                                   ('Won → build again', 'Won, and Barcelona build again.')]),
}
SQ['sacchi'] = {
 'build': seq('sacchi', 'build', 'att', 'D_HIGH', [
   st(2, 'Forward first', 'The centre-back has it. Milan look forward first: the full-backs are already high.', spot=[1, 4]),
   st(6, 'Into midfield', 'Into a central midfielder, who sets it first time.', spot=[6]),
   st(9, 'Into the striker’s feet', 'Straight into a striker’s feet, back to goal.', mv='9:70,32', om='2:72,30', spot=[9]),
   st(5, 'Lay-off, wide man inside', 'He lays it off to the left midfielder, who has come inside to receive and turn.', mv='5:62,20', spot=[5]),
 ], key=2),
 'attack': seq('sacchi', 'attack', 'att', 'D_LOW', [
   st(5, 'Full-back overlaps', 'The left midfielder has it wide; the left-back overlaps.', mv='1:84,6', spot=[1]),
   st(1, 'Early cross', 'Out to the full-back, who crosses early.', spot=[1]),
   st(9, 'Two strikers attack it', 'One striker attacks the near post, the other the far post.', mv='9:98,32 10:98,42', spot=[9, 10]),
   st([104.6, 33], 'Shot · block still compact', 'Shot. The rest of the team has pushed up with the ball, still compact.'),
 ], key=2, rest=[2, 3, 6]),
 'press': press('sacchi', '442', [('Pressing as a unit', 'Their keeper has it. The whole block is compact, about 25 metres front to back.'),
                                  ('Two strikers close the centre-backs', 'Pass to a centre-back. Both strikers close the centre-backs and screen the midfield.'),
                                  ('Wide → wide midfielder and full-back', 'Out to the full-back: the right midfielder presses and the right-back steps up.'),
                                  ('Won · line stepped up', 'Won, with the back line pushed up to halfway.')]),
 'block': block('sacchi', '442', [('Zonal 4-4-2', 'Two banks of four, each player guarding a zone, not a man.'),
                                  ('Ball wide → shift as one', 'The ball goes wide and the whole block shifts together.'),
                                  ('Into the winger → doubled', 'Into their winger, doubled by the left-back and a central midfielder.'),
                                  ('Won → straight forward', 'Won, and straight forward to the strikers.')]),
}
SQ['ferguson'] = {
 'build': seq('ferguson', 'build', 'att', 'D_HIGH', [
   st(3, 'Quick, no frills', 'The right centre-back has it and moves it on quickly.', spot=[3]),
   st(7, 'Into midfield', 'Into a central midfielder, who turns.', mv='7:44,38', spot=[7]),
   st(8, 'Out to the right', 'Out to the right midfielder, with room to cross from deep.', mv='8:56,60', om='3:60,54', spot=[8]),
   st(9, 'Early cross from deep', 'An early cross from deep to the strikers running in behind.', mv='9:84,32 10:80,40', spot=[9, 10]),
 ], key=2),
 'attack': seq('ferguson', 'attack', 'att', 'D_LOW', [
   st(8, 'On the right', 'The right midfielder has it wide. Both strikers are in the box and the left winger is arriving.', spot=[8]),
   st(8, 'Whipped cross', 'He whips it in before the full-back can close him down.', mv='5:94,22', spot=[9, 10, 5]),
   st(9, 'Near post', 'A striker attacks the near post.', mv='9:98,34', spot=[9]),
   st([104.6, 35], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 6]),
 'press': press('ferguson', '442', [('Strikers screen', 'Their keeper has it. The strikers screen the midfield rather than chase.'),
                                    ('Centre-back → strikers close', 'Pass to a centre-back: the strikers close him and the 6.'),
                                    ('Wide → press', 'Out to the full-back: now the right midfielder presses and the right-back follows the winger.'),
                                    ('Won → forward fast', 'Won, and forward fast.')]),
 'block': block('ferguson', '442', [('4-4-2 behind the ball', 'A solid 4-4-2 behind the ball.'),
                                    ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
                                    ('Into the winger → doubled', 'Into their winger, doubled.'),
                                    ('Won → counter', 'Won, and the wide men break.')]),
}
SQ['wenger'] = {
 'build': seq('wenger', 'build', 'att', 'D_HIGH', [
   st(2, 'Staggered, not flat', 'The centre-back has it. One midfielder holds, one is higher, and the second striker has dropped between the lines.', spot=[6, 7, 10]),
   st(10, 'Into the dropping striker', 'Straight into the second striker’s feet in the gap between their midfield and defence.', mv='10:58,34', om='6:52,34', spot=[10]),
   st(9, 'Main striker in behind', 'He turns and slides the main striker in behind the right-back.', mv='9:84,14', om='4:80,18', spot=[9]),
   st(9, 'Runs at goal', 'He runs at goal, with both wide midfielders sprinting to support.', mv='9:92,22 5:84,30 8:86,46', spot=[9]),
 ], key=2),
 'attack': seq('wenger', 'attack', 'att', 'D_LOW', [
   st(5, 'Inside and outside', 'The left midfielder has drifted inside and the left-back overlaps outside him.', mv='1:82,6', spot=[5, 1]),
   st(9, 'Into the striker on the left', 'Into the main striker, drifting to the left side of the box.', mv='9:90,18', spot=[9]),
   st(8, 'Cut back for the far runner', 'He cuts it back across goal and the right midfielder arrives.', mv='8:96,40', spot=[8]),
   st([104.6, 38], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 6]),
 'press': press('wenger', '442', [('Mid-block', 'Their keeper has it. A mid-block: the strikers wait near halfway.'),
                                  ('Centre-back → strikers close', 'Pass to a centre-back: the strikers close and screen.'),
                                  ('Wide → jump', 'Out to the full-back: the right midfielder jumps.'),
                                  ('Won → break', 'Won, and the front four break at speed.')]),
 'block': block('wenger', '442', [('Two banks of four', 'Two banks of four at a medium height.'),
                                  ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
                                  ('Into the winger → doubled', 'Into their winger, doubled.'),
                                  ('Won → counter', 'Won, and the counter starts.')]),
}
SQ['zagallo'] = {
 'build': seq('zagallo', 'build', 'att', 'D_HIGH', [
   st(2, 'Into the deep playmaker', 'The centre-back finds the deep playmaker on the left of midfield.', spot=[6]),
   st(6, 'He turns', 'He turns with time: the 9 has dropped and taken a defender with him.', mv='9:58,30', om='2:58,28', spot=[9]),
   st(10, 'Long switch', 'A long left-footed switch to the right winger.', mv='10:70,60', om='4:72,56', spot=[10]),
   st(10, 'Run at the full-back', 'The right winger runs at his full-back, with the 10 moving up in support.', mv='10:80,56 7:76,40', spot=[10, 7]),
 ], key=2),
 'attack': seq('zagallo', 'attack', 'att', 'D_LOW', [
   st(7, 'The 10 waits', 'The 10 has it on the edge of the box. On the right the space is empty.', spot=[7]),
   st(7, 'Right-back storms forward', 'The right-back is sprinting forward into it.', mv='4:92,58', spot=[4]),
   st(4, 'Rolled into his path', 'The 10 rolls it into his path without looking.', spot=[4]),
   st([104.6, 40], 'First-time shot', 'First-time shot.'),
 ], key=1, rest=[2, 3, 5]),
 'press': press('zagallo', '433', [('Shape first', 'Their keeper has it. Brazil wait in shape and save energy.'),
                                   ('Cue → front three close', 'Pass to a centre-back: now the front three close.'),
                                   ('Inside → midfield closes', 'Forced inside, where the midfield closes him.'),
                                   ('Won → counter', 'Won, and the counter starts.')]),
 'block': block('zagallo', '433', [('Mid-to-low block', 'A mid-to-low block with the left winger tucked in.'),
                                   ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled.'),
                                   ('Won → counter', 'Won, and forward at speed.')]),
}
SQ['menotti'] = {
 'build': seq('menotti', 'build', 'att', 'D_HIGH', [
   st(2, 'Centre-back steps in', 'The left centre-back has it and steps into midfield.', mv='2:30,30', spot=[2]),
   st(5, 'Through the anchor', 'Into the 6, the anchor.', spot=[5]),
   st(6, 'The link', 'An 8 drops in and turns between the lines.', mv='6:52,26', spot=[6]),
   st(7, 'Arriving from deep', 'He plays the other 8, arriving from deep with space to run at the defence.', mv='7:66,40', spot=[7]),
 ], key=2),
 'attack': seq('menotti', 'attack', 'att', 'D_LOW', [
   st(6, 'Patient possession', 'Possession in front of a deep defence.', spot=[6]),
   st(8, 'Winger stretches', 'Out to the left winger, holding the touchline.', spot=[8]),
   st(7, 'Arrives in the box', 'Inside to the forward arriving at the edge of the box.', mv='7:90,40', spot=[7]),
   st([104.6, 40], 'Shot', 'Shot.'),
 ], key=2, rest=[2, 3, 5]),
 'press': press('menotti', '433', [('Midfield press', 'Their keeper has it. Argentina wait to press in midfield.'),
                                   ('Centre-back → close', 'Pass to a centre-back: the right winger and the 9 close.'),
                                   ('Inside → won in midfield', 'Forced inside, where two midfielders close him.'),
                                   ('Won → play again', 'Won, and short passing starts again.')]),
 'block': block('menotti', '433', [('Compact 4-3-3', 'A compact 4-3-3, ball in front.'),
                                   ('Ball wide → winger helps', 'The ball goes wide and the winger drops to help.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled.'),
                                   ('Won → keep it', 'Won, and Argentina keep the ball.')]),
}
SQ['bilardo'] = {
 'build': seq('bilardo', 'build', 'att', 'D_HIGH', [
   st(2, 'Sweeper starts it', 'The sweeper has it behind the two markers.', spot=[2]),
   st(6, 'The screen', 'Into the 6, screening in front of the defence.', spot=[6]),
   st(10, 'Into the free 10', 'Straight into the 10 between the lines, who turns.', mv='10:58,36', om='6:56,30', spot=[10]),
   st(9, 'In behind', 'He plays the 9 in behind, with an 8 running beyond.', mv='9:80,28 5:74,22', spot=[9, 5]),
 ], key=2),
 'attack': seq('bilardo', 'attack', 'att', 'D_LOW', [
   st(10, 'The 10 on the ball', 'The 10 has it; seven team-mates stay behind him.', spot=[10]),
   st(10, 'He runs at them', 'He runs at the defence and draws two players.', mv='10:88,36', om='7:84,36', spot=[10]),
   st(5, 'Through for the runner', 'A pass through for the 8 running from midfield.', mv='5:94,28', spot=[5]),
   st([104.6, 32], 'Shot', 'Shot.'),
 ], key=2, rest=[1, 2, 3, 6]),
 'press': press('bilardo', '352', [('Wait at halfway', 'Their keeper has it. The 5-3-2 waits near halfway.'),
                                   ('Strikers close', 'Pass to a centre-back: the two forwards close.'),
                                   ('Wide → wing-back and 8', 'Out wide: the wing-back and an 8 close him.'),
                                   ('Won → find the 10', 'Won, and the ball goes to the 10.')]),
 'block': block('bilardo', '352', [('Deep 5-3-2', 'A deep 5-3-2, with the 10 staying forward.'),
                                   ('Ball wide → wing-back', 'The ball goes wide: the wing-back and an 8 close it.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled by the wing-back and the outside centre-back.'),
                                   ('Won → find the 10', 'Won, and straight to the 10.')]),
}
SQ['heynckes'] = {
 'build': seq('heynckes', 'build', 'att', 'D_HIGH', [
   st(2, '6 drops in', 'A 6 drops between the centre-backs; the full-backs push on.', mv='5:18,34', spot=[5]),
   st(5, 'The switch', 'He switches play from deep.', spot=[5]),
   st(10, 'Out to the right winger', 'Out to the right winger, with the right-back overlapping.', mv='10:68,56 4:66,62', spot=[10, 4]),
   st(10, 'Cuts inside', 'The winger cuts inside onto his left foot.', mv='10:76,46', spot=[10]),
 ], key=2),
 'attack': seq('heynckes', 'attack', 'att', 'D_LOW', [
   st(10, 'Winger on the right', 'The right winger has it; the 10 is in the gap.', spot=[10, 7]),
   st(7, 'Into the 10', 'Into the 10 between the lines.', mv='7:86,38', spot=[7]),
   st(9, 'Near post', 'He finds the 9 at the near post.', mv='9:96,32', spot=[9]),
   st([104.6, 33], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': press('heynckes', '4231', [('Coordinated press', 'Their keeper has it. The 10 steps up beside the 9.'),
                                     ('9 curves · push it wide', 'Pass to a centre-back: the 9 curves his run to push the ball wide.'),
                                     ('Wide → squeeze', 'Out to the full-back: the right winger jumps and the whole team squeezes that side.'),
                                     ('Won high', 'Won high.')]),
 'block': block('heynckes', '4231', [('Compact 4-4-1-1', 'Pushed back: a compact 4-4-1-1.'),
                                     ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
                                     ('Into the winger → doubled', 'Into their winger, doubled.'),
                                     ('Won → counter', 'Won, and the wingers break.')]),
}
SQ['van-gaal'] = {
 'build': seq('van-gaal', 'build', 'att', 'D_HIGH', [
   st(0, 'Keeper as a defender', 'The keeper has it, effectively a fourth defender.', spot=[0]),
   st(2, 'Middle centre-back carries', 'The middle centre-back carries it forward.', mv='2:24,34', spot=[2]),
   st(4, 'Into the 6', 'Into the 6, who switches play.', spot=[4]),
   st(10, 'Wide to the touchline', 'Out to the right winger on the touchline.', mv='10:70,64', om='4:72,58', spot=[10]),
 ], key=2),
 'attack': seq('van-gaal', 'attack', 'att', 'D_LOW', [
   st(8, 'One against one', 'The left winger has it wide against his full-back.', spot=[8]),
   st(8, 'Beats him', 'He goes past him on the outside.', mv='8:94,10', om='3:90,14', spot=[8]),
   st(9, 'Cut-back', 'A low cut-back for the 9, with the 10 arriving.', mv='9:96,32 7:92,38', spot=[9]),
   st([104.6, 33], 'Shot', 'Shot.'),
 ], key=1, rest=[1, 2, 3, 4]),
 'press': press('van-gaal', '343d', [('Press at once', 'Their keeper has it. The front four press at once.'),
                                     ('Winger curves · 9 screens', 'Pass to a centre-back: the right winger curves and the 9 screens.'),
                                     ('Inside → midfield closes', 'Forced inside, where midfield closes.'),
                                     ('Won high', 'Won high.')]),
 'block': block('van-gaal', '343d', [('Back four from a back three', 'Without the ball the shape becomes a back four.'),
                                     ('Ball wide → close', 'The ball goes wide: the left winger and a midfielder close it.'),
                                     ('Into the winger → doubled', 'Into their winger, doubled.'),
                                     ('Won → build again', 'Won, and the build-up starts again.')]),
}
SQ['wiegman'] = {
 'build': seq('wiegman', 'build', 'att', 'D_HIGH', [
   st(5, '6 drops in', 'The 6 drops between the centre-backs and the full-backs push on.', mv='5:18,34', spot=[5]),
   st(2, 'Centre-back looks long', 'Into the left centre-back, who looks long.', spot=[2]),
   st(10, 'Long diagonal', 'A long diagonal to the right winger.', mv='10:68,60', om='4:70,56', spot=[10]),
   st(10, 'Run at the full-back', 'The winger runs at her full-back with the right-back overlapping.', mv='10:76,56 4:74,62', spot=[10, 4]),
 ], key=2),
 'attack': seq('wiegman', 'attack', 'att', 'D_LOW', [
   st(8, 'Winger against her full-back', 'The left winger has it against her full-back.', spot=[8]),
   st(8, 'Outside and across', 'She goes outside and crosses low.', mv='8:96,12', spot=[8]),
   st(9, 'Near post', 'The 9 attacks the near post.', mv='9:98,32', spot=[9]),
   st([104.6, 33], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 5]),
 'press': press('wiegman', '433', [('4-4-2 press', 'Their keeper has it. The 10 steps up beside the 9.'),
                                   ('Winger curves · 9 screens', 'Pass to a centre-back: the right winger curves to block the full-back.'),
                                   ('Inside → midfield closes', 'Forced inside, where two midfielders close her.'),
                                   ('Won high', 'Won high.')]),
 'block': block('wiegman', '433', [('Compact 4-4-2', 'A compact 4-4-2 mid-block.'),
                                   ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
                                   ('Into the winger → doubled', 'Into their winger, doubled.'),
                                   ('Won → forward quickly', 'Won, and forward quickly.')]),
}
SQ['hayes'] = {
 'build': seq('hayes', 'build', 'att', 'D_HIGH', [
   st(1, 'Outside centre-back carries', 'The left centre-back carries it into midfield.', mv='1:30,14', spot=[1]),
   st(5, 'Into the 6', 'Into a 6, who turns.', spot=[5]),
   st(8, '10 between the lines', 'Into the left 10, between their lines.', mv='8:58,24', spot=[8]),
   st(9, '9 in behind', 'A pass for the 9 running in behind.', mv='9:80,32', spot=[9]),
 ], key=2),
 'attack': seq('hayes', 'attack', 'att', 'D_LOW', [
   st(4, 'Wing-back wide', 'The left wing-back has it high and wide.', spot=[4]),
   st(4, 'Cross', 'She crosses; both 10s attack the box.', mv='8:96,26 10:94,42', spot=[8, 10]),
   st(8, 'Arrives first', 'The left 10 arrives first.', spot=[8]),
   st([104.6, 30], 'Shot', 'Shot.'),
 ], key=1, rest=[1, 2, 3, 5]),
 'press': press('hayes', '3421', [('Front three press', 'Their keeper has it. The front three press the back line.'),
                                  ('Into a centre-back → close', 'Pass to a centre-back: the right 10 and the 9 close.'),
                                  ('Wide → wing-back jumps', 'Out to the full-back: the right wing-back jumps and the outside centre-back follows.'),
                                  ('Won high', 'Won high.')]),
 'block': block('hayes', '3421', [('5-4-1', 'Pushed back: a 5-4-1.'),
                                  ('Ball wide → wing-back', 'The ball goes wide and the wing-back steps out.'),
                                  ('Into the winger → doubled', 'Into their winger, doubled.'),
                                  ('Won → forward', 'Won, and forward.')]),
}
for k, v in SQ.items():
    d['SEQ'][k] = v
# role labels where the formation template doesn't fit the team
LAB = {'bilardo': 10, 'zagallo': 7, 'wiegman': 7}
for k, i in LAB.items():
    lab = list(d['FAM'][M[k]['fam']]['lab']); lab[i] = '10'; M[k]['lab'] = lab

json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('managers:', len(d['M']), 'legends:', sum(1 for m in d['M'] if m.get('legend')), 'new moves:', len(SQ))
