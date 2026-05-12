import type { CharacterData } from '@/types/game'

export const CHARS: CharacterData[] = [
  {
    id: 'sung', name: '苍穹·觉醒者', title: '影君主', emoji: '👑',
    color: '#8b5cf6', glow: 'rgba(139,92,246,.4)', origin: '我独自升级',
    s1: { name: '暗影领域', cd: 6, desc: '本回合移动+3步，且本回合所有过路费全免' },
    s2: { name: '无限成长', cd: 0, desc: '每购置1块地产，所有地产租金永久+4%（上限+40%）', passive: true },
    imgPrompt: '身穿黑色魔法铠甲的男性猎人，银白色头发，紫色眼睛，背后有黑色翅膀展开，赛博奇幻风格，动漫立绘，全身像'
  },
  {
    id: 'dokja', name: '观测者·文', title: '全知读者', emoji: '📖',
    color: '#06b6d4', glow: 'rgba(6,182,212,.4)', origin: '全知读者视角',
    s1: { name: '剧本预知', cd: 5, desc: '预览命运牌堆顶3张，并可选择弃掉其中1张' },
    s2: { name: '文字豁免', cd: 0, desc: '落入对手地产时，30%概率"剧情豁免"完全免租', passive: true },
    imgPrompt: '戴眼镜的青年男性，白衬衫黑色长裤，周围漂浮发光文字和书页，青色光芒，动漫立绘，全身像'
  },
  {
    id: 'shadow', name: '第十日·影', title: '宿命终结者', emoji: '🌑',
    color: '#ef4444', glow: 'rgba(239,68,68,.4)', origin: '十日终焉',
    s1: { name: '清算之日', cd: 10, desc: '接下来3回合，所有过你地产的对手额外付50%租金' },
    s2: { name: '宿命诅咒', cd: 0, desc: '每第10回合，对所有对手征收其总资产1.5%的宿命税', passive: true },
    imgPrompt: '身穿黑色连帽斗篷的神秘人物，脸半隐在阴影中，血红色眼睛，周围有倒计时数字浮现，末世氛围'
  },
  {
    id: 'kakashi', name: '千刃·卡卡', title: '复制之刃', emoji: '⚡',
    color: '#a3e635', glow: 'rgba(163,230,53,.4)', origin: '死神·卡卡西',
    s1: { name: '写轮摹刻', cd: 5, desc: '复制上一位使用技能的对手效果，立即使用一次' },
    s2: { name: '瞬身闪断', cd: 0, desc: '被对手技能命中时，45%概率完全规避效果', passive: true },
    imgPrompt: '戴面具的忍者，银灰色头发，深蓝色忍者服，单眼发出绿色光芒，背后有能量剑，日式动漫风格'
  },
  {
    id: 'naruto', name: '疾风·鸣人', title: '七代目', emoji: '🦊',
    color: '#f97316', glow: 'rgba(249,115,22,.4)', origin: '火影忍者',
    s1: { name: '影分身术', cd: 7, desc: '本回合额外行动一次（多走1~4步并结算落地）' },
    s2: { name: '九尾爆发', cd: 0, desc: '掷出6点时额外获得¥2000奖励，每局最多触发3次', passive: true },
    imgPrompt: '橙色套装的金发少年忍者，脸上有三条胡须痕，周围环绕橙红色九尾火焰，充满活力，日式动漫立绘'
  },
  {
    id: 'haru', name: '夏影·菱', title: '影替者', emoji: '🌊',
    color: '#38bdf8', glow: 'rgba(56,189,248,.4)', origin: '夏日重现',
    s1: { name: '影替再临', cd: 5, desc: '取消本回合全部负面效果，并立即重新掷骰行动' },
    s2: { name: '影重叠', cd: 0, desc: '当前格有其他玩家时，购地费用-25%', passive: true },
    imgPrompt: '穿着夏日校服的黑发少年，身旁有半透明影子分身，夏日海滩背景，蓝色光晕，日式动漫立绘'
  },
  {
    id: 'sai', name: '琦玉·寂灭', title: '一击超人', emoji: '🥊',
    color: '#fbbf24', glow: 'rgba(251,191,36,.4)', origin: '一拳超人',
    s1: { name: '认真一击', cd: 12, desc: '摧毁对手资产值最高的1块地产，使其变为无主空地' },
    s2: { name: '无聊强者', cd: 0, desc: '免疫监狱/医院格；命运牌负面效果对你无效', passive: true },
    imgPrompt: '身穿黄色战斗服的光头壮汉，表情平静无聊，拳头散发金色气场冲击波，爆炸背景，日式动漫立绘'
  },
  {
    id: 'tsuku', name: '月读·幻', title: '幻术宗师', emoji: '🌙',
    color: '#c026d3', glow: 'rgba(192,38,211,.4)', origin: '死神·月牙天冲',
    s1: { name: '月读幻境', cd: 6, desc: '指定1名对手：其下2回合被月读禁锁，停留原地' },
    s2: { name: '幻境传送', cd: 0, desc: '每6回合，自动传送至距离最近的无主高价地产旁边', passive: true },
    imgPrompt: '身着白色队长羽织的银发美女，眼睛散发紫色月牙光芒，周围有樱花瓣和幻象光圈，日式动漫立绘'
  },
  {
    id: 'kuro', name: '黑炎·熏', title: '诅咒师', emoji: '🔥',
    color: '#ff6b35', glow: 'rgba(255,107,53,.4)', origin: '原创暗黑系',
    s1: { name: '黑炎封印', cd: 4, desc: '在当前格设置诅咒印，下个踩此格的对手需付3倍租金' },
    s2: { name: '业火蔓延', cd: 0, desc: '你持有的地产与相邻格的租金均额外+12%', passive: true },
    imgPrompt: '穿黑色皮革的红发女性，周围燃烧黑色和橙色诅咒火焰，手持印章，暗黑奇幻动漫风格，全身像'
  },
  {
    id: 'alice', name: '圣契·爱丽', title: '圣骑士', emoji: '🛡️',
    color: '#f0abfc', glow: 'rgba(240,171,252,.4)', origin: '综合轻小说',
    s1: { name: '圣盾护体', cd: 5, desc: '激活圣盾：下一次任意负面效果对你完全免疫' },
    s2: { name: '神圣同盟', cd: 0, desc: '与盟友结盟后，每回合从其租金收入获得20%分成', passive: true },
    imgPrompt: '穿白色圣骑士铠甲的银发少女，手持发光圣盾，周围有粉紫色神圣光芒和金色十字印记，日式动漫立绘'
  }
]
