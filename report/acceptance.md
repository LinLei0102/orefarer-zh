# 《星矿远航》（Orefarer）汉化验收报告

- 验收版本：汉化层 `1.0.0`（含 2026-12-15 维护期漏翻反馈修订）
- 上游：<https://play.orefarer.space/>（观察到的游戏版本 `v0.8.9`，客户端协议版本 `0.8.1681`）
- 验收日期：2026-12-15（Asia/Shanghai）
- 结论：**通过**。全量静态前端镜像完成；界面、动态提示、维基、知识库、新闻与活动均完成简体中文覆盖；自动巡检未发现待处理的漏翻点。

## 1. 交付物

| 交付物 | 说明 |
|---|---|
| [local-server.mjs](../local-server.mjs) + [site/](../site/) | 可启动的本地汉化镜像与 118 个原始静态文件 |
| [dist/orefarer-zh.user.js](../dist/orefarer-zh.user.js) | 原站油猴脚本，单文件自包含，约 1.0 MB |
| [dist/orefarer-zh.js](../dist/orefarer-zh.js) | 本地镜像运行时 |
| [translations/](../translations/) | 分片译文、动态模板、叙事译文、维基 HTML 与人工修订 |
| [glossary.md](../glossary.md) | 术语表与排版约定 |
| [README.md](../README.md) | 使用、构建、跟版与限制说明 |
| [report/review-report.md](review-report.md) | 独立审校记录（17 项：中等 8、低 9，已全部处理） |
| [report/screenshots/](screenshots/) | 中英设置界面、油猴实机、知识库与新闻截图 |

## 2. 基线与全量镜像

- 基线入口：`index.html`、`/manifest.webmanifest`、主 bundle `assets/index-CimZglF5.js`、样式 `assets/index-DROug-G6.css`。
- 镜像结果：**118 个 200 文件，5,759,261 字节**；逐文件 MD5 在 `site/MIRROR.md5`，结构化响应记录在 `site/mirror-manifest.json`。
- 覆盖：入口与清单、主 JS/CSS、4 个动态 chunk、4 个字体、项目/功能/事件/飞船图标、全部 32 组横幅、2 张知识库配图、PWA 图标。
- 面板巡检发现并按名补抓的图标：`factory-arm`、`furnace`、`rocket-thruster`、`cargo-crate`、`chat-bubble`、`laser-turret`、`delivery-drone`、`fuel-tank`（均 SVG）。补抓后全部面板网络 404 为 0。
- `mirror-manifest.json` 中保留一条 `/favicon.ico` 探测记录（上游返回 404）；原站实际使用 `/icons/asteroid.svg` 作为 favicon。
- 公开叙事快照：`mirror-data/public/` 保存知识库 2 篇、新闻 22 篇（含各自正文 HTML）、活动 1 个与 readiness。
- 未打包：访客测试令牌、账号资料、玩家进度、聊天记录、评论、管理后台接口；这些是动态私有数据。

## 3. 文本载体清点与翻译覆盖

| 载体 | 规模 | 状态 |
|---|---:|---|
| 运行态词典 `p` 字符串 | 1,836 个字符串 + 276 个插值函数 | 自然语言字符串全部译出；函数 276/276 有规则 |
| bundle 静态字符串候选（词典外） | 1,988 条候选（含大量 CSS/技术/脏话过滤噪声） | 去噪后自然语言全部译出；跳过项逐类核对 |
| 界面语料分片 | 14 片，2,960 条译文 | 合并重复/冲突 0 |
| 动态插值模板 | 395 条规则，覆盖 276 个函数 | 原作者风格多变体、单复数、条件分支均覆盖 |
| 占位符整句规则 | 14 条（`{x}`、`{y}`、`{homeX}`、`{homeY}`、`{stationName}`、`{componentName}`） | 0 缺占位符 |
| 手工补充规则（编译进运行时） | 168 条（含名称组合、坐标/属性、装备/激光名、设计包、通知嵌套、教程片段、无燃料穿梭机，以及维护期补充的内联生成天赋/钱包/飞艇描述/项目提示/世界通知、精炼投入产出与紧凑计时、具体蓝图名/专精船模名/可部署设施蓝图/44 条职业称号规则、勘测完成通知组合规则） | 395 模板 + 14 占位符 + 168 补充 = 最终规则总数 577 |
| 叙事块纯文本规则 | 586 条 | 用于油猴模式的富文本段落兜底 |
| 富文本 HTML 块映射 | 592 条 | 保留按钮/粗体/链接；3 条同文异译仅为不同日志中「感谢」「分享想法」等短句的合宜上下文差异 |
| 维基指南（渲染后） | 13 / 13 篇 | 用游戏自带 Markdown 渲染器构建，中文小标题/列表/正文完整 |
| 知识库 | 2 / 2 篇 | HTML 标签、属性、坐标按钮逐项对拍 0 差异 |
| 新闻/更新日志 | 22 / 22 篇（title + previewHtml + html） | 标签序列/属性/数值对拍 0 差异 |
| 活动 | 1 个活动（名称、HTML、4 个分区名） | 标签/坐标按钮对拍 0 差异 |
| 界面词典有效条目（运行时归一化后） | 3,020 个唯一键（含维护期人工覆盖） | 无空译文、无重复冲突 |

