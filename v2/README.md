# PaperMotion · V2

## 成品目录

默认直接交付本地文件夹。单篇和账号素材都不额外生成压缩包，除非用户明确要求。

V2 成片统一由 `v2/release.py` 在本地按交付日期建立目录。同日重做追加 `-02`、`-03`，保留已有版本。先在临时目录生成，两个比例和文件均通过检查后再提交到成品目录。完整视频保留原文件名，字幕已烧录。示例目录仅含以下四项。

```text
outputs/20261222-MUSE-机器遗忘六维评测/
  MUSE.mp4
  publish.txt
  cover-4x3.png
  cover-16x9.png
```

新片从成片第 3.000 秒提取宇宙片头，输出两张独立 PNG，具体步骤见下方「封面选题与复核」。发布稿包含标题、核心实验、论文出处和标签。内部 SRT、分段、诊断图和报告存于 cache。单独 preview 供审片，render 成功后清理该项目 work 目录内的样片。

### 发布稿和目录命名

目录统一为 `YYYYMMDD-论文简称-中文关键词`。日期使用本地交付日，重做时保留已有目录并递增序号。论文的发表时间单独写在发布稿中。账号素材独立保留。片内插画从 inputs 或 projects 读取。

新片先在 [论文信息表](../examples/publications.json) 按发布配置的文件名前缀登记。例如 `adu-publish.json` 对应 `adu`。填写 keyword（论文简称和主题关键词）、title、authors、venue、published、source、url。用会议论文集或正式收录页核对。会议年月与预印本日期分开标注，版本差异写入可选的 version。正式链接须使用 HTTPS。新片缺少记录时先补齐再整理交付目录。

## 中文配音与双语字幕

新片由一位男声 Narrator 独立讲解，本地克隆本人音色，仅合成中文。保留 [ADU 讲稿](../examples/bilingual/adu.md) 的中英配对存储顺序，英文意群在前，下一行写对应中文口播。审核后绑定双语稿和论文的摘要。中文词界驱动字幕与动画，成片中文在上，英文在下。发布配置取 `zh` 段，与论文出处合并为一个 `publish.txt`。

    .venv/Scripts/python studio.py status --paper adu
    .venv/Scripts/python studio.py prepare --paper adu
    .venv/Scripts/python studio.py preview --paper adu
    .venv/Scripts/python studio.py render --paper adu

单人新片只写 **Narrator**。运行 `voices` 只检查 male。中文缓存位于 `cache/zh/论文名`。预览检查片头与实际图表，再渲染完整视频。

### 参考录音

在本地打开 `inputs/voices/review.html` 核对原声与讲稿。执行 `python studio.py voices`。按实际读法转写并选取无重读、底噪低的自然段。用未录过的句子试合成，例如“把阈值从零点三提高到零点七，漏掉的目标为什么更多了？”和“从右往左看，两个分支共享同一个编码器。”检查音色、问句、数字和停顿，再生成全片。参考稿中的教学示例不作为后续视频内容。

#### 正式男声与本地合成

单人新稿全程使用 Narrator。先在仓库根目录运行以下命令。模型只需部署一次，合成和识别均在本机 CPU 运行。

    python -m pip install -e ".[studio,clone]"
    python studio.py voices
    python -m v2.local_voice

本机输入和恢复步骤见 `inputs/voices/README.md`，该文件随私人录音保存在本地。试音采用原速，正式单人中文片按 `v2/mandarin.py` 的 `CLONE_SPEED`（默认 1.1）保调提速，重新换算每句时间点。

试音输出为 `cache/qa/local-voice/sample.wav` 和 `timeline.json`。检查多音字和句尾。正式制作仍走 `python studio.py prepare --paper 论文ID`。首次合成按句处理，保存在 `cache/zh/论文ID/voices/摘要/`，重复运行可复用。识别时间点按字匹配原稿，缺少的锚点用相邻时间插值，匹配低于 55% 时中止。新镜头优先使用字幕序号做触发点。

本地 `inputs/voices/profile.json` 中保留已确认的 role、status、audio、sha256 和 prompt。prompt 包含原录音截取起止秒数 start、end 与逐字文本 text。只使用经授权的录音，保留本地配置和录音一起备份。模型和声音都不随 Git 分发。

在新机器恢复时，将以下模型解压到 inputs 下，保留发行目录名。

