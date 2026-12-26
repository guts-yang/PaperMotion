# PaperMotion

科研论文视频工作流。当前设计为中文单人男声 Narrator 独立讲解、上中下英双语字幕、原图讲解优先、本地音色合成与宇宙片头第 3 秒双比例封面，每次交付含完整 MP4、中文发布稿和两张封面。原始素材与中间缓存仅保存在本地。

[项目结构与维护指南](docs/ARCHITECTURE.md) · [制作入口](studio.py) · [测试](tests/)

## 当前工作流

新片由一位男声 Narrator 独立讲解。问题由主讲人自然提出并回答，不写 Reporter、换声或捧哏。先交付只含中文正文的提词稿，数字、符号和缩写写成读音。复用用户授权的本人男声音色，在本地按每期新稿合成，无需逐期重录。已确认的正式克隆参考音频为 `inputs/voices/male.m4a`，整理稿见 `inputs/voices/male.txt`，校对页见 `inputs/voices/review.html`。参考片段须避开改口并按实际声音转写。原声仅留本地，不入库、不打包、不外发。参考录音或本地模型缺失时说明状态，未经用户指定不切换其他声线。

目录日期为交付日。发布稿按 [论文信息表](examples/publications.json) 写入论文原题、作者、会议、发表年月、收录信息和原文链接。每期输出到 `outputs/YYYYMMDD-论文简称-中文关键词/`，只含完整 MP4、中文 `publish.txt`、`cover-4x3.png` 和 `cover-16x9.png`。[双比例封面](v2/README.md#封面选题与复核)取自成片第 3 秒的宇宙片头，视频为 1920×1080。

新片含片头共 2–5 分钟，保持当前语速。开场先讲问题、挑战与解法。主体优先机制图或架构图，其次算法设计表或伪代码，再次自绘案例。核心公式嵌入对应步骤，用动态算例讲清改变了什么、为什么可能起效。最后解释实验对照，独立总结答案、证据和边界。

新论文优先[沿原文架构图或机制图讲解](v2/README.md#原图讲解优先)。先讲清各模块和连接，回到全图，再补图外创新。无适用图优先算法表和伪代码。

先读 [V2 使用说明](v2/README.md)、[Agent 交接规则](AGENTS.md) 与 [编导与审片](docs/STORY.md)。从 [ADU 讲稿](examples/bilingual/adu.md)、[ADU 图解计划](examples/bilingual/adu-diagram.json) 与 [发布稿示例](examples/bilingual/adu-publish.json) 开始。先审脚本，再 `studio.py diagram` 核对图解，随后 `prepare`、`preview`、`render`。已有成片只做本地整理与复核。

- 角色维护用 `python tools/bootstrap_agents.py`，核对用 `python tools/bootstrap_agents.py --check`。
- 提交前运行 `python tools/check_index.py`。大于 1 MiB 的文件和命中忽略规则的文件均会被报告。
- 在 Windows PowerShell 运行 `./tools/clean-previews.ps1` 预览临时截图范围，加 `-Apply` 才删除。不会处理视频、封面、用户原始插画或未知文件。

## 常用命令

在仓库根目录运行，先按 [V2 使用说明](v2/README.md#windows-环境)准备本地依赖与论文素材。

```powershell
.venv/Scripts/python studio.py voices
.venv/Scripts/python studio.py diagram --plan examples/bilingual/adu-diagram.json --script examples/bilingual/adu.md
.venv/Scripts/python studio.py status --paper adu
.venv/Scripts/python studio.py prepare --paper adu
.venv/Scripts/python studio.py preview --paper adu
.venv/Scripts/python studio.py render --paper adu
python -m unittest discover
```

新片在 `examples/openings.json` 维护论文简称、中文短题和关键词，在 `examples/publications.json` 登记论文出处，在 `examples/bilingual/` 放置讲稿、批准记录、图解计划与发布配置。领域研究资料见 [领域规则](domains/llm-unlearning/AGENTS.md) 与 [验收记录](docs/REPORT.md)。
