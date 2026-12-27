# 《星矿远航》（Orefarer）汉化验收报告

- 验收版本：汉化层 `1.0.7`（在 `v0.9.1` 跟版基础上补齐 4 处漏翻，并保留 `1.0.6` 下拉选择修复与全部既有修复）
- 上游：<https://play.orefarer.space/>（页面版本 `v0.9.1`、运行时 `v0.9.1-1`，主 bundle `index-j140y4PF.js` / 样式 `index-GGjZabBb.css`；最新原文公告为 `0.9.1 Patch Notes`，公开新闻总数 26，含 `0.9.0`、`0.9.1`）
- 验收日期：2026-12-20（Asia/Shanghai），2026-12-21 补充 v1.0.6 下拉修复与 v1.0.7 漏翻补修验收
- 发布状态：本地镜像与 `dist/` 成品已更新为 `1.0.7`；`dist/orefarer-zh.user.js` 为 1,209,946 字节、SHA-256 `a24839576ba13636dd68c1d7a9d24b18b8a715b316ce7b7a44f90dfe7ecdbfd1`，`dist/orefarer-zh.js` 为 1,208,629 字节、SHA-256 `7714130f6e641ceafa24c8ed4a9494e2ff7915ad73b510cd05f8b02d5feb83a3`，沿用 `@grant GM_xmlhttpRequest` 更新检测。GitHub 推送与 ScriptCat 条目 `9643` 自动同步记录见 §4.10–§4.12。
- 结论：**通过**。135 个静态前端文件全量刷新至上游 `v0.9.1`；新增 `0.9.0`/`0.9.1` 两篇公告全文、16 篇指南全量中文重写（新增矿石品质、如何使用无人机、如何获取晶体）、人工覆盖 93 → 755 条、补充规则 190 → 244 条；v0.9.1 专项 57/57、v0.8.11 32/32、v0.8.10 31/31、公告 DOM 30/30、通知 DOM 3/3、更新检测 39/39 全部通过，全量巡检 0 错误。人工复核后未发现待处理界面漏翻。

## 1. 交付物

| 交付物 | 说明 |
|---|---|
| [local-server.mjs](../local-server.mjs) + [site/](../site/) | 可启动的本地汉化镜像与 135 个原始静态文件（6,537,164 字节） |
| [dist/orefarer-zh.user.js](../dist/orefarer-zh.user.js) | 原站油猴脚本，单文件自包含，1,209,946 字节（v1.0.7，含更新检测） |
| [dist/orefarer-zh.js](../dist/orefarer-zh.js) | 本地镜像运行时，1,208,629 字节 |
| [translations/](../translations/) | 分片译文、动态模板、叙事译文、维基 HTML 与人工修订 |
| [glossary.md](../glossary.md) | 术语表与排版约定 |
| [README.md](../README.md) | 使用、构建、跟版与限制说明 |
| [report/review-report.md](review-report.md) | 独立审校记录（17 项：中等 8、低 9，已全部处理） |
| [report/screenshots/](screenshots/) | 中英设置界面、油猴实机、知识库、新闻、0.8.11 更新日志表格、通知中心修复、新版主界面/调校/生产页与更新提示截图 |

## 2. 基线与全量镜像

- 基线入口：`index.html`、`/manifest.webmanifest`、主 bundle `assets/index-Ckb3zL2Z.js`（1,149,469 字节，SHA-256 `7812a088a61e85708bfe48bc336d773ad2f59323c86ea461b2dff7f5e6a7a85a`）、样式 `assets/index-C1M7vF05.css`（137,609 字节，SHA-256 `b631a334e24154d9e109c5a3138139ae825d247343f303c9ff061ed37f6d414b`）。
- 镜像结果：**119 个文件全部返回 200，共 5,776,052 字节**（本次抓取 `2026-12-19T03:58:09.415Z`）；逐文件 MD5 在 `site/MIRROR.md5`，结构化响应记录在 `site/mirror-manifest.json`。
- 覆盖：入口与清单、主 JS/CSS、5 个按需加载的 JS/CSS 资源（含移动端、图表及 web chunk）、4 个字体、项目/功能/事件/飞船图标、全部 62 个横幅文件、2 张知识库配图、PWA 图标。
- 面板巡检发现并按名补抓的图标：`factory-arm`、`furnace`、`rocket-thruster`、`cargo-crate`、`chat-bubble`、`laser-turret`、`delivery-drone`、`fuel-tank`（均 SVG）。补抓后全部面板网络 404 为 0。
- 清单无失败或 404 探测项；原站使用 `/icons/asteroid.svg` 作为 favicon，该资源已在镜像内。`mirror_assets.mjs` 现从线上入口递归发现资源，覆盖带哈希的入口、`./` 相对导入及 bundle 中 `assets/...` 映射；重跑可从仓库已提交清单自动完成刷新。
- 公开叙事快照：`mirror-data/public/` 保存知识库 2 篇、新闻 24 篇（含各自正文 HTML）、活动 1 个与 readiness。
- 未打包：访客测试令牌、账号资料、玩家进度、聊天记录、评论、管理后台接口；这些是动态私有数据。

## 3. 文本载体清点与翻译覆盖

| 载体 | 规模 | 状态 |
|---|---:|---|
| 运行态词典 `p` 字符串 | 1,837 个自然语言字符串 + 276 个插值函数（提取树共 2,113 个叶子字符串，含其他配置） | 自然语言字符串全部译出；函数 276/276 有规则；v0.8.11 未新增键名 |
| bundle 静态字符串候选（词典外） | 3,673 条候选（含大量 CSS/技术/脏话过滤噪声） | 去噪后自然语言全部译出；v0.8.11 新增展示文案均已纳入 |
| 界面语料分片 | 14 片，2,960 条初始译文 | 合并重复/冲突 0；新版增补走人工覆盖与规则 |
| 动态插值模板 | 395 条规则，覆盖 276 个函数 | 原作者风格多变体、单复数、条件分支均覆盖 |
| 占位符整句规则 | 14 条（`{x}`、`{y}`、`{homeX}`、`{homeY}`、`{stationName}`、`{componentName}`） | 0 缺占位符 |
| 手工补充规则（编译进运行时） | 190 条（v1.0.4 新增采矿激光器整句组合、材料并列与船坞状态等 6 条） | 395 模板 + 14 占位符 + 190 补充 = 最终规则总数 599 |
| 叙事块纯文本规则 | 613 条 | 用于油猴模式的富文本段落兜底 |
| 富文本 HTML 块映射 | 619 条 | 保留按钮/粗体/链接；3 条同文异译仅为不同日志中「感谢」「分享想法」等短句的合宜上下文差异 |
| 维基指南（渲染后） | 13 / 13 篇 | 用游戏自带 Markdown 渲染器构建，中文小标题/列表/正文完整 |
| 知识库 | 2 / 2 篇 | HTML 标签、属性、坐标按钮逐项对拍 0 差异 |
| 新闻/更新日志 | 24 / 24 篇（title + previewHtml + html，含 `0.8.11 更新日志 —— 船坞生产线与蓝图耗时调整`） | 标签序列/属性/数值对拍 0 差异 |
| 活动 | 1 个活动（名称、HTML、4 个分区名） | 标签/坐标按钮对拍 0 差异 |
| 界面词典条目 | 14 片原始 2,960 条；合并 93 条人工覆盖后的构建词典 3,102 项 | 无空译文、无分片重复冲突；`qa_translations` 仅剩设计者署名 `Droppy`、`HTTPS/localhost` 及罗马等级 `Tier III → III 级` 白名单残留 |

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

