import type { GameState } from '@/types/game'

export interface ShopItem {
  id: string; name: string; desc: string
  price: number; icon: string; color: string
  effect: (state: GameState, pi: number) => string
  oneUse: boolean
}

export const SHOP_ITEMS: ShopItem[] = [
  { id:'shield',    name:'异界护盾',    icon:'🛡️', price:3000, color:'#38bdf8', oneUse:true,
    desc:'购买后本回合免疫一次租金/负面效果',
    effect:(s,pi)=>{ (s.players[pi] as any).shieldOn=true; return `护盾已激活` }},

  { id:'speedup',   name:'加速符文',    icon:'⚡', price:2000, color:'#a3e635', oneUse:true,
    desc:'立即再行动一次（额外掷骰）',
    effect:(_s,_pi)=>{ return `__EXTRA_ROLL__` }},

  { id:'rent_boost',name:'租金强化',    icon:'📈', price:4000, color:'#fbbf24', oneUse:false,
    desc:'所有地产租金永久+15%（叠加上限+60%）',
    effect:(s,pi)=>{ s.players[pi].props.forEach(idx=>{ s.map[idx].rent=Math.round(s.map[idx].rent*1.15) }); return `租金强化+15%` }},

  { id:'relocate',  name:'瞬间移动',    icon:'🌀', price:2500, color:'#bf5fff', oneUse:true,
    desc:'传送到任意指定格子',
    effect:(_s,_pi)=>{ return `__TELEPORT__` }},

  { id:'double',    name:'双倍收租符',  icon:'💎', price:5000, color:'#f0abfc', oneUse:true,
    desc:'下次收到租金时双倍（持续1次）',
    effect:(s,pi)=>{ (s.players[pi] as any).doubleRent=true; return `双倍收租已激活` }},

  { id:'curse',     name:'诅咒之印',    icon:'💀', price:3500, color:'#ef4444', oneUse:true,
    desc:'在当前格设置诅咒，下个踩格者付3倍租金',
    effect:(s,pi)=>{ const t=s.map[s.players[pi].pos]; if(t&&t.type==='prop'){t.cursed=true;t.curseOwner=pi;return `诅咒印置于${t.name}`}; return `当前格无法诅咒` }},

  { id:'buy_forced',name:'强购令',      icon:'📜', price:6000, color:'#f97316', oneUse:true,
    desc:'强制以半价购买当前格（若无主）',
    effect:(s,pi)=>{ const t=s.map[s.players[pi].pos]; if(t&&t.type==='prop'&&t.owner===null){const cost=Math.round(t.price*0.5);if(s.players[pi].money>=cost){s.players[pi].money-=cost;t.owner=pi;s.players[pi].props.push(t.idx);return `以半价¥${cost}购入${t.name}`}}; return `当前格无法强购` }},

  { id:'amnesty',   name:'债务豁免令',  icon:'🕊️', price:4000, color:'#4af0ff', oneUse:true,
    desc:'清除所有欠债，资金不足时自动结算为0',
    effect:(s,pi)=>{ if(s.players[pi].money<0)s.players[pi].money=0; return `债务已豁免` }},
]
