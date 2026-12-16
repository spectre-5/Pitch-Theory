"""The master list of Real moves: every goal on the site, rebuilt from match data.

  python3 tools/real_moves.py              rebuild every Real move: titles and notes into data/site.json (REAL),
                                           frames into data/real.json (loaded only when someone opens a Real move)
  python3 tools/real_moves.py klopp sacchi only these managers

Sources:
  ('sb', match_id, team, goal_number, max_seconds)   StatsBomb open data, built by tools/realmove.py
  ('lr', play_name)                                   Last Row tracking data, built by tools/lastrow.py
The first move in each list is the manager's main one. 'kit' gives that team's plain colour when it differs from the
manager's profile team. Titles and notes are written in our own words; names appear in text only, never on the pitch.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from realmove import build as sb_build
from lastrow import build as lr_build

KEEP = ('v', 'labels', 'dur', 'dt', 'P', 'bdt', 'B', 'touch', 's360', 'nar', 'opp')


def mv(src, label, title='', sub='', note='', kit=None):
    return {'src': src, 'meta': {k: v for k, v in dict(label=label, title=title, sub=sub, note=note, kit=kit).items() if v}}


ALL = {
 'guardiola': [mv(('sb', 18236, 'Barcelona', 1, 16), '2011 final'),
               mv(('sb', 3750201, 'Barcelona', 2, 16), '2009 final', 'Barcelona 2–0 Manchester United', 'Champions League final, May 2009 · Barcelona’s second goal',
                  'Guardiola’s first season. United clear the ball only as far as Xavi, and his cross from the right is headed in by Messi, the smallest player on the pitch.')],
 'luis-enrique': [mv(('sb', 18242, 'Barcelona', 1, 58), 'Barcelona 2015'),
                  mv(('sb', 3857291, 'Spain', 1, 30), 'Spain 2022', 'Spain 7–0 Costa Rica', 'World Cup, November 2022 · Spain’s first goal',
                     'Spain’s first game in Qatar. A long passing move through Busquets, Pedri and Gavi; Gavi’s pass is blocked but falls back to Olmo, who finishes.', ['ESP', '#c60b1e'])],
 'klopp': [mv(('sb', 3754208, 'Liverpool', 1, 20), 'City 2015'),
           mv(('lr', 'Bayern 0 - [1] Liverpool'), 'Bayern 2019', 'Bayern Munich 1–3 Liverpool', 'Champions League, March 2019 · Liverpool’s first goal',
              'Van Dijk’s long pass over the top finds Mané, who turns away from Neuer and chips the ball in. Every player near the ball is tracked from the video.'),
           mv(('lr', 'Liverpool [2] - 0 Man City'), 'City 2019', 'Liverpool 3–1 Manchester City', 'Premier League, November 2019 · Liverpool’s second goal',
              'Alexander-Arnold switches play to Robertson, whose first-time cross is headed in by Salah. Every player near the ball is tracked from the video.')],
 'simeone': [mv(('sb', 3825787, 'Atlético Madrid', 1, 16), 'Bernabéu 2016')],
 'alonso': [mv(('sb', 3895232, 'Bayer Leverkusen', 2, 22), 'Bayern 2024')],
 'flick': [mv(('sb', 3857263, 'Germany', 1, 9), 'Spain 2022')],
 'ancelotti': [mv(('sb', 18241, 'Real Madrid', 2, 29), '2014 final'),
               mv(('sb', 2302764, 'AC Milan', 3, 10), '2005 final', 'AC Milan 3–3 Liverpool', 'Champions League final, May 2005 · Milan’s third goal',
                  'Istanbul, before Liverpool’s comeback. Kaká turns in midfield and sends a long pass through for Crespo to chip in.', ['MIL', '#b5121b']),
               mv(('sb', 3750200, 'AC Milan', 2, 25), '2007 final', 'AC Milan 2–1 Liverpool', 'Champions League final, May 2007 · Milan’s second goal',
                  'Revenge two years later. Kaká slides Inzaghi through and he rounds the keeper.', ['MIL', '#b5121b'])],
 'mourinho': [mv(('sb', 69324, 'Real Madrid', 2, 13), 'Camp Nou 2012'),
              mv(('sb', 3752619, 'FC Porto', 3, 15), 'Porto 2004', 'AS Monaco 0–3 FC Porto', 'Champions League final, May 2004 · Porto’s third goal',
                 'Mourinho’s Porto win the Champions League. A counter-attack: Alenichev wins the ball, Derlei plays it on and Alenichev finishes.', ['POR', '#0b4ea2'])],
 'emery': [mv(('sb', 3825617, 'Sevilla', 1, 25), 'Sevilla 2015')],
 'nagelsmann': [mv(('sb', 3930158, 'Germany', 2, 31), 'Euro 2024')],
 'tuchel': [mv(('sb', 3890301, 'Borussia Dortmund', 2, 45), 'Dortmund 2015')],
 'pochettino': [mv(('sb', 3754197, 'Tottenham Hotspur', 4, 15), 'Spurs 2015')],
 'gasperini': [mv(('sb', 3879865, 'Genoa', 3, 15), 'Genoa 2016')],
 # ---- legends
 'michels': [mv(('sb', 3888719, 'Netherlands', 2, 20), 'Netherlands 1974', 'Netherlands 2–0 Brazil', 'World Cup, July 1974 · the Netherlands’ second goal',
                'Against the world champions. The left-back, Krol, has pushed up like a winger; his cross is volleyed in by Cruyff.'),
             mv(('sb', 3888711, 'Ajax', 2, 30), 'Ajax 1971', 'Ajax 2–0 Panathinaikos', 'European Cup final, June 1971 · Ajax’s second goal',
                'Ajax’s first European Cup. Near the end, after a long spell of possession, Cruyff plays it to Haan, who scores.', ['AJX', '#d2122e'])],
 'zagallo': [mv(('sb', 3888702, 'Brazil', 4, 30), 'Final 1970', 'Brazil 4–1 Italy', 'World Cup final, June 1970 · Brazil’s fourth goal',
                'Often called the greatest team goal. Clodoaldo dribbles out of his own half, Rivelino finds Jairzinho, and Pelé rolls the ball into the path of the right-back, Carlos Alberto.'),
             mv(('sb', 3888699, 'Brazil', 2, 24), 'Opening game', 'Brazil 4–1 Czechoslovakia', 'World Cup, June 1970 · Brazil’s second goal',
                'Gérson’s long pass from deep finds Pelé, who controls it on his chest and scores.')],
 'bilardo': [mv(('sb', 3750191, 'Argentina', 2, 18), 'England 1986', 'Argentina 2–1 England', 'World Cup quarter-final, June 1986 · Argentina’s second goal',
                'The Goal of the Century: Maradona takes Enrique’s pass in his own half and runs past five players to score. The data records the run as one long carry.'),
             mv(('sb', 3889149, 'Argentina', 3, 20), 'Final 1986', 'Argentina 3–2 West Germany', 'World Cup final, June 1986 · the winning goal',
                'Six minutes left at 2–2. Argentina win the ball in midfield and Maradona’s first-time pass sends Burruchaga clear to score.')],
 'heynckes': [mv(('sb', 18240, 'Bayern Munich', 2, 10), 'Winner 2013', 'Borussia Dortmund 1–2 Bayern Munich', 'Champions League final, May 2013 · the winning goal',
                 'The 89th minute at Wembley. Ribéry backheels the ball into Robben’s path and he slides it past the keeper.'),
              mv(('sb', 18240, 'Bayern Munich', 1, 26), 'Opener 2013', 'Borussia Dortmund 1–2 Bayern Munich', 'Champions League final, May 2013 · Bayern’s first goal',
                 'Robben runs onto Ribéry’s pass, goes round the keeper and squares it for Mandžukić.')],
 'ferguson': [mv(('sb', 18236, 'Manchester United', 1, 10), 'Final 2011', 'Barcelona 3–1 Manchester United', 'Champions League final, May 2011 · United’s goal',
                 'A quick one-two between Rooney and Giggs at Wembley, and Rooney curls in the equaliser.'),
              mv(('sb', 3749246, 'Manchester United', 1, 15), 'Arsenal 2004', 'Arsenal 1–1 Manchester United', 'Premier League, March 2004 · United’s goal',
                 'A late equaliser against the Invincibles. Scholes and Solskjær combine on the right and Saha finishes.')],
 'menotti': [mv(('sb', 3888721, 'Barcelona', 2, 30), 'Winner 1983', 'Barcelona 2–1 Real Madrid', 'Copa del Rey final, June 1983 · the winning goal',
                'The last minute of the final. Barcelona keep the ball for over a minute, Maradona and Julio Alberto work it to the left, and Marcos heads the winner.', ['BAR', '#a50044']),
             mv(('sb', 3888721, 'Barcelona', 1, 16), 'Opener 1983', 'Barcelona 2–1 Real Madrid', 'Copa del Rey final, June 1983 · Barcelona’s first goal',
                'Schuster and Maradona combine and Víctor Muñoz finishes.', ['BAR', '#a50044'])],
 'wenger': [mv(('sb', 3749642, 'Arsenal', 1, 30), 'Charlton 2004', 'Arsenal 2–1 Charlton', 'Premier League, February 2004 · Arsenal’s first goal',
               'Inside the first minute: more than 20 passes, with Bergkamp and Vieira involved early, before Henry and Ljungberg set up Pirès.'),
            mv(('sb', 3749068, 'Arsenal', 2, 30), 'Spurs 2004', 'Tottenham 2–2 Arsenal', 'Premier League, April 2004 · Arsenal’s second goal',
               'The draw that sealed the title at White Hart Lane. Bergkamp and Vieira combine and Pirès scores.')],
 'van-gaal': [mv(('sb', 3869117, 'Netherlands', 1, 30), 'USA 2022', 'Netherlands 3–1 United States', 'World Cup, December 2022 · the first goal',
                 'Van Gaal’s last tournament. A long passing move ends with Dumfries crossing from the right and Depay finishing.', ['NED', '#f36c21']),
              mv(('sb', 3869321, 'Netherlands', 2, 8), 'Free kick 2022', 'Netherlands 2–2 Argentina', 'World Cup quarter-final, December 2022 · the equaliser',
                 'Deep in stoppage time: a rehearsed free kick, rolled short by Koopmeiners for Weghorst to score.', ['NED', '#f36c21'])],
 # ---- the women's game
 'wiegman': [mv(('sb', 3845506, "England Women's", 3, 25), 'Sweden 2022', 'England 4–0 Sweden', 'Women’s Euro semi-final, July 2022 · England’s third goal',
                'Patient build-up from the back. Russo’s first shot is saved; she gets the ball back and backheels it through the keeper’s legs.'),
             mv(('sb', 3844384, "England Women's", 1, 25), 'Spain 2022', 'England 2–1 Spain', 'Women’s Euro quarter-final, July 2022 · the equaliser',
                'A goal down late on, England keep the ball, Hemp wins it back, and Russo lays it off for Toone to score.')],
 'hayes': [mv(('sb', 3913187, 'Chelsea FCW', 3, 30), 'Title day 2024', 'Manchester United 0–6 Chelsea', 'WSL, May 2024 · Chelsea’s third goal',
              'The final day: Chelsea needed a big win to take the title on goal difference. A long spell of possession ends with Nüsken scoring.'),
           mv(('sb', 3775548, 'Chelsea FCW', 1, 30), 'Arsenal 2021', 'Chelsea 3–0 Arsenal', 'WSL, February 2021 · Chelsea’s first goal',
              'Chelsea win the ball back high after an Arsenal attack, and Kirby sets up Harder.')],
}


# The team and season of every move, and, when it is not the team profiled on the manager's page, why it is shown.
# The page prints both above the move's note, so a reader always knows which team they are watching.
TEAM = {
 ('guardiola', '2011 final'): ('Barcelona 2010–11', 'This is the same positional play at his Barcelona, the nearest match in the free data the site uses.'),
 ('guardiola', '2009 final'): ('Barcelona 2008–09', 'This is the same positional play in his first season at Barcelona, the nearest match in the free data the site uses.'),
 ('luis-enrique', 'Barcelona 2015'): ('Barcelona 2014–15', 'This is his treble-winning Barcelona, the nearest match in the free data the site uses.'),
 ('luis-enrique', 'Spain 2022'): ('Spain 2022', 'This is his Spain, the possession side he coached before Paris, the nearest match in the free data the site uses.'),
 ('klopp', 'City 2015'): ('Liverpool 2015–16', 'His first season at Liverpool, before the team profiled here: the press was already there.'),
 ('klopp', 'Bayern 2019'): ('Liverpool 2018–19', ''),
 ('klopp', 'City 2019'): ('Liverpool 2019–20', ''),
 ('simeone', 'Bernabéu 2016'): ('Atlético Madrid 2015–16', ''),
 ('alonso', 'Bayern 2024'): ('Bayer Leverkusen 2023–24', ''),
 ('flick', 'Spain 2022'): ('Germany 2022', 'This is his Germany at the 2022 World Cup, a different team and a different time, the nearest match in the free data the site uses.'),
 ('ancelotti', '2014 final'): ('Real Madrid 2013–14', 'This is his first Madrid side, the one that won La Décima, the nearest match in the free data the site uses.'),
 ('ancelotti', '2005 final'): ('AC Milan 2004–05', 'This is his Milan, two decades earlier, the nearest match in the free data the site uses.'),
 ('ancelotti', '2007 final'): ('AC Milan 2006–07', 'This is his Milan, two decades earlier, the nearest match in the free data the site uses.'),
 ('mourinho', 'Camp Nou 2012'): ('Real Madrid 2011–12', ''),
 ('mourinho', 'Porto 2004'): ('Porto 2003–04', 'His Porto, eight years before the team profiled here: the same compact block and fast break.'),
 ('emery', 'Sevilla 2015'): ('Sevilla 2015–16', 'This is his Sevilla, the nearest match in the free data the site uses.'),
 ('nagelsmann', 'Euro 2024'): ('Germany 2024', ''),
 ('tuchel', 'Dortmund 2015'): ('Borussia Dortmund 2015–16', 'This is his Dortmund, the nearest match in the free data the site uses.'),
 ('pochettino', 'Spurs 2015'): ('Tottenham 2015–16', 'The season before the team profiled here, with the same press and most of the same players.'),
 ('gasperini', 'Genoa 2016'): ('Genoa 2015–16', 'This is the man-to-man press at Genoa, before Atalanta, the nearest match in the free data the site uses.'),
 ('michels', 'Netherlands 1974'): ('Netherlands 1974', ''),
 ('michels', 'Ajax 1971'): ('Ajax 1970–71', 'His Ajax, where the ideas of 1974 were first built.'),
 ('zagallo', 'Final 1970'): ('Brazil 1970', ''),
 ('zagallo', 'Opening game'): ('Brazil 1970', ''),
 ('bilardo', 'England 1986'): ('Argentina 1986', ''),
 ('bilardo', 'Final 1986'): ('Argentina 1986', ''),
 ('heynckes', 'Winner 2013'): ('Bayern Munich 2012–13', ''),
 ('heynckes', 'Opener 2013'): ('Bayern Munich 2012–13', ''),
 ('ferguson', 'Final 2011'): ('Manchester United 2010–11', 'This is his United twelve years later, the nearest match in the free data the site uses.'),
 ('ferguson', 'Arsenal 2004'): ('Manchester United 2003–04', 'This is his United five years later, the nearest match in the free data the site uses.'),
 ('menotti', 'Winner 1983'): ('Barcelona 1982–83', 'This is his Barcelona five years later, the nearest match in the free data the site uses.'),
 ('menotti', 'Opener 1983'): ('Barcelona 1982–83', 'This is his Barcelona five years later, the nearest match in the free data the site uses.'),
 ('wenger', 'Charlton 2004'): ('Arsenal 2003–04', ''),
 ('wenger', 'Spurs 2004'): ('Arsenal 2003–04', ''),
 ('van-gaal', 'USA 2022'): ('Netherlands 2022', 'This is his last team, the Netherlands at the 2022 World Cup, 27 years later, the nearest match in the free data the site uses.'),
 ('van-gaal', 'Free kick 2022'): ('Netherlands 2022', 'This is his last team, the Netherlands at the 2022 World Cup, 27 years later, the nearest match in the free data the site uses.'),
 ('wiegman', 'Sweden 2022'): ('England 2022', ''),
 ('wiegman', 'Spain 2022'): ('England 2022', ''),
 ('hayes', 'Title day 2024'): ('Chelsea 2023–24', ''),
 ('hayes', 'Arsenal 2021'): ('Chelsea 2020–21', 'Three seasons before the team profiled here, with the same front three pressing high.'),
}

def build_one(src):
    if src[0] == 'lr':
        r = lr_build(src[1])
        out = {k: r[k] for k in KEEP}
        out['track'] = True
        return out
    _, m, team, n, mx = src
    r = sb_build(m, team, n, mx)
    return {k: r[k] for k in KEEP}


if __name__ == '__main__':
    root = os.path.join(os.path.dirname(__file__), '..', 'data')
    P, F = os.path.join(root, 'site.json'), os.path.join(root, 'real.json')
    d = json.load(open(P))
    rp = json.load(open(F)) if os.path.exists(F) else {}
    d.pop('RP', None)
    only = sys.argv[1:] or list(ALL)
    for mid in only:
        old = d['REAL'].get(mid)
        old = old[0] if isinstance(old, list) else (old or {})
        metas, frames = [], []
        for i, x in enumerate(ALL[mid]):
            meta = {k: v for k, v in old.items() if k in ('title', 'sub', 'note')} if i == 0 else {}
            meta.update(x['meta'])
            team, why = TEAM[(mid, meta['label'])]
            meta['team'] = team
            if why: meta['why'] = why
            fr = build_one(x['src'])
            meta['data'] = 'tracking' if fr.get('track') else '360' if fr['s360'] else 'events'
            metas.append(meta); frames.append(fr)
            print(f"{mid} #{i + 1}: {meta.get('title')} · {fr['dur']} s · {meta['data']}")
        d['REAL'][mid], rp[mid] = metas, frames
    d['REAL'] = {k: d['REAL'][k] for k in ALL if k in d['REAL']}
    rp = {k: rp[k] for k in ALL if k in rp}
    json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1); open(P, 'a').write('\n')
    json.dump(rp, open(F, 'w'), ensure_ascii=False, separators=(',', ':')); open(F, 'a').write('\n')
