import type { BoardThemeConfig } from '@/types/settings'
import type { Tile } from '@/types/game'
// BoardTheme re-exported for convenience
export type { BoardTheme } from '@/types/settings'
import { rnd } from '@/utils/math'

export const BOARD_THEMES: BoardThemeConfig[] = [
  { id: 'arcane_table', name: '魔法棋桌', desc: '王城传送门、金边地产、异界桌游氛围', emoji: '🔷', bgClass: 'theme-arcane-table' },
  { id: 'classic',     name: '经典大富翁', desc: '标准方块棋盘，清晰俯视',     emoji: '🏙️', bgClass: 'theme-classic' },
  { id: 'cyber',       name: '赛博霓虹',   desc: '深黑底色，霓虹线框格子',     emoji: '🌆', bgClass: 'theme-cyber' },
  { id: 'rpg_forest',  name: 'RPG·精灵森林', desc: '翠绿地形，石板路，远古遗迹', emoji: '🌲', bgClass: 'theme-rpg-forest' },
  { id: 'rpg_dungeon', name: 'RPG·地下城', desc: '石砖地窟，岩浆裂缝，宝箱地牢', emoji: '⚔️', bgClass: 'theme-rpg-dungeon' },
  { id: 'rpg_sky',     name: 'RPG·空岛', desc: '漂浮岛屿，云海之上，天空神殿',  emoji: '☁️', bgClass: 'theme-rpg-sky' },
  { id: 'rpg_desert',  name: 'RPG·沙漠古城', desc: '金色沙丘，古埃及神殿，绿洲', emoji: '🏜️', bgClass: 'theme-rpg-desert' },
  { id: 'inkpunk',     name: '霓虹国风',   desc: '水墨宣纸，霓虹朱砂印章',      emoji: '🀄', bgClass: 'theme-inkpunk' },
]

// 各主题地名和调色板
const THEME_DATA: Record<string, { names: string[], palette: string[], tileIcons: string[] }> = {
  arcane_table: {
    names: ['亚雾森林','月光湖','精灵村落','冒险者公会','税收神殿','龙之峡谷','火焰山脉','哥布林营地','宝箱街','王城外环','炼人工坊','命运钟楼','魔法商店','教堂街','传送阵','黑市巷','古代遗迹','天空码头','星辉旅馆','王城'],
    palette: ['#2fbf71','#35a7ff','#9b5cff','#d65a4a'],
    tileIcons: ['🏕️','🏛️','🏰','🛡️'],
  },
  classic: {
    names: ['星渊广场','暗影街区','幻象市场','深渊码头','次元走廊','镜像城区','时间断层','混沌市场','影域商圈','量子广场','零界银行','末日前线','虚空要塞','意识港湾','幻日大厦','黑洞酒店','时空广场','觉醒神殿','影主宫殿','虚空之门'],
    palette: ['#6366f1','#06b6d4','#ef4444','#a3e635'],
    tileIcons: ['🏠','🏘️','🏢','🏯'],
  },
  cyber: {
    names: ['Nexus Hub','霓虹街','黑市节点','数据核心','赏金区','植入诊所','神经港','辐射区','矩阵边界','军火库','义体工厂','AI聚落','黑网总部','熵区节点','终末站','Chrome Area','Grid Zero','Void Circuit','Neural Link','Cyber Eden'],
    palette: ['#4af0ff','#39ff14','#ff3860','#ff8c00'],
    tileIcons: ['🔌','💾','🖥️','🤖'],
  },
  rpg_forest: {
    names: ['精灵树屋','晨露草原','古老石道','苔藓市集','萤火林间','月光湖畔','蘑菇村落','树根迷宫','精灵议事厅','河边渡口','森林守卫塔','古木神殿','猎人营地','药草园','溪流茶馆','藤蔓城堡','雾中小径','彩虹瀑布','世界树根','精灵王廷'],
    palette: ['#4ade80','#a3e635','#fbbf24','#f97316'],
    tileIcons: ['🌿','🌳','🏰','🗼'],
  },
  rpg_dungeon: {
    names: ['入口石道','骸骨走廊','地牢市场','宝箱密室','熔岩裂缝','毒蜘蛛巢','锻造坊','黑铁监狱','魔法阵室','深坑陷阱','骷髅王座','隐秘捷径','毒液池','腐朽图书馆','末路酒馆','黑暗圣所','地底教堂','锈迹铁门','远古遗宝','魔王御所'],
    palette: ['#dc2626','#f97316','#7c3aed','#6b7280'],
    tileIcons: ['🗡️','🛡️','🏚️','👑'],
  },
  rpg_sky: {
    names: ['云端起点','风之驿站','浮岛农场','天空市集','云雀巢','雷鸣峰','翼人神殿','虹桥通道','星光旅馆','云海观测台','天界宫殿','彩云镇','流星港','鸟人村落','天空战舰','云上花园','晴天高塔','天使广场','神明降临处','苍穹王座'],
    palette: ['#7dd3fc','#a5f3fc','#fde68a','#f0abfc'],
    tileIcons: ['☁️','🌤️','🏛️','⛩️'],
  },
  rpg_desert: {
    names: ['沙漠入口','商队驿站','绿洲集市','古墓入口','骆驼旅馆','沙尘暴口','神庙遗迹','毒蝎沙坑','黄金沙丘','隐秘水源','埃及市场','木乃伊墓','沙漠要塞','法老密室','炎热迷宫','绿洲宫殿','日落广场','金字塔顶','神殿宝库','法老圣宫'],
    palette: ['#fbbf24','#f97316','#ef4444','#a3e635'],
    tileIcons: ['🏕️','🕌','🏛️','👑'],
  },
  inkpunk: {
    names: ['东市坊','西城楼','御史台','钱庄街','望仙阁','烟雨港','铸剑坊','花魁阁','百草堂','藏经阁','武林盟','司天监','紫禁外街','边关要塞','归隐山庄','玉龙湾','神仙居','鬼市口','天阶府','太虚境'],
    palette: ['#fbbf24','#ef4444','#f0abfc','#38bdf8'],
    tileIcons: ['🏮','🏯','🗼','🏰'],
  },
}

