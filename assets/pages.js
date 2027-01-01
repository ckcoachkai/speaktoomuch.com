// Shared by the four reading and reference pages. Only the fixed labels inside
// main are translated. Form values and lesson content remain under the apps' control.
;(() => {
  const root = document.querySelector('main')
  if (!root) return
  const zh = window.stmLang === 'zh'
  const t = (en, cn) => zh ? cn : en
  const classroom = root.querySelector('.launch')
  if (classroom) {
    root.id ||= 'main'
    // Put the guide’s print credit inside a landmark without changing its links.
    const credit = document.querySelector('body > small')
    if (credit) {
      const footer = document.createElement('footer')
      credit.before(footer)
      footer.appendChild(credit)
    }
    const instructions = root.querySelector('.hero p')
    instructions.textContent = t(
      'Share an exercise link with the class or scan the code to browse all activities.',
      '把练习链接发给全班，或用手机扫码查看全部练习。'
    )
    const actions = document.createElement('div')
    actions.className = 'class-actions'
    for (const [url, label] of [
      ['../practice/', t('Practice studio', '开口练习室')],
      ['../practice/?tab=tools', t('Classroom tools', '课堂工具')]
    ]) {
      const link = document.createElement('a')
      link.textContent = label + ' ↗'
      link.href = url
      actions.append(link)
    }
    instructions.after(actions)
    const heading = document.createElement('h2')
    heading.className = 'launch-heading'
    heading.textContent = t('Choose an exercise', '选择练习')
    classroom.before(heading)
    // At phone widths, put activities ahead of the QR so a class can start right away.
    const code = root.querySelector('.hero .qr')
    code.id = 'guide-qr'
    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.className = 'qr-toggle'
    toggle.setAttribute('aria-controls', code.id)
    const showCode = open => {
      toggle.setAttribute('aria-expanded', String(open))
      toggle.textContent = open ? t('Hide QR code', '收起二维码') : t('Show QR code', '显示二维码')
    }
    showCode(false)
    toggle.addEventListener('click', () => showCode(toggle.getAttribute('aria-expanded') !== 'true'))
    code.before(toggle)
  }
  if (!zh) return
  const labels = {
    "All activities": "全部练习",
    "Pair practice · 3 activities": "双人练习 · 3 种玩法",
    "Share one phone. Swap roles after each round. Tell your partner what worked best and why.": "两人共用一部手机。每轮交换角色，告诉搭档哪里做得最好、为什么。",
    "Speech": "演讲",
    "Communication": "沟通",
    "Debate": "辩论",
    "Guess the Word ↗": "避词猜词 ↗",
    "Describe a Map ↗": "口述拼图 ↗",
    "Question & Rebut ↗": "质询与反驳 ↗",
    "Give two clues without using the three banned words. Ask which clue helped most.": "避开三个禁用词，给出两条线索。问问搭档哪条最有用。",
    "Describe the map, then pass the phone. Check the four locations together and fix one direction.": "描述地图，把手机交给搭档。一起核对四个位置，选一条指令重新说清楚。",
    "Take opposite sides. Ask one question, answer it, then make the objection more specific.": "两人分持正反观点。一人质询，一人回答，再把反对理由说得更具体。",
    "One-Minute Speech ↗": "一分钟演讲 ↗",
    "Speaking practice": "口语表达练习",
    "Draw a question. Give an answer, a reason and an example in 60 seconds.": "抽一道题，用 60 秒给出答案、说明理由，再举个例子。",
    "Tell a Photo Story ↗": "看图讲故事 ↗",
    "Start to reveal a photo. Turn a detail into a problem and give someone a choice.": "开始后揭晓照片。用画面中的一个细节引出难题，让人物做出选择。",
    "Speech Outline Builder ↗": "演讲提纲助手 ↗",
    "Write an outline or paste a speech. Time each section and retry the longest one.": "列提纲或粘贴讲稿，分段计时，挑最长的一段再练一次。",
    "Connect Five Words ↗": "五词串讲 ↗",
    "Start to draw five words. Use all five in one answer. Tap each as you say it.": "开始后抽取五个词，把它们用在同一个回答里。每说一个就点一下。",
    "Timed Photo Talk ↗": "限时换图演讲 ↗",
    "Choose a focus. Keep talking as photos change every 20 seconds. Retry a tricky transition.": "选择练习重点，每 20 秒换一张照片，接着往下讲。卡住的转场可以单独再练。",
    "Say It with Feeling ↗": "换语气说台词 ↗",
    "Say one line in different moods. Let a partner guess which feeling you meant.": "用不同的语气说同一句话，让搭档猜猜你表达的情绪。",
    "Facial Expression Practice ↗": "表情练习 ↗",
    "Try a line twice. Change only your eyes, brows or mouth. The camera is optional.": "同一句话练两遍，只改变眼神、眉毛或嘴部动作。可以不用摄像头。",
    "Watch & try ↗": "看视频跟练 ↗",
    "Pick a short demonstration. Find one choice to try, then follow the practice link.": "看一段简短的示范，选一个想试的技巧，再打开链接跟练。",
    "Try a quick warm-up.": "先来个热身。",
    "Say “No” five ways": "用五种语气说“不”",
    "in 40 seconds. Have a partner guess each feeling. Repeat the two that sounded most alike, changing only the pause.": "，限时 40 秒。请同伴猜猜每次表达的情绪。选出听起来最像的两种，再说一遍，只改变停顿。",
    "Picture interview practice": "看图面试练习",
    "Start to reveal two photos and choose one. Take 15 seconds to plan. Describe a detail, explain what it suggests and relate it to your life. Ask a partner to read the four follow-up questions.": "开始后从两张照片中选一张，准备 15 秒。描述一个细节，说说你从中看出了什么，再联系自己的经历。请搭档依次读出四个追问。",
    "K–12 · 150 seconds ↗": "幼儿园至 12 年级 · 150 秒 ↗",
    "University · 180 seconds ↗": "大学申请 · 180 秒 ↗",
    "Story mode · 90 seconds ↗": "故事模式 · 90 秒 ↗",
    "Timed Photo Talk practice sets": "限时换图演讲分项练习",
    "Choose a focus and duration. The first photo appears after you start.": "选好练习重点和时长。开始后才会看到第一张照片。",
    "1. Describe one detail": "1. 描述一个细节",
    "2 min ↗": "2 分钟 ↗",
    "2. Connect the scenes": "2. 串联不同场景",
    "3 min ↗": "3 分钟 ↗",
    "3. Share a memory": "3. 讲段往事",
    "4 min ↗": "4 分钟 ↗",
    "4. Change your tone": "4. 用语气表达情绪",
    "5 min ↗": "5 分钟 ↗",
    "5. Make a point": "5. 说服听众",
    "10 min ↗": "10 分钟 ↗",
    "Classic 20 × 20": "经典模式 · 20 张图 × 20 秒",
    "6 min 40 s ↗": "6 分 40 秒 ↗",
    "20 blank speech worksheets": "20 份空白演讲练习单",
    "Send a link to the class or open one and choose": "可以把链接发给全班，也可以打开链接，选择“",
    "Print worksheet": "打印练习单",
    ". Each link opens a blank copy. Choose Save to keep your work in": "”。每个链接都会打开一份空白练习单。点“保存”，即可在“",
    "My drafts": "我的草稿",
    "on this browser and device.": "”中用本机浏览器查看。",
    "Toastmasters": "Toastmasters 演讲",
    "One long story": "一段完整的故事",
    "Action, flashback, return": "眼前、回忆、再回到眼前",
    "Big story, small story, tiny story": "从大故事讲到小细节",
    "Two sides of one moment": "同一刻，两种视角",
    "Three attempts": "三次尝试",
    "Expository": "说明性演讲",
    "How something works": "讲清一个原理",
    "Test a common belief": "验证一个常见看法",
    "Compare two choices": "比较两个选择",
    "Then, now, next": "过去、现在与未来",
    "Inside an everyday object": "拆解一件日常用品",
    "Original oratory": "原创演说",
    "Problem, cause, solution": "问题、成因与解决办法",
    "Challenge a belief": "挑战一个固有看法",
    "Two sides, one proposal": "两种立场，一个提案",
    "A value under pressure": "当原则遇到考验",
    "Change one habit": "改变一个习惯",
    "One-minute story bank": "一分钟故事库",
    "A turning point": "一次转折",
    "A useful mistake": "一个有用的错误",
    "Someone surprised me": "一个让我意外的人",
    "An object with a past": "一件有故事的物品",
    "A split-second decision": "一瞬间的决定",
    "Reuse a story.": "让一个故事派上更多用场。",
    "Save one memory in Story bank. Add tags such as courage or teamwork. In a longer speech, open a section and choose": "在“故事库”中保存一段回忆，加上“勇气”或“团队合作”等标签。打开长篇讲稿中的一个段落，选择“",
    "Insert a saved story": "插入已保存的故事",
    ". Change the ending to answer today’s question.": "”。改一改结尾，让它回应今天的问题。",
    "Watch & try": "看视频跟练",
    "Choose a clip, watch for one technique and try it yourself. YouTube connects when you load a video.": "选一段视频，留意一个表达技巧，自己试一试。加载视频时才会连接到 YouTube。",
    "Greta Thunberg at the UN": "格蕾塔·通贝里在联合国演讲",
    "Pauses ↗": "停顿 ↗",
    "100 different voices": "100 种不同的声音",
    "Pitch and pace ↗": "音调与语速 ↗",
    "ProZD in the recording booth": "ProZD 在录音棚里",
    "Character ↗": "角色塑造 ↗",
    "Zootopia at the DMV": "《疯狂动物城》里的车管所",
    "Timing ↗": "节奏把握 ↗",
    "One sentence, four readings": "一句话，四种读法",
    "Emphasis ↗": "重音 ↗",
    "50 ways to say “No”": "说“不”的 50 种方式",
    "Emotion ↗": "情绪 ↗",
    "128 facial expressions": "128 种面部表情",
    "Movement ↗": "面部动作 ↗",
    "On a shared computer": "使用公用电脑时",
    ", save a text copy before you leave and remove personal drafts using": "，离开前请另存一份文本。要删除个人草稿，请打开“",
    ". Anyone using that browser can open saved drafts. Facial Expression Practice works without a camera. If you enable it, movement is tracked on this device.": "”。使用这个浏览器的人都能查看已保存的草稿。表情练习可以不用摄像头。若开启摄像头，面部动作会在本机分析。",
    "Want feedback on your speech?": "想听听别人对你演讲的建议吗？",
    "Tell Coach Kai what you’re preparing for and where you’re getting stuck. For a child, please use a parent’s email address.": "告诉 Kai 教练你在准备什么、遇到了哪些困难。如果是为孩子咨询，请使用家长的邮箱。",
    "Send a coaching inquiry ↗": "咨询演讲辅导 ↗",
    "Contact Coach Kai ↗": "联系 Kai 教练 ↗",
    "Scan to open speaktoomuch.com": "扫码打开 speaktoomuch.com",
    "Scan to open Contact Coach Kai": "扫码打开联系 Kai 教练的页面",
    "Photo credits": "照片来源",
    "Work with Kai": "联系 Kai 教练",
    "What are you getting ready for? Tell me what you’d like to work on, and I’ll get back to you by email.": "你在为哪件事做准备？告诉我你想练什么，我会通过邮件回复你。",
    "Coach Kai": "Kai 教练",
    "Your name": "你的姓名",
    "Email address": "电子邮箱",
    "I’m interested in": "我想了解",
    "Public speaking coaching": "公众演讲辅导",
    "Interview practice": "面试练习",
    "Speech writing": "演讲稿写作",
    "Impromptu speaking": "即兴演讲",
    "Classes or workshops": "课程或工作坊",
    "Something else": "其他",
    "What would you like help with?": "你希望在哪方面得到帮助？",
    "Optional": "选填",
    "Leave this blank": "此处请留空",
    "By sending, you agree to receive an email reply from Coach Kai. Please leave out sensitive details. For a child, use a parent’s email.": "发送即表示你同意接收 Kai 教练的邮件回复。请勿填写敏感信息。如果是为孩子咨询，请使用家长的邮箱。",
    "Send inquiry": "提交咨询",
    "First name": "名字",
    "I’m giving a speech next month and…": "我下个月要演讲，想请教……"
  }
  // Keep the original programmatic values even when the visible options change.
  for (const option of root.querySelectorAll('#leadForm option:not([value])')) option.value = option.textContent
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.parentElement.closest('script,style,noscript,textarea,[contenteditable]')) continue
    const key = node.nodeValue.trim()
    if (Object.hasOwn(labels, key)) node.nodeValue = labels[key]
  }
  for (const attr of ['title','alt','aria-label','placeholder']) {
    for (const element of root.querySelectorAll('['+attr+']')) {
      const key = element.getAttribute(attr)
      if (Object.hasOwn(labels, key)) element.setAttribute(attr, labels[key])
    }
  }
})()
