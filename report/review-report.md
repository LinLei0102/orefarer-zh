# 《星矿远航》（Orefarer）汉化独立审校报告

- **任务**：共享任务 task-25，审校译文一致性、关键误译与漏译。
- **审校快照**：2026-12-15 04:03（Asia/Shanghai）读取的当前输出；审校期间补齐的新闻输出也已重新纳入。
- **范围**：`translations/out/ui-01.zh.json`～`ui-14.zh.json`（14 个文件、2,960 条）、`translations/out/news/news-01.zh.json`～`news-07.zh.json`（7 个文件、22 篇文章）、`translations/out/lore.zh.json`（2 篇）、`translations/out/event.zh.json`（活动正文、名称、四个观测站分区名）。对照 `glossary.md`、英文源文与必要处的原始 bundle 上下文。
- **约束**：仅新增本报告；未修改任何译文、源文或脚本，未提交 git。

## 一、总体结论

**总体质量良好，可以直接进入集中修订和运行态验收阶段。** 未发现高严重度、阻断游玩或颠倒数值规则的错误。核心术语的大部分锚点执行到位：游戏名《星矿远航》、管理局、维拉、信用点、银币、液氢燃料罐、核燃料罐、钢／钛钢／青铜／白铜／殷钢／硅碳合金、所列飞船型号、蓝图／设计包、货舱扩容、辅助燃料罐、功能槽、声望、天赋、引力弹弓、受损飞船、遗物与活动名均保持统一。新闻与知识库正文整体准确、自然，主要叙事完整；活动日期、价格、比例、材料与奖励对应正确。

现存问题集中在三类：**跨分片形成的术语漂移**、**教程或提示引用名称与独立标签不一致**、**少量提示句残片漏词**。下表共 **17 项（中等 8 项、低 9 项）**；其中“中”表示建议发布前修正，可能影响玩家对规则、分类或名称的辨认；“低”表示可读但建议统一的术语与润色。

| 严重度 | 数量 | 说明 |
|---|---:|---|
| 高 | 0 | 未发现阻断级或严重误译 |
| 中 | 8 | 一处实义词义误译、一处提示残缺，以及若干核心名称／分类漂移 |
| 低 | 9 | 单句语义损耗、局部术语变体和残留英文词 |

## 二、自动核验与对读证据

- **结构完整性**：2,960 条界面译文与源键的变量占位符、HTML 标签、Markdown 粗体、换行／制表符／箭头／乘号对照，差异 0；输出无重复键。
- **HTML 结构**：新闻、知识库、活动的 73 个字段项标签序列一致；两张数据表（0.3.1 激光器／燃料罐表、0.3 无人机与引擎表）逐行逐单元格对拍，列归属与全部数值一致。
- **数字对应**：界面数字的多重集对照仅 2 条表面差异，均为英文数词落地为数字（five→5、ten→10），并非数值错误；长教程中的数量、折扣、倍率、奖励值与源文一致。
- **英文残留**：HTML 译文的正文与属性中未发现残留整句英文；保留的拉丁字母均为品牌、平台、单位、缩写或 UI 记法（如 Discord、Google Play、Stripe、Pay2win、Pay2play、Pro、UTC、XP、TP、m³、Android、iOS、NASA、IPv4、Ko-Fi 等）。`NPC`、`Wiki` 的混译见第 13 项；界面中单独的英文词 `AMOUNT` 见第 15 项。
- **动态交付说明**：开始审校时新闻输出为 01～04；审校过程中 news-05、news-06、news-07 陆续出现。已重新完整对读这 8 篇新增旧版更新日志（0.6、0.5.4、0.5、0.4.1、0.4、0.3.1、0.3、0.2）及其预览文本，当前 22 篇全部有中文输出，未发现漏篇或空字段。
- **性质与边界**：以上为静态 JSON／HTML 对读；原始 bundle 仅用于消歧。未做浏览器重放、截图或字体溢出测试，涉及动态拼接处已在建议中注明核对模板。

## 三、问题清单（按严重程度排序）

### 中等：建议发布前处理

