import { pick } from '@/utils/math'

export type AIProvider = 'minimax' | 'claude' | 'openai' | 'disabled'

interface NarrationContext {
  round: number
  season: number
  apocalypse: boolean
}

type NarrationType = 'skill' | 'buy' | 'rent' | 'card' | 'bankrupt' | 'win' | 'move'

const LOCAL_LINES: Record<NarrationType, string[]> = {
  skill:    ['战况激烈！', '技能爆发——胜负难料！', '绝招出击，命运转折！'],
  buy:      ['版图扩张！', '财富的齿轮开始转动！', '新领地入手，势力壮大！'],
  rent:     ['哎呦！过路费到账！', '棋局无情，钱包流血！', '租金滚滚，富者愈富！'],
  card:     ['命运降临！', '签文显灵，命运难测！', '机缘乍现，吉凶未知！'],
  bankrupt: ['英雄末路，黯然离场！', '强者陨落，棋局继续！', '时运不济，惜败！'],
  win:      ['史诗终章！传说就此诞生！', '最终赢家横空出世！', '异世界霸主诞生！'],
  move:     ['棋子前行，步步惊心！', '落子无悔，命运由此改写！'],
}

async function callMiniMax(prompt: string, apiKey: string): Promise<string> {
  const r = await fetch('https://api.minimax.chat/v1/text/chatcompletion_v2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'abab6.5s-chat',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 100, temperature: 0.95
    })
  })
  const d = await r.json()
  return d?.choices?.[0]?.message?.content?.trim() || ''
}

async function callClaude(prompt: string, apiKey: string): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  const d = await r.json()
  return d?.content?.[0]?.text?.trim() || ''
}

async function callOpenAI(prompt: string, apiKey: string): Promise<string> {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 100, temperature: 0.95
    })
  })
  const d = await r.json()
  return d?.choices?.[0]?.message?.content?.trim() || ''
}

export async function getNarration(
  event: string,
  type: NarrationType,
  ctx: NarrationContext,
  provider: AIProvider,
  apiKey: string
): Promise<string> {
  const local = pick(LOCAL_LINES[type] || LOCAL_LINES.skill)
  const fallback = `${local}${event}`

  if (provider === 'disabled' || !apiKey) return fallback
  if (Math.random() > 0.55 && type !== 'win' && type !== 'bankrupt') return fallback

  const prompt = `你是一位热血动漫的专业旁白。用20-35个字，以激情澎湃的风格描述这个大富翁游戏场景：${event}。当前第${ctx.round}回合第${ctx.season}赛季${ctx.apocalypse ? '，末日模式！' : ''}。只输出旁白文字，不加任何多余符号。`

  try {
    let text = ''
    if (provider === 'minimax') text = await callMiniMax(prompt, apiKey)
    else if (provider === 'claude') text = await callClaude(prompt, apiKey)
    else if (provider === 'openai') text = await callOpenAI(prompt, apiKey)
    return text || fallback
  } catch {
    return fallback
  }
}
