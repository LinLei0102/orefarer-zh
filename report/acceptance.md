# 《星矿远航》（Orefarer）汉化验收报告

- 验收版本：汉化层 `1.0.3`（在 `1.0.2` 的 `v0.8.10` 完整汉化基础上，新增启动更新检测、可关闭/恢复的更新提示与脚本菜单入口）
- 上游：<https://play.orefarer.space/>（更新日志标题 `0.8.10 Release Notes - Shuttles and Station Jobs QoL`，客户端协议版本 `0.8.1701`；页面页脚/构建串为 `v0.8.9-2`）
- 验收日期：2026-12-17（Asia/Shanghai）
- 发布状态：本地镜像、`dist/` 成品、GitHub `main` 与 ScriptCat 条目 `9643` 线上均为 `1.0.3`；ScriptCat 直装脚本 1,056,791 字节、SHA-256 `d06607d21cd1a4844b801ef75c7ed129d9d3cbb25d50ad89a61ad0d68cd232a8`，与本地产物一致，且包含 `@grant GM_xmlhttpRequest`，已通过公开元数据与直装文件回读确认。
- 结论：**通过**。119 个静态前端文件全量刷新；新增公告、个人项目、搬运者精炼交付、租赁优化与说明文案已补齐；通知中心历史记录与实机 toast 均按富文本整体翻译；v1.0.3 新增启动更新检测、可关闭/恢复更新提示及脚本菜单开关，专项 39/39 通过；自动巡检未发现待处理的漏翻点。

## 1. 交付物

| 交付物 | 说明 |
|---|---|
| [local-server.mjs](../local-server.mjs) + [site/](../site/) | 可启动的本地汉化镜像与 119 个原始静态文件 |
| [dist/orefarer-zh.user.js](../dist/orefarer-zh.user.js) | 原站油猴脚本，单文件自包含，1,056,791 字节（v1.0.3，含更新检测） |
| [dist/orefarer-zh.js](../dist/orefarer-zh.js) | 本地镜像运行时 |
| [translations/](../translations/) | 分片译文、动态模板、叙事译文、维基 HTML 与人工修订 |
| [glossary.md](../glossary.md) | 术语表与排版约定 |
| [README.md](../README.md) | 使用、构建、跟版与限制说明 |
| [report/review-report.md](review-report.md) | 独立审校记录（17 项：中等 8、低 9，已全部处理） |
| [report/screenshots/](screenshots/) | 中英设置界面、油猴实机、知识库、新闻、通知中心修复与更新提示截图 |

## 2. 基线与全量镜像

- 基线入口：`index.html`、`/manifest.webmanifest`、主 bundle `assets/index-Beh1C1B1.js`（SHA-256 `851c4e1e960cd9c2c73bf9710120ea900e7f8275b0f435484bd4cb351f07cb6e`）、样式 `assets/index-E1bTx9W8.css`（SHA-256 `eff0f6cae9cad34fe30fa950de78fa857784f6e1e53d5cb709ca7e1b582d8059`）。
- 镜像结果：**119 个文件全部返回 200，共 5,772,766 字节**；逐文件 MD5 在 `site/MIRROR.md5`，结构化响应记录在 `site/mirror-manifest.json`。
- 覆盖：入口与清单、主 JS/CSS、5 个按需加载的 JS/CSS 资源（含移动端、图表及 web chunk）、4 个字体、项目/功能/事件/飞船图标、全部 62 个横幅文件、2 张知识库配图、PWA 图标。
- 面板巡检发现并按名补抓的图标：`factory-arm`、`furnace`、`rocket-thruster`、`cargo-crate`、`chat-bubble`、`laser-turret`、`delivery-drone`、`fuel-tank`（均 SVG）。补抓后全部面板网络 404 为 0。
- 清单无失败或 404 探测项；原站使用 `/icons/asteroid.svg` 作为 favicon，该资源已在镜像内。`mirror_assets.mjs` 现从线上入口递归发现资源，覆盖带哈希的入口、`./` 相对导入及 bundle 中 `assets/...` 映射；重跑可从仓库已提交清单自动完成刷新。
- 公开叙事快照：`mirror-data/public/` 保存知识库 2 篇、新闻 23 篇（含各自正文 HTML）、活动 1 个与 readiness。
- 未打包：访客测试令牌、账号资料、玩家进度、聊天记录、评论、管理后台接口；这些是动态私有数据。