#### 1. 采矿激光装备提示残缺，缺少中心词「采矿激光器」
- **位置／键**：`translations/out/ui-06.zh.json` → `Equip a mining laser that supports `（末尾空格为键的一部分）。
- **源文**：Equip a mining laser that supports 〔材料变量〕。
- **现译**：`请装备可支持 `
- **建议**：补出动作对象，并核对调用处拼接。例如将外层模板调整为「请装备一台能开采该材料的采矿激光器：」或「请装备一台支持以下矿物的采矿激光器：」再接变量；结果应成完整中文句，例如「请装备一台支持该材料的采矿激光器」，避免出现「请装备可支持 铁」这样的残句。
- **理由**：现译缺宾语和中心词，读作「装备可支持……」不成句；同时丢掉了术语表必译的 mining laser→采矿激光器。此条是全清单里最直观的可见文本缺陷。

#### 2. open market orders 误译为「公开市场订单」
- **位置／键**：`translations/out/ui-03.zh.json` → `+5 open market orders per station per rank.`
- **源文**：每级每个空间站 +5 个 open market orders（未成交／可同时持有的订单）。
- **现译**：`每级：每个空间站的公开市场订单上限 +5。`
- **建议**：`每级：每个空间站可同时持有的未成交市场订单上限 +5。`
- **理由**：open orders 指尚未成交、仍挂着的订单，不是“公开市场”的订单。同项目 `ui-02` 已把 open order 译为「未成交的订单」，`ui-08` 的 No open orders 译为「暂无进行中的订单」，旧新闻也写「未成交的市场订单」。公开市场订单会让玩家误以为只对某些公开挂单生效，影响对天赋收益的理解。

#### 3. 打印教程引用「通用组件」，与实际分类标签「常用组件」不一致
- **位置／键**：`translations/out/ui-06.zh.json` → `Dock at a station with **Printing**. Choose the component you need under **Common components** or **Laser heads**.`
- **源文**：Common components / Laser heads。
- **现译**：`…在 **通用组件** 或 **激光头** 下选择所需的组件。`
- **建议**：将教程中的「通用组件」改为「常用组件」。
- **理由**：独立标签 `ui-05.zh.json` → `Common components` 为「常用组件」，`news-02.zh.json` → `release-0-8-2` 也写「在 常用组件 下」。教程使用另一个名字，玩家按图索骥时容易找不到实际下拉分类。

#### 4. Specialized／specialization／specialty 家族混用「专精／专业／专用／专长」
- **位置、源文与现译（代表性证据）**：
  - `translations/out/ui-04.zh.json` → `Build a specialized outpost`：「建造一座专用前哨站」。
  - `translations/out/ui-12.zh.json` → `Specialized outposts only support specialty refining.`：「专精前哨站仅支持专长精炼。」
  - `translations/out/news/news-02.zh.json` → `release-0-8-2` / `html`：同一段先写 Veyra Specialized outposts→「维拉专业前哨站」，随后 Directorate Iron Specialized outposts→「管理局的铁专精前哨站」。
  - 同篇 `ui-12.zh.json` → `Specialization` 为「专精」、`Specialize blueprint` 为「专精蓝图」；旧新闻 `release-0-4` 的 specialization station project→「专精空间站项目」，`release-0-3` 的 specialization outpost project→「专精前哨站项目」。
- **建议**：统一核心词为「专精」。两处示例改为「建造一座专精前哨站」；「专精前哨站仅支持对应专精的精炼配方。」新闻统一为「维拉专精前哨站」「管理局铁专精前哨站」。`Speciality` 若指可选类别，可定为「专精方向／专精类型」（至少勿与同一句的「专精」混写成另一个机制名），并把四组词形补入术语表。
- **理由**：蓝图专精、专精型飞船、专精前哨站是同一构词体系；「专用」「专业」「专长」会被读成不同等级或不同类型的设施，尤其同一篇新闻相邻两句就换译名。当前 ui-12 还在一个句子内把同一个词根拆成「专精……专长……」，明显生硬。

