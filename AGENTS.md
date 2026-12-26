# PaperMotion 制作指南 · v2.0

先读 README、对应 `agents/<角色>/AGENTS.md` 与领域规则。工作目录为仓库根目录。保留已验收的成片、原始论文、插画和参考视频。使用 Git 项目身份，不改全局设置，不强推，不把用户的明确批准扩大到新脚本或外部发布。

## 对外边界

成片和账号素材默认直接提供本地文件夹及文件链接。除非用户明确要求压缩包，否则不生成 ZIP 或其他压缩归档。文中的“打包”仅指整理交付目录。

账号独立于仓库运营。视频、截图、封面、字幕、配音和文案不出现项目名、字标、水印、仓库链接、本地路径或作者账号。保留学术出处，不用账号名替代角标。头像和背景仅用于账号主页。禁止主动上传、发帖或引流到仓库。只使用通过交付检查的日期前缀目录中的成片。

交付前检查 `papermotion/public_check.py`、片头片尾、四角、来源、配音与封面。任意新图仍需视觉复核。

## 中文配音与双语字幕

新片由一位男声 Narrator 独立讲解，本地克隆本人音色，按每期新稿合成，无需逐期重录。先交付只含中文正文的提词稿，数字、符号和缩写写成读音。正式克隆参考音频为 `inputs/voices/male.m4a`，整理稿见 `inputs/voices/male.txt`，校对页见 `inputs/voices/review.html`。参考片段须避开改口并按实际声音转写。原声仅留本地，不入库、不打包、不外发。参考录音或本地模型缺失时说明状态，未经用户指定不切换其他声线。

新稿按 `examples/bilingual/<论文简称>.md` 成对编写英文字幕与中文口播，按已审版本制作。仅合成中文，按实录词界驱动画面与 SRT，双语字幕中文在上、英文在下。交付一个 `publish.txt`，包含中文标题、正文、论文出处和标签。按 [论文信息表](../examples/publications.json) 核对论文题目、作者、会议、发表年月、收录信息及原文链接，区分预印本时间与正式会议时间。片头使用 [片头配置](../examples/openings.json)，原文和图表截图通过 `v2/paper-fit.mjs` 等比绘制。操作见 `v2/README.md`。

### 参考录音与本地合成

在本地打开 `inputs/voices/review.html` 核对原声与讲稿。执行 `python studio.py voices`。按实际读法转写并选取无重读、底噪低的自然段。用未录过的句子试合成，例如“把阈值从零点三提高到零点七，漏掉的目标为什么更多了？”和“从右往左看，两个分支共享同一个编码器。”检查音色、问句、数字和停顿，再生成全片。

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

## 新论文先看原图

后续论文新片含片头共 2–5 分钟，保持当前语速。开场先讲问题、挑战与解法。主体优先机制图或架构图，其次算法设计表或伪代码，再次自绘案例。核心公式嵌入对应步骤，用动态算例讲清改变了什么、为什么可能起效。最后解释实验对照，独立总结答案、证据和边界。

遵循 `v2/README.md` 的「原图讲解优先」。原文有相关架构图、机制图或评测流程图时，以原图为讲解主线。先总览，再带同一案例走完每个模块与关键连接，回看整图后只补图中未体现的创新，最后用实验和局限验证。没有机制图时先查算法表和伪代码，二者均缺再自绘。新稿提交前运行 `studio.py diagram` 并对照原图人工复核。

## 主控和十个角色

主控 orchestrator 管理下列交接。角色指令由 `tools/bootstrap_agents.py` 维护，修改后运行生成器和 `--check`。角色是可执行工作中的责任分工，只有实际执行过的环节才能标为完成。

1. style-analyst 观察参考片的镜头、声音和动作时差。paper-researcher 按领域十四项记录来源，区分事实、推算与示意。
2. evidence-mapper 记录 PDF 版本、页码、原句、矩形和图表范围。academic-reviewer 核对条件、变量、数值与缺失评测。图像只引用获准使用的素材。
3. script-writer 撰写自然段旁白和动作脚本。一个案例从开场贯穿到片尾。提交脚本给用户，等待明确审核。只在审核通过后记录批准版本。脚本变更需重审，不得自动覆盖摘要。
4. narration 使用自然语音和词级事件。motion-director 以实际口播为准，按语义切镜。标签、图示、原文和字幕围绕同一关键词联动。整页定位后再放大，保留原句与图例。预览开场和证据联动，发现问题先修再跑全片。
5. motion-engineer 使用 1920×1080、60 FPS、H.264、AAC。所有段用半开区间，绝对帧为 round((段起点+词起点)×60)。先检查缓存摘要。
6. visual-critic 逐帧解码，核对时长、黑帧、异常停顿、字幕、边界和清晰度。试听开场、数字和转场。scientific-critic 逐项对照论文、图表、旁白、字幕与封面。记录问题帧和修订结果。两轮未通过，披露剩余问题。自动检查无法证明学术正确或主观听感。
7. 每次交付完整视频、含论文出处的中文发布稿和两张单独的 PNG 封面。共用宇宙片头的成片以第 3.000 秒为封面，保留论文首页、论文简称、中文短题和关键词。`cover-16x9.png` 直接取原帧，`cover-4x3.png` 仅上下延展星空。预览先查样片，交付从最终视频提取。新片不再另画封面或要求独立封面配置。`v2/release.py` 仅整理本地交付目录，不上传、不自动发帖。

## 本地操作

- 新制作以 `studio.py` 和 `v2/README.md` 为准。
- 仅交付 `outputs/YYYYMMDD-论文简称-中文关键词/` 下的完整 MP4、`publish.txt` 和两张带比例后缀的 PNG。同日重做追加 `-02` 等序号。字幕烧录到成片，SRT、质检记录与分段素材仅作内部缓存。样片在 cache 的 work 中生成，成功交付后删除样片。诊断帧用 `--frames` 显式启用。`tools/clean-previews.ps1` 默认预演，仅清理由项目生成且命名匹配的文件。不能按扩展名递归删除，不能删封面和视频。
- 新项目复制配置并调整名称、证据、文件与渲染逻辑。模型服务授权、费用和外部发送按用户的具体指示执行。
- 提交前检查 `git status`、`git diff --cached --stat` 与 `python tools/check_index.py`。禁止提交个人配置、原始素材、合成输出、大文件和密钥。使用 Conventional Commits。经用户授权后推送目标分支并核验远端哈希。

## 新片口播与总结

正式克隆语速为基准试音的 1.1 倍，字幕和动效按处理后的时间轴对齐。按短时均方根音量检查停顿，剪接处淡出淡入。试听长句、术语和数据，遇到断词或重复发音优先改写并重录相关句。

采用总分总结构。开头用案例提出问题，先说核心判断。中段分解机制、公式与关键对照。结尾单独一场回到同一案例，回答开头的问题，复述方法和最有说服力的证据，明确证据还不能支持什么。

新片按 [编导与审片](docs/STORY.md) 编排与验收，完整实例见 `examples/bilingual/adu.md` 和 `examples/bilingual/adu-diagram.json`。
