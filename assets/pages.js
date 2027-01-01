// Shared by the four reading and reference pages. Only the fixed labels inside
// main are translated. Form values and lesson content remain under the apps' control.
;(() => {
  const root = document.querySelector('main')
  if (!root) return
  const zh = window.stmLang === 'zh'
  const t = (en, cn) => zh ? cn : en
  const classroom = root.querySelector('.launch')
  if (classroom) {
    const stylesheet = document.createElement('link')
    stylesheet.rel = 'stylesheet'
    stylesheet.href = '../classroom/guide.css'
    document.head.appendChild(stylesheet)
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
      'Pick an exercise or share its link with the class. Scan the code to open Speak Too Much on a phone.',
      '选择一项练习，或把练习链接发给全班。用手机扫码即可打开 Speak Too Much。'
    )
    const actions = document.createElement('div')
    actions.className = 'class-actions'
    for (const [url, label] of [
      ['../practice/', t('Practice games', '开口练习室')],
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
    "Speaking practice": "口语表达练习",
    "Draw a question. Give one answer, one reason and a short example in a minute.": "抽一道题，用一分钟给出答案、说明一个理由，再举一个简短的例子。",
    "Picture Stories ↗": "看图讲故事 ↗",
    "Choose from 48 scenes. Turn a detail into a problem and give someone a choice.": "从 48 个场景中选一个。用画面里的一个细节引出难题，让故事里的人物做出选择。",
    "Speech Builder ↗": "演讲稿助手 ↗",
    "Outline a speech or save a one-minute story. Then edit, print or rehearse your script.": "列出演讲提纲，或保存一则时长一分钟的故事。之后可以修改、打印或排练。",
    "Five Random Words ↗": "五词即兴说 ↗",
    "Answer a question using all five words. Tap each one as you use it.": "回答问题时用上全部五个词。每用一个，就点一下那个词。",
    "PechaKucha ↗": "PechaKucha 看图演讲 ↗",
    "Tell one story across new pictures every 20 seconds. Choose 2 to 10 minutes.": "每 20 秒换一张图，接着讲同一个故事。时长可选 2 至 10 分钟。",
    "Same Line, New Feeling ↗": "同一句话，不同情绪 ↗",
    "Keep a word or phrase the same as the emotion changes. Choose from 60 feelings.": "用不同的情绪说同一个词或短语。共有 60 种情绪可选。",
    "Expression Mirror ↗": "表情镜 ↗",
    "Practice a prompt or a speech. Notice the changes in your eyes, brows and mouth.": "按提示练习或排练演讲，留意眼睛、眉毛和嘴巴的变化。",
    "Watch & try ↗": "看视频跟练 ↗",
    "Pick a short demonstration. Find one choice to try, then follow the practice link.": "看一段简短的示范，选一个想试的技巧，再打开链接跟练。",
    "Try a quick warm-up.": "先来个热身。",
    "Say “No” five ways": "用五种语气说“不”",
    "in 40 seconds. Have a partner guess each feeling. Repeat the two that sounded most alike, changing only the pause.": "，限时 40 秒。请同伴猜猜每次表达的情绪。选出听起来最像的两种，再说一遍，只改变停顿。",
    "Picture interview practice": "看图面试练习",
    "Pick one of two photos. Describe two details, explain what they suggest and connect one of them to your own life. A partner can ask the four follow-up questions.": "从两张照片中选一张。描述两个细节，解释你从中看出了什么，再把其中一个细节和自己的生活联系起来。可以请同伴依次提出四个追问。",
    "K–12 · 150 seconds ↗": "幼儿园至 12 年级 · 150 秒 ↗",
    "University · 180 seconds ↗": "大学申请 · 180 秒 ↗",
    "Story mode · 90 seconds ↗": "故事模式 · 90 秒 ↗",
    "Build up to a PechaKucha speech": "循序渐进练习 PechaKucha 看图演讲",
    "These are suggested starting lengths. You can change the time or stage before you begin.": "下列时长仅供参考。开始前可以调整练习时长或阶段。",
    "1. Describe one detail": "1. 描述一个细节",
    "2 min ↗": "2 分钟 ↗",
    "2. Connect the scenes": "2. 串联不同场景",
    "3 min ↗": "3 分钟 ↗",
    "3. Use a picture as a symbol": "3. 用图片表达象征意义",
    "4 min ↗": "4 分钟 ↗",
    "4. Add emotion and a message": "4. 融入情感，点明主旨",
    "5 min ↗": "5 分钟 ↗",
    "5. Deliver your own speech": "5. 完成自己的演讲",
    "10 min ↗": "10 分钟 ↗",
    "Classic 20 × 20": "经典模式 · 20 张图 × 20 秒",
    "6 min 40 s ↗": "6 分 40 秒 ↗",
    "20 blank speech worksheets": "20 份空白演讲练习单",
    "Send a link to the class or open one and choose": "可以把链接发给全班，也可以打开链接，选择“",
    "Print worksheet": "打印练习单",
    ". Each link starts a blank copy. Students can keep other work in": "”。每个链接都会打开一份空白练习单。学生可以把其他作品保存在“",
    "My drafts": "我的草稿",
    "on the same browser and device.": "”中，并在同一台设备上用同一个浏览器查看。",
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
    "Write one short memory in Story bank. Add tags such as courage or teamwork. In a longer speech, open a writing section and choose": "在“故事库”里写下一段简短的回忆，加上“勇气”或“团队合作”等标签。准备较长的演讲时，打开任意写作段落，选择“",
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
    ". Anyone using that browser profile may see them. Expression Mirror uses the camera only after you start. It tracks movement on the device and makes no recording.": "”。其他人使用同一个浏览器配置时，也可能看到你的草稿。表情镜只会在你开始练习后启用摄像头，在本机跟踪面部动作，不做任何录制。",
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
    if (node.parentElement.closest('script,style,noscript,textarea,[contenteditable],.back')) continue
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