#### 5. home／home station 一义多译：家园空间站、母港、主空间站、驻地
- **位置、源文与现译（代表性证据）**：
  - `translations/out/news/news-03.zh.json` → `release-0-8` / `html`：home station→「家园空间站」（如「每位玩家一开始都会在家园空间站的蓝图库存里拿到几份蓝图」），同篇还有「更换家园空间站」「注册你的“家园”空间站」。
  - `ui-06.zh.json` → `Empty your home station’s blueprint inventory before changing home.`：「更换母港前，请先清空母港空间站的蓝图库存。」
  - `ui-07.zh.json` → `Home`、`Home station`、`Home station inventory`：「主空间站」「主空间站」「主空间站库存」。
  - `ui-04.zh.json` → `Check the Blueprints tab in your home station’s inventory…`：「在主空间站的库存中查看蓝图选项卡……」；`Choose a home station or outpost with a shipyard.`：「请选择一座拥有船坞的主空间站或前哨站。」
  - `ui-08.zh.json` → `MAKE HOME`：「设为母港」；`ui-12.zh.json` → `This station is already home.`：「该空间站已经是你的母港。」；`ui-10.zh.json` → `Return to your home station…`：「返回你的母港」。
  - `ui-14.zh.json` → `Withdraw home equipment`：「取出驻地设备」。
- **建议**：将同一概念统一为「母港（空间站）」：短标签、动作、教程可用「母港」或「母港空间站」，如「更换母港前，请先清空母港空间站的蓝图库存」「在主空间站／母港空间站的库存中……」「取出母港设备」。把 news-03 的「家园空间站」、ui-04/ui-07 的「主空间站」及 ui-14 的「驻地设备」对齐为所选主译，并登记 glossary。
- **理由**：home station 是玩家可迁移、可注册的唯一核心基地，也是多处天赋／库存／返航教程的指引对象。四种叫法并存会让玩家以为是不同站点权限或不同存储位置；「驻地设备」尤其像另一个系统。

#### 6. 技能头衔四项在独立标签、资料指南与更新日志中不一致
- **位置、源文与现译**：
  - 独立标签：`ui-03.zh.json` → `Apprentice`：「学徒」；`ui-07.zh.json` → `Licensed`：「持证」；`ui-13.zh.json` → `Veteran`：「资深」；`ui-08.zh.json` → `Master`：「大师」。
  - 资料指南：`ui-01.zh.json` → `…earn its Apprentice, Licensed, Veteran or Master title…`：「……即可获得对应的学徒、执业、资深或大师头衔。」
  - 更新日志：`translations/out/news/news-03.zh.json` → `release-0-8` / `html`：`…at levels 20 (Apprentice), 40 (Licensed), 60 (Veteran) and 80 (Master).`→「每项技能现在都会在 20 级（学徒）、40 级（认证）、60 级（老手）和 80 级（大师）解锁一个个人资料称号。」
- **建议**：以四个独立标签为基线定稿：**Apprentice 学徒／Licensed 持证／Veteran 资深／Master 大师**。将 ui-01 的「执业」改为「持证」，将 news-03 的「认证、老手」改为「持证、资深」；四项一并加入术语表。
- **理由**：这四项是同一套技能等级头衔，Licensed 现有「持证／执业／认证」三译，Veteran 有「资深／老手」两译。独立单词键通常直接用于徽章或下拉选项，资料说明与历史公告应与之逐字一致，否则玩家会对不上已解锁头衔。

#### 7. 技术底层更新标题 Engine changes 译作「引擎改动」，易误解为飞船引擎数值改动
- **位置／键**：`translations/out/news/news-07.zh.json` → `release-0-2` / `html`，小节标题 `Engine changes`。
- **源文与上下文**：Engine changes；紧随正文说明后台性能、按钮响应、直接操作数据库改为正常处理、出错时画面回滚。
- **现译**：`引擎改动`
- **建议**：`底层改动` 或 `运行引擎改动`（推荐「底层改动」，与 0.4 的 Under the hood→「底层改动」风格一致）。
- **理由**：本作把飞船推进器一律称作「引擎」，玩家看到更新标题「引擎改动」会以为飞船引擎数值或燃料规则变更；源文此节与飞船引擎无关。这是本次全文中较明确的一处语境误译。

#### 8. 两个天赋的名称在解释／报错文本中被换成别名
- **Marketeer**：
  - 独立标签 `ui-08.zh.json` → `Marketeer`：「市场商人」；旧新闻 `news-04.zh.json` → `release-0-7-3`：`Each rank of the Marketeer talent…`→「市场商人天赋每提升一级……」。
  - 报错提示 `ui-02.zh.json` → `). Upgrade Marketeer or cancel an open order to post another.`：现译「）。升级市场专家，或取消一笔未成交的订单，即可发布新订单。」
  - **建议**：将提示中的「市场专家」改为「市场商人」。**理由**：游戏里实际标签是「市场商人」，提示指向另一个不存在的天赋名，玩家难以在天赋页定位。
