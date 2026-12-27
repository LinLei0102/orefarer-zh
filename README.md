# 《星矿远航》（Orefarer）简体中文汉化与本地镜像

面向网页网游 [Orefarer](https://play.orefarer.space/) 的本地化工程：把可公开获取的前端资源与公开叙事数据全量镜像到本地，提供可直接运行的本地汉化镜像、适用于原站的单文件油猴脚本，以及可复跑的提取、构建、验收工具链。

> 定译：**Orefarer → 星矿远航**。中文显示层统一使用该名称；原始代码 ID、存档键与网络协议字段保持原样。

## 直接使用

### 方式 A：本地汉化镜像（完整汉化 + 网页设置内切换语言）

环境：Node.js ≥ 20（本项目在 Node 24 验证）。首次使用安装依赖，然后启动服务：

```bash
npm install
node local-server.mjs
# 打开 http://127.0.0.1:8787/
```

- 本地提供 `site/` 的前端静态镜像与 `dist/orefarer-zh.js` 汉化层。语言相关的公开叙事响应带 `Cache-Control: no-store`，上游短暂网络错误会自动重试。
- `/api/*` 与 `/ws` 实时透明转发到上游，因此多人世界、登录、账号进度和聊天仍由原服务器提供；本工程不分发服务端，也没有服务端账号数据。适配 v0.10.0 起 API 拆分：会话/邮箱/账号/Pro/readiness/health 类接口转发 `https://play.orefarer.space`，其余 `/api/*` 与 `/ws` 转发 `https://api.orefarer.space`，并把 `play.orefarer.space/api/session/assignment` 返回的 `ticket` 作为 `X-Player-Instance` 请求头；本地 JS 响应中的 API 常量按变量名自动重写为 `location.origin`（兼容 v0.10.1 中压缩变量由 `uv` 改为 `cv`）。幂等 GET 遇到上游 503 会重试，避免会话分配短暂失败导致页面卡在「正在连接」。可用环境变量 `OREFARER_UPSTREAM` 切换上游地址，`OREFARER_ZH_PORT` 修改端口。
- 默认显示简体中文。打开游戏右下角齿轮 **设置 → 通用（General）**，最下方新增 **语言 / Language** 下拉框，可选「简体中文」或「English (original)」。本地镜像切换语言会保存偏好并刷新页面；英文模式请求上游原始叙事，界面与标题恢复原版。
- 未登录时可在游戏原登录框创建游客身份；已有账号可照常使用游戏原本的访问密钥或邮箱登录。
- 本地服务只监听 `127.0.0.1`，默认端口 `8787`。由于仍连接上游，离线状态只可查看静态文件与公开数据快照。

### 方式 B：在原站游玩时使用油猴脚本

安装脚本管理器（Tampermonkey、ScriptCat 等），新建脚本并粘贴 [dist/orefarer-zh.user.js](dist/orefarer-zh.user.js) 全文后保存，访问 <https://play.orefarer.space/>。

- **ScriptCat 脚本猫在线安装**：[脚本猫发布页](https://scriptcat.org/zh-CN/script-show-page/9643) ｜ [直接安装脚本](https://scriptcat.org/scripts/code/9643/%E3%80%8A%E6%98%9F%E7%9F%BF%E8%BF%9C%E8%88%AA%E3%80%8B%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87%E6%B1%89%E5%8C%96.user.js)
- ScriptCat 条目 ID：`9643`，版本 `1.2.0`（2026-12-27 跟进上游 v0.10.1：飞船/容器升级、每日任务连胜奖励、搜索货物、数字键盘设置与 0.10.1 补丁说明；2026-12-24 跟进上游 v0.10.0：维拉原住民公民、阵营选择、主题、尘埃/容器/矿石净化器、空间站扩建重做、2027 首光庆典与 0.10 公告；2026-12-21 补齐 4 处漏翻并修复手机端「制造」分类下拉选择失效；2026-12-20 跟进上游 v0.9.1）。脚本图标使用原站浏览器标签的橙色小行星标识 `asteroid.svg`。
- 单文件自包含，游戏功能主体不加载外部资源；仅更新检测通过 `GM_xmlhttpRequest` 访问 ScriptCat 公开元数据。`@match https://play.orefarer.space/*`，`@run-at document-start`。
- 默认中文，覆盖界面、动态提示、通知、维基指南及知识库/新闻/活动叙事。
- 语言入口遵循网游覆盖层例外：**脚本管理器菜单显示当前语言 + 快捷键 `Alt+L` 切换中英**；语言切换不注入游戏角落按钮。
- **更新检测**：脚本启动约 0.9 秒后，通过 `GM_xmlhttpRequest` 读取 ScriptCat 条目 `9643` 的公开元数据，把远端 `version` 与本地 `@version` 按数字段比较（如 `1.2.10 > 1.2.0`）。有更新时在右上角弹出提示，显示当前/最新版本及「前往 ScriptCat 更新」链接；点 `×` 关闭。
- **更新提示菜单开关**：脚本菜单固定提供「检查更新」和第三条提示开关：
  - 正常状态：`更新提示：已开启（点此关闭）`；点击可暂停自动更新提示。
  - 叉掉提示或手动关闭后：`恢复更新提示（当前已关闭）`；点击恢复，会立即重显已缓存的提示，或重新检查远端。
  - `×` 只记住被关闭的版本；若 ScriptCat 后续发布更高版本，新版本提醒仍会自动弹出。
  - 「检查更新」无论自动提示是否关闭都会执行：发现新版显示更新提示；已最新显示「已是最新版本」；网络失败显示「检查更新失败」，临时结果也可用 `×` 关闭。
  - 提示与菜单文案随中英语言切换；语言、提示开关和已关闭版本分别通过 `GM_getValue/GM_setValue` 持久化。
- 脚本管理器菜单示例（中文）：`当前语言：简体中文 → 切换 English (Alt+L)`、`检查更新`、`更新提示：已开启（点此关闭）`；英文模式对应 `Check for updates`、`Update notices: on (click to turn off)` / `Restore update notices (currently off)`。
- 自检：控制台执行 `__orefarerZH.version`、`__orefarerZH.language`、`__orefarerZH.getStats()`、`__orefarerZH.getUpdateState()`；也可调用 `__orefarerZH.checkForUpdates()` 手动触发检测。

## 全量提取范围

| 类别 | 内容 | 位置 |
|---|---|---|
| 前端静态镜像 | 入口 HTML、清单、主 JS（`/assets/index-DqeyM8h1.js`）、CSS（`/assets/index-CG6LU5HI.css`）、按需加载的 JS/CSS 资源、字体、图标、横幅、知识库配图等 **188 个成功抓取的文件，共 20,258,486 字节** | [site/](site/) |
| 跟版校验 | 每个镜像文件的 MD5 清单与 JSON 记录（URL、状态、大小、MD5/SHA-256、本地路径） | [site/MIRROR.md5](site/MIRROR.md5)、[site/mirror-manifest.json](site/mirror-manifest.json) |
| 公开叙事数据 | 知识库原文 2 篇、新闻/更新日志 28 篇（含 0.10.1、0.10、0.9.0、0.9.1 公告）、活动快照 1 个、readiness | [mirror-data/public/](mirror-data/public/) |
| 运行态协议样本 | 仅用于分析定位的访客会话/WS 抓包保存在本地 `recon/`，**不进入版本库、不作为交付数据** | 已列入 [.gitignore](.gitignore) |

提取核对：先由入口与 CSS/JS 引用（含按需加载的相对路径与 `assets/...` 资源映射）发现资源，再由真实无头浏览器遍历各面板捕获按名称引用的图标；最终所有游戏内面板请求的静态资源均为本地 200，清单中 188 项全部成功。

**有意不进入镜像的数据**：账号凭证、邮箱、钱包/库存/服务端进度、私聊和聊天记录、玩家自建名称、后台管理接口数据。这些属于服务端动态/私有数据，不是可公开发布的游戏静态内容。原站更新后应重新抓取 `site/` 并按验收流程复查。

## 汉化技术路线

在线网游的原版 bundle 每次发版都会变更文件名哈希，直接给压缩代码打补丁难跟版。本项目综合使用：

1. **运行时覆盖层（路线 O，主路线）**：内置精确词典 + 占位符模板 + 动态正则模板 + 有限安全组合规则；只改展示文本，保留所有逻辑 ID 与网络字段。
2. **React 节点安全**：文本仅改 `nodeValue`，属性仅改 `title/aria-label/placeholder/alt/data-tooltip`；原文缓存于 WeakMap，`MutationObserver` 微任务内同步补翻，切换英文时逐字还原。
3. **富文本叙事**：服务端知识库/新闻/活动 HTML 由本地代理按语言改写；油猴模式用原文→译文 HTML 块映射保留按钮与格式；更新日志里的坐标按钮通过富文本块缓存与分段写回，保持可点击与 React 兼容。
4. **动态拼接**：v0.10.1 运行时词典 2,094 个叶子字符串（较上版新增 2、改动 29，其中绝大多数为压缩变量名改写），函数模板 416 条、占位符模板 17 条、手工补充规则 253 条，共 686 条动态规则；对 `{x}`、`{y}`、`{stationName}`、`{componentName}` 等占位符自动生成运行期规则，并为坐标按钮两侧的教程片段生成规则。v1.0.5 补齐调校页费用/耗时、晶体概率、远行者舱、制造委托、生产作业分组与调校面板说明等新界面规则；v1.0.6 为无显式 `value` 的 `<option>` 固化原文值，避免翻译显示文本后下拉筛选失效；v1.0.7 补齐 `the original station`、`Select `、` per `、`5 lowest quality` 等同类漏翻；v1.1.0 跟进阵营选择、主题、尘埃收集器、矿石净化器、容器、市场挂单 aria-label 与 0.10 公告统计表；v1.2.0 跟进飞船/容器升级、每日任务连胜奖励、搜索货物、数字键盘设置与 0.10.1 补丁说明，并为升级面板的同级文本节点补 DOM 上下文规则。
5. **维基指南**：使用游戏自己的 Markdown 渲染器在构建期把译文渲染为 HTML 并注入，18 篇指南全部覆盖（v0.10.0 新增「收集小行星尘埃」「调校引擎与激光器」；此前另有矿石品质、如何使用无人机、如何获取晶体）；维基中文标题同步进入精确词典，维基参考资料页走通用词典/生成名规则。
6. **用户数据保护**：玩家名、自定义飞船名、聊天、评论不做词典匹配；地图标记模板只翻已知的飞船类型，保留自建名称。

## 目录结构

```text
├─ local-server.mjs              # 本地镜像 + API/WS 代理 + 双语叙事输出
├─ dist/
│  ├─ orefarer-zh.user.js        # 油猴脚本成品（单文件自包含）
│  ├─ orefarer-zh.js             # 本地镜像用运行时
│  └─ build-report.json          # 构建统计
├─ site/                         # 原版前端全量静态镜像（仅原始文件）
├─ extract/                      # AST 抽取产物：bundle 字符串清单、运行态英文词典
├─ mirror-data/public/           # 公开叙事数据（英文原文快照）
├─ translations/
│  ├─ source/                    # 提取出的 UI 语料、维基原始指南、新闻/知识库/活动原文
│  ├─ chunks/                    # 翻译分片输入（14 片）
│  ├─ out/                       # 界面分片、动态模板、叙事译文
│  ├─ manual-overrides.json      # 术语统一与人工修订
│  └─ wiki-guides.zh.json        # 18 篇中文维基指南（含原渲染 HTML）
├─ src/engine-core.js            # 汉化引擎源码
├─ src/rules-extra.json          # 手工补充规则（捕获组翻译、名称组合、教程片段）
├─ glossary.md                   # 术语表（唯一权威）
├─ tools/                        # 提取、镜像、构建、巡检、验收脚本
├─ report/acceptance.md          # 验收报告
├─ report/feedback-log.md        # 维护期漏翻反馈→同族排查→回归台账
├─ report/screenshots/           # 汉化效果与中英切换截图
└─ report/review-report.md       # 独立审校报告（17 项发现已集中修订）
```

## 构建与复跑

```bash
# 由译文与规则重新生成 dist/ 两个成品（纯 Node，无需网络）
node tools/build_runtime.mjs

# （可选）联网重抓当前上游静态资源（会重写 site/、MIRROR.md5；自动跟随入口和按需资源）
node tools/mirror_assets.mjs

# （可选）维基指南重渲染：先启动本地服务，再执行
node tools/generate_wiki_zh.mjs
```

验收工具（需先启动 `local-server.mjs`，并使用 `playwright-core` + 本机 Edge）：

- `node tools/validate_narrative.mjs`：叙事 HTML 标签/属性序列对拍。
- `node tools/qa_translations.mjs`：界面译文残留英文、无中文、重复冲突审计。
- `node tools/audit_local.mjs`：主界面 DOM 残留审计。
- `node tools/audit_panels.mjs header|tools|station|all`：各主面板/工具栏/空间站页面可见文本审计。
- `node tools/audit_deep.mjs`：市场搜索、新闻详情、第二篇知识库、设置 5 个页签等深层界面。
- `node tools/audit_player_tabs.mjs`：玩家窗口的「信息 / 钱包 / 技能 / 天赋」四个页签（内联生成的数值摘要重点巡检位）。
- `node tools/list_inline_templates.mjs`：用 AST 扫出未进入 `p` 函数清单的内联模板字符串，辅助维护期举一反三。
- `node tools/test_translate.mjs src/test-placeholders.json`：在真实运行时验证 14 条占位符整句（含返回教程标题/正文、已知站名与自定义站名）；也用于复测反馈原串。
- `node tools/test_v0810_translations.mjs`：断言新版 `v0.8.10` 的个人项目、精炼交付、租赁与通知译文共 31 例。
- `node tools/test_v0810_dom.mjs`：通知中心历史记录的富文本夹具，验证坐标按钮不丢失、可点击，并完成中→英→中往返。
- `node tools/test_v0811_translations.mjs`：在本地镜像的真实页面引擎中验证 32 例，涵盖动力/无动力、标准/合金采矿激光器说明，以及 v0.8.11 新增的船坞状态句与公告术语。
- `node tools/test_v0811_dom.mjs`：从新版新闻列表精确定位 0.8.11 公告详情，校验中文标题、正文、表格结构和 25 个单元格，再做中→英→中往返（30/30，并生成 `report/screenshots/v0811-news-zh.png`）。
- `node tools/test_v091_translations.mjs`：新版 `v0.9.1` 专项 61 例，覆盖调校/晶体/远行者舱/制造委托/里程碑/生产页及新增动态规则（61/61）。
- `node tools/test_v010_translations.mjs`：新版 `v0.10.0` 专项 61 例，覆盖阵营选择、主题、尘埃/容器/矿石净化器、生产页、0.10 公告统计表、市场挂单 aria-label 与维基标题（61/61）。
- `node tools/test_v101_translations.mjs`：新版 `v0.10.1` 专项 39 例，覆盖升级流程、每日任务连胜、搜索货物、数字键盘设置、技能/天赋新描述与 6 组同级文本节点 DOM 夹具（39/39）。
- `node tools/probe_notifications.mjs`：打开真实通知中心「管理局」分类，导出 DOM 与截图供排查。
- `node tools/test_update_checker.mjs`：独立本地测试页 + GM 模拟，验证 39 项更新检测断言（启动检测、版本比较、手动检查/错误反馈、叉掉持久化、刷新不弹、恢复重显、关闭开关、新版本覆盖旧忽略、英文界面及 API URL）。
- `node tools/wiki_tabs.mjs`：维基页签逐页审计（当前 18 篇）。
- `node tools/audit_live.mjs`、`node tools/audit_live_narrative.mjs`：在真实原站验证油猴脚本与叙事覆盖层。
- `node tools/verify_switching.mjs`：本地设置面板下拉切换与油猴菜单/快捷键 中→英→中 往返。
- `node tools/classify_residual.mjs`：扣除已知玩家名、品牌与单位后的残余英文归类。

说明：巡检脚本默认读取 `recon/private/session.json` 的测试访客会话；该文件仅为本机测试凭据，已在 `.gitignore` 中排除。成品运行不依赖该文件。

## 术语约定（摘要）

完整版见 [glossary.md](glossary.md)。要点：

- Orefarer → 星矿远航；Directorate → 管理局；Veyra → 维拉 / 维拉人；credits → 信用点；Silver Coins → 银币。
- Delver → 掘进者；Atlas → 擎载者；Narwhal → 独角鲸；Veinseeker → 寻脉者；Wayfarer → 远行者；Dart → 飞镖；Porter → 搬运者；Boomerang → 回旋镖；Tender → 补给艇。
- 保留：Pro、NPC、Discord、Stripe、Pay2win、Pay2play、UTC、XP、TP、m³、T1–T4 等等级/单位/品牌缩写；Veyra 的百科与公告均翻译为中文名称。
- 技能头衔统一为「学徒／持证／资深／大师」；home → 母港；specialized/specialization → 专精；Wiki（游戏内）→ 百科。

## 已知限制

- **服务端进度不可离线交付**：这是在线网游，没有可交付的残局存档；本地镜像仍需连接上游服务。验收采用「静态全量校验 + 游客运行态全界面爬屏 + 中英往返」替代。
- 玩家自建文本（聊天消息、玩家名、自定义飞船名等）按设计原样保留，巡检中出现的玩家名英文属于白名单。例如浮窗中的 `Wolf (226) · Draugh III` 是玩家的自取船名：实时玩家列表报文为 `shipName: "Draugh III"`、`moving: false`，并非漏译型号；因停泊所以没有「航行中」后缀。
- 运行时只覆盖访问过的界面与预置规则；未来上游新增活动、新闻、物品或改版 bundle 后，需按验收流程重新抓取并补译。
- 维基指南重渲染后保留正文格式，但游戏内自动词条链接由游戏原渲染器决定；英文名自动链接在中文文本下可能减少，不影响阅读与玩法。
- 本地镜像对已经加载进页面的动态内容通过刷新切换语言；油猴模式在单页内即时切换并还原原文。
- 更新检测依赖 ScriptCat 元数据接口与 `GM_xmlhttpRequest` 授权；启动时网络失败会静默跳过，不打断游戏；手动「检查更新」会显示失败原因。

## 版权与致谢

- 《Orefarer》游戏本体、素材、文本与服务的权利归原作者/开发方所有。本仓库仅保存本地化研究所需的公开前端副本与译文，不重新许可游戏本体；如用于公开分发，仅分发自己的汉化脚本、词典与工具层。
- 字体 Atkinson Hyperlegible 由 Braille Institute 提供，遵循 SIL Open Font License 1.1；字体文件仅作为原站静态镜像的一部分保留。
- 感谢原游戏开发者持续更新，以及独立审校代理对译文一致性的逐项核对。
