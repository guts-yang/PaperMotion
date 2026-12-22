# PaperMotion · TOFU V2

从仓库根目录运行。无标识成片在 outputs/tofu/clean/TOFU-v2.mp4，outputs/tofu/v2 为内部存档，另有开场 preview.mp4、42–57 秒 evidence.mp4、封面 cover.png、三行发布稿 publish.txt、字幕及质检记录。新制作使用 outputs/tofu/releases 下的独立目录。无自动发布步骤。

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

review 默认仅更新 JSON。--frames 在 snapshots 目录导出诊断帧。package 仅读取现有 MP4、横屏封面和 examples/tofu-publish.json，重复执行不覆盖不同封面或不同发布稿。--folder 指定已有交付目录。其他视频可用通用命令 `python release.py 目录/视频.mp4 封面.png 发布稿.json`，每个视频使用独立交付目录。

## 新制作

```powershell
.venv/Scripts/python studio.py prepare
.venv/Scripts/python studio.py preview
.venv/Scripts/python studio.py render --cover inputs/cover-clean.png
```

prepare 校验审稿本和论文摘要、从 PDF 还原素材、按段合成并校验词事件。首用向 Edge 在线语音发送获批台词，后续复用本地音频和词界。preview 仅制作两段样片。render 先自动验证样片，再分段生成完整版和发布材料。导演仍需试听和目视检查。变更内容后按摘要重绘失效片段。禁止同时操作同一缓存。

画面使用 Canvas 与 Three.js。v2/film.mjs 内有 11 段定制镜头。图 4 展示分布，图 7 是 1% 实验，图 8 是 5% 梯度差。曲线追踪根据原图近似坐标叠加。替换论文需重新核对所有图表和时间点。审核记录按 UTF-8 去 BOM、统一 LF 后的脚本和原 PDF 字节分别做 SHA-256，仅代表这次已批准的内容。

## 封面选题与复核

1. 研究员从论文标题和核心实验写出一句独有贡献。编剧把简称和辨识度最高的关键词放进封面标题。发布文案可以另拟。导演先对比近几期，构思两种不同构图，再选一种制图。基准可以画测试维度，方法可以画关键操作，案例可以画研究对象，避免把它们固定为模板。
2. 新建 examples/简称小写-cover.json，与同名 -publish.json 配套。参照 muse-cover.json 填写 paper（简称）、headline（图上实际文字）、focus（论文贡献）、visual（主体）、layout（构图）、source（相对配置的 PNG 路径）。初稿 sha256 留空。将原创横版 PNG 放入 inputs 下，使用独立文件名。片内插画另存，禁止让换封面改变镜头或使视频缓存失效。
3. 执行 `python covers.py examples/muse-cover.json`。试选新图可追加 `--candidate inputs/候选.png`。打开 cache/cover-review/muse-cover.html，先隐藏说明，在 320 像素宽看图辨认论文与贡献，再显示说明核对。检查安全区、文字、证据和图形。若只换人、换色、换简称仍适用于上一篇，重做主视觉。雷达网格等示意不填虚构数据。相同构图会提醒，视觉判断由审片人完成。
4. 选定后更新 source 和命令打印的 sha256，重跑检查。摘要仅绑定这张图，不代表脚本审批或视觉验收。已有绑定的 -publish.json 在打包时校验封面，换文件名或给 --cover 也须匹配内容。TOFU 的 studio.py、MUSE 与 WMDP 的独立构建脚本在全片渲染前读取各自配置。未配套的旧版通用发布稿仍可用 release.py。
5. 仅换发布图不用重跑配音和渲染。复制已验收的 MP4、字幕和检查结果到新交付目录，保留原版。执行 `python release.py 新目录/MUSE.mp4 inputs/muse-six-way.png examples/muse-publish.json`。封面、发布稿不覆盖已有的不同文件。

### 紧凑配音

MUSE 使用旁白 +15%、记者 +14%，段内按 10 毫秒检测，连续低音量超过约 220 毫秒时压缩。新稿根据说话人和用户偏好调整，先试听专名、小数、接话与揭晓答案的停顿。调整后用实录词界重新校准字幕、动效和时长。TOFU 的 180 秒固定时轴仅适用于该片。

## 原图讲解优先

新论文在十四项研究的第 5、6 项中先看全文和附录的图、图注与方法段。找出解释本篇贡献的架构图、机制图或评测流程图。若有，围绕它组织主体讲解；同一机制有多幅图，选总览作主图，细节图嵌到对应步骤。标明作者方案、旧方法与基线的区别。只有性能曲线、结果表或无关背景图时，记录原因并沿用案例讲解。

1. **盘点原图**　先独立列出每个有意义的模块、箭头、图例、分支、反馈与阶段边界，记录原图标签、图号、PDF 页、方法段证据。把编号关联到 evidence.json 的整图、局部坐标与来源。重复结构可讲一份并标明重复次数、是否共享参数。颜色和线型按图注解释，无法确认的连接不猜。
2. **总览再拆解**　问题开场后，整页定位，展示完整图，指明起点、目标和读图方向。让同一个具体样例走完全程。每步讲清接收什么、做了什么、为什么有这一步、结果交给谁。基准图对应样本、处理、比较对象和指标含义。并行支路返回分叉点分别讲，再说明如何合并。循环讲清回传内容和退出条件，区分训练和推理。图内创新在对应模块讲透，基础模块简讲。复杂图可分段，优先保证讲清楚。
3. **回看与补充**　退回全图，用一句话串起输入到输出。逐条对照摘要、贡献列表、方法和附录，只补图未体现的创新，标明页码和出处。没有就直接进入关键实验、消融和局限，说明证据支持了哪一步，最后回答开场问题。
4. **镜头与验收**　按词界依次高亮模块并沿原箭头追踪，放大时用缩略全图保留当前位置。未获原图使用授权时按事实独立绘制教学示意，注明来源和示意。样片优先选最复杂的分叉或回路。审片对照原图逐项核实旁白、字幕、高亮、箭头方向、时序和可读性，漏项回到脚本审阅。

### 审稿前检查

按 [图解计划](../examples/diagram-demo.json) 和 [审稿片段](../examples/diagram-demo.md) 为新论文填写计划。两个示例只演示结构。研究时先建 figures 清单，再按实际讲述顺序填写 walk。每个 covers 可含模块与连接编号，多幅图使用不同前缀。overview、quote、recap 摘录口播中互不重叠的唯一原句或短语。动作不算口播。图外无创新填空数组。没有适用图可写 `{"mode":"case","reason":"全文只有结果曲线和数据表"}`。

```powershell
.venv/Scripts/python studio.py diagram --plan examples/diagram-demo.json --script examples/diagram-demo.md
```

提交新稿前用实际文件替换上述路径运行。此命令独立于 TOFU，按清单核对覆盖及口播顺序，不调用语音、不生成批准记录。清单是否完整、讲解是否正确和成片是否同步仍由研究员及审片人核实。已有批准稿与成片无需迁移。