- **Scrap Handler**：
  - 独立标签 `ui-11.zh.json` → `Scrap Handler`：「废料处理员」。
  - 天赋说明 `ui-10.zh.json` → `Recovery starts at 30%. Each Scrap Handler rank adds one percentage point, up to 75%…`：现译「回收率初始为 30%。拆解工每级增加一个百分点，最高可达 75%……」
  - **建议**：将说明中的「拆解工」改为「废料处理员」。**理由**：同一天赋在详情里换了名字，与 ui-03 的拆解回收说明也难以一眼对应；此项影响小于 Marketeer，但同属名称引用漂移。

### 低：建议统一的术语与润色

#### 9. 「扫描小行星年龄」的提示丢了「年龄」这一语义焦点
- **位置／键**：`translations/out/ui-11.zh.json` → `Scan the ages of `。
- **源文**：Scan the ages of 〔对象变量〕。
- **现译**：`扫描 `
- **建议**：`扫描以下对象的年龄：` 或 `扫描……的年龄：`（按调用处拼接方式微调），确保“年龄”落在最终显示文本中。
- **理由**：小行星的年代／年龄记录是 Asteroid Survey Radar 的专属功能，附近完整句和知识库都正确写了「小行星的年龄」；此处只译 scan，会丢掉扫描的对象属性，属于局部漏译。

#### 10. Veyra Alloy Refinery 在一条界面文案中译作「精炼厂」，与「精炼炉」体系不一致
- **位置／键**：`translations/out/ui-01.zh.json` → ` at a Veyra station or a player station with a Veyra Alloy Refinery.`
- **现译**：` 需在维拉空间站或设有维拉合金精炼厂的玩家空间站进行。`
- **建议**：`需在维拉空间站或设有维拉合金精炼炉的玩家空间站进行。`（去掉前面的半角句点衔接问题时按外层模板保留空格）。
- **理由**：`ui-05.zh.json` → `Deployable Veyra Alloy Refinery`：「可部署维拉合金精炼炉」；`news-03.zh.json` → `release-0-8` 同篇出现三次「维拉合金精炼炉」；`ui-03.zh.json` 的普通 refinery 也作「普通精炼炉」。这里把同一设备设施写成「精炼厂」，是孤立的术语漂移。
- **关联核对**：`translations/out/lore.zh.json` → `001-strange-relic.html` 的 `…carried them to the refinery at (8, 8).` 现译「……送往位于(8, 8)的精炼厂。」叙事地点用「精炼厂」可读，但与界面常规 refinery→精炼炉不一致；建议统一为「精炼设施／精炼炉」，若刻意用「厂」作场所文体变体，请在术语表登记例外。

#### 11. Copper Mining Laser 的「铜制／铜采矿」不统一
- **位置、源文与现译**：
  - `ui-07.zh.json` → `Inspect the Copper Mining Laser`：「查看铜制采矿激光器」。
  - `ui-12.zh.json` → `These are the components needed to fabricate the Copper Mining Laser.`：「这些是制造铜制采矿激光器所需的组件。」
  - `ui-09.zh.json` → `Open the Copper Mining Laser recipe to see what it needs. … Click COPPER MINING LASER in FABRICATING.`：「打开铜采矿激光器的配方……在“制造”中点击“铜采矿激光器”。」
  - `news-04.zh.json` → `release-0-7-5`：Copper Mining Laser→「铜制采矿激光器」。
- **建议**：确定唯一物品名。以 ui-09 教程直接引用的按钮名及术语表组合规则，建议统一为 **「铜采矿激光器」**：修改 ui-07、ui-12 与旧新闻的「铜制」；若实际物品标签最终定为「铜制采矿激光器」，则反向修改 ui-09 的两处并同步术语表。
- **理由**：教程要求玩家点击的名称应逐字等于制造页按钮；当前两套名称并存，属于可定位性风险。