// 特殊格（40格固定位置）
const SPECIAL_TILES: Record<number, Partial<Tile>> = {
  0:  { type: 'start',    name: '起·尘世',  icon: '🌀', desc: '出发点。到达或路过获得薪酬', price: 0, rent: 0 },
  10: { type: 'jail',     name: '影牢',      icon: '⛓️',  desc: '被关押2回合，无法行动',     price: 0, rent: 0 },
  20: { type: 'hangar',   name: '停机坪',    icon: '✈️',  desc: '安全区，不收过路费',          price: 0, rent: 0 },
  30: { type: 'hospital', name: '结界所',    icon: '🏥',  desc: '强制休整2回合',              price: 0, rent: 0 },
  5:  { type: 'chance',   name: '机缘签',    icon: '🎲',  desc: '随机机缘牌',                  price: 0, rent: 0 },
  15: { type: 'fate',     name: '命运牌',    icon: '🔮',  desc: '随机命运牌',                  price: 0, rent: 0 },
  25: { type: 'chance',   name: '机缘签',    icon: '🎲',  desc: '随机机缘牌',                  price: 0, rent: 0 },
  35: { type: 'fate',     name: '命运牌',    icon: '🔮',  desc: '随机命运牌',                  price: 0, rent: 0 },
  8:  { type: 'event',    name: '随机事件',  icon: '⚡',  desc: '世界随机事件',                price: 0, rent: 0 },
  18: { type: 'event',    name: '随机事件',  icon: '⚡',  desc: '世界随机事件',                price: 0, rent: 0 },
  28: { type: 'event',    name: '随机事件',  icon: '⚡',  desc: '世界随机事件',                price: 0, rent: 0 },
  38: { type: 'event',    name: '随机事件',  icon: '⚡',  desc: '世界随机事件',                price: 0, rent: 0 },
  4:  { type: 'tax',      name: '税务所',    icon: '💸',  desc: '缴纳总资产2.5%的税',          price: 0, rent: 0 },
  24: { type: 'tax',      name: '税务所',    icon: '💸',  desc: '缴纳总资产2.5%的税',          price: 0, rent: 0 },
  14: { type: 'shop',     name: '异界商店',  icon: '🛍️',  desc: '购买强力道具',                price: 0, rent: 0 },
  34: { type: 'shop',     name: '异界商店',  icon: '🛍️',  desc: '购买强力道具',                price: 0, rent: 0 },
}

export function buildMap(themeId: string = 'classic'): Tile[] {
  const td = THEME_DATA[themeId] || THEME_DATA.classic
  const names = [...td.names, ...td.names]
  let ni = 0
  return Array.from({ length: 40 }, (_, i) => {
    if (SPECIAL_TILES[i]) {
      return {
        idx: i, owner: null, level: 0, cursed: false, curseOwner: -1,
        ...SPECIAL_TILES[i]
      } as Tile
    }
    const tier = Math.floor(i / 10)
    const base = 1800 + tier * 1000 + rnd(-200, 300)
    return {
      idx: i, type: 'prop',
      name: names[ni++] || '未知之地',
      price: base, rent: Math.round(base * 0.2),
      owner: null, level: 0,
      icon: td.tileIcons[tier] || '🏠',
      cursed: false, curseOwner: -1,
      tierColor: td.palette[tier % td.palette.length],
    } as Tile
  })
}