说明：上表「候选」包含 React 内部字符串、CSS 选择器、URL、键盘事件名、脏话过滤表等，不属展示文本。2,960 条界面译文之外的自然语言缺失经 Web 运行时巡检与工具补齐。

### 3.1 维护期反馈修订（2026-12-15）

玩家截图反馈玩家 → 天赋 → 废料处理员摘要显示 `30% recovery (等级 0)`。根因是天赋摘要由 React JSX 中的内联模板字符串生成，未进入 `p` 词典函数清单。已按 [feedback-log.md](feedback-log.md) 的五步闭环处理：

- 单点：`30% recovery` → `30% 回收率`；同生成器的 `+N capacity` → `+N 容量`。
- 同面板：新增玩家四页签巡检，发现并修复钱包格的 `Wallet/Pro coin slot: 0 / 10 Silver Coins.` 朗读标签，以及地图标记里带专精前缀的 `Iron Boomerang`、`Fuelless Porter` 等飞艇类型。
- 同机制：AST 扫出 `p` 之外带插值的内联模板，新增 49 条规则覆盖可见的飞艇/无人机说明、燃料与充能文本、弹弓加速价格、训练手册摘要、项目进度、排行榜点数字样及世界通知；另补 7 个人工术语/通知标题覆盖。
- 回归：报告反馈字符串、相邻变体、主界面、四玩家页签、全部面板及原站油猴脚本均复测，结果见下文与台账。

同日晚些时候的第二轮反馈为教程「返回 Directorate HQ」：词典的 `Return to {stationName}` 已被编译为占位符规则，但捕获到的站名未送入翻译；手工的返回教程尾句规则又把句点一并纳入捕获，导致 `Directorate HQ.` 查不到词典。现已让全部 14 条占位符规则自动翻译捕获到的已知站名/组件名，修正尾句标点归属，并补齐标题的 `Return to <站名>` 规则；含句点/不含句点、`Veyra HQ`、`Binary Compass Point`、自定义站名及全部占位符教程正文共 22 段样例（含独立尾句、带/不带句点、无前导句点片段）已复测，详见 [feedback-log.md](feedback-log.md) 与 `recon/placeholder-regression.log`。最终手工规则 145 条、总规则 554 条。

第三轮反馈为精炼任务卡的 `120 m³ input → 21.08 m³ 产出` 与 `就绪倒计时 19M 55S`：通用 `extra.qtyM3` 抢先匹配并留下半英半中，现新增更专一的 `extra.mInputMOutput` 并给通用规则加负向排除；计时器原始 `19m 55s` 因单字母单位未通过双字母检测而被捕获翻译跳过，现引擎单独识别紧凑时长，并为 `h/m/s` 三档与 H/M 两档补齐大小写兼容规则。`src/test-strings.json` 与 `recon/refiner-timer-tests2.log` 保存 33 段样例，最终手工规则 152 条、总规则 561 条。

