# Project-Terra

[English](./README.md) | 简体中文

基于 Python 标准库、SQLite 与原生 JavaScript 构建的**零依赖** Steam 多区打折与史低价格监控本地看板。

## 功能特性

- **多区真实货币价格**：支持一键切换 8 个热门 Steam 商店区（国区 / 美区 / 日区 / 土耳其区 / 港区 / 欧区 / 英区 / 乌克兰区），价格均直采各区官方结算货币，**不做汇率换算**。
- **全站中 / 英文实时切换**：顶部点击 `EN` / `中文` 即可零延迟切换界面语言、游戏标题、版本名称与 Steam 评价等级。
- **智能截止期锁定轮询**：已进入折扣列表的游戏会解析并记录折扣截止时间（北京时间），折扣期内锁定本地数据不再重复查价；临近截止前 36 小时内自动校准精确到分钟的时间，过期后自动复查。未入榜及原价监控游戏保持每 2 小时自动刷新。
- **四大频道视图**：
  - **高折扣好游**：支持自定义折扣（默认 `≥65%`）、好评率（默认 `≥80%`）、评测数（默认 `≥1,000`）门槛与「仅看史低」筛选。
  - **史低雷达**：汇总命中或持平历史折扣低点的游戏（结合 CheapShark 历史折扣信号与本地实价一票否决机制，并附 SteamDB 复核链接）。
  - **限时免费入库**：严格筛选原价 `> 0` 且当前 `-100%` 的永久入库活动，排除常驻免费与限时试玩。
  - **自选监控**：按区域独立记录现价、参考史低、目标心理价与纯 SVG 日价格曲线。
- **多版本价格校验**：自动解析 Steam `package_groups` 并校验真实版本名（如 `标准版` / `豪华版` / `黄金版` / `终极版` 等），过滤多人包、商业授权、原声带与独立 DLC 组合包。
- **中 / 英文双向搜索**：支持在当前榜单内通过中文名、英文名、版本名或 AppID 搜索。
- **交互式 3D 实时昼夜地球背景**：基于零依赖 WebGL1 着色器本地实时渲染，根据当前系统时间实时计算太阳直射点与晨昏线（白天展示蓝色星球、晨昏带呈现暖色散射、黑夜显示金色城市灯光）；切换 Steam 区域时地球沿最短球面路径平滑旋转定位（类似 Google Earth），背景保持纯黑 `#000000`。
- **零付费接口 / 零第三方 Python 依赖**：仅使用 Python 标准库与内置 SQLite。
<img width="2704" height="7248" alt="127 0 0 1_8787_ (2)" src="https://github.com/user-attachments/assets/e5dee035-eb02-44b3-86fa-eae7ba395329" />

## 支持区域

| 代码 | Steam 区域 | 货币 | 说明 |
| --- | --- | --- | --- |
| `cn` | 国区 | `CNY` (`¥`) | 默认区域 |
| `us` | 美区 | `USD` (`$`) | — |
| `jp` | 日区 | `JPY` (`JP¥`) | 整数显示 |
| `tr` | 土耳其区 | `USD` (`$`) | Steam 官方已切换为 MENA-USD 美元定价 |
| `hk` | 港区 | `HKD` (`HK$`) | — |
| `de` | 欧区 | `EUR` (`€`) | 兼容逗号小数格式（如 `17,99€`） |
| `gb` | 英区 | `GBP` (`£`) | — |
| `ua` | 乌克兰区 | `UAH` (`₴`) | 整数显示 |

## 快速启动

需要 Python 3.10 及以上版本。

```bash
git clone https://github.com/In4Th3KiRu/Project-Terra.git
cd Project-Terra
python server.py
```

启动后访问 `http://127.0.0.1:8787`。

> 首次切换到未缓存的新区域时，后台会自动按需拉取并写入 `data/terra.db`，后续每 2 小时仅增量巡检已激活的区域。

### 环境变量

| 变量名 | 默认值 | 说明 |
| --- | --- | --- |
| `TERRA_HOST` | `127.0.0.1` | 监听地址 |
| `TERRA_PORT` | `8787` | 监听端口 |
| `TERRA_DEFAULT_REGION` | `cn` | 默认商店区域代码 |
| `TERRA_INTERVAL_SECONDS` | `7200` | 自动巡检间隔秒数（默认 2 小时） |
| `TERRA_RADAR_COUNT` | `200` | 每区热销特惠池收录上限 |

## 3D 地球与纹理来源说明

背景为本地零依赖 WebGL1 着色器实时渲染的 3D 昼夜地球（[`public/terra-globe.js`](./public/terra-globe.js)），晨昏线位置基于系统 UTC 时间与太阳赤纬实时计算（无需任何外部接口），已彻底移除第三方静态壁纸素材。

内置的两张等距圆柱投影贴图均源自 **NASA Earth Observatory** 影像，属于美国政府 **公有领域（Public Domain, 17 U.S.C. § 105）** 作品，可安心开源及二次修改：

- `public/assets/earth-night.jpg` — **NASA Black Marble** 夜景城市灯光贴图
- `public/assets/earth-day.jpg` — **NASA Blue Marble** 白天蓝色星球贴图

如需自定义外观，可将任意等距圆柱投影世界地图替换至上述文件后强刷浏览器。

## 目录结构

```text
Project-Terra/
├── server.py               # 内置 HTTP 服务、SQLite 存储、Steam 采集与截止期锁定调度器
├── public/
│   ├── index.html          # 单页看板入口
│   ├── styles.css          # 极简深黑样式与响应式布局
│   ├── terra-globe.js      # 零依赖 WebGL1 3D 旋转地球背景
│   ├── app.js              # 前端交互、中英文词典、多区切换与 SVG 日价格曲线
│   ├── favicon.svg         # 站点图标
│   └── assets/
│       ├── earth-day.jpg   # NASA Blue Marble（公有领域）白天贴图
│       └── earth-night.jpg # NASA Black Marble（公有领域）夜景贴图
├── data/                   # 运行时自动生成的本地数据库（已纳入 .gitignore）
├── LICENSE                 # PolyForm Noncommercial License 1.0.0
├── README.md               # 英文说明文档
└── README_ZH.md            # 中文说明文档
```

## 隐私与本地数据

- 自选监控清单、各区历史价格快照与巡检日志全部保存在本地 `data/terra.db` 中（已被 `.gitignore` 忽略，不会被提交到 Git 仓库）。
- 项目不包含账号系统、统计埋点或任何第三方追踪脚本。

## 开源协议

Copyright 2026 [In4Th3KiRu](https://github.com/In4Th3KiRu)。

本项目采用 [**PolyForm Noncommercial License 1.0.0**](./LICENSE) 协议：**允许个人学习、自部署、二次修改与非商业再分发**，须保留原作者版权及协议声明；**严禁任何直接或间接的商业用途**。