## 3. 文本载体清点与翻译覆盖

| 载体 | 规模 | 状态 |
|---|---:|---|
| 运行态词典 `p` 字符串 | 1,837 个字符串 + 276 个插值函数（新版新增 `Personal projects`） | 自然语言字符串全部译出；函数 276/276 有规则 |
| bundle 静态字符串候选（词典外） | 3,669 条候选（含大量 CSS/技术/脏话过滤噪声） | 去噪后自然语言全部译出；v0.8.10 新增展示文案均已纳入 |
| 界面语料分片 | 14 片，2,960 条初始译文 | 合并重复/冲突 0；新版增补走人工覆盖与规则 |
| 动态插值模板 | 395 条规则，覆盖 276 个函数 | 原作者风格多变体、单复数、条件分支均覆盖 |
| 占位符整句规则 | 14 条（`{x}`、`{y}`、`{homeX}`、`{homeY}`、`{stationName}`、`{componentName}`） | 0 缺占位符 |
| 手工补充规则（编译进运行时） | 184 条（在原 168 条基础上新增搬运者精炼交付、精炼费率、租赁到期/逾期/调槽、迁往精炼站、手动经验角色语境等 16 条） | 395 模板 + 14 占位符 + 184 补充 = 最终规则总数 593 |
| 叙事块纯文本规则 | 602 条 | 用于油猴模式的富文本段落兜底 |
| 富文本 HTML 块映射 | 608 条 | 保留按钮/粗体/链接；3 条同文异译仅为不同日志中「感谢」「分享想法」等短句的合宜上下文差异 |
| 维基指南（渲染后） | 13 / 13 篇 | 用游戏自带 Markdown 渲染器构建，中文小标题/列表/正文完整 |
| 知识库 | 2 / 2 篇 | HTML 标签、属性、坐标按钮逐项对拍 0 差异 |
| 新闻/更新日志 | 23 / 23 篇（title + previewHtml + html，含 `0.8.10 更新日志 —— 穿梭机与空间站任务优化`） | 标签序列/属性/数值对拍 0 差异 |
| 活动 | 1 个活动（名称、HTML、4 个分区名） | 标签/坐标按钮对拍 0 差异 |
| 界面词典条目 | 14 片原始 2,960 条；合并 75 条人工覆盖后的构建词典 3,083 项；运行时归一化 3,044 个键 | 无空译文、无分片重复冲突；`qa_translations` 仅剩设计者署名 `Droppy` 与 `HTTPS/localhost` 白名单残留 |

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

### 3.1.1 跟版上游 v0.8.10（2026-12-17）

上游发布 `0.8.10 Release Notes - Shuttles and Station Jobs QoL`，新增个人打印/制造项目、搬运者精炼交付、个人空间站远程设施与租用槽位动态调整。本轮处理结果：