第四轮反馈为具体蓝图名、职业称号与自定义船名：为 11 种型号 × I–IV 等级及其专精材料/无燃料前缀补齐具体蓝图和船模规则，并补齐可部署空间站、精炼炉、维拉合金精炼炉、存储单元、雷达 5 种设施蓝图，为 11 个职业 × 4 个等级补齐 44 条人物头衔规则（Drone Pilot → 无人机飞行员；Refiner/Printer/Fabricator 作头衔时用精炼师/打印师/制造师，设备名称场景保持精炼炉/打印机/制造机），并补 `Tender` → 补给艇。`Core Breach` 定位为玩家公开自定义船名，按用户数据保留原样。`src/test-feedback4.json` 与 `recon/feedback4-after.log` 固定 174 段样例（含 5 种可部署设施蓝图），最终手工规则 167 条、总规则 576 条、词典条目 3,058。

第五轮反馈为地图坐标浮窗「10 其他玩家s 此处」：玩家计数与 `here` 是同一 `<li>` 内的兄弟文本节点，单字母复数后缀 `s` 被旧双字母门槛跳过。引擎 `processText` 现区分上下文：地图浮窗内移除复数后缀及其分隔空格，组成「10 名其他玩家在此处」；同机制用于抵达倒计时的 `.travel-arrival-time` 单独 `s` 改为「秒」，例如「抵达还需 12秒」。`tools/test_tooltip_context.mjs` 用真实引擎处理相同 DOM 文本节点夹具并做中→英→中往返，记录见 `recon/tooltip-context-tests.log` 与 `recon/audit/tooltip-context.json`。本轮为引擎逻辑与人工覆盖修订，规则总数保持 576、词典条目 3,058。

第六轮反馈为边境勘测申请完成通知：正文由「项目完成」+「十格勘测结果已分发」+「贡献者表彰」三段可选文案拼成，原有模板只覆盖各段独立文本和「完成+表彰」，现新增 `extra.messageWithSurvey` 递归组合完成句与勘测结果句，再由既有表彰组合规则收尾。已从运行时英文函数生成 12 个完成变体 × 2 阵营 × 5 种附加段组合共 120 条通知全部验证；DOM 夹具确认真实坐标按钮及数据保持原样；游客主界面恰好捕获到这条位于 (-22, -75) 的实机通知，正文已全中文，实屏截图见 [survey-notice-fixed-zh.png](screenshots/survey-notice-fixed-zh.png)。最终手工规则 168 条、总规则 577 条、词典条目 3,058；见 [feedback-log.md](feedback-log.md) 与 `recon/notify-matrix-after.log`、`recon/audit/survey-notice-dom.json`。

第七轮反馈为设计包网格 17 个全大写英文名：既有 `extra.designPackage` 能翻译源数据 Title Case，却未忽略大小写，而物品卡交给 DOM 的展示文本为大写形态。现已为该规则增加 `flags: "i"`，17 项设计包（Station T4；Ship、Shuttle、Fueled Laser、Fueled Engine 各 T1–T4）的 Title Case 与 UPPERCASE 共 22 条样例全部译出，例如 `T4 STATION DESIGN PACKAGE` → `T4 空间站设计包`、`T3 SHUTTLE DESIGN PACKAGE` → `T3 穿梭机设计包`、`T1 FUELED LASER DESIGN PACKAGE` → `T1 燃料激光器设计包`；见 `recon/design-package-tests.log`。本轮为规则大小写兼容修订，规则总数保持 577、词典条目 3,058。

### 3.2 独立审校与集中修订

独立审校覆盖 2,960 条界面译文、22 篇新闻、2 篇知识库与活动，报告 17 项（高 0、中 8、低 9）。已集中修订并回写术语表：

- 语义/指引修正：`open market orders` → 未成交市场订单；教程「通用组件」→「常用组件」；教程分类与按钮名对齐（Copper Mining Laser → 铜采矿激光器）；后台 `Engine changes` → 底层改动；`Return` 键提示 → 按回车键。
- 术语统一：specialized/specialization → 专精；home/home station → 母港/母港空间站；技能头衔统一为学徒/持证/资深/大师；Marketeer → 市场商人；Scrap Handler → 废料处理员；燃料罐 charge → 充能；Integrated Drive → 集成驱动器；Wiki（游戏内）→ 百科；NPC 统一保留 NPC；X Laser Head 统一「X激光头」；station inventory → 空间站库存。
- 截断提示补齐：`Equip a mining laser that supports`、`Scan the ages of` 的词典值已补全；运行期实际由完整函数模板输出，例如「装备一台支持 铁 的采矿激光器。」
- 修订后 `qa_translations` 仅余 2 条含拉丁字母的译文：设计者署名 `Droppy`、网络术语 `HTTPS/localhost`；均为白名单。

