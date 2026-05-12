import type { GameState } from '@/types/game'
import { rnd, pick } from '@/utils/math'

export interface GameEvent {
  icon: string; title: string; desc: string; color: string; badge: string
  effect: (state: GameState, pi: number) => string  // 返回结算文字
}

// ── 机缘签（好事为主）──
export const CHANCE_EVENTS: GameEvent[] = [
  { icon:'💰', title:'意外横财',   desc:'获得 ¥3000 奖励',           color:'#fbbf24', badge:'机缘签',
    effect:(s,pi)=>{ s.players[pi].money+=3000; return `获得¥3000` }},
  { icon:'🎯', title:'精准眼光',   desc:'最高等级地产租金+30%（3回合）',color:'#39ff14', badge:'机缘签',
    effect:(s,pi)=>{ const props=s.players[pi].props; if(props.length){const t=s.map[props[0]];if(t){t.rent=Math.round(t.rent*1.3)}} return `地产收益提升` }},
  { icon:'🎁', title:'神秘礼物',   desc:'获得 ¥1500',               color:'#f0abfc', badge:'机缘签',
    effect:(s,pi)=>{ s.players[pi].money+=1500; return `获得¥1500` }},
  { icon:'🚀', title:'顺风飞行',   desc:'免费传送至最近空地旁',       color:'#4af0ff', badge:'机缘签',
    effect:(s,pi)=>{ let best=0,dist=40; s.map.forEach((t,i)=>{if(t.type==='prop'&&t.owner===null){const d=Math.abs(i-s.players[pi].pos);if(d<dist&&d>0){dist=d;best=i}}}); s.players[pi].pos=best; return `传送至格${best}` }},
  { icon:'🏦', title:'银行奖励',   desc:'每块地产获得 ¥300 分红',    color:'#fbbf24', badge:'机缘签',
    effect:(s,pi)=>{ const bonus=s.players[pi].props.length*300; s.players[pi].money+=bonus; return `地产分红¥${bonus}` }},
  { icon:'⏩', title:'时空加速',   desc:'再掷一次骰子',               color:'#a3e635', badge:'机缘签',
    effect:(_s,_pi)=>{ return `__EXTRA_ROLL__` }},
  { icon:'🛡️', title:'异界护盾',   desc:'本回合免疫所有负面效果',     color:'#38bdf8', badge:'机缘签',
    effect:(s,pi)=>{ (s.players[pi] as any).shieldThis=true; return `获得护盾` }},
]

// ── 命运牌（坏事为主，偶有中性）──
export const FATE_EVENTS: GameEvent[] = [
  { icon:'☄️', title:'末日陨石',   desc:'所有玩家损失 ¥2000',         color:'#ef4444', badge:'命运牌',
    effect:(s,_pi)=>{ s.players.forEach(p=>{if(!p.bankrupt)p.money-=2000}); return `全员损失¥2000` }},
  { icon:'🌊', title:'经济海啸',   desc:'你的所有地产租金临时-25%（2回合）',color:'#38bdf8', badge:'命运牌',
    effect:(s,pi)=>{ s.players[pi].props.forEach(idx=>{s.map[idx].rent=Math.round(s.map[idx].rent*0.75)}); return `地产收益下滑` }},
  { icon:'⚡', title:'时空乱流',   desc:'随机传送至任意格子',          color:'#bf5fff', badge:'命运牌',
    effect:(s,pi)=>{ s.players[pi].pos=rnd(0,39); return `传送至格${s.players[pi].pos}` }},
  { icon:'💸', title:'紧急税收',   desc:'缴纳总资产 3% 的特别税',     color:'#f97316', badge:'命运牌',
    effect:(s,pi)=>{ const tax=Math.round((s.players[pi].money*0.03)); s.players[pi].money-=tax; return `缴纳特税¥${tax}` }},
  { icon:'🔒', title:'冻结资产',   desc:'停留原地 1 回合',             color:'#6b7280', badge:'命运牌',
    effect:(s,pi)=>{ s.players[pi].jailTurns=Math.max(s.players[pi].jailTurns,1); return `冻结1回合` }},
  { icon:'🎭', title:'命运转换',   desc:'与排名最高玩家交换手持资金（不含地产）',color:'#c026d3', badge:'命运牌',
    effect:(s,pi)=>{ const rich=s.players.reduce((m,p,i)=>p.money>s.players[m].money&&i!==pi?i:m,0); const tmp=s.players[pi].money; s.players[pi].money=s.players[rich].money; s.players[rich].money=tmp; return `与${s.players[rich].name}交换资金` }},
  { icon:'🌀', title:'混沌法则',   desc:'随机一块地产换主人',         color:'#ff3860', badge:'命运牌',
    effect:(s,_pi)=>{ const owned=s.map.filter(t=>t.type==='prop'&&t.owner!==null); if(owned.length>1){const t=pick(owned);const oldOwner=t.owner!;const newOwner=(t.owner!+1)%s.players.length;s.players[oldOwner].props=s.players[oldOwner].props.filter(i=>i!==t.idx);s.players[newOwner].props.push(t.idx);t.owner=newOwner;return `${s.players[oldOwner].name}的地产易主`}; return `混沌未触发` }},
]