### 3.1.2 动力采矿激光器整句漏翻与跟进上游 v0.8.11（2026-12-19）

玩家截图显示精炼/打印站的动力采矿激光器说明卡：标题「T1 液氢动力铁采矿激光器」、材料与设计包已经是中文，但描述整段仍为英文。该问题的触发串为：

> `T1 mining laser · Mines Iron and Ice at 0.115 m³/s. Requires a T1 or higher ship. Requires Liquid Hydrogen Cartridge. Drains 2.5% of one cartridge per minute while mining; stops when fuel runs out.`

- **根因（组合文本，不是缺一个材料词条）**：bundle 的装备描述生成器把 `p.client.fabricationDescription.tMiningLaserMinesAtMS(…, tier, materials, rate, tier)` 与可选的 `p.shared.poweredMining.description(cartridgeName, percent)` 直接首尾拼接；旧词典把两段各自单独译出，运行时正则又整串锚定，因此整句无法命中任何一个模板。两个函数在 v0.8.10 与 v0.8.11 都存在且未变，问题在运行时组合层，跟版 diff 不是唯一入口。生成器另有一条合金分支：用内联模板描述「同一颗小行星上的两处矿藏 + 主要/次要材料占比 + 合金品质下降」，再接同一个燃料消耗后缀；该分支的无动力与有动力整句此前均未覆盖。
- **修复**：保留并复用已有基础句和燃料句译文；新增 `extra.poweredMiningLaserDescription` 一次匹配「标准说明 + 燃料说明」，新增 `extra.alloyMiningLaserDescription`、`extra.poweredAlloyMiningLaserDescription` 覆盖合金两态；`extra.materialAnd` 把递归捕获的材料并列翻成中文，`tr` 继续翻译燃料罐名等已知术语。另新增 `extra.deliveredPercent`（已交付 N%）与 `extra.cancelledStacksToWithdraw`（已取消 · N 组物资待取回），前者服务新版船坞交付进度，后者为代码内插值拼接。
- **玩家可见结果**：截图原串现在整段输出 `T1 采矿激光器 · 开采铁和冰，速度为 0.115 m³/s。需要一艘 T1 或更高等级的飞船。需要液氢燃料罐。开采时每分钟消耗一个燃料罐的 2.5%；燃料耗尽后停止。` 合金示例：`T2 采矿激光器。以 0.15 m³/s 的速度开采钢，需利用同一颗小行星上的两处矿藏。需要采矿等级 12。主要材料：铁（60%）。次要材料：碳（40%）。任一矿藏的产出率与预期百分比不符时，合金品质都会降低。` 材料名、罐名、数值、百分比与句号均保留，且无动力版本不带燃料句。
- **上游 v0.8.11 基线**：主 bundle 更新为 `assets/index-Ckb3zL2Z.js`，样式为 `assets/index-C1M7vF05.css`，入口引用的 5 个按需资源换哈希；119 个静态文件全部抓取成功，共 5,776,052 字节。运行态词典新旧各 2,113 个叶子字符串，40 项变化中 39 项只是压缩后的函数变量重命名，唯一可见值是版本串 `v0.8.11`；但静态字符串和生成器模板仍有新展示文案，不能只看词典差值。
- **新版文案补译**：公告库新增 `release-0-8-11`，新闻达到 24 篇，完整翻译粗体标题、总览、蓝图耗时表、回收规则与交付/空间站条目。游戏界面新增展示句：`Creating this project reserves 1 lane. Available now: <strong>N</strong>.`（创建此项目将预留 1 条生产线。当前可用：）、`Your blueprint lane is occupied at this shipyard.`（此船坞的蓝图生产线已被占用。）、`N% delivered`（已交付 N%）、`Cancelled · N stacks to withdraw`（已取消 · N 组物资待取回），以及新的废料回收说明（回收率初始为 30%，每级废料处理员加 1 个百分点、上限 75%，拆解完成时按该百分比判定是否回收对应蓝图，拆解耗时改用蓝图完整基础复制时间并可受船匠加成）。公告表格术语在人工覆盖中统一：Model/型号、Tier I–IV/I 级至 IV 级、Delver/Atlas/Narwhal/掘进者、擎载者、独角鲸、Wayfarer/Dart/Porter/Boomerang/远行者、飞镖、搬运者、回旋镖、Pioneer I/先驱者 I、Swarmkeeper I/蜂群统领 I、Tender I/补给艇 I，时长单位 h/小时。
- **统计与验证**：人工覆盖 75 → 93 条，手工补充规则 184 → 190 条，总规则 599；构建词典 3,102 项，叙事块规则 613 条，HTML 块映射 619 条，13 篇指南，2 篇知识库，24 篇新闻，占位符缺失 0，词典冲突 0（HTML 块同文异译 3 条为已知良性）。`tools/test_v0811_translations.mjs` 在真实本地镜像页面的 `window.__orefarerZH.translate` 上 **32/32** 通过、页面错误 0；`tools/test_v0811_dom.mjs` 用真实新闻弹窗、真实表格、切换往返 **30/30** 通过，截图见 [v0811-news-zh.png](screenshots/v0811-news-zh.png)。
### 3.1.3 跟进上游 v0.9.1：调校、晶体、远行者舱与新版生产页（2026-12-20）

上游发布 `v0.9.1`（运行时 `v0.9.1-1`，入口 `index-j140y4PF.js` 1,276,455 字节 / `index-GGjZabBb.css` 162,019 字节，2026-12-20 抓取）：