- **基线刷新**：入口 bundle 更新为 `index-Beh1C1B1.js`（1,146,421 字节）与 `index-E1bTx9W8.css`（137,371 字节）；重抓 119 个静态文件/5,772,766 字节，清理旧哈希文件。公开新闻新增 `release-0-8-10` 并完成整篇中文翻译（含小标题、加粗按钮名、预览与原正文），新闻总数 23；知识库、活动与 readiness 内容经对拍未变。
- **截图漏翻根因**：玩家反馈的「燃料补给 at (-21, 46), …」不是单纯少一个词条，而是**通知中心「管理局」分类的历史记录**与主屏 toast 的 DOM 不同。toast 位于 `.level-notice-copy strong`，旧引擎会把整段富文本连同坐标按钮一起翻译；历史记录位于 `.notification-log p`，旧引擎只逐个文本节点匹配词典，于是 `The Directorate`→管理局、` has finished work on `→已完成以下工作：、`Fuel Resupply`→燃料补给、` at ` 无匹配等被拼成半英半中。现 `processText` 同时把 `.notification-log p` 作为含坐标按钮的整段处理，仍用同一 `processButtonBlock` 切分写回，按钮文字、`data-coordinate-x/y` 与点击事件保持不变。本地真实游客通知（`completionVariant: 6`，坐标 `(-19, -33)`）在通知中心显示为「管理局已完成位于 (-19, -33) 的燃料补给，恒星尖塔仓储前哨站的工作。……」。三个文案变体（`confirms that` / `has finished work on` / `has approved`）的 DOM 夹具完成中→英→中往返，按钮点击仍记录 1 次；见 [notification-history-0810-zh.png](screenshots/notification-history-0810-zh.png)、`tools/test_v0810_dom.mjs`、`recon/maint8/v0810-history-dom.json`。
- **新版文案补译**：补充 23 条人工覆盖（`Personal projects/Personal project`→个人项目，`Turn into project`→转为项目，`Start project`→启动项目，`Deliver to`→交付至，`Refinery`→精炼炉，`Refining fee`→精炼费用，项目材料/取消/撤回/等待生产线/保留生产线等全部状态句，新增「已分配或租用的仓储槽位会勘测所在格……」与可部署空间站两段说明）。版本串与 `cancelled` 已由现有词典处理。
- **动态组合补规则**：新增 16 条规则，覆盖搬运者/定制名飞船靠港后 `Queued … m³/items for refining. Fee: … credits.`（如「搬运者已停靠于穿越精炼前哨站 (-11, 29)。已将 120 m³ 货物加入精炼队列。费用：21 信用点。」）、精炼失败时保留货物句、精炼费用/累计欠款/付款后更新槽位、`N rented slots · payment overdue`、`credits per 24h`、`Revoke access for …`、`Relocate to: … (坐标)`、精炼费率公式 `Per m³ of refined output: … Directorate + … station owner = … credits`、手续费清单及手动经验句。手动经验句的 `Printer`/`Fabricator` 是相邻兄弟文本节点，新增 `p.status` 语境把人物职业译为打印师/制造师，设备名仍保持打印机/制造机。
- **新版验证**：`node tools/test_v0810_translations.mjs` 共 31 条期望输出全部通过（31/31，页面错误 0）；`node tools/test_v0810_dom.mjs` 真实引擎富文本往返通过；`audit_live_narrative` 在原站油猴模式打开 0.8.10 更新详情，确认中文标题/正文存在且英文原标题不存在，实屏见 [live-news.png](screenshots/live-news.png)。
- **最终统计**：词典构建条目 3,083；手工补充规则 184 条；总规则 `395 + 14 + 184 = 593`；叙事块规则 602 条；HTML 块映射 608 条；维基 13 篇；新闻 23 篇；0 占位符缺失。

### 3.2 独立审校与集中修订

独立审校覆盖 2,960 条界面译文、22 篇新闻、2 篇知识库与活动，报告 17 项（高 0、中 8、低 9）。已集中修订并回写术语表：

- 语义/指引修正：`open market orders` → 未成交市场订单；教程「通用组件」→「常用组件」；教程分类与按钮名对齐（Copper Mining Laser → 铜采矿激光器）；后台 `Engine changes` → 底层改动；`Return` 键提示 → 按回车键。
- 术语统一：specialized/specialization → 专精；home/home station → 母港/母港空间站；技能头衔统一为学徒/持证/资深/大师；Marketeer → 市场商人；Scrap Handler → 废料处理员；燃料罐 charge → 充能；Integrated Drive → 集成驱动器；Wiki（游戏内）→ 百科；NPC 统一保留 NPC；X Laser Head 统一「X激光头」；station inventory → 空间站库存。
- 截断提示补齐：`Equip a mining laser that supports`、`Scan the ages of` 的词典值已补全；运行期实际由完整函数模板输出，例如「装备一台支持 铁 的采矿激光器。」
- 修订后 `qa_translations` 仅余 2 条含拉丁字母的译文：设计者署名 `Droppy`、网络术语 `HTTPS/localhost`；均为白名单。

## 4. 运行态巡检

### 4.1 测试环境

- 无头 Chromium（本机 Edge 159），视口 1600×1000，`zh-CN`。
- 测试访客：`VegaSurveyScout`（2026-12-17 新建，仅用于读取公开界面、通知与访客初始状态；旧游客会话已过期并仅留本机备份）。
- 巡检脚本：`tools/audit_local.mjs`、`audit_panels.mjs`、`audit_deep.mjs`、`wiki_tabs.mjs`、`audit_live.mjs`、`audit_live_narrative.mjs`、`verify_switching.mjs`。
- 可见性规则：只统计有布局盒、非 `display:none/visibility:hidden/opacity:0`、不在 `aria-hidden` 内的文本；跳过聊天正文、评论、玩家名节点；`classify_residual.mjs` 再扣除快照中玩家名、自定义飞船名、允许品牌/单位/键盘名与罗马数字。

