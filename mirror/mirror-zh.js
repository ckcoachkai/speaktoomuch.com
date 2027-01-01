// Simplified Chinese for Expression Mirror. Keep response keys and measurement thresholds language independent.
const guided = {
  happy: ["开心", "开学第一天，朋友招手让你过去。", "你还给我留了座！", "嘴角上扬，说到“座”时让眼角也笑起来。", "再试一次。这回先笑，再开口。"],
  sad: ["难过", "室友搬走后，你第一次独自吃早餐。", "我还是摆了两个杯子。", "抬起眉头，说到“两个”时让嘴角微微下垂。", "再说一遍。说完“杯子”，让表情停一拍。"],
  angry: ["生气", "有人把你托付给他的秘密说了出去。", "你答应过我不说的。", "压低眉毛，说到“答应”时把眼睛稍微眯起来。", "这次小声一点，仍然重读“答应”。"],
  frustrated: ["懊恼", "只剩最后一页，打印机又卡纸了。", "我刚把它修好啊。", "开口前抿住嘴唇，说到“刚”时压低眉毛。", "在“刚”后面停一下，说到“修好”时放松眉毛。"],
  jealous: ["嫉妒", "你想演的角色给了朋友。", "选了你？又是你？", "先看一眼旁边，说到“又”时回过头来，微微一笑。", "这次更快地收回目光，等到第二个问题再笑。"],
  surprised: ["惊讶", "主持人念出了你们队的名字。", "等等，我们赢了？", "说“等等”时扬起眉毛，在说“我们”之前稍稍张嘴。", "再试一次，提前一拍扬起眉毛。"],
  curious: ["好奇", "你在图书馆发现了一扇小小的门。", "那扇门后面有什么？", "往旁边瞥一眼那扇门，转回头时扬起眉毛。", "再问一遍，等回答的时候保持扬眉的表情。"],
  proud: ["自豪", "有人停下来欣赏你做的小船。", "这是我自己做的。", "说“我”时扬眉，说“自己”时露出一点笑意。", "这次笑得轻一点，说完“自己”后多笑一会儿。"],
  nervous: ["紧张", "你马上就要上台了。", "他们在叫我的名字。", "先低头看笔记，说到“名字”时抬头睁大眼睛。", "再说一遍。早点抬头，在说“名字”之前吸口气。"],
  disgusted: ["嫌弃", "你打开了忘在包里整整一周的饭盒。", "这是什么味儿啊？", "眯起眼睛，说到“味儿”时微微抬起上唇。", "再说一遍。这次先抬起上唇，再发问。"],
  skeptical: ["怀疑", "哥哥说最后一块饼干被狗吃了。", "狗会开罐子？", "试着挑起一边眉毛，说到“罐子”时稍微眯起眼睛。", "把挑眉挪到“狗”字上，听听重音有什么变化。"],
  amazed: ["惊叹", "你来到了大峡谷的边缘。", "这峡谷望不到头啊。", "开口前睁大眼睛，说到“望”时把嘴唇收圆。", "在“望”后停一下，用目光扫过眼前的景色。"],
  worried: ["担心", "公交车就要开了，朋友却还没到。", "她怎么还没来电话？", "说“怎么”时抬起眉头，说完“电话”轻轻抿嘴。", "再问一遍。问完安静地等一拍。"],
  excited: ["兴奋", "旅行比原计划提前了一天。", "我们明天就出发！", "说“我们”时睁大眼睛，说到“明天”时绽开笑容。", "再说一遍。开头收着一点，把最明显的变化留给“明天”。"]
};

const movement = {
  lift: ["眉毛扬了起来", "把眉毛轻轻往上扬。", "扬眉"],
  inner: ["眉头抬了起来", "把两边的眉头往上抬。", "抬眉头"],
  lower: ["眉毛压低了", "把眉毛稍微往下压。", "压眉"],
  wide: ["眼睛睁大了", "把眼睛再睁大一点。", "睁大"],
  narrow: ["眼睛眯了起来", "把眼睛稍微眯起来。", "眯眼"],
  side: ["目光转向一侧", "往旁边看一眼。", "看向一侧"],
  up: ["目光向上移了", "往上看一眼。", "向上看"],
  down: ["目光向下移了", "往下看一眼。", "向下看"],
  open: ["嘴巴张开了", "放松下巴，把嘴稍微张开。", "张嘴"],
  smile: ["嘴角扬了起来", "让嘴角上扬。", "嘴角上扬"],
  dip: ["嘴角垂了下来", "让嘴角稍微往下垂。", "嘴角下垂"],
  press: ["嘴唇抿紧了", "轻轻抿住嘴唇。", "抿嘴"],
  round: ["嘴唇收圆了", "像说“哦”一样把嘴唇收圆。", "收圆"],
  lip: ["上唇抬了起来", "把上唇稍微抬起来。", "抬上唇"]
};

const regionText = {
  eyes: ["眼睛", "睁大或眯眼"],
  gaze: ["目光", "改变视线方向"],
  brows: ["眉毛", "抬眉或压眉"],
  mouth: ["嘴部", "改变嘴形"]
};