#### 12. Laser Head 材料命名有的加「制」有的不加，Gold 在新闻中又作「黄金」
- **位置、源文与现译**：
  - `ui-07.zh.json` → `Gold Laser Head`：「金制激光头」；`Iron Laser Head`：「铁制激光头」；`ui-11.zh.json` → `Silver Laser Head`：「银制激光头」。
  - 其余同构标签：`ui-05.zh.json` Copper Laser Head→「铜激光头」；`ui-04.zh.json` Carbon Laser Head→「碳激光头」；`ui-08.zh.json` Nickel Laser Head→「镍激光头」；`ui-11.zh.json` Silicon Laser Head→「硅激光头」；`ui-13.zh.json` Tin→「锡激光头」、Titanium→「钛激光头」、Uranium→「铀激光头」。
  - `news-03.zh.json` → `release-0-8`：`…that pesky gold laser.`→「……那把烦人的黄金激光器……」。材料独立标签 `ui-07.zh.json` → `Gold`：「金」。
- **建议**：X Laser Head 全部采用同一格式；按 7 个现有不加「制」的标签，建议统一为「金激光头、铁激光头、银激光头、铜激光头、钛激光头……」。新闻的 gold laser 相应改为「金激光器」或「金制激光器」，材料名与独立标签「金」一致。
- **理由**：同为材料激光头，部分译「金制」会被理解成镀层／制品形容，另一部分直用材料名，术语构词不整齐；黄金在材料语境也不如「金」精确。含义仍可猜出，列为低。

#### 13. NPC 与 Wiki 的中英混用（不是误译，但缺少统一规范）
- **NPC**：
  - 保留 NPC：`ui-03.zh.json` 三条（`<p>NPCs do not sell this blueprint…</p>`→「NPC 不售卖此蓝图……」，`<p>NPCs sell this blueprint…</p>`→「NPC 会在……」，`…nearest NPC station.`→「最近的 NPC 空间站」），`ui-04.zh.json` → `Blueprint NPC market sales`：「蓝图在 NPC 市场的销售额」；新闻 `news-02/release-0-8-5.html` 1 处、`news-03/release-0-8.html` 1 处保留 NPC。
  - 全译：`ui-01.zh.json` 蓝图指南 `Some blueprints are sold by NPCs…`→「部分蓝图由非玩家角色出售……」；`ui-06.zh.json` → `Directorate NPC`：「管理局非玩家角色」；`ui-13.zh.json` → `Veyra NPC`：「维拉非玩家角色」。
- **Wiki**：
  - 保留：`ui-07.zh.json` → `Link a Wiki item`：「链接 Wiki 物品」。
  - 译出：`ui-09.zh.json` → `Open Wiki`：「打开百科」；`ui-14.zh.json` → `Wiki`：「百科」、`Wiki pages`：「百科页面」。
  - 新闻：`news-03/release-0-8.html` 的 `Wiki` 小节及正文共 3 处保留「Wiki」（如「游戏内现在新增了 Wiki」「游戏内的 Wiki 中有指南」）。
- **建议**：二选一并写入术语表。推荐 NPC 首次出现用「非玩家角色（NPC）」，其后可统一用 NPC 或全中文；Wiki 若指游戏内百科，统一译作「百科」（链接百科条目、打开百科、已收录于百科），若作为产品名保留 Wiki，则把 ui-09/ui-14 也统一为 Wiki 并加入白名单。
- **理由**：当前同一概念既保留英文又译中文，玩家可能怀疑是两个入口；术语表当前未把这两个词列入绝对保留清单。均不影响理解，列为低。

#### 14. station inventory 一会儿「空间站仓库」一会儿「空间站库存」
- **位置、源文与现译**：
  - `ui-12.zh.json` → `Station inventory`：「空间站库存」；`ui-04.zh.json` → `Choose a valid station inventory slot.`：「请选择有效的空间站库存槽位。」
  - `ui-01.zh.json` → ` in your station inventory.`：「 在你的空间站仓库中。」；`ui-13.zh.json` → `Unfilled goods returned to station inventory.`：「未成交的货物已退回空间站仓库。」；`ui-08.zh.json` → `Move to Station Inventory`：「移至空间站仓库」（而同屏 `Move to Ship Inventory`：「移至飞船库存」）。
- **建议**：按术语表 inventory→库存、station storage→空间站仓库，将直接指代 station inventory 的界面标签统一为「空间站库存」（移至空间站库存／退回空间站库存／在你的空间站库存中），station storage 保持「空间站仓库」。
- **理由**：中文「库存」与「仓库」都能理解，但同一面板／对象在两个分片用两个名字，且和飞船库存的「库存」不对称。属于低风险一致性修订。