### 4.2 主界面（`recon/maint8/local.log`，v0.8.10 跟版回归）

- 页面错误 0，控制台错误 0。
- 文本节点扫描：剩余命中仅为白名单 `Pro`。
- 属性扫描：剩余命中均为 `Discord` 品牌与玩家名/自定义飞船名组成的标记，例如 `Hextrasher - BX-002 · 回旋镖航行中`；玩家自建名与自定义飞船名保留、已知船型为中文。
- 无待处理界面英文；主界面截图见 `report/screenshots/live-userscript-zh.png`。

### 4.3 主面板、工具栏、空间站、深层界面

最终结果来自 `recon/maint8/audit_panels_mjs_{header,tools,station}.log`、`audit_deep_mjs.log`、`classify_residual_mjs.log`：

- 顶栏 11 个面板（项目、空间站、活动、市场、知识库、飞船、库存目录、声望、玩家、交易记录、Pro）全部打开；网络/页面错误 0。
- 工具 6 个面板（百科、新闻、通知、每日任务、聊天、设置）全部打开；错误 0。
- 空间站 10 个页面（库存、精炼、打印、制造、合同、市场、飞船、船坞、小行星发现、打开空间站）全部打开；错误 0。
- 深层界面：市场搜索页签、新闻正文详情、第二篇知识库、飞船详情、坐标浮窗、设置 5 个页签全部打开；错误 0。
- 玩家窗口 4 个页签（信息、钱包、技能、天赋）逐页打开并扫描文本与 `aria-label`：错误 0；钱包/技能/天赋页除 `Pro`、`XP`、`TP`、玩家名外无拉丁残留，地图属性里的专精飞艇名均为中文。
- 扣除玩家名/自定义飞船名、`Pro` 等白名单后，`classify_residual` 报告 `FLAGGED PANELS 0`，无待处理界面英文。
- 另对通知中心实际记录执行定向检查：`tools/probe_notifications.mjs` 打开「管理局」分类并读取 `.notification-log p`，确认通知正文整段中文、坐标按钮保留；见 [notification-history-0810-zh.png](screenshots/notification-history-0810-zh.png)。

### 4.4 维基 17 个页签

- 13 篇指南全部使用中文渲染正文：个性化资料、解锁激光、建造飞船、装备飞船、拆解飞船、制作蓝图、开采、打印、精炼、小行星发现、市场、维拉激光器、阵营声望。
- 4 个参考资料页（材料、打印物品、制成品、飞船）逐项检查：材料全量 21 项中文；打印物品名称全部中文；制成品（激光器/引擎/无人机舱等）名称全部中文；飞船名全部中文。
- 原始残留扫描中，指南仅 `NPC` 品牌命中 1 处；飞船页仅罗马数字 `II/III/IV` 命中 21 处，均属白名单；人工扣除后 **0 漏翻**。

### 4.5 油猴脚本原站实测

- 在真实 `https://play.orefarer.space/` 注入 `dist/orefarer-zh.user.js`，初始中文加载成功，页面错误/控制台错误 0。
- 知识库：标题与正文均为中文（`奇异遗物`、`无声的发现`、`管理局勘测船` 等）；富文本内的坐标按钮保持可点击样式。
- 新闻：首篇详情标题 `0.8.10 更新日志 —— 穿梭机与空间站任务优化`，正文中文；没有原始英文标题/正文残留；评论区玩家自写内容按设计原样保留。实屏见 [live-news.png](screenshots/live-news.png)。
- 维基：第一页 `打开个人资料` 正文中文；英文原句 `Open your profile` 未出现。
- 事件与通知：新项目、项目完成、贡献者表彰和坐标按钮在同一富文本块中完整显示中文，玩家名保留。

### 4.6 中英切换往返

验证记录见 `recon/audit/switching.json` 与 `recon/maint8/verify_switching_mjs.log`（汉化层 `1.0.2`，本地与油猴均 0 错误）。

**本地镜像（设置面板）**：

