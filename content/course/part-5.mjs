export default {
  n: 5, name: 'Win the turnover', dek: 'The seconds after the ball changes hands, and every dead ball.',
  testDek: 'The ball changes hands, or stops. Pick what the team does next.',
  lessons: [
    {
      id: 'counter-press', name: 'Counter-press or drop', dek: 'You have just lost it. You have about a second to decide.', label: 'Principle', src: ['bauer', 'cvPress', 'fifaKeeper'], read: 'counter-pressing',
      idea: ['Count who is near the ball. If you have players around it, press at once, before they can look up. If you do not, the nearest player slows the ball down and everyone else gets back.', 'The touchline helps you. It takes away half of the ways out.'],
      cost: 'If the press is beaten, there are fewer of you behind it. And pressing with nobody near is just running away from your goal.',
      real: ['A study of 4,118 German matches found the ball was won back within five seconds 36% of the time with more of your own players close by, and 30% when outnumbered. It worked better near the sideline.', 'So numbers help, but by less than people say. The five seconds was the researchers’ cut-off, not a law. [[m:klopp|Jürgen Klopp]] and [[m:guardiola|Pep Guardiola]] both press at once, for different reasons.'],
      task: 'Switch the turnovers setting between “Counter-press” and “Regroup” in the builder with an attacking team, then with a deep one. Say which suits which.',
      scenes: [
        { T: 'attack', tw: '10:80,60 7:74,52 4:69,59 5:64,42 9:86,40', O: 'oMid', ow: '4:81,56 8:73,63 3:82,44', ball: 10, lead: ['b>o4 10:78.5,55 | Your winger loses it near the touchline.'], q: 'Three team-mates are close. What does the team do?',
          opts: [
            { t: 'Press now, all of you', ok: 2, play: ['10:79.2,56.2 7:78,51 4:71,60.5 9:85,48 | Every way out is closed.', 'b>7 7:78,53.5 | They force the pass, and it is yours again.'], why: 'You have the numbers, and the line is on your side. They have not had time to look up yet.' },
            { t: 'Run back into the block', ok: 1, play: ['10:69,57 7:62,46 4:57,54 9:72,40 b>o8 | They are allowed to breathe.'], why: 'You will be safe. But they were in trouble and you let them out of it.' },
            { t: 'Only the winger chases', ok: 0, play: ['10:79.5,54.6 b>o8 o8:72,62 7:66,48 4:62,55 | One pass and the winger is out of it.'], why: 'One player cannot counter-press. The others have to take away the passes.' }
          ] },
        { T: 'attack', tw: '5:63,29 7:83,49 6:83,19 4:72,60 1:70,8 9:88,34', O: 'oMid', ow: '6:67,31 7:66,40 9:55,24 10:56,45 5:63,15 8:63,55', ball: 5, lead: ['b>o6 o6:65,33 5:61,30.5 | A loose pass in the middle, with most of the team ahead of the ball.'], q: 'Nobody else is close, and two of them are ready to run. What does the team do?',
          opts: [
            { t: 'Press now, all of you', ok: 0, play: ['5:63.5,32 b>o10 7:72,48 6:73,22 | The one near player is passed.', 'o10:42,42 o9:43,25 | Two against two, and a long way to run back.'], why: 'The rest of you are ten metres and more away. By the time you arrive, the ball has gone.' },
            { t: 'One slows the ball, the others sprint back', ok: 2, play: ['5:60,33 1:58,14 4:60,52 7:69,46 6:69,24 2:45,27 3:45,41 | Between the ball and the goal, giving ground slowly.', 'o6:61,37 5:56,36.5 1:47,18 4:49,49 7:58,45 6:59,26 | And now there are five behind the ball.'], why: 'You bought three seconds, and that was enough. Delay is what makes the recovery possible.' },
            { t: 'Everybody runs straight back', ok: 1, play: ['5:50,31 1:57,14 4:59,54 2:38,27 3:38,41 o6:53,34 | You get back, and so do they.'], why: 'It protects the goal. With nobody slowing the ball, the attack arrives at the same time as you.' }
          ] }
      ]
    },
    {
      id: 'rest-defence', name: 'Rest defence', dek: 'Guard against the counter while you are still attacking.', label: 'Principle', src: ['restStudy', 'fifaRest', 'fifaKeeper'], read: 'rest-defence',
      idea: ['Rest defence is where your spare players stand while the others attack. They have two jobs: stop the first pass out, and be there if it gets through.', 'A common set-up is three at the back with two in front of them. What matters is having one more than they leave up, and being close enough to touch them.'],
      cost: 'Everyone who stays is one fewer in the box. Keep too many back and you are safe and harmless.',
      real: ['A study of 153 Bundesliga matches from 2020–21 counted an average of 3.7 defenders in rest defence. The counters it looked at lasted about eleven seconds.', 'FIFA’s analysts wrote about France’s version at the 2026 World Cup, built on speed and aggression. [[m:arteta|Mikel Arteta]]’s page here shows a more careful one.'],
      task: 'Look at your team’s attacking shape in the builder. Count who is behind the ball. Then change one full-back’s role and count again.',
      scenes: [
        { T: 'attack', tw: '10:88,60 7:86,46 6:85,24 8:86,8 5:72,38 1:72,14 4:80,54 2:50,27 3:50,41', O: 'oLow', ow: '9:52,20 10:52,48', ball: 10, q: 'Two of them have stayed up. Your right-back wants to join the attack. Drag them to where the team needs them.',
          place: { who: 4, spots: [
            { at: [55, 53], r: 6, ok: 2, play: ['b>o4 1:66,17 | The ball is lost.', 'B>o10 4:51,51 3:47,45 o10:49.5,49 | Three against two, and you are touching them.'], why: 'One more than they left up, and close enough to stop them turning. The attack still has six.' },
            { at: [68, 48], r: 6, ok: 1, play: ['b>o4', 'B>o10 4:59,49 3:48,45 | You block the first pass, but the long one beats you.'], why: 'In front of the back line you can win the loose ball. It leaves two against two if they go over you.' },
            { at: [84, 52], r: 6, ok: 0, play: ['b>o4', 'B>o10 3:47,44 | Seven of you are in their box.', 'o10:39,45 o9:42,27 3:39,41 2:40,30 | And two of them are running at two of you.'], why: 'One more attacker in a full box adds little. One fewer behind it changes everything.' }
          ], miss: { why: 'Count the two they left up, then count who is near them. You need one more there.', show: true } } },
        { T: 'attack', tw: '10:86,62 7:78,45 6:78,23 8:86,8 5:64,34 1:48,12 4:48,56 2:44,26 3:44,42', O: 'oLow', ow: '9:78,28 10:77,39 6:84,31', ball: 5, q: 'This time all ten of them are in their own box, and you have four at the back. What do you change?',
          opts: [
            { t: 'Nothing, stay safe', ok: 0, play: ['b>7 7:78,46.5 | Six against ten.', 'b>5 | And four of you watching.'], why: 'There is nobody back here to guard against. You are defending empty grass.' },
            { t: 'Send everyone up', ok: 0, play: ['1:62,12 4:62,56 2:58,26 3:58,42 | Fine, until it is cleared.', 'b>o6', 'B>62,48 o10:72,46 | It only takes one quick player.'], why: 'They have none up now, but they can run. Somebody has to be nearer your goal than they are.' },
            { t: 'Send the full-backs, keep the centre-backs near halfway', ok: 2, play: ['1:62,11 4:62,57 2:53,27 3:53,41 | Eight in the attack, and still guarded.', 'b>4 | The extra player is free.'], why: 'Two centre-backs and the holding midfielder are plenty against nobody. Match what they leave, not a fixed number.' }
          ] }
      ]
    },
    {
      id: 'first-pass', name: 'The first pass forward', dek: 'You have just won it. Go at once, or keep it?', label: 'Principle', src: ['fifaBlocks', 'uefaFour'],
      idea: ['The first pass after winning the ball decides what kind of attack it is. Forward into space and you are on the counter. Sideways and you are building again.', 'Look for two things: a runner with space, and a passer with time. If one is missing, get out of the crowd first.'],
      cost: 'A forced first pass gives the ball back while your team is spreading out, and that is the worst time to lose it.',
      real: ['FIFA’s analysts picked out the first forward pass as a key to attacking transitions at the 2026 World Cup.', '[[m:ancelotti|Carlo Ancelotti]] has long trusted quick forwards to do this. [[m:guardiola|Pep Guardiola]] would often rather keep the ball and calm the game.'],
      task: 'Use a deep block in the builder and compare “Counter at once” with “Keep it and settle”. Try it with a quick striker role, then a slower one.',
      scenes: [
        { T: 'low', tw: '9:44,26 10:42,42', O: 'o_attack', ow: '9:18,34 5:36,38 6:33,45 7:31,21 10:23,8 8:23,60 2:58,43 3:57,27 1:44,58 4:44,10', ball: 6, q: 'You win it on the edge of your own box and have time to look up. One of your strikers has nobody near them. What now?',
          opts: [
            { t: 'Clear it as far as you can', ok: 0, play: ['B>80,60 o1:58,59 | Straight back to them.'], why: 'Sometimes a clearance is right. Here you had time and a team-mate, so it throws the chance away.' },
            { t: 'Into the striker, who turns and goes', ok: 2, play: ['b>9 9:46,27 | The first pass goes past five of them.', '9:59,34 10:56,45 5:39,15 | Two of them left to beat.'], why: 'A runner with space and a passer with time. One pass took half their team out.' },
            { t: 'Short to the full-back, and build', ok: 1, play: ['b>1 o10:19,14 | Kept, but they press you in the corner.'], why: 'It keeps the ball. It also lets six of them get behind it.' }
          ] },
        { T: 'low', tw: '9:44,28 10:43,40', O: 'o_attack', ow: '9:19,34 5:31,33 6:32,43 7:30,24 10:22,9 8:22,60 2:48,40 3:47,26 1:38,56 4:38,12', ball: 6, q: 'You win it in the same place, but three of them are on you and your strikers are marked. What now?',
          opts: [
            { t: 'Into the striker anyway', ok: 0, play: ['b>o7 o7:30.5,28.6 | It does not get past the first of them.', 's>1,31 | And they are in front of your goal.'], why: 'No time and no space means no counter. Losing it here is the worst place on the pitch.' },
            { t: 'Out of the crowd to the free side', ok: 2, play: ['b>2 2:12,27', 'b>1 1:15,14 o10:21,11 | Two short passes and you are out of it.', 'B>5 5:32,8 | Now you can go forward.'], why: 'First get the ball away from the people around it. The forward pass comes after, and it will be a better one.' },
            { t: 'Clear it over the top', ok: 1, play: ['B>66,20 o3:58,21 9:55,23 | They get it back, a long way from your goal.'], why: 'Not pretty, but with three around you it is a fair answer. You will be defending again in a moment.' }
          ] }
      ]
    },
    {
      id: 'corners-for', name: 'Attacking set plays', dek: 'Design a corner instead of hoping for one.', label: 'Principle', src: ['optaCorner', 'corners', 'plRules', 'fifaPortugal'], read: 'set-pieces',
      idea: ['A corner is a planned attack. Choose the target zone first, then the delivery, then who clears the way, who arrives and who stays behind.', 'About 4 in 100 crossed corners led to a goal in the 2022–23 Premier League. They matter because you get so many, and a good routine moves the odds a little each time.'],
      cost: 'Your tallest players are in their box. If the ball is cleared, you are defending with whoever is left.',
      real: ['The 2026–27 Premier League guidance is clear on blocking: you may stand in someone’s way, but you may not move into it or hold them.', '[[m:arteta|Mikel Arteta]]’s Arsenal are the best-known example of a team that treats corners as a job of their own. FIFA’s analysts also studied Portugal’s inswinging corners at the 2026 World Cup.'],
      task: 'Read the set pieces page, then sketch one corner on the whiteboard: a target zone, a blocker, two runners and two who stay back.',
      scenes: [
        { T: 'attack', tw: '8:104.5,1 6:96,24 9:98,31 2:91,37 3:90,42 7:92,31 10:86,28 5:80,38 4:58,42 1:58,24', O: 'oLow', ow: '0:103,34 1:101,28 2:100,33 3:99.5,37 4:99,42 5:98,27 6:95,33.5 7:93.5,39 8:88,31 9:84,34 10:72,30', ball: 8, view: 'box', q: 'They guard the zones in front of goal and leave the near post thin. Where does the corner go?',
          opts: [
            { t: 'Floated to the far post', ok: 1, play: ['B>3 3:98.5,46 o4:98.5,44 | High, so everyone has time to get there.'], why: 'You might win it. A slow ball gives the defenders and the goalkeeper time to read it.' },
            { t: 'Hard to the near post, and flicked on', ok: 2, play: ['B>6 6:100.2,25 9:101,31 3:99,44.6 | First to the ball at the front.', 'b>102.5,38 3:102,40.5 | The flick goes across the goal, and someone is arriving.'], why: 'You attacked the thin zone. A flick there changes the ball’s direction when nobody can adjust.' },
            { t: 'Straight at the goalkeeper', ok: 0, play: ['B>o0 o0:102.5,32 | Caught, and thrown out.', 'B>o10 | And half your team is in their box.'], why: 'The goalkeeper is the only one allowed to use their hands. Aim where they cannot reach.' }
          ] },
        { T: 'attack', tw: '8:104.5,1 1:97,6 9:98,31 2:92,36 3:91,41 7:92,29 10:86,28 5:80,38 4:58,42 6:62,26', O: 'oLow', ow: '0:103,34 1:101,28 2:100,33 3:99.5,37 4:99,42 5:98,25 6:95,33 7:94,38 8:89,32 9:86,36 10:85,24', ball: 8, view: 'box', q: 'All eleven of them are packed in front of goal and nobody has come out to your short option. What now?',
          opts: [
            { t: 'Cross into the crowd as planned', ok: 1, play: ['B>o2 o2:99,32 9:97.5,29.5 | Eleven of them, five of you.'], why: 'It might drop kindly. But they have shown you where they are not, and you ignored it.' },
            { t: 'Play it short and attack the side', ok: 2, play: ['b>1 1:96,8', '1:95,16 o5:97,20 o1:100,26 | Somebody has to come out.', 'B>3 3:97.5,45 o4:98.5,41 | And the cross comes from a better angle.'], why: 'Two against nobody. You moved them out of their places, and crossed while they were still moving.' },
            { t: 'Back to halfway', ok: 0, play: ['b>1', 'B>6 | A corner turned into nothing.'], why: 'Keeping the ball is fine when you are protecting a lead. Otherwise you have sent them all home.' }
          ] }
      ]
    },
    {
      id: 'corners-against', name: 'Defending set plays', dek: 'Guard the zones, block the runners, leave a way out.', label: 'Debated', src: ['corners', 'optaCorner', 'plRules'], read: 'set-pieces',
      idea: ['Zonal defenders guard the places goals come from. Man markers slow down the best headers. Most teams use both: a line of zones near the goal and a few players in the way of the runners.', 'Then decide how many to leave up the pitch. It gives you an outlet, and makes them keep players back.'],
      cost: 'In zones, a runner arrives at speed against a standing defender. Man to man, one block or one slip leaves a header free.',
      real: ['In a study of 2,303 Premier League corners from 2015–16, 57% were defended with a mix of the two, and about 3% led to a goal.', 'There is no agreed best way. Choose the one your players can do well.'],
      task: 'Pick a manager here who is strong at corners. Write down your zones, who marks their best header, and who stays up.',
      scenes: [
        { T: 'low', tw: '0:2,34 1:5,28 2:5,33 3:5,38 4:6,43 5:9,29 6:10,35 7:10,40 8:14,46 9:30,34 10:16,28', O: 'o_attack', ow: '8:0.5,67 2:14,33 3:14,38 9:8,35.8 6:13,42 7:17,34 10:18,40 5:27,42 1:46,42 4:46,24', ball: 'o8', view: 'ownbox', q: 'A corner from your right. Your zones are filled except one. Drag the spare player to it.',
          place: { who: 8, spots: [
            { at: [5, 48], r: 4, ok: 2, play: ['B>8 8:4.8,47.5 o6:8,45 | First to the ball at the near post.', 'B>9 | And away.'], why: 'The near post is where a flick starts. Win the first ball there and the rest never happens.' },
            { at: [13, 45], r: 4, ok: 1, play: ['B>o6 o6:6.5,46 8:9.5,46.5 | You slowed one runner, but the front zone was empty.'], why: 'Marking a runner is a real job, and you need some of it. The front zone needs a player first.' },
            { at: [24, 48], r: 6, ok: 0, play: ['B>o6 o6:5.5,46.5 | Nobody near the first ball.', 'b>o3 o3:4,41 2:5,36 3:5,38.8 | And the flick is on.'], why: 'Good for the second ball, if somebody has already dealt with the first one.' }
          ], miss: { why: 'Go along the line in front of your goal. The empty place is the one nearest the corner.', show: true } } },
        { T: 'low', tw: '0:2,34 1:5,28 2:5,33 3:5,38 4:5,43 5:9,29 6:10,35 7:10,40 8:6,48 9:30,34 10:16,30', O: 'o_attack', ow: '8:0.5,67 1:9,62 2:14,34 3:14,39 9:8,37 6:13,44 7:17,33 10:18,42 5:27,44 4:46,24', ball: 'o8', view: 'ownbox', q: 'Now they have a second player at the corner. It is two against nobody. What do you do?',
          opts: [
            { t: 'Ignore it and guard the box', ok: 0, play: ['b>o1 o1:10,58', 'o1:11,50 | All the time they want.', 'B>o9 o9:6.5,35.2 | And a cross from close in.'], why: 'The box was right for a cross from the corner flag. This one comes from somewhere else.' },
            { t: 'Send two out quickly', ok: 2, play: ['b>o1 o8:6.5,65.5 8:7,56 7:12,49 | Two against two before they can turn.', 'b>o8 8:5.6,61.5 | No cross.'], why: 'Going out costs you two places in the box. It is still better than a free cross from close range.' },
            { t: 'Send one out', ok: 1, play: ['b>o1 o8:6.5,65.5 8:7.5,57 | One player, two of them.', 'b>o8 o8:4.5,59 | A pass round you, and they cross.'], why: 'It slows them down, and sometimes that is enough. Two attackers can still play round one defender.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'attack', tw: '8:80,8 6:75,16 1:70,9 5:64,28 9:84,28', O: 'oMid', ow: '1:81,12 5:73,5 2:82,25', ball: 8, lead: ['b>o1 8:79,9.5'], q: 'Your left winger loses it by the line, with three team-mates close. What next?',
      opts: [
        { t: 'Press together', ok: 2, play: ['8:79.3,10.5 6:78,15.5 1:71,7 9:85,20'], why: 'Numbers near the ball and the touchline to help. This is the best time to win it back.' },
        { t: 'Drop into the block', ok: 1, why: 'Safe, and a choice some coaches would make. You give up the best chance of the ball, though.' },
        { t: 'Leave it to the winger', ok: 0, why: 'One player gets passed. The press is made by the ones who close the other passes.' }
      ] },
    { T: 'attack', tw: '5:63,38 7:83,49 6:83,19 4:72,60 1:70,8', O: 'oMid', ow: '7:67,37 6:66,28 9:55,22 10:56,44 5:63,14 8:63,55', ball: 5, lead: ['b>o7 o7:65,35 5:61,37.5'], q: 'Lost in the middle. You are alone, with most of the team ahead of the ball. What does the nearest player do?',
      opts: [
        { t: 'Slide in to win it', ok: 0, why: 'If you miss, there are two centre-backs and a lot of grass.' },
        { t: 'Stay goal-side and slow it down', ok: 2, play: ['5:58,35 1:58,14 4:60,52 7:69,46 6:69,24'], why: 'You are not trying to win it. You are buying time for the others.' },
        { t: 'Turn and sprint to your own box', ok: 1, why: 'You protect the goal, but the ball travels as fast as you do.' }
      ] },
    { T: 'low', tw: '9:44,28 10:43,40', O: 'o_attack', ow: '9:19,34 5:31,33 6:32,43 7:30,24 10:22,9 8:22,60 2:48,40 3:47,26 1:38,56 4:38,12', ball: 7, q: 'You win it, with players all around you and the strikers marked. What is the first pass?',
      opts: [
        { t: 'Forward, always', ok: 0, why: 'Only when there is a runner with space and a passer with time. Here there is neither.' },
        { t: 'Short, out of the crowd', ok: 2, play: ['b>3 3:12,41', 'b>4 4:15,53'], why: 'Move it away from them first. The forward pass gets better after that.' },
        { t: 'Long, to nobody', ok: 1, why: 'Under this much pressure it is an honest answer. You lose the ball but not the goal.' }
      ] },
    { T: 'attack', tw: '10:88,60 7:86,46 6:85,24 8:86,8 5:72,38 1:78,14 4:80,54 2:50,27 3:50,41', O: 'oLow', ow: '9:53,20 10:53,33 6:60,45', ball: 10, q: 'They have left three up. You have two centre-backs behind the ball. What is the first thing to fix?',
      opts: [
        { t: 'Get another player into the box', ok: 0, why: 'You already have seven up there. The problem is behind them.' },
        { t: 'Bring both full-backs level with the centre-backs', ok: 2, play: ['4:66,54 1:64,14', '4:54,52 1:51,14'], why: 'Three of them needs four of you. Then you can attack with the other six and not worry.' },
        { t: 'Bring one full-back back', ok: 1, why: 'Three against three is much better than two against three. Many bold teams live with it, but you still have no spare player.' }
      ] },
    { T: 'attack', tw: '8:104.5,1 1:97,6 9:98,31 2:92,36 3:91,41 7:92,29 10:86,28 5:80,38 4:58,42 6:62,26', O: 'oLow', ow: '0:103,34 1:101,28 2:100,33 3:99.5,37 4:99,42 5:98,25 6:95,33 7:94,38 8:89,32 9:86,36 10:85,24', ball: 8, view: 'box', q: 'Your corner. Nobody has come out to the short option. What does that offer you?',
      opts: [
        { t: 'Two against nobody at the side', ok: 2, play: ['b>1 1:96,8', '1:95,16 o5:97,20'], why: 'Use it to move them, then cross from a better place.' },
        { t: 'A free shot from the corner', ok: 0, why: 'It has been done, but nobody should plan on it.' },
        { t: 'Nothing, stick to the routine', ok: 1, why: 'A good routine is worth having. The best ones include what to do when the other side leaves something open.' }
      ] }
  ]
};
