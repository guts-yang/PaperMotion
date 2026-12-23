# PaperMotion · V2

## 成品目录

默认直接交付本地文件夹。单篇、批量和账号素材都不额外生成压缩包，除非用户明确要求。

V2 成片统一由 release.py 在本地按交付日期建立目录。同日重做追加 -02、-03，保留旧版本。先在临时目录生成，两个比例和文件均通过检查后再提交到成品目录。完整视频保留原文件名，字幕已烧录。示例目录仅含以下四项。

```text
outputs/20261222-MUSE-机器遗忘六维评测/
  MUSE.mp4
  publish.txt
  cover-4x3.png
  cover-16x9.png
```

新封面优先用 4:3 母图，打包时自动生成两个比例，复核两张实际 PNG 的文字和主体。历史 16:9 母图转 4:3 时向上下延展边缘，避免左右裁掉主标题。两种比例均按整数像素输出。发布稿包含标题、核心实验、论文出处和标签。内部 SRT、分段、诊断图和报告存于 cache。单独 preview 供审片，render 成功后清理该项目 work 目录内的 preview、evidence 和 ranking 样片。已有目录用通用打包命令只读复用，保留旧文件。

### 发布稿和目录命名

目录统一为 `YYYYMMDD-论文简称-中文关键词`。日期使用本地交付日，重做时保留已有目录并递增序号。论文的发表时间单独写在发布稿中。账号素材独立保留。片内插画从 inputs 或 projects 读取，避免清理历史输出影响复现。

新片先在 [论文信息表](../examples/publications.json) 按发布配置的文件名前缀登记。例如 `muse-publish.json` 对应 `muse`。填写 keyword（论文简称和主题关键词）、title、authors、venue、published、source、url。用会议论文集或正式收录页核对。会议年月与预印本日期分开标注，版本差异写入可选的 version。正式链接须使用 HTTPS。新片缺少记录时先补齐再打包。独立旧稿仍兼容。

## 中文配音与双语字幕

新片默认使用中文双声线。保留 [MUSE 对照稿](../examples/bilingual/muse.md) 的存储顺序，英文意群在前，下一行写对应中文口播。审核后绑定双语稿和论文的摘要。中文词界驱动字幕与动画，成片中文在上，英文在下。中文发布时取文案配置的 zh 段，与论文出处合并。需要历史英文版时显式追加 --audio en。

    .venv/Scripts/python studio.py status --paper openunlearning
    .venv/Scripts/python studio.py prepare --paper openunlearning
    .venv/Scripts/python studio.py preview --paper openunlearning
    .venv/Scripts/python studio.py render --paper openunlearning

MUSE 使用 --paper muse。新片和重新配音均使用下面的参考录音。仅复现旧版时给 prepare、preview、render 一致追加 --legacy-voices，此时 MUSE 复用旧录音，OpenUnlearning 使用历史 Edge 声线。中文缓存位于 cache/zh/论文名。预览检查片头与实际图表，再渲染完整视频。历史英文版缓存及交付目录保留。

### 参考录音

打开[离线提词器](../examples/voices/read.html)或[男声稿](../examples/voices/male.txt)、[女声稿](../examples/voices/female.txt)。仅正文需要朗读。两份都是独立的录音素材，数字与场景用于试音，不能当成论文结论。每人读完整篇，预计各 4–6 分钟，时长随语速变化。用日常声线，首段连贯平稳。段间停一两秒，读错停两秒重读这一句。保持话筒距离稳定，安静环境下单人录制，保留未经处理的原件。可选 WAV，手机原始 M4A 也可，无需自行转换。