- 设置 → 通用底部存在唯一 `语言 / Language` 下拉框，默认 `简体中文`。
- 中→英：页面刷新后 `window.__orefarerZH.language = en`，`<html lang=en>`，标题 `Orefarer`，正文含 `Projects`、无中文残留；`orefarer_zh_lang=en` Cookie 使 `/api/lore`、`/api/news` 返回英文原文。
- 英→中：再次切换后标题 `星矿远航`、语言 `zh`、正文中文；选择值恢复「简体中文」。
- 页面错误 0；切换后原有游戏存档键、令牌不变。

**原站油猴脚本**：

- 初始：中文、标题 `星矿远航`、脚本菜单仅一项 `当前语言：简体中文 → 切换 English (Alt+L)`。
- 调用 API/菜单切换英文：标题 `Orefarer`、`lang=en`、正文出现 `Projects`/`Market` 且无中文字段；三个菜单项均刷新为英文：`Current language: English → 切换简体中文 (Alt+L)`、`Check for updates`、`Update notices: on (click to turn off)`（旧菜单项已注销，不重复）。
- 按 `Alt+L`：回到中文、标题/语言/正文恢复；菜单还原为中文标注。
- 三态均 0 页面错误、0 控制台错误。

### 4.7 更新检测、提示关闭与恢复（v1.0.3，2026-12-17）

- **网络通道**：`dist/orefarer-zh.user.js` 元数据新增 `@grant GM_xmlhttpRequest`，构建 wrapper 优先调用 `GM_xmlhttpRequest`，兼容 `GM.xmlHttpRequest`，仅在非本地镜像的油猴模式启用。请求 `GET https://scriptcat.org/api/v2/scripts/9643?t=<时间戳>`，`Accept: application/json`、`Cache-Control: no-cache`，12 秒超时；响应解析 `data.script.version`。已从命令行实际验证公开接口与带时间戳 URL 均返回 `code:0` 及版本串。
- **版本比较**：`parseVersion` 拆出主/次/修订数字段，`isNewerVersion` 逐段数值比较并兼容预发布后缀；`1.0.10 > 1.0.3` 已纳入测试。远端等于或低于本地不弹更新提示；非法响应/网络错误在启动时静默，在手动检查时转为可见错误。
- **启动检测与提示**：油猴模式在 `DOMContentLoaded` 后约 0.9 秒调用一次检测；若远端更新则在页面右上角显示非模态提示，角色为 `role=status`、`aria-live=polite`，含「发现新版本 vX」「当前版本 vY，ScriptCat 已发布 vX」「前往 ScriptCat 更新」及右上角 `×` 关闭按钮（`aria-label=关闭更新提示`）。提示带 `data-zh-ui=update-notice` 隔离，不参与游戏 DOM 翻译；鼠标/指针事件不向地图传播，宽高自适应小屏。实机布局见 [update-notice-zh.png](screenshots/update-notice-zh.png)（截图使用模拟远端 v1.0.10 触发提示）。
- **关闭记忆与恢复**：`GM_setValue('updateDismissedVersion', remote)` 记录被 `×` 关闭的版本；同一版本刷新页面不再自动弹出，菜单第三项变为「恢复更新提示（当前已关闭）」。点击恢复会清除关闭记录并立即重显已缓存的新版提示，无需重复请求；若远端又发布更高版本，即使旧版被叉掉也会重新提示并清除旧记录。
- **提示开关**：菜单第三项本身是状态开关。开启且无关闭记录时显示「更新提示：已开启（点此关闭）」，点击后持久化 `GM_setValue('updateNoticesEnabled', false)`、立即隐藏提示、刷新后保持关闭；关闭状态显示「恢复更新提示（当前已关闭）」，点击恢复后重显/重新检测。自动提示关闭时，手动「检查更新」仍会显示本次检查结果。
- **手动检查**：脚本菜单第二项「检查更新」调用同一检测流程，并在提示区呈递时态：检查中「正在检查更新」→ 有新版本显示持久更新提示 / 已最新显示「已是最新版本」/ 失败显示「检查更新失败」。手动结果只临时显示，点 `×` 即可收起且不会误关后续自动提醒（手动发现更新并关闭后仅记录该版本已忽略）。
- **语言与协作**：提示和三条菜单均随中→英切换更新；本地镜像不调用 ScriptCat、不注入更新提示，不影响原镜像设置语言逻辑。控制台 API 新增 `checkForUpdates()`、`toggleUpdateNotices()`、`getUpdateState()`。
- **专项验收**：`node tools/test_update_checker.mjs` 使用独立本地 HTTP 页面与模拟 GM 通道，**39/39** 断言通过、页面错误 0：覆盖启动自动请求 URL/方法、等版本静默、`1.0.10` 数值比较、手动检查最新/错误/更新、关闭按钮及 aria、关闭版本跨刷新持久化、恢复立即重显且不重复请求、恢复后下次启动再提示、提示开关关闭与跨刷新保持、关闭状态手动检查仍可见、更新版本覆盖旧忽略、英文菜单与提示、旧远端/非法响应/超时不误报。结果见 `recon/audit/update-checker.json`、`recon/update-checker/update-checker.log`。
- **回归**：既有 `test_v0810_translations` 31/31、`test_v0810_dom` 三变体往返、`verify_switching` 本地/油猴语言往返与菜单显示均通过、0 页面错误；脚本 `node --check` 通过。原站实机模拟新版提示另见 `recon/update-checker/live-update-notice.log`（`version=1.0.3`、远端 `1.0.10`、三条中文菜单、页面错误 0）。