## 4. 运行态巡检

### 4.1 测试环境

- 无头 Chromium（本机 Edge 159），视口 1600×1000，`zh-CN`。
- 测试访客：`AtlasOreScout`（仅用于读取公开界面与访客初始状态）。
- 巡检脚本：`tools/audit_local.mjs`、`audit_panels.mjs`、`audit_deep.mjs`、`wiki_tabs.mjs`、`audit_live.mjs`、`audit_live_narrative.mjs`、`verify_switching.mjs`。
- 可见性规则：只统计有布局盒、非 `display:none/visibility:hidden/opacity:0`、不在 `aria-hidden` 内的文本；跳过聊天正文、评论、玩家名节点；`classify_residual.mjs` 再扣除快照中玩家名、自定义飞船名、允许品牌/单位/键盘名与罗马数字。

### 4.2 主界面（`recon/maint7/main.log`，维护修订后最终回归）

- 页面错误 0，控制台错误 0。
- 文本节点扫描：剩余命中均为白名单：`Pro`，以及含玩家名/自定义飞船名的通知与地图标签。
- 属性扫描：剩余命中均为 `Discord` 品牌、玩家名/自定义飞船名组成的标记、含玩家名的通知关闭标签；维护期新增的 `Meep · Fuelless Porter`、`Rednil · Iron Boomerang` 已分别译为 `Meep · 无燃料型搬运者`、`Rednil · 铁回旋镖`，玩家自建名与自定义飞船名保留。
- 无待处理界面英文；主界面截图见 `report/screenshots/live-userscript-zh.png`。

### 4.3 主面板、工具栏、空间站、深层界面

最终结果来自 `recon/final/header.log`、`tools.log`、`station.log`、`deep.log` 与 `recon/final/classified.log`：

- 顶栏 11 个面板（项目、空间站、活动、市场、知识库、飞船、库存目录、声望、玩家、交易记录、Pro）全部打开；网络/页面错误 0。
- 工具 6 个面板（百科、新闻、通知、每日任务、聊天、设置）全部打开；错误 0。
- 空间站 10 个页面（库存、精炼、打印、制造、合同、市场、飞船、船坞、小行星发现、打开空间站）全部打开；错误 0。
- 深层界面：市场搜索页签、新闻正文详情、第二篇知识库、飞船详情、坐标浮窗、设置 5 个页签全部打开；错误 0。
- 玩家窗口 4 个页签（信息、钱包、技能、天赋）逐页打开并扫描文本与 `aria-label`：错误 0；钱包/技能/天赋页除 `Pro`、`XP`、`TP`、玩家名外无拉丁残留，地图属性里的专精飞艇名均为中文。
- 扣除白名单后，上述面板无剩余界面英文：动态捕获的项目名（含 `Traverse Refining Outpost`、`Nebula Bastion Refining Outpost`、`Binary Compass Point`）、制造/精炼/打印列表、合同提示、制造缺口属性、油猴/本地通知关闭标签均已中文化。

### 4.4 维基 17 个页签

- 13 篇指南全部使用中文渲染正文：个性化资料、解锁激光、建造飞船、装备飞船、拆解飞船、制作蓝图、开采、打印、精炼、小行星发现、市场、维拉激光器、阵营声望。
- 4 个参考资料页（材料、打印物品、制成品、飞船）逐项检查：材料全量 21 项中文；打印物品名称全部中文；制成品（激光器/引擎/无人机舱等）名称全部中文；飞船名全部中文。
- 原始残留扫描中，指南仅 `NPC` 品牌命中 1 处；飞船页仅罗马数字 `II/III/IV` 命中 21 处，均属白名单；人工扣除后 **0 漏翻**。

### 4.5 油猴脚本原站实测