1. 仅使用本人或获准持续用于 AI 配音的声音。男声主讲 Narrator 保存为 inputs/voices/male.wav，女声提问 Reporter 保存为 inputs/voices/female.wav。保留原扩展名，每种声音仅一份。文件只留本地，不入库、不进入交付包。
2. 运行 `python studio.py voices` 校验文件、时长与峰值，人工试听首段、共同的排名问句及数字段，核对角色与实际读音。按模型选用干净片段和逐字转写，保留原件。先试合成问答，再听术语和句尾。
3. 当前提供本地文件接口，尚未绑定参考语音合成模型。通过脚本审核后，prepare 按角色和台词生成 `cache/zh/<论文名>/voices/<摘要>/requests.json`。清单含角色、原录音路径和摘要、发音文本 text 和分句 cues。缺合成结果时停在清单，禁止直接把录音发往外部服务。
4. 接入本地模型与对齐器后，按清单从 000 开始，在同目录输出 000.wav（单声道 24 kHz PCM16）与 000.json（按顺序的 [词, 起点秒, 时长秒] 数组）。合成结果的词界应包含每个意群起点和动效关键词。重新 prepare 检查词序并生成混音和双语时间轴。更换原录音须重建，按新时轴复核镜头节奏。

### 共用片头与等比原图

修改 [片头配置](../examples/openings.json) 中对应论文的 title、topic、keywords 和 year。title 对应 inputs 下的 PDF 文件名，不含扩展名。三个短关键词依次点亮，星轨、音效、首页入场与原稿标题高亮由模板完成。首帧起共 252 帧，正文、音频与内部 SRT 统一偏移 4.2 秒。新论文检查首页标题位置、链接遮挡和文字安全区，另接正文渲染器。

原文和引用图表用 paper-fit.mjs 的 fit 以原始像素裁切，横纵使用同一缩放倍数，剩余空间留白。高亮与光标通过返回的 px、py 和 scale 映射到画面。复核表头、数字和图例。不要单独压缩宽度或高度。

## TOFU 中文历史版本

从仓库根目录运行。无标识成片在 outputs/20261221-TOFU-虚构作者遗忘测试/TOFU-v2.mp4。字幕及质检记录保存在 cache/v2/clean-review。新制作使用上述日期目录。无自动发布步骤。

## Windows 环境