## 5. 验收清单

- [x] 原版静态基线完整：119 个 200 文件 + MD5/SHA-256 清单，源文件未被改写。
- [x] 术语表先行并回写定译「星矿远航」及审校补充约定。
- [x] 游戏内标题、README、页面标题在中文模式使用定译，英文模式恢复 `Orefarer`。
- [x] 界面/属性/动态模板/通知/维基/叙事全覆盖；占位符缺失 0。
- [x] 叙事标签序列、属性（仅 alt 可译）、坐标按钮数据对拍 0 差异。
- [x] 动态函数 276/276 覆盖；14 个占位符模板 0 缺失；段内坐标按钮拆分句已处理。
- [x] 全量巡检：主页 + 11 顶栏面板 + 6 工具面板 + 10 空间站页 + 深层页 + 玩家四页签 + 17 维基页 + 通知中心历史；页面错误 0。
- [x] v0.8.10 新增公告、展示文案与动态组合通过专项期望测试（31/31）及 DOM 往返（3/3）。
- [x] v1.0.3 更新检测、版本比较、启动/手动检查、提示关闭持久化、恢复开关及中英文提示通过专项测试（39/39），原站脚本与既有本地化回归通过。
- [x] 残余英文经白名单分类后，待处理界面漏翻 0。
- [x] 玩家名、自定义飞船名、聊天、评论按用户数据保留；模板只在已知型号/字段上翻译。
- [x] 本地设置面板中英切换与油猴菜单/`Alt+L` 往返均通过。
- [x] 通读独立审校 17 项并集中修订；术语表同步更新。
- [x] 构建只由仓库内译文、规则与引擎复现；`.gitignore` 排除依赖、抓取缓存和私有测试会话，本轮未将访客凭据写入成品或仓库。
- [x] 网游例外已记录：无残局存档；油猴入口为菜单+快捷键（本地镜像升级为设置面板下拉框）。

## 6. 已知限制与维护

- 服务端进度、账号与动态世界不随静态镜像分发；本地镜像启动时需可访问上游。
- 初始访客可打开的面板、公告、知识库、通知中心真实记录已全量实测；v0.8.10 的个人项目、搬运者精炼交付、个人空间站槽位租赁等高进度入口无法用新游客直接打开，采用「运行时词典 diff + 新代码范围 AST 字符串清点 + 真实引擎 31 条期望输出 + 富文本 DOM 夹具」覆盖，未用高进度账号做这些新入口的完整点击回归。
- 游戏未来新增的文本不在本次语料中；上游发版后按 README「构建与复跑」重抓镜像、重跑巡检并将新残留补入 `manual-overrides.json` 或 `src/rules-extra.json`。
- 维基指南重渲染后自动词条链接可能少于英文版，不影响阅读与操作。
- 维护期从 bundle 静态扫出的内联模板候选中，管理后台专用文案（如封禁、遥测、管理员改名）不在玩家端交付范围；玩家可见的已纳入的新规则以 `report/feedback-log.md` 台账为准。
