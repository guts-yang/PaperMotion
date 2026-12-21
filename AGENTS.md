# PaperMotion 接续指南 · v1.0

## 工作规范

在仓库根目录运行 README 中的命令。先检查 git status、分支和 origin。只配置项目身份。保护现有文件，按 Conventional Commits 分次提交，禁止强推。不提交个人配置、语音、原始参考视频、论文、密钥、缓存和大文件。用户明确要求后才推送。仅使用本人有权使用的材料。变更角色时同步更新 bootstrap_agents.py 的定义与 agents 下对应版本。模板 v1 为 academic_split，变更布局时更新本说明与测试。

## 制作

1. orchestrator 读批次 YAML 的 papers，依次执行，逐篇记录失败。style-analyst 按 STYLE.md 观察节奏，禁止把录屏用作成片素材。
2. paper-researcher 从 projects/<id>/paper.json 读取版本与页文本。依照 domains 的十四项规范记录证据、变量、指标、限制。evidence-mapper 在当前 PDF 搜索 page 和 query，复核多命中、跨行和表格。academic-reviewer 交叉检查图表标题、单位和结论边界。缺乏来源则删去或标为教学示意。
3. script-writer 维护 examples 下 preview 和 full 数组。每句一镜，先短版后长版。narration 以 voice.ps1 产生真实词起点，替换语音提供者时沿用同名 WAV 和 .txt.csv 三列字符位置、长度、毫秒，更新语音哈希。不要把停顿均分成字时间。
4. motion-director 用 prepare 生成 evidence、script、alignment、storyboard、timeline JSON。所有帧采用半开区间。相对 cue 为 round(起点秒 × 60)，绝对帧加 start。motion-engineer 在 motion.py 注册左图，在 layout.py 实现右页与标题。左图范围 x 85–938、y 205–843。以 t 和 active 控制，不用系统时钟。默认 1920×1080、60 fps。通用标签用 labels，比例条 data 在 0 到 1，accent 为色值。专用四镜模板仍有固定文案和数量，复用前核对。
5. 先 preview，检查原文浮卡和节奏，再 render。缓存按 PDF、脚本、渲染源码摘要区分。失败后重跑同命令。若音色或依赖变化，另存旧缓存后重建。保持 projects 和 outputs 同版，避免并发写同一项目。
6. visual-critic 对 review 结果逐镜检查首尾、中间、cue、浮卡与切点。要求逐帧解码、零黑帧、音画差不超过 0.1 秒，字幕与公式完整、来源清楚、动作可读。scientific-critic 对照 PDF 检查数据、范围与不确定性。机器检验不替代人工听看。两轮未通过记录具体帧号、原因和修复建议。
7. 运行 unittest 和 verify.mts，更新 TASKS 和 REPORT，明确区分已测试、仅实现和缺项。通过 git ls-files 检查后再提交，推送后对照远程分支哈希。