#### 15. 界面残留未译英文词 AMOUNT
- **位置／键**：`translations/out/ui-01.zh.json` → ` · AMOUNT m³`。
- **现译**：` · AMOUNT m³`（与源文完全相同）。
- **建议**：` · 数量 m³` 或 ` · 数量（m³）`。
- **理由**：AMOUNT 是普通英文词，不是白名单单位或品牌；同一文件中 `AMOUNT m³`、`AMOUNT · m³` 等已有「数量」译法，只有这一条漏掉。单项低风险，但属于可见未译。

#### 16. 燃料罐充能／能量／电量三种说法
- **位置、源文与现译**：
  - `ui-01.zh.json` 两处 `…uses 1% cartridge charge per distance.`：「……每单位距离消耗 1% 的燃料罐充能。」
  - `ui-02.zh.json` → `% cartridge charge`：「% 的燃料罐电量」；`% charge`：「% 电量」。
  - `ui-04.zh.json` → `cartridge charge`：「燃料罐能量」；`cell charge`：「燃料单元电量」。
  - `ui-13.zh.json` → `uses 1% cartridge charge`：「消耗 1% 的燃料罐电量」；`ui-03.zh.json` → `% total charge`：「% 总充能」。
- **建议**：把 cartridge charge 这一状态量统一为「燃料罐充能」（如 ui-02「% 的燃料罐充能」、ui-04「燃料罐充能」、ui-13「消耗 1% 的燃料罐充能」；cell charge 可作「燃料单元充能」或按 glossary 定稿）。
- **理由**：液氢和核燃料罐不是普通电池，用「电量」略偏；更主要的是同一个战斗／航行数值在相邻页面读成三种量，疑似不同机制。建议纳入术语表。

#### 17. Integrated Drive 的「集成驱动器」与「内置驱动」混用
- **位置、源文与现译**：
  - `ui-07.zh.json` → `Integrated drive`、`Integrated Drive`、`Integrated drive · `：「集成驱动器」「集成驱动器」「集成驱动器 · 」。
  - `ui-03.zh.json` → `<p>Integrated drive · `：「<p>内置驱动 · 」；`ui-08.zh.json` 的速度说明 `Integrated drives show their base time per distance.`：「集成驱动会显示其基础单位距离耗时。」
- **建议**：统一为「集成驱动器」；`ui-03` 的内置驱动改为集成驱动，`ui-08` 可写「集成驱动器会显示……」。Dart 的普通描述 `integrated engine`→「内置引擎」是另一措辞，可保留自然表达。
- **理由**：专名条目与装配侧栏出现两种称呼，虽都能理解，长期仍建议统一。

## 四、非阻断文风观察（不另计问题数）

- **人称语域**：`ui-02.zh.json` 的大段说明使用「您／您的」，其余界面分片以「你」为主；属于分片文风差异，不影响准确性，可在最终润色时统一为更口语的游戏 UI 语气。
- **标点细节**：少量拆分片段保留了半角冒号或直引号，如 `ui-03.zh.json` 的 `</h1><p>Model: `→`型号: `、`%). Secondary material: `→`%). 次要材料: `，以及 `<p>Use a `→`<p>使用 "`；部分界面用 `&`（如 Cargo & Storage→「货舱 & 仓储」）。与 glossary 第 4 节的全角标点规范有轻微出入，但不影响解析或理解。
- **风格统一**：新闻与 UI 均把 reroll 作「重随」，内部一致但偏玩家俚语，若追求更通用的书面表达可统一改为「重抽／刷新」；此改动面较广且非错误，按项目风格决定即可。

## 五、优先处理顺序建议

1. 先修第 1、2、3、7 项：它们分别涉及残缺可见句、明确语义偏差、教程指引不一致和明显误导的标题，改动小、收益高。
2. 再修第 4、5、6、8 项术语：先由术语表 owner 确认「专精」「母港」「四个头衔」「两个天赋名」的基准，再做全局一致性替换；本报告已给出推荐基准。
3. 其余低风险项可做一轮术语统一与文案润色；随后以实际页面渲染复核含变量的短句（尤其第 1、9 项），并跑一次全量静态回归即可。

---
审校依据：当前译文与源文的完整静态对照；术语权威：项目 `glossary.md`。本报告未更改任何翻译资产。