- **静态镜像刷新**：`node tools/mirror_assets.mjs` 抓取成功 135 个文件、共 6,537,164 字节（入口、主 JS/CSS、5 个按需 JS/CSS、字体/图标/横幅/配图等全部 200），自动剪除旧哈希文件并更新 `site/MIRROR.md5` 与 `site/index.html` / `mirror-manifest.json`；新增 `assets/index-j140y4PF.js`、`index-GGjZabBb.css`、`canvas-line-chart-DrXnjn6r.js`、`mobile-launch-CCFyn5Rg.js`、`mobile-push-B8V5gorE.js`、`web-H2cydymy.js`。
- **新版词典与静态字符串 diff**：运行时词典由 `p` 改为 `h`，`tools/dump_dict.mjs` 改为自动探测词典变量并注入；新旧各 2,128 / 2,113 个叶子，新增 26、删除 11、改 15 个字符串（含 `Show HUD`、`Show grid`、`Show stars`、`Show market volume bars`、`Show asteroid gradients`、`Wayfarer Bay`、`Tuning`、`Parked in space`、`Disposable Delivery Drones`、`Job time`、`NO ENGINE`、`No manufacturing commission is active.`、`Empty your crystal hold before changing home stations.` 等）；4 个函数语义变化（制造委托通知、`wayfarerBayStats`、`respecCountdown` 等）。`extract/` 与 `recon/v090/` 保存新旧对照。
- **公告与叙事**：`mirror-data/public/news.json` / `news-details.json` 更新为 26 篇（新增 `release-0-9-0`、`release-0-9-1`），`translations/source/news/news-10.json` 与 `translations/out/news/news-10.zh.json` 完成两篇公告全文（标题 `0.9.1 补丁说明`、`0.9.0 更新日志 —— 调校与体验优化`，含小标题、列表、HTML 结构与原文逐项对拍 0 差异）；`validate_narrative` 显示知识库 2、新闻 26、活动 1、错误 0。`translations/source/wiki/raw-guides.json` 与原渲染结果更新为 16 篇（新增 `ore-quality` 矿石品质、`drones` 如何使用无人机、`crystals` 如何获取晶体），`translations/source/wiki/zh-guides.json` 与 `translations/wiki-guides.zh.json` 全部中文重写并渲染成功（missing 0）。
- **界面与规则补译**：`translations/manual-overrides.json` 93 → 755 条（新增约 662 条，覆盖设置项/提示、稀有度与晶体、远行者舱、调校页、制造委托、里程碑、新版教程、生产页与大量整句）；`translations/out/templates.json` 395 → 399 条（更新 `dailyTasks.descriptions.buy_ore`/`sell_ore`/`drone`、`client.talents.respecRefund`，新增 `client.talents.respecCountdown`、`client.inventorySlots.wayfarerBayStats`、`shared.notificationCopy.commissionOpened`/`commissionCompleted`）；`src/rules-extra.json` 190 → 244 条（调校费用/耗时、晶体概率与品质区间、委托通知、远行者舱装配/卸载、生产分组、通用数量规则防吞等）；`manual-overrides` 中 4 组归一化重复键与 `extra.qtyM3` 拦截问题已清理。构建统计：词典条目 3,768、模板/占位符/补充规则共 659、占位符缺失 0、词典冲突 0、叙事块规则 681、HTML 块 686、维基 16、新闻 26。
- **版本与测试基线**：`tools/build_runtime.mjs`、`package.json` 与 `tools/test_update_checker.mjs` 期望版本升至 `1.0.5`（v1.0.6、v1.0.7 修复时分别同步升至 `1.0.6`、`1.0.7`），`tools/test_v0811_dom.mjs` 同步版本并要求从新版新闻列表精确打开 0.8.11 公告；新增 `src/test-091-expected.json` 与 `tools/test_v091_translations.mjs`（57 例真实页面引擎校验，v1.0.7 增至 61 例）。

### 3.2 独立审校与集中修订

独立审校覆盖 2,960 条界面译文、22 篇新闻、2 篇知识库与活动，报告 17 项（高 0、中 8、低 9）。已集中修订并回写术语表：

- 语义/指引修正：`open market orders` → 未成交市场订单；教程「通用组件」→「常用组件」；教程分类与按钮名对齐（Copper Mining Laser → 铜采矿激光器）；后台 `Engine changes` → 底层改动；`Return` 键提示 → 按回车键。
- 术语统一：specialized/specialization → 专精；home/home station → 母港/母港空间站；技能头衔统一为学徒/持证/资深/大师；Marketeer → 市场商人；Scrap Handler → 废料处理员；燃料罐 charge → 充能；Integrated Drive → 集成驱动器；Wiki（游戏内）→ 百科；NPC 统一保留 NPC；X Laser Head 统一「X激光头」；station inventory → 空间站库存。
- 截断提示补齐：`Equip a mining laser that supports`、`Scan the ages of` 的词典值已补全；运行期实际由完整函数模板输出，例如「装备一台支持 铁 的采矿激光器。」
- 修订后 `qa_translations` 仅余 2 条含拉丁字母的译文：设计者署名 `Droppy`、网络术语 `HTTPS/localhost`；均为白名单。

## 4. 运行态巡检

> 说明：§4.1–§4.7 保留各次历史验收的原始记录与当时统计；当前 `v1.0.4` / 上游 `v0.8.11` 的完整重跑结果以 §4.8 为准。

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

### 4.8 v1.0.4 全量回归（2026-12-19，上游 v0.8.11）

本轮在更新后的本地镜像（119 个静态文件，5,776,052 字节）上用 `dist/orefarer-zh.user.js` 重跑；主要日志位于 `recon/maint8/`，页面巡检产物分别写入 `recon/audit/`、`recon/player-tabs/`、`recon/panels/`、`recon/deep/`。

