"""The Repair Shop, the reward for Find Space: six teams, each with one player in the wrong place. The reader watches it go wrong, taps the player, then moves them.
   Run: python3 repair.py -> repair.json. Each job is two questions, in the same form as questions2.py: a tap ("1a") and a drag ("1b"). tools/check_course.mjs checks both."""
import json,pathlib
from questions2 import go,sp,THEY
from questions import o
def job(name,wrong,done,board,watch,who,ask,opts,fix,spots,miss):
    return [dict(name=name,wrong=wrong,done=done,type='tap',q=ask,board=board,watch=watch,opts=opts),dict(type='drag',who=who,q=fix,board=board,spots=spots,miss=miss)]
J=[
job('The team that plays in a queue','They have the ball all afternoon and never get anywhere.','Six metres of empty grass is worth more than a clever trick.',
 dict(alt='Your 6 has the ball in midfield. The 10 and the 7 stand close together in the middle, with one defender next to both. The whole right side is empty.',view=[40,0,105,68],T=dict(six=[46,32,'6'],e=[56,20,'8'],l=[68,6,'11'],n=[79,30,'9'],t=[66,40,'10'],r=[73,46,'7']),O=dict(m1=[58,29,'M'],m2=[70,35,'M'],lb=[79,48,'LB'],c1=[84,25,'CB'],c2=[85,37,'CB'],rb=[78,11,'RB'],g=[99,34,'GK']),ball='six'),
 [go('t','Into the 10.'),dict(move=dict(lb=[75.5,41.5]),say='One defender steps out, and that takes care of two of you.')],
 'r','Who is standing in the wrong place?',[o('t',0,'The 10 is where a 10 should be. The trouble is the company.'),o('r',2,'The 7 has come inside to help, and brought a defender along. The whole right wing is empty.'),o('l',0,'The 11 is by the touchline, a long way from the ball, and doing exactly the right thing.')],
 'Move the 7, so that one defender can’t look after two of you.',
 [sp(74,62,8,2,'Now their left-back has to choose. Go out to you, or stay with the 10. There is no third answer.',[go('t','Into the 10 again.'),go('r','And this time somebody is free.')]),sp(74,53,4,0,'Better, but the left-back can still reach you both with one long step.')],
 'The left-back can still look after you and the 10. Go where that’s impossible.'),
job('The team with one brave defender','One of them runs at the ball, and then there is nobody.','The first one slows them down. The second one wins it.',
 dict(alt='Their winger has the ball on your left. Your 3 goes to meet them. Your 5 and your 4 are in the middle, a long way from the 3.',key=THEY,view=[0,0,62,68],T=dict(k=[4,34,'GK'],b=[31,12,'3'],five=[23,36,'5'],four=[23,45,'4'],two=[25,57,'2'],six=[40,33,'6']),O=dict(w=[37,10,'11'],n=[29,41,'9'],e=[47,24,'8'],r=[40,60,'7']),ball='w'),
 [dict(carry=[27,7],move=dict(b=[31.5,11]),say='Past the 3.'),dict(carry=[14,12],say='And there’s nobody behind. Thank you very much.')],
 'five','The 3 was beaten, and it can happen. Who should have been behind them?',[o('five',2,'The 5 is the nearest one, and was watching from fifteen metres away.'),o('six',0,'The 6 is in front of the ball already. By the time they’re back, it’s a goal kick or a goal.'),o('two',0,'The 2 is on the other side of the pitch. That’s a bus ride.')],
 'Put the 5 where they can help the 3, and still see the middle.',
 [sp(24,19,5,2,'If the winger gets past the 3, there you are. And the 4 takes one step across, so the middle isn’t left open.',[dict(move=dict(four=[22,38],two=[24,50]),say='The other two move across as well.'),dict(carry=[28,7],move=dict(five=[24.5,13]),say='Past the 3, and straight into the 5.')]),sp(31,18,4.5,0,'You’re beside the 3, not behind. One good touch beats both of you.')],
 'Too far from the 3 to help, or too far from the middle. Stand behind the 3, a little to the inside.'),
job('The team with a broken string','Every time they try to catch somebody offside, somebody isn’t.','A row of four is only as high as the last one in it.',
 dict(alt='Your back row has stepped up to trap the 9 offside. Three defenders are level. One, the 2, is eight metres behind them, and keeps the 9 onside.',key=THEY,view=[0,0,72,68],T=dict(k=[8,34,'GK'],b=[44,12,'3'],five=[45,28,'5'],four=[45,43,'4'],two=[36,56,'2'],six=[56,30,'6']),O=dict(n=[41,36,'9'],e=[63,38,'8'],r=[52,60,'7'],w=[53,8,'11']),ball='e'),
 [dict(say='The row steps up, and the 9 is left behind it. Surely that’s offside.'),go('n','No flag. The 9 can’t believe it either.')],
 'two','Who kept the 9 onside?',[o('five',0,'The 5 stepped up at the right moment and even put an arm in the air. It didn’t help.'),o('two',2,'The 2 is still back there, and the line is drawn at the last defender, not at the average one.'),o('b',0,'The 3 is a step behind the others, but still in front of the 9. That’s fine.')],
 'Move the 2, so that the 9 is offside.',
 [sp(45.5,56,4,2,'Four in a row. The 9 is behind all of them now, and any pass from there is a free kick to you.',[dict(say='The 8 looks up, sees it, and has to think of something else.',focus=['n','two','five','four','b','e'])]),sp(40.4,56,1.6,0,'Nearly. The 9 is still level with you or in front, and level is onside.')],
 'The 9 is still onside. The last defender has to be higher up the pitch than the 9.'),
job('The team that forgets the far side','They’re all where the ball is. So the ball goes somewhere else.','Look at the ball, but keep one eye for the other side.',
 dict(alt='Their winger has the ball on your left, and your whole team has moved over there. On the far side their 7 is alone. Your 2 is in the middle, next to the 4.',key=THEY,view=[0,0,66,68],T=dict(k=[4,32,'GK'],b=[28,11,'3'],five=[21,20,'5'],four=[20,28,'4'],two=[20,35.5,'2'],six=[34,22,'6'],e=[36,33,'8']),O=dict(w=[35,7,'11'],n=[26,25,'9'],m=[50,25,'6'],r=[31,61,'7']),ball='w'),
 [go('m','Back to their 6.'),go('r','And all the way over. Hello, is anybody there?')],
 'two','Who should have been closer to the 7?',[o('two',2,'The 2 is the last one on that side, and followed the ball like everybody else.'),o('e',0,'The 8 guards the middle in front of the back row. If they leave, the pass goes straight through there.'),o('four',0,'The 4 has their 9 to think about. One worry each is enough.')],
 'Move the 2, so they can help in the middle and still get out to the 7.',
 [sp(21,45,5,2,'Halfway. Close enough to help the 4, and near enough to be there when the long pass comes down.',[go('m','Back to their 6.'),go('r','The long pass takes a while.',move=dict(two=[26.5,56]))]),sp(29,58,7,0,'The 7 isn’t alone any more, but there’s now a very big hole next to the 4. You’ve moved the problem.')],
 'Too close to the 4, or too far away. The 2 needs to reach both, so stand between them.'),
job('The team with no way back','They always go forward. That’s lovely, until they can’t.','The pass backwards is often the first pass of the attack.',
 dict(alt='Your 11 has the ball by the left touchline with two opponents close. The 3 has run ahead, and the 6 is far away in the middle. Nobody is behind the 11.',view=[36,0,105,68],T=dict(w=[70,5,'11'],b=[80,7,'3'],n=[84,30,'9'],six=[62,40,'6'],e=[74,33,'8'],r=[74,61,'7']),O=dict(rb=[74.5,8,'RB'],m1=[69,11,'M'],m2=[66,28,'M'],c1=[87,24,'CB'],c2=[88,38,'CB'],lb=[83,54,'LB'],g=[100,34,'GK']),ball='w'),
 [dict(move=dict(m1=[69.5,9.9]),say='Two of them close in, and there’s only the line to talk to.'),dict(pass_='o:rb',say='Lost.')],
 'six','Who should be helping the 11?',[o('b',0,'The 3 made a good run, and is hidden behind their right-back now. It isn’t a way out.'),o('six',2,'The 6 is watching from the middle. A few steps over, and the 11 could turn round and be safe.'),o('r',0,'The 7 is on the other touchline, keeping the pitch wide. Leave them there, you’ll need them in a second.')],
 'Move the 6, so the 11 has a way out.',
 [sp(57,12,6,2,'Behind the ball, facing everything. The two who came to trap the 11 are now on the wrong side.',[go('six','Back to the 6.'),go('r','And there is the 7, who was right to wait.')]),sp(66,18.5,4.5,0,'Close, but there’s somebody between you and the 11. They can hear you, and that’s all.')],
 'The 11 can’t reach you there. Stand behind the ball, where the line between you is clear.'),
job('The team with a hole in the middle','Everybody goes hunting, and their 10 has the whole house.','If you all go, make sure somebody locks the door.',
 dict(alt='Your 9, 8 and 6 have gone forward to press. Between them and your back row there is a big empty space, and their 10 is standing in it.',key=THEY,view=[8,0,84,68],T=dict(b=[28,12,'3'],five=[25,27,'5'],four=[25,41,'4'],two=[28,56,'2'],six=[60,48,'6'],e=[63,24,'8'],n=[70,34,'9']),O=dict(c=[77,46,'CB'],c2=[77,22,'CB'],t=[43,33,'10'],r=[36,60,'7'],w=[36,8,'11'],m=[67,53,'6']),ball='c2'),
 [go('c','Across to the other one, and you all run.',move=dict(n=[72,41])),go('t','One long pass, and their 10 has time to look round.')],
 'six','Three went to press. Who should have stayed?',[o('n',0,'The 9 goes first. It’s in the job description.'),o('e',0,'The 8 was the nearest to their other centre-back, so going was right.'),o('six',2,'With the 9 and the 8 both up there, the 6 is the last one in midfield. Now there isn’t one.')],
 'Move the 6, so their 10 isn’t alone.',
 [sp(47,35.5,4,2,'You’re between their centre-backs and their 10. The pass isn’t on any more, and you haven’t had to run at all.',[go('c','Across again.',move=dict(n=[72,41],six=[48,38.5])),dict(say='They look for the 10, and find you.')]),sp(35,34,5,0,'You’re behind the 10 now. They’ll get the ball, and then you’ll have to deal with it. Better if it never arrives.')],
 'Their 10 can still get the ball. Stand on the way to them.'),
]
if __name__=='__main__':
    out=[dict(q,id=f'{i+1}{"ab"[j]}') for i,p in enumerate(J) for j,q in enumerate(p)]
    t=json.dumps(out,ensure_ascii=False).replace('"pass_"','"pass"').replace(' →','\u00a0→').replace(' ←','\u00a0←')
    pathlib.Path(__file__).with_name('repair.json').write_text(t)
