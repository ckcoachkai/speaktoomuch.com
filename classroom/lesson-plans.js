// Class time is the sum of timed turns. The instructor decides when to advance.
// The optional paper version never asks students to reveal personal information.
export function lessonPlans(t) {
  const a=t('A','甲'), b=t('B','乙')
  const both=t('Both','一起'), listener=t('Listener','听者'), speaker=t('Speaker','说者')
  const minute=t('Set up pairs','两人一组')
  const speak=(first,second,swap=false)=>({
    title:swap?t('B speaks','轮到乙发言'):t('A speaks','甲先发言'),
    seconds:120,
    cue:swap?1:0,
    phone:t('Draw a fresh topic. Start speaking after the countdown.','抽一道新题，倒计时结束后开讲。'),
    roles:[
      [first,t('Make one point. Give a reason and an example. Finish in a minute.','先说观点，再给理由、举例子。一分钟内讲完。')],
      [second,t('Say back the point. Ask for one detail. Let your partner answer in a sentence.','复述观点，再追问一个细节。请搭档用一句话回答。')]
    ]
  })
  const map=(first,second,swap=false)=>({
    title:swap?t('B gives directions','换乙指路'):t('A gives directions','甲先指路'),
    seconds:180,
    phone:swap?t('Start a new map. Place four items, hide the map and pass the phone.','再做一张地图。摆好四个地标，隐藏地图，把手机递给搭档。'):t('Place four items. Hide the map and pass the phone.','摆好四个地标，隐藏地图，把手机递给搭档。'),
    paper:t('Write 1, 2, 3 and 4 in four different squares. Hide your grid.','把数字 1、2、3、4 分别写在不同的格子里，挡住自己的图。'),
    roles:[
      [first,swap?t('Name a starting square. Give the next move from that spot. No pointing.','指定一个起点，从那里开始描述下一步。别用手指。'):t('Give one position at a time. Agree on which way is up.','先说好哪边是上方，再逐一说明位置。')],
      [second,t('Repeat each direction before placing the item. Compare all four positions.','先复述每条指令，再标位置。最后一起核对四个位置。')]
    ]
  })
  const argue=(first,second,swap=false)=>({
    title:swap?t('B defends the claim','换乙为观点辩护'):t('A defends the claim','甲先为观点辩护'),
    seconds:180,
    cue:swap?1:0,
    phone:swap?t('Stay with the same claim. Test a different reason this time.','沿用同一个主张，这次换个理由来检验。'):t('Tap “See the claim”. Read the opening aloud. Cover the choices.','点“查看对方主张”，读出立论。先挡住备选问题。'),
    roles:[
      [first,t('Give a reason. After the question, answer it directly and admit one limit.','先给一个理由。听到质询后，直接回答并承认一点局限。')],
      [second,t('Ask when that reason might fail. Listen for a direct answer. Name one gap.','追问这个理由在什么情况下不成立。听听对方有没有正面回答，指出一处漏洞。')]
    ]
  })
  return {
    speech:{
      category:t('Speech','演讲'), title:t('Make one clear point','一分钟讲清观点'),
      goal:t('Can your listener repeat your point after one minute?','讲完一分钟，听众能复述你的观点吗？'),
      activity:'push', follow:'spot',
      followCue:t('Take a new question. Check whether your example actually supports your answer.','抽一道新题，检查例子能不能支撑你的回答。'),
      check:t('Ask each listener to finish “What I heard was…” without help.','请每位听众独立说完“我听到的重点是……”。'),
      paper:t('Read the question on the board when your turn starts.','轮到你时，读屏幕上的问题。'),
      topics:[
        [t('Free time','课余生活'),t('Which activity would you teach a new classmate?','你会教新同学哪项活动？'),t('How would you spend a free hour at school?','在学校多出一小时，你会用来做什么？')],
        [t('Learning','学习方法'),t('What makes something difficult easier to learn?','怎样才能更轻松地学会一件难事？'),t('When do you learn more by helping someone else?','什么时候帮助别人反而能让你学得更多？')],
        [t('Community','社区生活'),t('What would you add to a neighborhood park?','你会给附近的公园增添什么？'),t('What would make the local library more welcoming?','怎样让附近的图书馆更有吸引力？')],
        [t('Technology','科技生活'),t('Which daily task would you ask a robot to do?','你想把哪项日常任务交给机器人？'),t('What is worth learning to do without a phone?','哪件事值得学会不用手机也能做？')]
      ],
      steps:[
        {title:minute,seconds:60,phone:t('Scan once per pair. Wait to draw a topic.','每组扫一次码，先别抽题。'),paper:t('Choose A and B. The first question will appear in the next turn.','分好甲乙，下一轮屏幕会显示第一道题。'),
          roles:[[a,t('Speak first. Plan to use just one example.','你先讲，只用一个例子。')],[b,t('Listen for the point. You will say it back from memory.','听清重点，稍后凭记忆复述。')]]},
        speak(a,b),speak(b,a,true),
        {title:t('Try a sharper ending','换个更有力的结尾'),seconds:60,swap:true,
          roles:[[both,t('Take 30 seconds each. Finish your talk again in one sentence.','每人 30 秒，用一句话重新收尾。')],[listener,t('Repeat the new point. Is it the same one the speaker meant?','复述新观点，和搭档核对是不是原意。')]]}
      ]
    },
    listening:{
      category:t('Communication','沟通'),title:t('Give clear directions','把位置说清楚'),
      goal:t('Can your partner place four items using only your voice?','只听你说，搭档能把四个位置都摆对吗？'),
      activity:'blueprint',follow:'catch',
      followCue:t('Listen once to a short update. Retell three details, then check them.','听一遍简报，复述三个细节，再核对。'),
      check:t('Ask for one confusing direction and a clearer replacement.','请每组说出一句容易听错的指令，再给一个更清楚的版本。'),
      paper:t('Each person draws two blank 3 × 3 grids. Sit back to back.','每人画两个空白九宫格，背靠背坐好。'),
      steps:[
        {title:minute,seconds:60,phone:t('Scan once per pair. Set up the map, then choose “Make your own map”.','每组扫一次码，点“选择玩法”，再选“双人自制地图”。'),paper:t('Each person draws two blank 3 × 3 grids. Sit back to back.','每人画两个空白九宫格，背靠背坐好。'),
          roles:[[a,t('Make the first map. Keep it out of sight.','你先制图，别让搭档看到。')],[b,t('Look away until the map is hidden.','先转过身，等搭档藏好地图。')]]},
        map(a,b),map(b,a,true),
        {title:t('Fix one direction','改清楚一条指令'),seconds:60,swap:true,
          roles:[[speaker,t('Choose one tricky spot. Name the starting square, direction and distance.','选一个容易摆错的位置，依次说起点、方向和格数。')],[listener,t('Point to the spot before checking. Switch after 30 seconds.','先指给搭档看，再核对位置。30 秒后交换角色。')]]}
      ]
    },
    debate:{
      category:t('Debate','辩论'),title:t('Test a claim','用质询检验观点'),
      goal:t('Can you defend a position after someone finds an exception?','别人找出例外时，你还能为自己的立场辩护吗？'),
      activity:'counter',follow:'final',
      followCue:t('Choose the strongest reason for your side. Give a short closing to a judge.','选出最能支持己方的理由，向评委做简短结辩。'),
      check:t('Ask the challenger to name the exact words that answered the question.','请提问者复述真正回答了问题的那句话。'),
      paper:t('Read each claim on the board. Defend it even if you personally disagree.','读屏幕上的主张，即使本人不赞成也要试着辩护。'),
      topics:[
        [t('School rules','校园规则'),t('Every class should start with ten minutes of silent reading.','每节课都应该先默读十分钟。'),t('Every student should have a turn leading a lesson.','每个学生都应该轮流当一次小老师。')],
        [t('Public spaces','公共空间'),t('Libraries should reserve one floor for group projects.','图书馆应该专留一层供小组讨论。'),t('Cars should stay out of the town center on weekends.','周末市中心应该禁止汽车通行。')],
        [t('Screens','电子屏幕'),t('Phones should stay in bags during lunch.','午饭时间应该把手机放在包里。'),t('All homework should be submitted online.','所有作业都应该在网上提交。')],
        [t('Clubs','社团活动'),t('Every student should join a school club.','每个学生都应该参加一个社团。'),t('School clubs should elect a new leader each term.','学校社团每学期都应该改选负责人。')]
      ],
      steps:[
        {title:minute,seconds:60,phone:t('Scan once per pair. Wait to reveal the claim.','每组扫一次码，先别点开主张。'),paper:t('Choose A and B. A defends the first claim, even if they disagree.','分好甲乙。即使甲本人不赞成，也要先为第一个主张辩护。'),
          roles:[[a,t('Defend first. Think of who benefits.','你先辩护，想想谁会受益。')],[b,t('Test the reason. Listen for a missing detail.','检验对方给出的理由，听听哪些细节没交代。')]]},
        argue(a,b),argue(b,a,true),
        {title:t('Answer the exception','回应例外'),seconds:120,swap:true,
          roles:[[both,t('Take a minute each. Start with “Even if…” and finish with the choice you still support.','每人一分钟。用“即使……”开头，最后说出你依然支持的选择。')],[listener,t('Name the exception you heard. Ask why the choice still works.','复述听到的例外，追问为什么原来的选择仍然可行。')]]},
        {title:t('Check the answer','核对是否答到点上'),seconds:60,swap:true,
          roles:[[both,t('Take 30 seconds each. Ask your original question again.','每人 30 秒，再向搭档问一次最初的问题。')],[speaker,t('Answer in one sentence. Let the questioner say what changed.','用一句话直接作答，请提问者说说这次有什么变化。')]]}
      ]
    }
  }
}