需要 Python 3.12、Node 24、微软雅黑和 Georgia。运行以下命令，并准备本地 inputs/TOFU.pdf、原创插画 v2/carmen.png 及无标识横屏 PNG 封面 inputs/cover-clean.png。源媒体和所有成片均不随 Git 分发。参考论文为 arXiv 2401.06121v1。摘要不一致时先核对 PDF 和图表裁切，勿直接替换批准记录。

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -e ".[studio]"
npm.cmd ci --prefix v2
.venv/Scripts/python studio.py status
```

## 已有视频

```powershell
.venv/Scripts/python studio.py review
.venv/Scripts/python studio.py package
```

review 默认仅在 cache/v2/review 下更新 JSON。--frames 在其 snapshots 目录导出诊断帧。package 仅读取现有 MP4、横屏封面和 examples/tofu-publish.json，重复执行不覆盖不同封面或不同发布稿。--folder 指定已有交付目录。其他视频可用通用命令 `python release.py 目录/视频.mp4 封面.png 发布稿.json`，每个视频使用独立交付目录。

## TOFU 历史版复现

```powershell
.venv/Scripts/python studio.py prepare
.venv/Scripts/python studio.py preview
.venv/Scripts/python studio.py render --cover inputs/cover-clean.png
```

prepare 校验审稿本和论文摘要、从 PDF 还原素材、按段合成并校验词事件。首用向 Edge 在线语音发送获批台词，后续复用本地音频和词界。preview 仅制作两段样片。render 先自动验证样片，再分段生成完整版和发布材料。导演仍需试听和目视检查。变更内容后按摘要重绘失效片段。禁止同时操作同一缓存。

画面使用 Canvas 与 Three.js。v2/film.mjs 内有 11 段定制镜头。图 4 展示分布，图 7 是 1% 实验，图 8 是 5% 梯度差。曲线追踪根据原图近似坐标叠加。替换论文需重新核对所有图表和时间点。审核记录按 UTF-8 去 BOM、统一 LF 后的脚本和原 PDF 字节分别做 SHA-256，仅代表这次已批准的内容。

## 封面选题与复核

新封面默认横向 **4:3**，建议 1600×1200 PNG。沿中心取 1600×900 即为 **16:9**，上下各去掉 150 像素。顶部与底部各 12.5% 仅延展背景。标题、论文名、面部、关键数字和图示尽量放在高度 17% 至 83%、宽度 5% 至 95% 内。原图不画辅助线。视频仍为 1920×1080。

填写配置后先用 --prompt 生成制图提示词，再交给图像生成工具。新图在复核页同时查看原图和横屏效果。横屏有缺字、切脸或缺失关键图形时重新构图。可用 --wide 预检居中截图。正式打包会自动导出两张封面。下例借用 MUSE 的设计说明，替换为当前论文和实际候选图。

```powershell
.venv/Scripts/python covers.py examples/muse-cover.json --prompt
.venv/Scripts/python covers.py examples/muse-cover.json --candidate inputs/candidate.png
.venv/Scripts/python covers.py examples/muse-cover.json --candidate inputs/candidate.png --wide inputs/candidate-16x9.png
```

横屏导出使用 V2 的 Node Canvas，按原像素居中截取最大整数 16:9 矩形，不缩放、不覆盖已有文件。复核和打包接受宽度至少 1024 像素的 4:3 或历史 16:9 PNG。已绑定的旧封面继续使用，换图时按下面的摘要流程重新选定。

1. 研究员从论文标题和核心实验写出一句独有贡献。编剧把简称和辨识度最高的关键词放进封面标题。发布文案可以另拟。导演先对比近几期，构思两种不同构图，再选一种制图。基准可以画测试维度，方法可以画关键操作，案例可以画研究对象，避免把它们固定为模板。
2. 新建 examples/简称小写-cover.json，与同名 -publish.json 配套。参照 muse-cover.json 填写 paper（简称）、headline（图上实际文字）、focus（论文贡献）、visual（主体）、layout（构图）、source（相对配置的 PNG 路径）。初稿 sha256 留空。将原创横版 PNG 放入 inputs 下，使用独立文件名。片内插画另存，禁止让换封面改变镜头或使视频缓存失效。
3. 执行 `python covers.py examples/muse-cover.json`。试选新图可追加 `--candidate inputs/候选.png`。打开 cache/cover-review/muse-cover.html，先隐藏说明，在 320 像素宽看图辨认论文与贡献，再显示说明核对。检查安全区、文字、证据和图形。若只换人、换色、换简称仍适用于上一篇，重做主视觉。雷达网格等示意不填虚构数据。相同构图会提醒，视觉判断由审片人完成。
4. 选定后更新 source 和命令打印的 sha256，重跑检查。摘要仅绑定这张图，不代表脚本审批或视觉验收。已有绑定的 -publish.json 在打包时校验封面，换文件名或给 --cover 也须匹配内容。TOFU 的 studio.py、MUSE 与 WMDP 的独立构建脚本在全片渲染前读取各自配置。未配套的旧版通用发布稿仍可用 release.py。
5. 仅换发布图不用重跑配音和渲染。直接执行 `python release.py outputs/20261222-MUSE-机器遗忘六维评测/MUSE.mp4 inputs/muse-six-way.png cache/zh/muse/muse-publish.json`，自动建立日期目录。封面、发布稿不覆盖已有的不同文件。

### 紧凑配音

后续中文片沿用当前语速。已获授权的 Edge 双声线按 v2/mandarin.py 使用晓晓 Reporter +14%、云希 Narrator +12%，保持原有停顿处理。参考音色按现有自然节奏录制。TOFU 的固定时轴和历史英语片参数只适用于原片。

## 原图讲解优先

新论文在十四项研究的第 5、6 项中先看全文和附录的图、图注与方法段。找出解释本篇贡献的架构图、机制图或评测流程图。若有，围绕它组织主体讲解；同一机制有多幅图，选总览作主图，细节图嵌到对应步骤。标明作者方案、旧方法与基线的区别。只有性能曲线、结果表或无关背景图时，记录原因并沿用案例讲解。

1. **盘点原图**　先独立列出每个有意义的模块、箭头、图例、分支、反馈与阶段边界，记录原图标签、图号、PDF 页、方法段证据。把编号关联到 evidence.json 的整图、局部坐标与来源。重复结构可讲一份并标明重复次数、是否共享参数。颜色和线型按图注解释，无法确认的连接不猜。
2. **总览再拆解**　问题开场后，整页定位，展示完整图，指明起点、目标和读图方向。让同一个具体样例走完全程。每步讲清接收什么、做了什么、为什么有这一步、结果交给谁。基准图对应样本、处理、比较对象和指标含义。并行支路返回分叉点分别讲，再说明如何合并。循环讲清回传内容和退出条件，区分训练和推理。图内创新在对应模块讲透，基础模块简讲。复杂图可分段，优先保证讲清楚。
3. **回看与补充**　退回全图，用一句话串起输入到输出。逐条对照摘要、贡献列表、方法和附录，只补图未体现的创新，标明页码和出处。没有就直接进入关键实验、消融和局限，说明证据支持了哪一步，最后回答开场问题。
4. **镜头与验收**　按词界依次高亮模块并沿原箭头追踪，放大时用缩略全图保留当前位置。未获原图使用授权时按事实独立绘制教学示意，注明来源和示意。样片优先选最复杂的分叉或回路。审片对照原图逐项核实旁白、字幕、高亮、箭头方向、时序和可读性，漏项回到脚本审阅。

### 从图中模块讲到核心公式

后续论文新片含片头共 2–5 分钟，保持当前语速。先讲架构图，在对应模块拆解核心公式，逐一解释变量和各项的实际含义，用同一案例演示变化，再回到全图。存量视频和已批稿不迁移。

1. 研究时选择最能解释贡献的目标函数、更新式或指标。先解释模块解决什么问题，再定位原页、式号和完整原式。无主图时把公式接到案例相应步骤。没有合适公式时给出理由，不自行编造。
2. 从输出量讲起，逐一说明每个变量、下标、常量和超参数对应案例里的什么量，来自哪一步，单位、维度或取值范围有何意义。抽象量讲清在模型中的作用，避免牵强的物理类比。
3. 按语义分组，解释每一项在奖励、惩罚、比较或归一化什么。说明正负号、权重、分母、期望取样对象、优化方向和固定参照。只讲原式涉及的部分。用同一案例固定其他条件改变一个量，展示结果如何变化，区分教学假设和论文实测。回到图中说明结果流向哪里。
4. 画面保留模块位置，完整展示公式后随口播逐项高亮，配同色释义与代入过程。样片优先包含核心公式。检查上下标、括号、分数线、符号读音和双语对应，复算例子。对照原式逐符号查漏。
5. 按当前语速估时，三分钟示例可分配开场和总览 25 秒、图解 55 秒、穿插公式与案例 60 秒、实验与局限 40 秒。按论文复杂度调整。prepare 后用实录帧数含片头检查 120–300 秒，preview 和 render 复查。过长先删重复背景，过短补充案例或解释，改稿后重审。不要变速、堆叠公式或填充静音。

### 审稿前检查

新片使用 examples/bilingual/<论文简称>-diagram.json。两种模式都填写 formulas 数组。按下方示例记录 source、expression、module（图中编号或案例步骤）、variables、terms、example、action。变量和项分别以符号为键、中文口播原句片段为值，example 也摘录中文。双语稿的 overview、walk、recap、extras 仍匹配英文角色行。无适用公式填 `"formulas": [], "formulaReason": "具体原因"`。检查器验证已登记内容，无法识别原式中遗漏的符号或判断数学含义，须人工对照。


按 [图解计划](../examples/diagram-demo.json) 和 [审稿片段](../examples/diagram-demo.md) 为新论文填写计划。两个示例只演示结构。研究时先建 figures 清单，再按实际讲述顺序填写 walk。每个 covers 可含模块与连接编号，多幅图使用不同前缀。overview、quote、recap 摘录口播中互不重叠的唯一原句或短语。动作不算口播。图外无创新填空数组。没有适用图可写 `{"mode":"case","reason":"全文只有结果表","formulas":[],"formulaReason":"访谈研究，未定义数学模型或定量指标"}`。

```powershell
.venv/Scripts/python studio.py diagram --plan examples/diagram-demo.json --script examples/diagram-demo.md
```

提交新稿前用实际文件替换上述路径运行。此命令独立于 TOFU，按清单核对覆盖及口播顺序，不调用语音、不生成批准记录。清单是否完整、讲解是否正确和成片是否同步仍由研究员及审片人核实。已有批准稿与成片无需迁移。