- 在真实 `https://play.orefarer.space/` 注入 `dist/orefarer-zh.user.js`，初始中文加载成功，页面错误/控制台错误 0。
- 知识库：标题与正文均为中文（`奇异遗物`、`无声的发现`、`管理局勘测船` 等）；富文本内的坐标按钮保持可点击样式。
- 新闻：首篇详情标题 `0.8.9 更新日志`，正文中文；没有原始英文标题/正文残留。
- 维基：第一页 `打开个人资料` 正文中文；英文原句 `Open your profile` 未出现。
- 事件与通知：新项目、项目完成、贡献者表彰和坐标按钮在同一富文本块中完整显示中文，玩家名保留。

### 4.6 中英切换往返

验证记录见 `recon/audit/switching.json` 与 `recon/maint7/switching.log`。

**本地镜像（设置面板）**：

- 设置 → 通用底部存在唯一 `语言 / Language` 下拉框，默认 `简体中文`。
- 中→英：页面刷新后 `window.__orefarerZH.language = en`，`<html lang=en>`，标题 `Orefarer`，正文含 `Projects`、无中文残留；`orefarer_zh_lang=en` Cookie 使 `/api/lore`、`/api/news` 返回英文原文。
- 英→中：再次切换后标题 `星矿远航`、语言 `zh`、正文中文；选择值恢复「简体中文」。
- 页面错误 0；切换后原有游戏存档键、令牌不变。

**原站油猴脚本**：

- 初始：中文、标题 `星矿远航`、脚本菜单仅一项 `当前语言：简体中文 → 切换 English (Alt+L)`。
- 调用 API/菜单切换英文：标题 `Orefarer`、`lang=en`、正文出现 `Projects`/`Market` 且无中文字段；菜单更新为 `Current language: English → 切换简体中文 (Alt+L)`（旧菜单项被注销，仅一项）。
- 按 `Alt+L`：回到中文、标题/语言/正文恢复；菜单还原为中文标注。
- 三态均 0 页面错误、0 控制台错误。

## 5. 验收清单

- [x] 原版静态基线完整：118 个 200 文件 + MD5/SHA-256 清单，源文件未被改写。
- [x] 术语表先行并回写定译「星矿远航」及审校补充约定。
- [x] 游戏内标题、README、页面标题在中文模式使用定译，英文模式恢复 `Orefarer`。
- [x] 界面/属性/动态模板/通知/维基/叙事全覆盖；占位符缺失 0。
- [x] 叙事标签序列、属性（仅 alt 可译）、坐标按钮数据对拍 0 差异。
- [x] 动态函数 276/276 覆盖；14 个占位符模板 0 缺失；段内坐标按钮拆分句已处理。
- [x] 全量巡检：主页 + 11 顶栏面板 + 6 工具面板 + 10 空间站页 + 深层页 + 17 维基页；页面错误 0。
- [x] 残余英文经白名单分类后，待处理界面漏翻 0。
- [x] 玩家名、自定义飞船名、聊天、评论按用户数据保留；模板只在已知型号/字段上翻译。
- [x] 本地设置面板中英切换与油猴菜单/`Alt+L` 往返均通过。
- [x] 通读独立审校 17 项并集中修订；术语表同步更新。
- [x] 无 commit/push 操作；`.gitignore` 排除依赖、抓取缓存和私有测试会话。
- [x] 网游例外已记录：无残局存档；油猴入口为菜单+快捷键（本地镜像升级为设置面板下拉框）。

## 6. 已知限制与维护

- 服务端进度、账号与动态世界不随静态镜像分发；本地镜像启动时需可访问上游。
- 初始访客可打开的面板已全量实测；后期个人资产（如已解锁的二级以上蓝图库存、满级天赋页等）的界面由同一词典与函数模板静态覆盖，未用高进度账号做全量点击回归。
- 游戏未来新增的文本不在本次语料中；上游发版后按 README「构建与复跑」重抓镜像、重跑巡检并将新残留补入 `manual-overrides.json` 或 `src/rules-extra.json`。
- 维基指南重渲染后自动词条链接可能少于英文版，不影响阅读与操作。
- 维护期从 bundle 静态扫出的内联模板候选中，管理后台专用文案（如封禁、遥测、管理员改名）不在玩家端交付范围；玩家可见的已纳入的新规则以 `report/feedback-log.md` 台账为准。
