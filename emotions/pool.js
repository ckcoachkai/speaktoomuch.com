// Names for the opt-in picker. No lines, situations or selected cues live here.
export const groups=[
 [["Joy & energy","喜悦与活力"],[["Happy","开心"],["Delighted","惊喜"],["Excited","兴奋"],["Amused","觉得好笑"],["Playful","调皮"],["Proud","自豪"],["Triumphant","得意"],["Giddy","乐开了花"],["Hopeful","满怀希望"],["Inspired","眼前一亮"]]],
 [["Warmth & connection","温暖与亲近"],[["Grateful","感激"],["Relieved","如释重负"],["Affectionate","亲切"],["Tender","温柔"],["Sympathetic","同情"],["Admiring","钦佩"],["Trusting","信任"],["Nostalgic","怀旧"],["Content","满足"],["Peaceful","平静"]]],
 [["Surprise & discovery","惊讶与发现"],[["Surprised","意外"],["Amazed","惊奇"],["Awestruck","震撼"],["Curious","好奇"],["Intrigued","来了兴致"],["Confused","困惑"],["Doubtful","将信将疑"],["Suspicious","起了疑心"],["Shocked","震惊"],["Disbelieving","难以置信"]]],
 [["Fear & uncertainty","紧张与不安"],[["Nervous","紧张"],["Scared","害怕"],["Anxious","焦虑"],["Panicked","惊慌"],["Worried","担心"],["Embarrassed","尴尬"],["Shy","害羞"],["Uneasy","不安"],["Startled","吓了一跳"],["Overwhelmed","不知所措"]]],
 [["Loss & reflection","失落与回味"],[["Sad","难过"],["Disappointed","失望"],["Lonely","孤单"],["Homesick","想家"],["Regretful","后悔"],["Guilty","心虚"],["Hurt","委屈"],["Discouraged","灰心"],["Longing","渴望"],["Resigned","无奈"]]],
 [["Tension & resistance","冲突与坚持"],[["Angry","生气"],["Frustrated","挫败"],["Jealous","吃醋"],["Envious","羡慕"],["Annoyed","烦躁"],["Impatient","不耐烦"],["Offended","被冒犯"],["Disgusted","嫌弃"],["Defiant","不服气"],["Determined","坚定"]]]
]

export function localized(index,scenes){
 return groups.map(([names,list],i)=>[names[index],list.map((pair,j)=>[pair[index],scenes[i][j]])])
}