| 检查 | 结果 | 证据与说明 |
|---|---|---|
| `node --check dist/orefarer-zh.user.js`、`node --check dist/orefarer-zh.js` | 通过 | 构建产物为 v1.0.4；自包含脚本含更新检测与六条新规则 |
| `node tools/build_runtime.mjs`、`node tools/validate_narrative.mjs`、`node tools/qa_translations.mjs` | 通过 | 词典 14 分片原始 2,960 条、构建 3,102 项、人工覆盖 93；规则 599；占位符缺失 0；词典冲突 0；叙事标签/数值校验错误 0；知识库 2、新闻 24、活动 1 |
| `node tools/test_v0811_translations.mjs` | **32/32，failed 0，pageErrors 0** | 动力采矿激光器标准无动力/有动力、合金无动力/有动力、多材料并列、无燃料/核能罐、多档速率、船坞新状态与公告表格；真实本地页面引擎 |
| `node tools/test_v0811_dom.mjs` | **30/30** | 真实新闻弹窗选文、表格 DOM、属性保留与中→英→中往返；原生 `<dialog>`、区域角色 `region`/`tabindex=0`、`aria-label=表格`、`th[scope=col]` 与左右对齐单元格类名保留；zh 标题/正文/五行四列全中文，英文原文完整恢复，无中文残留；页面错误 0、控制台错误 0。截图 [v0811-news-zh.png](screenshots/v0811-news-zh.png) |
| `node tools/test_v0810_translations.mjs`、`node tools/test_v0810_dom.mjs` | **31/31**；**3/3 个历史富文本变体** | 上一版新文案与坐标按钮未回归；三个 DOM 夹具英文恢复与再中文化、按钮可点击均通过，页面错误 0 |
| `node tools/test_translate.mjs`、`node tools/test_update_checker.mjs` | 规则成族样例通过；更新检查 **39/39** | 版本基线同步为 1.0.4；启动检测、新版本提示、关闭持久化、恢复开关、手动检查错误/最新/发现新版与英文文案全部通过 |
| `node tools/audit_local.mjs` | 主页通过，错误 0 | version 1.0.4，运行时词典 3,063 键、规则 599、叙事块规则 613；残余仅白名单技术词与玩家数据 |
| `node tools/audit_player_tabs.mjs` | 通过，错误 0 | 信息/钱包/技能/天赋四页签；残余为 `Pro`、玩家名及其关窗 aria；无待处理界面英文 |
| `node tools/audit_panels.mjs header` / `tools` / `station` | 均通过，错误 0 | 顶栏 11 面板 + 工具栏 6 面板 + 空间站实际可开 7 面板（库存、精炼、打印/制造、合同、市场、飞船、公共空间站）。新账号无进度打开 `station-printing`、`station-shipyard`、`station-discoveries`，与 §6 限制一致；v0.8.11 新状态以引擎与 DOM 专项覆盖 |
| `node tools/audit_deep.mjs` | **11/11 面板通过，错误 0** | 市场搜索、新闻文章、第二篇知识库、飞船详情、坐标详情浮窗、设置·通用与设置 0–4 页签。坐标信息按钮会因地图实时重绘移除旧节点，测试改为对已定位按钮执行 DOM `el.click()`，仍打开同一个真实浮窗；属测试驱动修正，不是产品缺陷 |
| `node tools/classify_residual.mjs` + 人工复核 | 待处理界面漏翻 **0** | 分类器标记 5 个面板的残余均为玩家名或自定义飞船名；`station-ships` 的 `JustACarrot · The Carrot I` 为玩家名 + 自定义船名。深层页最值得怀疑的 `Wolf (226) · Draugh III` 经原始快照 `recon/ui/ws-recv-3.txt` 核实：`shipName:"Draugh III"`、`shipType:"mining"`、`moving:false`，是停靠中的自定义船名，不是内置型号漏翻。通知残余位于已翻译句子的燃料说明尾段，`Pro`/`Discord` 为白名单。 |
| `node tools/verify_switching.mjs` | 通过 | 本地镜像与油猴两模式版本均 1.0.4；标题、语言属性、设置下拉与油猴菜单 `zh → en → zh` 往返一致，无错误 |
| `node tools/audit_live.mjs`、`node tools/audit_live_narrative.mjs` | 原站实机通过，错误 0 | 脚本自报 1.0.4、中文模式；主屏文本与属性扫描无待处理英文；原站知识库、24 篇新闻中的最新版及维基指南均为中文，原版 `0.8.11 Release Notes` 已被替换为对应中文更新日志。实屏 [live-news.png](screenshots/live-news.png) |

**回归结论**：构建可复现；新增与既有专项、真实本地页面、六个主要巡检族、语言切换和原站油猴实机全部通过。v0.8.11 的展示文案、组合模板、富文本结构与公告表格均有独立断言；限制是新游客账号未逐项点击高进度船坞控件。

维护工具随本轮更新：`tools/mirror_assets.mjs` 对非核心资源的瞬时抓取失败保留清单并重试；`local-server.mjs` 对依赖语言的 GET `/api/news`、`/api/lore` 响应加 `cache-control: no-store`，并对幂等 GET/HEAD 上游网络错误最多尝试 3 次；`tools/test_update_checker.mjs` 的期望版本同步为 1.0.4。

### 4.9 发布与三处一致性（v1.0.4）

