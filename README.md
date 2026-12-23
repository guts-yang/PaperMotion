# PaperMotion

科研论文视频工作流。新片默认[中文配音、中文在上英文在下的双语字幕与中文发布稿](v2/README.md#中文配音与双语字幕)。当前主案例为《大模型真的能忘记一个人吗？》。V2 采用审核稿、自然语音、原创插画、Canvas 动效与真实论文证据，每次交付含两张封面和简短发布稿。原始素材、诊断图和视频只保存在本地。

## 当前工作流

新片统一采用用户提供的男声和女声参考。可直接打开[双人提词器](examples/voices/read.html)，或分别查看[男声稿](examples/voices/male.txt)和[女声稿](examples/voices/female.txt)。录完后按[参考录音流程](v2/README.md#参考录音)接入。

目录日期为交付日。发布稿按 [论文信息表](examples/publications.json) 写入论文原题、作者、会议、发表年月、收录信息和原文链接。每期输出到 `outputs/YYYYMMDD-论文简称-中文关键词/`，只含完整 MP4、中文 publish.txt、cover-4x3.png 和 cover-16x9.png。[双比例预览与导出](v2/README.md#封面选题与复核)支持单独保存横屏 PNG。视频仍为 1920×1080。

后续论文新片含片头共 2–5 分钟，保持当前语速。先讲架构图，在对应模块拆解核心公式，逐一解释变量和各项的实际含义，用同一案例演示变化，再回到全图。存量视频和已批稿不迁移。

新论文优先[沿原文架构图或机制图讲解](v2/README.md#原图讲解优先)。先讲清各模块和连接，回到全图，再补图外创新。无适用图沿用案例结构。

先读 [V2 使用说明](v2/README.md) 与 [Agent 交接规则](AGENTS.md)。从 [TOFU 审稿本](examples/TOFU-v2-review.md) 和 [发布稿示例](examples/tofu-publish.json) 开始。先审脚本，再做开场和论文特写，质检后合成。已有原片只需 review 或 package。

- 角色维护用 python bootstrap_agents.py，核对用 python bootstrap_agents.py --check。
- 提交前运行 python check_index.py。大于 1 MiB 的文件和命中忽略规则的文件均会被报告。
- 在 Windows PowerShell 运行 ./clean-previews.ps1 预览历史截图范围，加 -Apply 才删除。不会处理视频、封面、用户原始插画或未知文件。

## V1 兼容流程


使用 Python 3.12、Windows PowerShell 5.1、简体中文桌面语音 Huihui、微软雅黑和 Node 24。在仓库根目录运行。

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install -e .
New-Item -ItemType Directory inputs -Force
curl.exe -fL https://arxiv.org/pdf/2401.06121v1 -o inputs/TOFU.pdf
$env:Path = "$PWD\.venv\Scripts;$env:Path"
papermotion analyze inputs/TOFU.pdf
papermotion script tofu
papermotion narrate tofu
papermotion storyboard tofu
papermotion preview tofu
papermotion render tofu
papermotion review tofu
node verify.mts projects/tofu/full/timeline.json
python -m unittest -v
```

单篇一键运行 `papermotion run inputs/TOFU.pdf`。PDF 直链也可直接交给 run 或 analyze。批次用 `papermotion batch run batches/unlearning-001.yaml`，附加 `--mode preview` 仅跑样片。批次失败记录在 outputs/batch-errors.json。检查 outputs/tofu/preview 或 full 下的 final.mp4 和 review.json，需截图时用 review tofu --frames。

## 新论文

先分析，项目名取文件名小写或下载地址哈希，TOFU 根据首页识别。以 examples/tofu.json 为结构示例编写 examples/项目名.json。可选本地 Ollama 草稿命令为 `python author.py 项目名 已安装模型名`，仅使用前 12 页每页前 3000 字符。确认 projects/项目名/draft.json 中的数字、提法与页码后再放到 examples。模型服务不随项目安装。本机未实测推理。

每镜配置 title、text、keyword、page、query、component、labels、seconds。query 应是该页连续的单行短语，occurrence 从零计。修改单镜重跑，未改变的片段由哈希复用。SAPI 输出 16 kHz PCM 和词事件，按变速系数换算，最终使用 24 kHz AAC。keyword 在一个语音词内部时采用该词起始点。

详见 [制作规范](AGENTS.md)、[风格观察](STYLE.md)、[审稿记录](domains/llm-unlearning/TOFU.md)、[验收记录](REPORT.md)。

新论文先提炼封面要表达的独特贡献，按 [封面选题与复核](v2/README.md#封面选题与复核) 查看往期缩略图。运行 `python covers.py examples/muse-cover.json` 可检查 MUSE 示例。
