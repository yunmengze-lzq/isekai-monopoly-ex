# 大富翁·异世界乱斗 EX — v2.0

Vue 3 + Vite + TypeScript | 手机端优先沉浸式大富翁

## 快速启动

```bash
npm install
npm run dev        # 开发服务器 → http://localhost:5173
npm run build      # 生产构建 → dist/
npm run preview    # 预览生产构建
```

## 项目结构速览

```
src/
├── assets/global.css         # 设计 Token（颜色/字体/动画）
├── components/
│   ├── board/                # 棋盘 + 格子 + 建房特效
│   ├── characters/           # SVG角色占位组件（等待你的资源）
│   ├── common/               # 弹窗/Toast/设置面板
│   ├── dice/                 # 2D骰子 & 3D真实CSS骰子
│   └── hud/                  # HUD顶栏 + 手机底栏
├── data/
│   ├── characters.ts         # 10位角色数据（技能/提示词）
│   └── maps.ts               # 7套棋盘主题地名+配色
├── screens/                  # Home / Pick / Game / End
├── services/ai/narrator.ts   # MiniMax / Claude / OpenAI 多供应商
├── stores/                   # Pinia（game / settings / ui）
└── types/                    # TypeScript 类型定义
```

## 棋盘主题（7套）

| ID | 风格 |
|----|------|
| `classic` | 经典大富翁俯视 |
| `cyber` | 赛博霓虹 |
| `rpg_forest` | RPG·精灵森林 |
| `rpg_dungeon` | RPG·地下城 |
| `rpg_sky` | RPG·空岛 |
| `rpg_desert` | RPG·沙漠古城 |
| `inkpunk` | 霓虹国风 |

## SVG角色整合方式

每位角色放在 `src/characters/{id}/` 目录下：
- `idle.svg` — 待机（棋盘展示用）
- `walk.svg` — 行走循环
- `skill.svg` — 技能动作
- `win.svg`  — 胜利
- `lose.svg` — 破产/失败

在 `CharacterAvatar.vue` 中替换占位 SVG，通过 `state` prop 切换。

## 设置项

进入设置（游戏内右上角☰ → 设置）：
- **AI供应商**：MiniMax / Claude / OpenAI / 关闭
- **骰子模式**：2D动效（推荐）/ 3D立体
- **棋盘主题**：7套切换
- **特效/音效**：独立开关

## 后续扩展规划

- [ ] Phase 2：真实 SVG 角色资源整合
- [ ] Phase 3：全局命运/技能特效系统
- [ ] Phase 4：PWA + 本地存档

