"""Research pass for the last 15 managers: analyst views (with links), season numbers and sources.
Every figure here was checked against the linked sources in December 2026."""
import json

P = 'data/site.json'
d = json.load(open(P))
M = {m['id']: m for m in d['M']}
CV = 'Coaches’ Voice'
PLC = 'Premier League (Adrian Clarke)'
PLK = 'Premier League (Alex Keble)'


def stats(title, rows, note=''):
    return {'title': title, 'rows': rows, 'note': note}


R = {
 'iraola': dict(
  views=[[PLC, 'Argues Iraola’s whole approach is built on making life uncomfortable for opponents, with the pressing game at the heart of it.', 'https://www.premierleague.com/en/news/4231036'],
         ['Opta Analyst', 'Bournemouth had the lowest PPDA in the 2024–25 Premier League (9.9): no team let opponents make fewer passes before a defensive action.', 'https://theanalyst.com/articles/premier-league-one-stat-every-club-2024-25-season'],
         ['Premier League', 'Bournemouth had the most shot-ending high turnovers in 2024–25 (68), and no team scored more goals from high turnovers.', 'https://www.premierleague.com/en/news/4322446']],
  stats=stats('Premier League 2024–25', [['Finish', '9th'], ['Record', 'W15 D11 L12'], ['Points', '56 (club record)'], ['Goals', '58 for, 46 against'], ['PPDA', '9.9, the league’s most intense press']],
              'Club Premier League records for points, wins, goals scored and fewest conceded.'),
  src=[['Coaches’ Voice: Andoni Iraola tactics watch', 'https://learning.coachesvoice.com/cv/andoni-iraola-tactics-bournemouth-vallecano/'],
       ['Premier League: why teams hate playing against Bournemouth', 'https://www.premierleague.com/en/news/4231036'],
       ['Opta Analyst: one stat for every club, 2024–25', 'https://theanalyst.com/articles/premier-league-one-stat-every-club-2024-25-season'],
       ['Premier League: the final-day wrap, 2024–25', 'https://www.premierleague.com/news/4321308']]),
 'maresca': dict(
  views=[[CV, 'After seven league games of 2024–25 Chelsea had the fourth-most passes per minute of possession: quick, frequent passes to keep the ball long enough for the rotations to happen.', 'https://learning.coachesvoice.com/cv/enzo-maresca-chelsea-tactics/'],
         [PLC, 'Notes that Maresca’s Chelsea were also the league’s most direct side early in 2024–25, launching more direct attacks than anyone.', 'https://www.premierleague.com/en/news/4220753/coaching-insights-enzo-maresca'],
         [PLK, 'Describes Maresca’s approach as “pure Pep”, recognisable to anyone who knows Guardiola’s City or Arteta’s Arsenal.', 'https://www.premierleague.com/news/4032229']],
  stats=stats('Premier League 2024–25', [['Finish', '4th'], ['Record', 'W20 D9 L9'], ['Points', '69'], ['Goals', '64 for, 43 against'], ['Trophies', 'Conference League, Club World Cup']],
              'Chelsea beat PSG 3–0 in the Club World Cup final in July 2025.'),
  src=[['Coaches’ Voice: Enzo Maresca’s Chelsea tactics', 'https://learning.coachesvoice.com/cv/enzo-maresca-chelsea-tactics/'],
       ['Coaches’ Voice: Enzo Maresca tactics at Leicester, Parma and Chelsea', 'https://learning.coachesvoice.com/cv/enzo-maresca-tactics-chelsea-leicester-city-parma/'],
       ['Premier League: how Maresca’s tactics transformed Chelsea', 'https://www.premierleague.com/en/news/4220753/coaching-insights-enzo-maresca'],
       ['Sports Illustrated: Chelsea’s 2024–25 season in numbers', 'https://www.si.com/soccer/chelsea-2024-25-season-new-era-take-shape']]),
 'mourinho': dict(
  views=[['Bleacher Report', 'A season review found Real Madrid used a 4-2-3-1 in 36 of their 38 league games in 2011–12, calling it the perfect Mourinho formation.', 'https://bleacherreport.com/articles/1186518-real-madrid-tactical-review-of-the-2011-12-season-under-jose-mourinho'],
         ['Football España', 'On the title-deciding win at Camp Nou: nobody could beat Barcelona in possession, so Mourinho conceded the ball in favour of the counter-attack.', 'https://www.football-espana.net/2012/12/01/my-golden-nominee-jose-mourinho/amp']],
  stats=stats('La Liga 2011–12', [['Finish', '1st (champions)'], ['Record', 'W32 D4 L2'], ['Points', '100, the first La Liga side to reach it'], ['Goals', '121 for, 32 against'], ['Away wins', '16 (record)']],
              'The 121 goals broke the previous La Liga record of 107, also held by Real Madrid.'),
  src=[['Real Madrid: the 32nd league title', 'https://www.realmadrid.com/en-US/news/football/first-team/latest-news/real-madrid-claimed-their-32nd-liga-title-11-years-ago'],
       ['Bleacher Report: tactical review of Real Madrid’s 2011–12 season', 'https://bleacherreport.com/articles/1186518-real-madrid-tactical-review-of-the-2011-12-season-under-jose-mourinho'],
       ['Bleacher Report: Real Madrid’s “La Liga de los récords”', 'https://bleacherreport.com/articles/2885413-ronaldo-mourinho-and-real-madrids-la-liga-de-los-records-in-2011-12']]),
 'inzaghi': dict(
  views=[[CV, 'Notes Inzaghi has almost always used a 3-5-2, with Inter more fluid than his Lazio: the wide centre-back moves forward while the 8s drop or widen to take his place.', 'https://learning.coachesvoice.com/?p=73829'],
         ['Yahoo Sports', 'Describes a goal against Bologna: Bastoni, starting on the left of the back three, crossed first time for the right-sided centre-back to head in at the back post.', 'https://uk.sports.yahoo.com/news/simone-inzaghi-innovations-improbable-probable-112715935.html'],
         ['UEFA', 'In the 2025 semi-final, centre-back Acerbi drove forward and drew three Barcelona players before sliding a pass out to Mkhitaryan.', 'https://www.uefa.com/uefachampionsleague/news/0299-1db7aad3c91c-255987cfa940-1000--champions-league-performance-insights-how-inter-breached-b']],
  stats=stats('Serie A 2023–24', [['Finish', '1st (champions)'], ['Record', 'W29 D7 L2'], ['Points', '94'], ['Goals', '89 for, 22 against']],
              'Inter conceded the fewest goals and had the best goal difference (+67) in Europe’s top five leagues that season.'),
  src=[['Inter: the numbers of an extraordinary Scudetto', 'https://inter.it/en/news/analysis_scudetto_inter_record'],
       ['Coaches’ Voice: Simone Inzaghi tactics and style of play', 'https://learning.coachesvoice.com/?p=73829'],
       ['UEFA: how Inter breached Barcelona’s high line', 'https://www.uefa.com/uefachampionsleague/news/0299-1db7aad3c91c-255987cfa940-1000--champions-league-performance-insights-how-inter-breached-b'],
       ['Breaking the Lines: how Inter returned to the top under Inzaghi', 'https://breakingthelines.com/tactical-analysis/how-inter-milan-returned-to-the-top-of-italian-football-under-simone-inzaghi/']]),
 'gasperini': dict(
  views=[['UEFA', 'In the 3–0 win at Anfield, Atalanta used a high block and man-for-man marking on Liverpool’s goal kicks and build-up, forcing longer passes.', 'https://uefa.com/uefaeuropaleague/news/028c-1aa8b95a0bda-bbbf978b7f3f-1000--analysis-atalanta-s-anfield-masterclass'],
         ['UEFA', 'Called Barcelona’s 2–2 draw with Atalanta “an object lesson in man-marking and how to evade it”.', 'https://fr.uefa.com/uefachampionsleague/news/0295-1cf23f131450-a7fbf2264d6a-1000--champions-league-performance-insights-man-marking-and-ho'],
         ['Yahoo Sports', 'In the 2024 Europa League final Atalanta man-marked every Leverkusen outfield player, leaving only the goalkeeper free.', 'https://ca.sports.yahoo.com/news/atalanta-vs-bayer-leverkusen-3-234700308.html']],
  stats=stats('Serie A 2023–24', [['Finish', '4th'], ['Record', 'W21 D6 L11'], ['Points', '69'], ['Goals', '72 for, 42 against'], ['Europe', 'Europa League winners']],
              'Atalanta also reached the Coppa Italia final the same season.'),
  src=[['UEFA: how Atalanta’s high block disrupted Liverpool', 'https://uefa.com/uefaeuropaleague/news/028c-1aa8b95a0bda-bbbf978b7f3f-1000--analysis-atalanta-s-anfield-masterclass'],
       ['UEFA: man-marking and how to counter it', 'https://fr.uefa.com/uefachampionsleague/news/0295-1cf23f131450-a7fbf2264d6a-1000--champions-league-performance-insights-man-marking-and-ho'],
       ['Breaking the Lines: Gasperini’s Atalanta', 'https://breakingthelines.com/tactical-analysis/tactical-analysis-gian-piero-gasperinis-atalanta/'],
       ['FBref: Atalanta season history', 'https://fbref.com/en/squads/922493f3/history/Atalanta-Stats-and-History']]),
 'conte': dict(
  views=[[PLC, 'Chelsea faced 323 shots in 2016–17 after the switch to a 3-4-3, down from 483 the season before.', 'https://premierleague.com/news/418708'],
         ['Sky Sports', 'Called the switch to 3-4-3 during the 3–0 defeat at Arsenal the biggest turning point of the 2016–17 title race.', 'https://www.skysports.com/football/news/11095/10969725/premier-league-managers-must-learn-how-to-play-against-3-4-3'],
         ['ESPN', 'With the wing-backs pushed on, Chelsea effectively had a front five against opponents’ back fours.', 'https://africa.espn.com/football/story/_/id/37475024/antonio-conte-chelsea-dominated-premier-league-tactics-2017']],
  stats=stats('Premier League 2016–17', [['Finish', '1st (champions)'], ['Record', 'W30 D3 L5'], ['Points', '93'], ['Goals', '85 for, 33 against'], ['Winning run', '13 league games']],
              'The 30 wins were a Premier League record at the time.'),
  src=[['Premier League: 2016–17 season review', 'https://www.premierleague.com/news/693686'],
       ['Premier League: why Chelsea flourished in a 3-4-3', 'https://premierleague.com/news/418708'],
       ['Sky Sports: how to play against 3-4-3', 'https://www.skysports.com/football/news/11095/10969725/premier-league-managers-must-learn-how-to-play-against-3-4-3'],
       ['ESPN: how Conte’s Chelsea dominated', 'https://africa.espn.com/football/story/_/id/37475024/antonio-conte-chelsea-dominated-premier-league-tactics-2017']]),
 'tuchel': dict(
  views=[[CV, 'In the 2021 final Chelsea’s press was led by Havertz, Werner and Mount, and the back three became more compact whenever City threatened in the defensive third.', 'https://learning.coachesvoice.com/cv/manchester-city-0-chelsea-1-tactical-analysis/'],
         [CV, 'At PSG Tuchel demanded regular changes of shape, occasionally mid-match.', 'https://learning.coachesvoice.com/cv/thomas-tuchel-jurgen-klopp-chelsea-dortmund-psg/'],
         ['UEFA', 'Chelsea and City had both conceded only four goals on the way to the 2021 final.', 'https://www.uefa.com/uefachampionsleague/news/0269-1246e1110483-2db104b0802e-1000/']],
  stats=stats('Champions League 2020–21', [['Result', 'Winners'], ['Record', 'W9 D3 L1'], ['Goals', '23 for, 4 against'], ['Clean sheets', '9, the most in the competition'], ['Final', '1–0 v Manchester City']],
              'Tuchel took over in January 2021, after the group stage; the knockout run went through Atlético, Porto and Real Madrid.'),
  src=[['UEFA: Chelsea, 2020–21 champions', 'https://www.uefa.com/uefachampionsleague/news/0269-1232c11f0fed-748a15c77d17-1000--final-man-city-vs-chelsea/'],
       ['Chelsea FC: the 2020–21 Champions League campaign in numbers', 'https://www.chelseafc.com/en/news/article/chelsea-s-2020-21-champions-league-campaign-in-numbers'],
       ['Coaches’ Voice: Manchester City 0 Chelsea 1', 'https://learning.coachesvoice.com/cv/manchester-city-0-chelsea-1-tactical-analysis/'],
       ['Coaches’ Voice: Thomas Tuchel tactics and style of play', 'https://learning.coachesvoice.com/cv/thomas-tuchel-jurgen-klopp-chelsea-dortmund-psg/']]),
 'de-zerbi': dict(
  views=[['Sky Sports', 'Provoking the press is the hallmark: if opponents back off Brighton dominate, and if they get sucked in Brighton play through.', 'https://www.skysports.com/football/news/11095/12810847/roberto-de-zerbis-brighton-tactics-explained-provoking-the-opposition-press-by-becoming-the-possession-kings'],
         ['Sporting Life', 'Before facing Brighton in April 2023, Guardiola said De Zerbi’s side had “the best build-up in the world”.', 'https://www.sportinglife.com/football/news/why-is-roberto-de-zerbi-rated-so-highly-and-is-he-the-right-man-for-barcelona-or-liverpool/215629'],
         [PLK, 'Explains “artificial transitions”: by baiting the press, Brighton can switch gears and attack as if on the counter.', 'https://premierleague.com/news/3906870']],
  stats=stats('Premier League 2022–23', [['Finish', '6th'], ['Record', 'W18 D8 L12'], ['Points', '62'], ['Goals', '72 for, 53 against'], ['Europe', 'First qualification in club history']],
              'Club records for league finish, points, goals and wins.'),
  src=[['Brighton: a season to remember', 'https://www.brightonandhovealbion.com/news/3495902/albion-analytics-a-season-to-remember'],
       ['Sky Sports: De Zerbi’s Brighton tactics explained', 'https://www.skysports.com/football/news/11095/12810847/roberto-de-zerbis-brighton-tactics-explained-provoking-the-opposition-press-by-becoming-the-possession-kings'],
       ['Premier League: press-baiting and artificial transitions', 'https://premierleague.com/news/3906870'],
       ['SoccerTutor: De Zerbi’s bait-the-press build-up', 'https://www.soccertutor.com/blogs/inside-football-coaching/de-zerbis-tactics-bait-the-press-build-up-play']]),
 'emery': dict(
  views=[[PLC, 'Villa provoked 106 offsides in the 2023–24 Premier League; the next-highest, Tottenham, provoked 67.', 'https://www.premierleague.com/news/3860715'],
         [PLK, 'Describes Emery as a fastidious studier of opponents, famously spending dozens of hours on analysis to find the slightest flaw.', 'https://premierleague.com/news/3750635'],
         ['Premier League', 'Notes that Villa squeeze the middle of the pitch rather than pressing high, pairing a high line with more conservative pressing.', 'https://premierleague.com/news/3821023']],
  stats=stats('Premier League 2023–24', [['Finish', '4th'], ['Record', 'W20 D8 L10'], ['Points', '68'], ['Goals', '76 for, 61 against'], ['Offsides provoked', '106, the most in the league']],
              'It took Villa into the Champions League, where they reached the quarter-finals in 2024–25.'),
  src=[['Premier League: the rise of Emery and Aston Villa', 'https://www.premierleague.com/news/3860715'],
       ['Premier League: a year under Emery', 'https://premierleague.com/news/3750635'],
       ['Sky Sports: Emery on the five factors in Villa’s success', 'https://www.skysports.com/football/news/12040/13035897/unai-emery-exclusive-interview-five-factors-in-aston-villas-success-from-the-offside-trap-to-ollie-watkins-up-front'],
       ['NBC Sports: Premier League 2023–24 final table', 'https://www.nbcsports.com/soccer/premier-league-2023-24-table']]),
 'nagelsmann': dict(
  views=[['Yahoo Sports', 'Kroos drops beside the centre-backs to dictate the tempo so the left-back can push on, while Musiala and Wirtz play in the half-spaces.', 'https://ca.sports.yahoo.com/news/germany-euro-2024-preview-165700023.html'],
         ['UEFA', 'Germany’s 5–1 opening win over Scotland was built on runs beyond the back line and into the half-spaces.', 'https://uefa.com/euro2024/news/028e-1b232e6fab71-919e1be98715-1000--germany-5-1-scotland-analysis-how-the-hosts-ran-scotland-r'],
         ['UEFA technical observers', 'David Moyes singled out Wirtz and Musiala as the attacking midfielders doing the damage in Germany’s first game.', 'https://uefa.com/euro2024/news/028e-1b3f9d965e00-3ec1a6f8adb9-1000--euro-2024-group-stage-uefa-technical-observers-tactical-r']],
  stats=stats('Euro 2024', [['Result', 'Quarter-finals'], ['Record', 'W3 D1 L1'], ['Goals', '11 for, 4 against'], ['Out to', 'Spain, 1–2 after extra time']],
              'Spain went on to win the tournament.'),
  src=[['Bundesliga.com: how will Germany line up at Euro 2024?', 'https://www.bundesliga.com/en/bundesliga/news/how-will-germany-line-up-julian-nagelsmann-euro-2024-24849'],
       ['UEFA: Germany 5–1 Scotland analysis', 'https://uefa.com/euro2024/news/028e-1b232e6fab71-919e1be98715-1000--germany-5-1-scotland-analysis-how-the-hosts-ran-scotland-r'],
       ['UEFA: Germany 2–0 Denmark, how Denmark tried to contain Musiala', 'https://uefa.com/euro2024/news/028e-1b4134b933c3-0041a9bd474e-1000--germany-2-0-denmark-how-hjulmand-s-team-tried-to-contain-mu'],
       ['Squawka: Nagelsmann’s double-diamond tactics', 'https://www.squawka.com/en/?p=1441026']]),
 'kompany': dict(
  views=[[CV, 'In especially aggressive moments Kompany’s teams play as a 2-3-5, with both full-backs inverting into midfield.', 'https://learning.coachesvoice.com/cv/vincent-kompany-bayern-tactics/'],
         ['UEFA', 'Kompany on his Bayern without the ball: “It’s either full press or full retreat.”', 'https://www.uefa.com/uefachampionsleague/news/02ab-220189bca3ab-3e4f8ea9d65d-1000--champions-league-performance-insights-bayern%E2%80%99s-dual-defending-approach/'],
         ['Breaking the Lines', 'Kompany’s teams try to win the ball back as high as possible with an aggressive, high-risk press.', 'https://breakingthelines.com/tactical-analysis/analyzing-bayern-munichs-start-to-the-vincent-kompany-era/']],
  stats=stats('Bundesliga 2024–25', [['Finish', '1st (champions)'], ['Record', 'W25 D7 L2'], ['Points', '82'], ['Goals', '99 for, 32 against']],
              'The best attack and best defence in the league, 13 points clear of Leverkusen.'),
  src=[['FC Bayern: the numbers behind the 2024–25 title', 'https://fcbayern.com/en/news/2025/05/impressive-numbers-behind-bayern-2024-25-title-winning-campaign'],
       ['Coaches’ Voice: Vincent Kompany tactics and style of play', 'https://learning.coachesvoice.com/cv/vincent-kompany-bayern-tactics/'],
       ['UEFA: Bayern’s dual defending approach', 'https://www.uefa.com/uefachampionsleague/news/02ab-220189bca3ab-3e4f8ea9d65d-1000--champions-league-performance-insights-bayern%E2%80%99s-dual-defending-approach/'],
       ['Breaking the Lines: Bayern’s start under Kompany', 'https://breakingthelines.com/tactical-analysis/analyzing-bayern-munichs-start-to-the-vincent-kompany-era/']]),
 'amorim': dict(
  views=[[CV, 'For the most part the wing-backs hold the width while the two wide forwards move inside, often with two of the front three in one inside channel.', 'https://learning.coachesvoice.com/cv/ruben-amorim-sporting-lisbon-tactics/'],
         ['Premier League', 'Amorim’s 3-4-2-1 becomes a 5-2-3 out of possession; in their first three Champions League games of 2024–25, Sporting faced only 32 shots.', 'https://www.premierleague.com/en/news/4160580'],
         ['Sky Sports (Adam Bate)', 'Argues the 3-4-3 can work but needs specialists throughout the team, which United’s squad did not have.', 'https://www.skysports.com/football/news/37587/13321126/ruben-amorims-man-utd-tactics-will-3-4-3-formation-ever-work-for-head-coach-at-old-trafford']],
  stats=stats('Primeira Liga 2023–24', [['Finish', '1st (champions)'], ['Record', 'W29 D3 L2'], ['Points', '90 (club record)'], ['Goals', '96 for, 29 against']],
              'Sporting won every home league game that season, a first in the club’s history.'),
  src=[['Coaches’ Voice: Rúben Amorim tactics', 'https://learning.coachesvoice.com/cv/ruben-amorim-sporting-lisbon-tactics/'],
       ['Premier League: how Amorim’s Man Utd will look', 'https://www.premierleague.com/en/news/4160580'],
       ['Sky Sports: will Amorim’s 3-4-3 ever work at United?', 'https://www.skysports.com/football/news/37587/13321126/ruben-amorims-man-utd-tactics-will-3-4-3-formation-ever-work-for-head-coach-at-old-trafford'],
       ['FBref: Sporting CP season history', 'https://www.fbref.com/en/squads/13dc44fd/history/Sporting-CP-Stats-and-History']]),
 'glasner': dict(
  views=[[CV, 'Glasner’s teams rarely dominate the ball: they have never averaged more than 51% possession across a season.', 'https://learning.coachesvoice.com/cv/oliver-glasner-tactics-and-style-of-play/'],
         ['The FA', 'Palace adopted a disciplined 3-4-2-1, defending compactly and then playing direct in transition, using pace on the counter.', 'https://community.thefa.com/coaching/b/insights-analysis-blogs/posts/crystal-palace-game-approach-counter-control-conquer-'],
         [CV, 'In the 2025 FA Cup final Palace scored with their first real attack, a slick counter finished from a cross by the right wing-back.', 'https://learning.coachesvoice.com/cv/2025-fa-cup-final-tactics/']],
  stats=stats('Premier League 2024–25', [['Finish', '12th'], ['Record', 'W13 D14 L11'], ['Points', '53 (club Premier League record)'], ['Goals', '51 for, 51 against'], ['Trophy', 'FA Cup']],
              'The FA Cup was the first major trophy in the club’s history.'),
  src=[['Coaches’ Voice: Oliver Glasner tactics and style of play', 'https://learning.coachesvoice.com/cv/oliver-glasner-tactics-and-style-of-play/'],
       ['The FA: Crystal Palace, counter, control, conquer', 'https://community.thefa.com/coaching/b/insights-analysis-blogs/posts/crystal-palace-game-approach-counter-control-conquer-'],
       ['Coaches’ Voice: how Crystal Palace won the FA Cup', 'https://learning.coachesvoice.com/cv/2025-fa-cup-final-tactics/'],
       ['Premier League: one stat that sums up each club’s 2024–25', 'https://www.premierleague.com/en/news/4322446']]),
 'postecoglou': dict(
  views=[[CV, 'Down to nine men against Chelsea, Postecoglou had his team hold an incredibly high back line.', 'https://learning.coachesvoice.com/?p=67741'],
         ['Opta Analyst', 'When Tottenham build up, both full-backs move inside at the same time, opening a passing lane from the centre-backs to the wingers holding the width.', 'https://theanalyst.com/eu/2023/12/pedro-porro-ange-postecoglou-spurs-inverted-full-back/'],
         ['Yahoo Sports', 'Notes that Porro and Udogie were used more as extra attackers than as midfield controllers, unlike Zinchenko or Alexander-Arnold.', 'https://ca.sports.yahoo.com/news/two-key-differences-arsenal-man-073000791.html']],
  stats=stats('Premier League 2023–24', [['Finish', '5th'], ['Record', 'W20 D6 L12'], ['Points', '66'], ['Goals', '74 for, 61 against']],
              'He won the Europa League the following season, Tottenham’s first trophy in 17 years.'),
  src=[['Coaches’ Voice: Ange Postecoglou’s tactics at Tottenham', 'https://learning.coachesvoice.com/cv/ange-postecoglou-tactics-tottenham/'],
       ['Opta Analyst: Porro and the inverted full-back', 'https://theanalyst.com/eu/2023/12/pedro-porro-ange-postecoglou-spurs-inverted-full-back/'],
       ['Opta Analyst: Tottenham’s tactics for the Europa League final', 'https://theanalyst.com/articles/tottenham-ange-postecoglou-tactics-europa-league-final'],
       ['NBC Sports: Premier League 2023–24 final table', 'https://www.nbcsports.com/soccer/premier-league-2023-24-table']]),
 'pochettino': dict(
  views=[[CV, 'The width from Pochettino’s full-backs helped beat high presses, with the goalkeeper able to play straight out to them, and stretched defences to open space inside.', 'https://www.coachesvoice.com/?p=44152'],
         ['inkl', 'Compares Dier’s role, dropping between the centre-backs as the full-backs push on, with how Bielsa once used Juan Manuel Llop.', 'https://www.inkl.com/news/how-mauricio-pochettino-gave-tottenham-the-premier-league-s-best-defence'],
         ['Liverpool FC', 'Quotes Pochettino: “I prefer to press high, we believe we can press the ’keeper.”', 'https://legacy.liverpoolfc.com/news/first-team/233409-tactical-analysis-two-styles-of-pressing-at-white-hart-lane']],
  stats=stats('Premier League 2016–17', [['Finish', '2nd'], ['Record', 'W26 D8 L4'], ['Points', '86'], ['Goals', '86 for, 26 against (best attack and defence)']],
              'Spurs went unbeaten at home in their last season at White Hart Lane.'),
  src=[['Premier League: 2016–17 season review', 'https://www.premierleague.com/news/693686'],
       ['Breaking the Lines: peak Pochettino, Tottenham 2016–17', 'https://breakingthelines.com/tactical-analysis/peak-pochettino-analyzing-the-tactics-behind-tottenhams-2016-17-season'],
       ['Coaches’ Voice: Mauricio Pochettino tactics', 'https://www.coachesvoice.com/?p=44152'],
       ['inkl: how Pochettino gave Tottenham the best defence', 'https://www.inkl.com/news/how-mauricio-pochettino-gave-tottenham-the-premier-league-s-best-defence']]),
}

for mid, r in R.items():
    m = M[mid]
    m['views'], m['stats'], m['src'] = r['views'], r['stats'], r['src']
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('research written for', len(R))