- [ZipVoice INT8](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-zipvoice-distill-int8-zh-en-emilia.tar.bz2) 同目录放入 [Vocos](https://github.com/k2-fsa/sherpa-onnx/releases/download/vocoder-models/vocos_24khz.onnx) 和 [英文词典](https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/lexicon-en-us.txt)。
- [SenseVoice](https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2) 只需 model.int8.onnx 和 tokens.txt。

### 共用片头与等比原图

修改 [片头配置](../examples/openings.json) 中对应论文的 title、topic、keywords 和 year。title 对应 inputs 下的 PDF 文件名，不含扩展名。三个短关键词依次点亮，星轨、音效、首页入场与原稿标题高亮由模板完成。首帧起共 252 帧，正文、音频与内部 SRT 统一偏移 4.2 秒。新论文检查首页标题位置、链接遮挡和文字安全区，另接正文渲染器。

原文和引用图表用 `v2/paper-fit.mjs` 的 `fit` 以原始像素裁切，横纵使用同一缩放倍数，剩余空间留白。高亮与光标通过返回的 px、py 和 scale 映射到画面。复核表头、数字和图例。不要单独压缩宽度或高度。

## Windows 环境

需要 Python 3.12、Node 24、微软雅黑和 Georgia。运行以下命令，并准备本地论文 PDF、插画和片头素材。源媒体和所有成片均不随 Git 分发。

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -e ".[studio,clone]"
npm.cmd ci --prefix v2
.venv/Scripts/python studio.py status --paper adu
```

## 已有视频

```powershell
.venv/Scripts/python -m v2.release 目录/视频.mp4 发布稿.json
```

该命令从成片第 3 秒提取两张封面，按论文配置整理本地交付目录，不上传、不自动发帖，每个视频使用独立交付目录。

## 封面选题与复核

默认使用视频 00:00:03.000 的宇宙片头（60 fps 时从零计数的第 180 帧）。在 `examples/openings.json` 设置论文简称、中文短题、关键词和出处。片头的论文首页和高亮须在这一刻完整显示。新片无需另写 `-cover.json` 或生成封面插画。

- `studio.py preview --paper <论文ID>` 从开场样片提取两张预览图，位于 `cache/zh/<论文ID>/work/`。按 320 像素宽复核标题、论文首页、关键词、留白和边界。
- `studio.py render --paper <论文ID>` 完成合成后，`v2/release.py` 从最终 MP4 重新提取两张独立 PNG。横版 `cover-16x9.png` 为 1920×1080 原帧。竖向增加画布高度后得到 `cover-4x3.png`，分辨率 1920×1440。上下各 180 像素沿用片头星空与光轨，中心逐像素校验，不裁字、不拉伸。
- 仅重做已有宇宙片头的封面时，下面的命令会更新指定目录内的两张同名 PNG，视频和发布稿保持不变。先确认该片第 3 秒确为宇宙片头。

```powershell
.venv/Scripts/python -m v2.covers --opening "outputs/20261222-MUSE-机器遗忘六维评测/MUSE.mp4" --out "outputs/20261222-MUSE-机器遗忘六维评测"
```

### 紧凑配音

新片由一位男声 Narrator 独立讲解。问题由主讲人自然提出并回答，不写 Reporter、换声或捧哏。先交付只含中文正文的提词稿，数字、符号和缩写写成读音。复用用户授权的本人男声音色，在本地按每期新稿合成，无需逐期重录。已确认的正式克隆参考音频为 `inputs/voices/male.m4a`，整理稿见 `inputs/voices/male.txt`，校对页见 `inputs/voices/review.html`。参考片段须避开改口并按实际声音转写。原声仅留本地，不入库、不打包、不外发。参考录音或本地模型缺失时说明状态，未经用户指定不切换其他声线。

## 原图讲解优先

新论文在十四项研究的第 5、6 项中先看全文和附录的图、图注与方法段。找出解释本篇贡献的架构图、机制图或评测流程图。若有，围绕它组织主体讲解；同一机制有多幅图，选总览作主图，细节图嵌到对应步骤。标明作者方案、旧方法与基线的区别。只有性能曲线、结果表或无关背景图时，查找算法表和伪代码，仍缺再用案例自绘并记录原因。

1. **盘点原图**　先独立列出每个有意义的模块、箭头、图例、分支、反馈与阶段边界，记录原图标签、图号、PDF 页、方法段证据。把编号关联到 evidence.json 的整图、局部坐标与来源。重复结构可讲一份并标明重复次数、是否共享参数。颜色和线型按图注解释，无法确认的连接不猜。
2. **总览再拆解**　问题开场后，整页定位，展示完整图，指明起点、目标和读图方向。让同一个具体样例走完全程。每步讲清接收什么、做了什么、为什么有这一步、结果交给谁。基准图对应样本、处理、比较对象和指标含义。并行支路返回分叉点分别讲，再说明如何合并。循环讲清回传内容和退出条件，区分训练和推理。图内创新在对应模块讲透，基础模块简讲。复杂图可分段，优先保证讲清楚。
3. **回看与补充**　退回全图，用一句话串起输入到输出。逐条对照摘要、贡献列表、方法和附录，只补图未体现的创新，标明页码和出处。没有就直接进入关键实验、消融和局限，说明证据支持了哪一步，最后回答开场问题。
4. **镜头与验收**　按词界依次高亮模块并沿原箭头追踪，放大时用缩略全图保留当前位置。未获原图使用授权时按事实独立绘制教学示意，注明来源和示意。样片优先选最复杂的分叉或回路。审片对照原图逐项核实旁白、字幕、高亮、箭头方向、时序和可读性，漏项回到脚本审阅。

### 从图中模块讲到核心公式

后续论文新片含片头共 2–5 分钟，保持当前语速。开场先讲问题、挑战与解法。主体优先机制图或架构图，其次算法设计表或伪代码，再次自绘案例。核心公式嵌入对应步骤，用动态算例讲清改变了什么、为什么可能起效。最后解释实验对照，独立总结答案、证据和边界。

1. 研究时选择最能解释贡献的目标函数、更新式或指标。先解释模块解决什么问题，再定位原页、式号和完整原式。无主图时把公式接到案例相应步骤。没有合适公式时给出理由，不自行编造。
2. 从输出量讲起，逐一说明每个变量、下标、常量和超参数对应案例里的什么量，来自哪一步，单位、维度或取值范围有何意义。抽象量讲清在模型中的作用，避免牵强的物理类比。
3. 按语义分组，解释每一项在奖励、惩罚、比较或归一化什么。说明正负号、权重、分母、期望取样对象、优化方向和固定参照。只讲原式涉及的部分。用同一案例固定其他条件改变一个量，展示结果如何变化，区分教学假设和论文实测。回到图中说明结果流向哪里。
4. 画面保留模块位置，完整展示公式后随口播逐项高亮，配同色释义与代入过程。样片优先包含核心公式。检查上下标、括号、分数线、符号读音和双语对应，复算例子。对照原式逐符号查漏。
5. 按当前语速估时，三分钟示例可分配开场和总览 25 秒、图解 55 秒、穿插公式与案例 60 秒、实验与局限 40 秒。按论文复杂度调整。prepare 后用实录帧数含片头检查 120–300 秒，preview 和 render 复查。过长先删重复背景，过短补充案例或解释，改稿后重审。不要变速、堆叠公式或填充静音。

### 审稿前检查

新片使用 `examples/bilingual/<论文简称>-diagram.json`。填写 formulas 数组，记录 source、expression、module（图中编号或案例步骤）、variables、terms、example、action。变量和项分别以符号为键、中文口播原句片段为值，example 也摘录中文。双语稿的 overview、walk、recap、extras 仍匹配英文角色行。无适用公式填 `"formulas": [], "formulaReason": "具体原因"`。检查器验证已登记内容，无法识别原式中遗漏的符号或判断数学含义，须人工对照。

按 [ADU 图解计划](../examples/bilingual/adu-diagram.json) 和 [ADU 讲稿](../examples/bilingual/adu.md) 为新论文填写计划。研究时先建 figures 清单，再按实际讲述顺序填写 walk。每个 covers 可含模块与连接编号，多幅图使用不同前缀。overview、quote、recap 摘录口播中互不重叠的唯一原句或短语。动作不算口播。图外无创新填空数组。没有适用图可写 `{"mode":"case","reason":"全文只有结果表","formulas":[],"formulaReason":"访谈研究，未定义数学模型或定量指标"}`。

```powershell
.venv/Scripts/python studio.py diagram --plan examples/bilingual/adu-diagram.json --script examples/bilingual/adu.md
```

提交新稿前用实际文件替换上述路径运行。此命令独立于具体论文，按清单核对覆盖及口播顺序，不调用语音、不生成批准记录。清单是否完整、讲解是否正确和成片是否同步仍由研究员及审片人核实。

## 新片口播与总结

正式克隆语速为基准试音的 1.1 倍，字幕和动效按处理后的时间轴对齐。按短时均方根音量检查停顿，剪接处淡出淡入。试听长句、术语和数据，遇到断词或重复发音优先改写并重录相关句。

采用总分总结构。开头用案例提出问题，先说核心判断。中段分解机制、公式与关键对照。结尾单独一场回到同一案例，回答开头的问题，复述方法和最有说服力的证据，明确证据还不能支持什么。

新片按 [编导与审片](../docs/STORY.md) 编排与验收，已交付实例见 `examples/bilingual/adu.md` 和 `examples/bilingual/adu-diagram.json`。