- 本地成品 [dist/orefarer-zh.user.js](../dist/orefarer-zh.user.js)：1,074,277 字节，SHA-256 `a1f1c7894dc56540489e0ba5f04655dde8807cb0ae9d1aa0d9f1d010211b87f9`；运行时 [dist/orefarer-zh.js](../dist/orefarer-zh.js)：1,072,960 字节，SHA-256 `58805a8128432cb34d8a64262e0512738215b692b2c338f21d9c565ed1aa927a`。
- GitHub 公开仓库 [LinLei0102/orefarer-zh](https://github.com/LinLei0102/orefarer-zh) 的 `main` 已推送功能、译文、巡检与文档，发布提交 `07ba03d278966a448a526eaae363cceaa33bcdde`。远端 `contents` API 回读成品大小 1,074,277 字节、Git blob SHA `af05321af9d0c40dedc513c89081066257c4e20b`，与本地 `git hash-object dist/orefarer-zh.user.js` 一致；即远端保存的成品与本地发布文件逐字节相同。
- ScriptCat 条目 [9643](https://scriptcat.org/zh-CN/script-show-page/9643) 随 GitHub 主分支自动同步；发布后回读 [公开元数据](https://scriptcat.org/api/v2/scripts/9643) 为版本 `1.0.4`、状态 1、公开、非预发布（稳定版），[直装脚本](https://scriptcat.org/scripts/code/9643/%E3%80%8A%E6%98%9F%E7%9F%BF%E8%BF%9C%E8%88%AA%E3%80%8B%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%E6%B1%89%E5%8C%96.user.js) 回读 SHA-256 与本地一致。上传/同步凭据未写入仓库、成品、日志或验收文档。

### 4.10 v1.0.5 全量回归（2026-12-20，上游 v0.9.1）

本轮在更新后的本地镜像（135 个静态文件，6,537,164 字节）上用 `dist/orefarer-zh.user.js` 重跑；新版专项输出写入 `recon/maint9/`，空间站与生产页截图写入 `recon/panels-v091/`。

| 检查 | 结果 | 证据与说明 |
|---|---|---|
| `node tools/build_runtime.mjs` | 通过 | version 1.0.5；dictFiles 14、dictEntries 3,768、rules 659、placeholderRules 16、placeholderMisses 0、blockRules 681、htmlBlocks 686、wikiGuides 16、dictConflicts 0、blockConflicts 3（已知良性）、newsTranslated 26 |
| `node tools/qa_translations.mjs`、`node tools/validate_narrative.mjs` | 通过 | 残留仅白名单技术词/署名（10 项）；叙事知识库 2、新闻 26、活动 1，标签/属性/数值差异 0 |
| `node tools/test_v091_translations.mjs` | **57/57，failed 0，pageErrors 0** | 新版设置项（网格/星空/成交量柱/HUD/小行星渐变）、Wayfarer Bay、Tuning、晶体/稀有度、教程与里程碑、制造委托通知模板、洗点倒计时、远行者舱模板、调校费用/耗时/概率、生产页计数与分组、循环/品质快捷文案等 |
| `node tools/test_v0811_translations.mjs`、`test_v0810_translations.mjs` | **32/32**；**31/31** | 历史采矿激光器、公告术语与 0.8.10 文案未回归；pageErrors 0 |
| `node tools/test_v0811_dom.mjs`、`test_v0810_dom.mjs` | **30/30**；**3/3 变体** | 新版新闻列表中精确定位 0.8.11 公告；中文标题/正文/表格结构/25 单元格与中→英→中往返通过；通知富文本夹具保持通过 |
| `node tools/test_update_checker.mjs` | **39/39** | 期望版本同步 1.0.5；启动/手动检查、版本比较、关闭恢复开关与英文菜单全部通过 |
| `node tools/audit_local.mjs`、`audit_player_tabs.mjs` | 通过，错误 0 | 主界面与玩家信息/钱包/技能/天赋四页签；运行时 version 1.0.5、词典 3,719 键、规则 659；玩家名/自定义名称为设计白名单 |
| 空间站/生产页定向巡检 | 通过，错误 0 | 逐页审计库存、精炼、打印、制造、调校、合同、市场、飞船、船坞、小行星发现及顶栏「生产」「合同」「里程碑」；发现并修复调校页 `matching crystals`/`5 min`、生产页 `N of M shown` 与 `Production by station/status` 残留；复测仅剩玩家名/动态新闻文本。截图 [v091-tuning-zh.png](screenshots/v091-tuning-zh.png)、[v091-production-zh.png](screenshots/v091-production-zh.png)、[v091-main-zh.png](screenshots/v091-main-zh.png) |
| 真实浏览器语言往返 | 通过 | `verify_switching.mjs` 中文 ↔ English 本地设置与油猴菜单往返，标题/属性/菜单一致，页面错误 0；`audit_local` 与巡检 0 控制台错误 |

- **发布与一致性（v1.0.5）**：提交 `766726f39db07b0badd99d96b9741eb5770bd826` 已推送至 GitHub `main`；远端 `contents` API 回读 `dist/orefarer-zh.user.js` 为 1,209,233 字节、Git blob SHA `18a26d1bc0076802bfcabd0ab26a7a7b39628e34`，与本地 `git hash-object` 一致。ScriptCat 条目 [9643](https://scriptcat.org/zh-CN/script-show-page/9643) 随主分支自动同步，回读公开元数据（`/api/v2/scripts/9643`）版本已为 `1.0.5`。

### 4.11 v1.0.6 下拉菜单恶性 BUG 修复（2026-12-21）

- **用户反馈**：手机端空间站「制造」面板「分类」下拉菜单不能正常使用（截图 `Clipboard_Screenshot.png`、`c2224f677468001d89330c758253a7bc.jpg`）。
- **复现**：以 412×915 触摸视口打开「制造」面板，分类 `<select>` 显示中文，但每个 `<option>` 没有显式 `value`，浏览器把显示文本当作提交值；选择「引擎」后 `onChange` 收到中文 `引擎`，游戏按英文分类名 `Engines` 查找，匹配失败并回退到首个分类，筛选视觉上「点了没反应」。
- **根因**：汉化层此前只改文本节点。对 `<option>{label}</option>` 这类无显式 `value` 的控件，改显示文本会同时改变表单值，破坏以英文枚举作为事件参数的应用逻辑。显式带 `value` 的等级选项（T1–T4）不受影响。
- **修复**：`src/engine-core.js` 的 `processText` 在中文模式下，对没有 `value` 属性的 `<option>` 先把原文写入 `value`，再翻译显示文本；英文模式恢复原文，事件值始终为游戏期望的原始英文。
- **同族扫描**：制造分类 9 项、精炼分类 4 项、精炼子分类 4 项，以及舰队/库存筛选中所有无显式 `value` 的 `<option>` 均纳入保护；有显式 `value` 的选项保持原样。
- **专项验证**：新增 `tools/test_select_values.mjs`，9/9 通过并连续 3 次稳定：中文显示「引擎」但提交值为 `Engines`、选择后标题与卡片同步、等级筛选值 `2` 生效、隐藏精炼分类 4 组值保留为原始英文。手机端实屏选择「采矿激光器」后标题/卡片一致，见 [v106-dropdown-zh.png](screenshots/v106-dropdown-zh.png)。
- **版本与产物**：升至 `1.0.6`；`dist/orefarer-zh.user.js` 为 1,209,831 字节、SHA-256 `e320af35af77ba9a5e6cf57ae9896ce3d835fa10af79ec24b0ac20993af1caf9`；`dist/orefarer-zh.js` 为 1,208,514 字节、SHA-256 `f5a255cdd3e859cc3daf5e24bdef3f2937f1a9924a4380203ebb53891288ee20`。
- **回归**：v0.9.1 专项 57/57、v0.8.11 32/32、v0.8.10 31/31、公告 DOM 30/30、更新检测 39/39；`qa_translations` 残留仅白名单，`validate_narrative` 0 差异，`verify_switching`、主界面/玩家四页签/面板/深层审计 0 错误。
- **发布与一致性（v1.0.6）**：提交 `e6846125c945a0d0c3d0c38c10dd2d1cd00b095c` 已推送至 GitHub `main`；远端 `dist/orefarer-zh.user.js` 的 Git blob SHA 为 `0f8a70165cd2930a2ae6b71abf083e6e8c4f5014`，与本地 `git hash-object` 一致。ScriptCat 条目 `9643` 公开接口回读版本为 `1.0.6`。

**v1.0.6 结论**：修复了「显示中文、提交值被同步翻译成英文枚举」这一通用下拉故障，v0.9.1 跟版成果与全部历史回归保持不变。
### 4.12 v1.0.7 漏翻补修与同族扫描（2026-12-21）

- **用户反馈**：三张截图分别显示调校面板（Tuning、Current tuning、Attempts、Order preview、Rare、Uncommon 等）与里程碑列表（Milestones、Inspect a communal project、Automation 等）存在英文。
- **复核结论**：用真实引擎逐条验证截图中的词条，在 1.0.5/1.0.6 构建中均已能翻出中文（如 `Tuning → 调校`、`Rare → 稀有`、`Current tuning → 当前调校`、`Milestones → 里程碑`、`0 min → 0 分钟`），截图来自尚未更新到新版的脚本；本地镜像实屏调校与里程碑面板同样全中文。
- **同族扫描**：对 `extract/bundle_strings_candidates.json` 的 3,460 条 UI 候选、调校/里程碑代码区 162 条字面量逐条调用 `window.__orefarerZH.translate`，并人工复核未翻译与部分翻译项，定位 4 处当前版本真实漏翻：`the original station`（调校停靠提示回退名）、`Select `（制造委托提示前缀）、` per `（委托费率单位）、`5 lowest quality`（发现报告购买选项）。
- **修复**：`translations/out/ui-03.zh.json` 补 `5 lowest quality → 品质最低的 5 个`（与既有 `5 highest quality` 成对）；`translations/manual-overrides.json` 补 `the original station → 原空间站`、`Select → 请选择`、`per → /`；`src/test-091-expected.json` 增加 4 条期望。
- **验证**：`tools/test_v091_translations.mjs` **61/61**（v1.0.7）；`test_select_values.mjs` **9/9**；`test_update_checker.mjs` **39/39**；v0.8.11 32/32、v0.8.10 31/31、公告 DOM 30/30；`qa_translations`、`validate_narrative`、中英切换、主界面/玩家四页签/面板/深层审计 0 错误。全量扫描复核 3 处新词已翻译。
- **产物**：升至 `1.0.7`；`dist/orefarer-zh.user.js` 为 1,209,946 字节、SHA-256 `a24839576ba13636dd68c1d7a9d24b18b8a715b316ce7b7a44f90dfe7ecdbfd1`；`dist/orefarer-zh.js` 为 1,208,629 字节、SHA-256 `7714130f6e641ceafa24c8ed4a9494e2ff7915ad73b510cd05f8b02d5feb83a3`。实屏截图 [v107-tuning-zh.png](screenshots/v107-tuning-zh.png)、[v107-milestones-zh.png](screenshots/v107-milestones-zh.png)。
- **发布与一致性（v1.0.7）**：提交 `a626f50fcc2422989916a5ab2492ef0e7bbc81e1` 已推送至 GitHub `main`；远端 `dist/orefarer-zh.user.js` 的 Git blob SHA 为 `58c11235e2336e5ed37524313077b332b4632f83`，与本地 `git hash-object` 一致。ScriptCat 条目 `9643` 公开接口回读版本为 `1.0.7`。

**v1.0.7 结论**：截图所指词条在现行版本已覆盖；同类扫描另修复 4 处真实漏翻，全部专项与历史回归通过。
**回归结论**：v0.9.1 的镜像、词典/静态字符串 diff、两篇公告、16 篇指南、新界面与调校/生产面板全部通过专项与实屏审计；历史 0.8.10/0.8.11 回归与更新检测保持通过。已知限制同 §6：新版高阶进度入口（远行者舱实机装配、调校实际作业、制造委托进行中状态等）仍通过真实引擎期望串与规则夹具覆盖，未用高进度账号完成全部点击流程。

### 4.13 v1.1.0 跟版上游 v0.10.0（2026-12-24）

- **上游变更**：入口切换为 `/assets/index-B2ozkpcE.js`、`/assets/index-BaCkfocL.css`；静态镜像刷新为 **188 个文件、20,229,205 字节**（v0.9.1 为 135 个、6,537,164 字节），188 项全部 200，旧哈希资源已清理；新增 0.10 发布公告与 2 篇维基指南。
- **API/WS 迁移适配**：v0.10.0 将玩家/世界 API 从 `play.orefarer.space` 拆到 `api.orefarer.space`，并要求 `play.orefarer.space/api/session/assignment` 返回的 `ticket` 作为 `X-Player-Instance` 请求头。`local-server.mjs` 按路径分流 API、重写 JS 内 `const uv="https://api.orefarer.space"` 为 `const uv=location.origin`，并自动探测 bundle 将 `/ws` 转发至 `wss://api.orefarer.space/ws`，修复本地镜像卡在「正在连接」的问题。
- **语料与规则**：运行态词典 2,092 叶（较上版新增 74、删除 3、改动 53）；bundle 候选 6,094 条（较上版新增 1,924、删除 53）；`manual-overrides.json` 983 条、`templates.json` 412 条（新增 13、更新 1）、`src/rules-extra.json` 251 条；清理 `ui-01.zh.json` 中遮蔽正式译文的前导空格键 `" Cargo Expansion"`；`tools/build_runtime.mjs` 将维基中文标题并入精确词典，修复侧栏 3 处英文标题；新闻循环扩至 `i<=11`。
- **叙事**：新增 `news-11`《0.10 Release - Veyran Citizens, Industrial Expansion & Visual Depth》全文中译（含统计表标签结构对齐）；上游修订的 `release-0-9-1` 新增 `0.9.1-2/-3/-4 Fixes` 已同步原文与译文；维基 16→18 篇全部由游戏自身 Markdown 渲染器生成中文 HTML（新增「收集小行星尘埃」「调校引擎与激光器」）。
- **构建统计（v1.1.0）**：dictFiles 14、dictEntries 3,999、rules 680、placeholderRules 17（placeholderMisses 0）、blockRules 754、htmlBlocks 758、wikiGuides 18、dictConflicts 0、blockConflicts 4（已知良性）、loreTranslated 2、newsTranslated 27、eventTranslated true。
- **核心回归**：
  | 检查 | 结果 |
  |---|---|
  | `test_v010_translations.mjs`（新增 61 例 v0.10.0 专项） | **61/61，failed 0，pageErrors 0** |
  | `test_v091_translations.mjs`、`test_select_values.mjs` | **61/61**；**9/9** |
  | `test_update_checker.mjs`（期望 1.1.0） | **39/39** |
  | `test_v0811_translations.mjs`、`test_v0810_translations.mjs`、`test_v0811_dom.mjs` | **32/32**；**31/31**；**30/30** |
  | `qa_translations.mjs`、`validate_narrative.mjs` | duplicates 0，leftoverLatin 仅白名单 11；lore 2 / news 27 / event true，errors 0 |
  | `verify_switching.mjs`、`audit_local.mjs`、`audit_player_tabs.mjs`、`audit_panels.mjs header/tools`、`audit_deep.mjs` | 中英往返通过；主界面/玩家四页签/顶栏与工具/深层审计 0 错误（`audit_deep` 出现 1 次上游临时 429，无页面错误） |
  | `recon/v100/audit_v010.mjs` | 空间站 10 个面板逐页巡检，ERRORS 0 |
- **实屏证据**：[v110-main-zh.png](screenshots/v110-main-zh.png)、[v110-station-zh.png](screenshots/v110-station-zh.png)、[v110-news-010-zh.png](screenshots/v110-news-010-zh.png)、[v110-wiki-zh.png](screenshots/v110-wiki-zh.png)。
- **产物与三处一致性（v1.1.0）**：`dist/orefarer-zh.user.js` 1,335,733 字节、SHA-256 `d604ecdc4f57f8242536898d1e6013d5afe035b1402774f9b2d2ad343ceef294`；`dist/orefarer-zh.js` 1,334,416 字节、SHA-256 `66deaf489b868fc064becde172de2efa4993bb9aef12b8e316a958592059715e`。发布提交 `5f9701903fa0d4f686a5b60d7ab7e93ae946f649` 已推送 GitHub `main`；远端 `dist/orefarer-zh.user.js` 的 Git blob SHA `9796ffa0020aa6a39e6bb29f4a9711e90510b233` 与本地 `git hash-object` 一致；GitHub raw 与 ScriptCat 直装脚本回读 SHA-256 均与本地一致；ScriptCat 条目 `9643` 公开接口回读版本 `1.1.0`、状态 1、公开、非预发布。

### 4.14 v1.2.0 跟版上游 v0.10.1 与 503 连接问题排查（2026-12-27）

- **玩家侧 503 排查**：用户反馈更新后本人可玩、其他玩家控制台出现 `/api/session/assignment` 503 且卡在「正在连接」（截图页脚显示旧版 v0.9.1）。用全新访客会话 + 手机视口（412×915）+ 成品脚本在真实原站复跑：`/api/session/assignment` 200、`/api/news` 200、实时 (95) 正常连接、全中文。汉化脚本不调用也不拦截任何游戏 API，503 来自上游会话分配服务的瞬时故障或旧会话/旧缓存客户端；本地镜像增加幂等 GET 对上游 503 的最多 4 次重试。另发现 v0.10.1 压缩变量由 `uv` 改为 `cv`，`local-server.mjs` 改为按变量名正则重写所有 `const <var>="https://api.orefarer.space"` 为 `location.origin`，消除 `api.orefarer.space` 直连导致的 CORS 报错。
- **上游变更**：入口切换为 `/assets/index-DqeyM8h1.js`、`/assets/index-CG6LU5HI.css`；静态镜像刷新为 **188 个文件、20,258,486 字节**，188 项全部 200，旧哈希资源已清理；新增 0.10.1 补丁公告（共 28 篇新闻）。
- **语料与规则**：运行态词典 2,094 叶（新增 2、删除 0、改动 29，其中 28 项为压缩变量名改写，可见文案变化仅 `releaseVersion`、`ship_constructor` 技能说明与 `scrapHandler` 天赋说明）；bundle 候选 6,129 条（新增 46、删除 11）；`manual-overrides.json` 983→1,010 条、`templates.json` 412→416 条、`src/rules-extra.json` 251→253 条；新增 `src/engine-core.js` 升级面板同级文本节点 DOM 上下文规则；收紧 `client.requestTracking.m2` 通用 m³ 规则并修正 `extra.qtyM3` 负向先行，避免吞掉「已返还」句型；补 `extra.storageUnitTier` 与 `extra.m3Returned`。
- **叙事**：`news-12`《0.10.1 Patch Notes》全文中译（飞船与容器升级、采矿/货舱/无人机、移动端），标签结构对拍 0 差异；维基 18 篇与知识库 2 篇无改动。
- **构建统计（v1.2.0）**：dictFiles 14、dictEntries 4,029、rules 686、placeholderRules 17（placeholderMisses 0）、blockRules 773、htmlBlocks 777、wikiGuides 18、dictConflicts 0、blockConflicts 4（已知良性）、loreTranslated 2、newsTranslated 28、eventTranslated true。
- **核心回归**：
  | 检查 | 结果 |
  |---|---|
  | `test_v101_translations.mjs`（新增 39 例 v0.10.1 专项，含 6 组同级文本节点 DOM 夹具） | **39/39，failed 0，pageErrors 0** |
  | `test_v010_translations.mjs`、`test_v091_translations.mjs`、`test_select_values.mjs` | **61/61**；**61/61**；**9/9**（连续 3 次稳定） |
  | `test_update_checker.mjs`（期望 1.2.0） | **39/39** |
  | `test_v0811_translations.mjs`、`test_v0810_translations.mjs`、`test_v0811_dom.mjs` | **32/32**；**31/31**；**30/30** |
  | `qa_translations.mjs`、`validate_narrative.mjs` | duplicates 0，leftoverLatin 仅白名单；lore 2 / news 28 / event true，errors 0 |
  | `verify_switching.mjs`、`audit_local.mjs`、`audit_player_tabs.mjs`、`audit_panels.mjs header/tools`、`recon/v101/audit_v101.mjs` | 中英往返通过；主界面/玩家四页签/顶栏与工具/空间站 10 面板巡检 0 错误 |
- **上游已知缺陷（非汉化引起）**：在 v0.10.1 原版英文界面点击「SHIP DETAILS / 飞船详情」会触发游戏 bundle 自身 `TypeError: Cannot read properties of null (reading 'self')` 并清空页面；已用不带汉化脚本的 `orefarer-zh-lang=en` 复现确认，因此 `audit_deep.mjs` 的 `ship-details` 项不计为汉化回归错误。
- **实屏证据**：[v120-main-zh.png](screenshots/v120-main-zh.png)、[v120-shipyard-zh.png](screenshots/v120-shipyard-zh.png)、[v120-news-0101-zh.png](screenshots/v120-news-0101-zh.png)、[v120-wiki-zh.png](screenshots/v120-wiki-zh.png)。
- **产物与三处一致性（v1.2.0）**：`dist/orefarer-zh.user.js` 1,356,375 字节、SHA-256 `c94cd14b205a1054e7d6aebab352ac529161d498cead9c18188f330d189eca62`；`dist/orefarer-zh.js` 1,355,058 字节、SHA-256 `79b48794ad9c8adbdcebd5cc3a6621b80223a90bcd2c45bd22f967625a211924`。发布提交 `5d112a8`（`feat: follow upstream v0.10.1 and harden proxy (v1.2.0)`）已推送 GitHub `main`；远端 `dist/orefarer-zh.user.js` Git blob SHA `f6beaf50242b43fa84f6e7f6c3de76b9802520b9` 与本地 `git hash-object` 一致，远端 Git 对象内容与 ScriptCat 直装脚本回读 SHA-256 均与本地一致；ScriptCat 条目 `9643` 公开接口回读版本 `1.2.0`、状态 1、公开稳定版。

## 5. 验收清单

- [x] 原版静态基线完整：119 个 200 文件 + MD5/SHA-256 清单，源文件未被改写。
- [x] 术语表先行并回写定译「星矿远航」及审校补充约定。
- [x] 游戏内标题、README、页面标题在中文模式使用定译，英文模式恢复 `Orefarer`。
- [x] 界面/属性/动态模板/通知/维基/叙事全覆盖；占位符缺失 0。
- [x] 叙事标签序列、属性（仅 alt 可译）、坐标按钮数据对拍 0 差异。
- [x] 动态函数 276/276 覆盖；14 个占位符模板 0 缺失；段内坐标按钮拆分句已处理。
- [x] 全量巡检：主页 + 11 顶栏面板 + 6 工具面板 + 10 空间站页 + 深层页 + 玩家四页签 + 17 维基页 + 通知中心历史；页面错误 0。
- [x] v0.8.10 新增公告、展示文案与动态组合通过专项期望测试（31/31）及 DOM 往返（3/3）。
- [x] v1.0.3 更新检测、版本比较、启动/手动检查、提示关闭持久化、恢复开关及中英文提示通过专项测试（39/39）；v1.0.4 同步测试基线后仍 39/39，通过。
- [x] v0.8.11 跟版完成：119 文件全量刷新；采矿激光器标准/合金、无动力/有动力整句通过专项 **32/32**；更新公告真实 DOM 与中英往返 **30/30**；v0.8.10 富文本回归 **31/31** 与 **3/3** 变体保持通过。
- [x] v0.9.1 跟版完成：135 文件全量刷新（6,537,164 字节）；0.9.0/0.9.1 公告 26 篇对拍 0 差异；维基 16 篇全量中文渲染；v0.9.1 新界面专项 **61/61**（v1.0.7 补漏后）；调校/生产页实屏残留清零。
- [x] v0.10.0 跟版完成：188 文件全量刷新（20,229,205 字节）；API/WS 分流与 `X-Player-Instance` 代理适配；0.10 公告与 0.9.1 补充段落共 27 篇对拍 0 差异；维基 18 篇全量中文渲染且侧栏标题入词典；v0.10.0 专项 **61/61**、空间站 10 面板巡检 0 错误；1.1.0 成品三处哈希一致、ScriptCat 同步 1.1.0。
- [x] v0.10.1 跟版完成：188 文件全量刷新（20,258,486 字节）；API 变量改名自动重写与上游 503 重试；0.10.1 公告共 28 篇对拍 0 差异；v0.10.1 专项 **39/39**、空间站 10 面板巡检 0 错误；1.2.0 成品三处哈希一致、ScriptCat 同步 1.2.0。
- [x] 残余英文经白名单分类后，待处理界面漏翻 0。
- [x] 玩家名、自定义飞船名、聊天、评论按用户数据保留；模板只在已知型号/字段上翻译。
- [x] 本地设置面板中英切换与油猴菜单/`Alt+L` 往返均通过。
- [x] 通读独立审校 17 项并集中修订；术语表同步更新。
- [x] 构建只由仓库内译文、规则与引擎复现；`.gitignore` 排除依赖、抓取缓存和私有测试会话，本轮未将访客凭据写入成品或仓库。
- [x] 网游例外已记录：无残局存档；油猴入口为菜单+快捷键（本地镜像升级为设置面板下拉框）。

## 6. 已知限制与维护

- 服务端进度、账号与动态世界不随静态镜像分发；本地镜像启动时需可访问上游。
- 初始访客可打开的面板、公告、知识库、通知中心真实记录已全量实测；v0.8.10–v0.10.0 的个人项目、搬运者精炼交付、个人空间站槽位租赁、船坞生产线并发、蓝图作业占用、材料交付与拆解回收、调校实际作业、远行者舱装配、阵营加入与高阶容器/矿石净化器作业等高进度入口无法用新游客直接打开，采用「运行时词典/静态字符串 diff + 新代码范围 AST 字符串清点 + 真实引擎期望输出（v0.8.10 31 条、v0.8.11 32 条、v0.9.1 61 条、v0.10.0 61 条）+ 真实 DOM 夹具（分别 3 个变体、30 条断言）」覆盖，未用高进度账号做这些新入口的完整点击回归。v0.8.11 的普通采矿激光器/合金说明由生成器源码的两条分支构造期望串，归类为运行时模板而非实机点击到的高阶装备卡。
- 游戏未来新增的文本不在本次语料中；上游发版后按 README「构建与复跑」重抓镜像、重跑巡检并将新残留补入 `manual-overrides.json` 或 `src/rules-extra.json`。
- 维基指南重渲染后自动词条链接可能少于英文版，不影响阅读与操作。
- 维护期从 bundle 静态扫出的内联模板候选中，管理后台专用文案（如封禁、遥测、管理员改名）不在玩家端交付范围；玩家可见的已纳入的新规则以 `report/feedback-log.md` 台账为准。
- 运行时词典 diff 只发现 `p` 树的变化；生成器把多个已翻译的函数或内联模板首尾拼接时仍可能漏出整段英文。排查须同时看实机原串、生成器分支与静态字符串差异，不能以「两个子句各自有译文」或「词典键无新增」判定无漏翻。
- v0.10.1 原版英文界面「SHIP DETAILS / 飞船详情」存在游戏 bundle 自身崩溃（`Cannot read properties of null (reading 'self')`），非汉化覆盖层引起；客户端遇到上游 `/api/session/assignment` 503 时请等待或刷新，本地镜像已对该接口做 503 幂等重试。