export function localizeCoach(exercises, cues, regions) {
  for (const p of exercises) {
    [p.name, p.scene, p.line, p.direction, p.repeat] = guided[p.id];
  }
  for (const [key, text] of Object.entries(movement)) {
    cues[key] = [...text, cues[key][3]];
  }
  for (const row of regions) {
    [row[1], row[3]] = regionText[row[0]];
  }
}

// Only the static application shell is translated. Skip site navigation, images and video.
const labels = {
  "Facial Expression Practice": "表情练习", "How it works": "练习说明", "Camera preview": "摄像头预览",
  "Your mirrored camera feed": "你的镜像画面", "Camera off": "摄像头已关闭", "Face mesh": "面部网格",
  "Change from your neutral pose": "与放松时相比，面部动作的变化", "Eyes": "眼睛", "Gaze": "目光",
  "Brows": "眉毛", "Mouth": "嘴部", "Practice settings": "练习设置", "Practice mode": "练习模式",
  "Pick a line": "选台词", "My own line": "自己说", "Choose an expression": "选择表情",
  "Previous expression": "上一个表情", "Next expression": "下一个表情", "Your own speech": "用自己的讲稿",
  "Rehearse a story, a pitch or a few lines from your next talk. Watch for changes as you reach a key word.": "讲个故事、介绍一个想法，或排练下一次演讲中的几句话。注意说到关键词时，表情有什么变化。",
  "Coaching cues": "动作提示", "Time per take": "每遍时长", "Practice timer": "练习时长", "No limit": "不限时",
  "30 seconds": "30 秒", "1 minute": "1 分钟", "90 seconds": "90 秒", "2 minutes": "2 分钟",
  "3 minutes": "3 分钟", "5 minutes": "5 分钟", "Elapsed": "已用时", "Start camera": "开启摄像头",
  "Cancel": "取消", "Pause": "暂停", "Resume": "继续", "Stop": "结束",
  "No recording or microphone. Everything stays here.": "只在本机处理，不录制，不使用麦克风。",
  "Say a line naturally. Try one small change, then compare the two takes.": "先自然地说一遍，再换一个小动作，比较两遍的效果。",
  "My line (optional)": "我的台词（可选）",
  "Clear my line": "清空我的台词",
  "Practice without a camera": "不开摄像头练习",
  "Without a camera.": "不用摄像头。",
  "Use a mirror or a partner. Compare your first take with one small change.": "对着镜子或请同伴观察。第二遍只改一个动作，比较两遍的效果。",
  "With a camera.": "使用摄像头。",
  "Stop to compare.": "结束后比较。",
  "Check your movements. Start a second take on the same line, then compare both reports.": "先看动作记录，用同一句台词再练一次，就能比较两遍。",
  "Movement details": "动作详情",
  "Start second take on camera": "开摄像头练第二遍",
  "Back to setup": "返回设置",
  "Close instructions": "关闭练习说明", "Choose a line or speak freely.": "选一句台词，或自由练习。",
  "Pick an expression for a guided exercise, or use your own speech. The timer is optional.": "选择一种表情跟练，也可以用自己的讲稿。想限时就设置计时器。",
  "Start the camera.": "开启摄像头。",
  "Face the light, look toward the lens and relax for two seconds. This sets your neutral pose.": "面向光源，看着镜头，放松面部两秒。我们会用这个自然表情做参照。",
  "Try the line two ways.": "同一句话，说两遍。",
  "Say it naturally, then change one feature on a key word. Switch off the mesh to see how the change looks.": "先自然地说一遍，再试着在关键词上加一个动作。关掉面部网格，看看有什么不同。",
  "Stop to review.": "结束后复盘。",
  "You’ll see how long each feature differed from neutral and one thing to try next.": "看看各个部位的动作持续了多久，再按建议试一遍。",
  "The mesh follows 478 points on your face. The bars compare movement with your neutral pose. Gaze is an estimate of eye movement. Lighting, head turns and glasses can affect it. The mirror can’t tell how you feel.": "网格跟踪面部的 478 个点。横条显示各部位相对自然表情的变化。目光方向是根据眼部动作估算的，会受光线、转头和眼镜影响。这些数据无法判断你的情绪。",
  "Frames stay on this device. Pause keeps the camera connected but suspends tracking. Stop or leave the page to turn it off. Nothing is saved.": "画面只在本机处理。暂停时停止跟踪，摄像头仍保持连接。结束练习或离开页面后，摄像头会关闭。练习内容不会保存。",
  "Software, model and illustration credits": "软件、模型与插图来源",
  "Session report": "本次练习报告", "Close report": "关闭练习报告",
  "Time away from your neutral pose. These are estimates of visible changes. Longer isn’t always better.": "这里估算的是表情偏离自然状态的时长。动作持续得久，不一定就更好。",
  "Try this next": "下一遍试试", "Practice again": "再练一次"
};

export function localizeShell() {
  for (const root of document.querySelectorAll("main.frame, #guide, #report")) {
    for (const el of [root, ...root.querySelectorAll("[aria-label]")]) {
      const label = el.getAttribute("aria-label");
      if (Object.hasOwn(labels, label)) el.setAttribute("aria-label", labels[label]);
    }
    const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      const key = node.data.trim();
      if (Object.hasOwn(labels, key)) node.data = labels[key];
    }
  }
}
