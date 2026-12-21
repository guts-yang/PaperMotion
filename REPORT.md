# TOFU 第一阶段验收报告

Windows，Python 3.12、Node 24、微软 Huihui、微软雅黑、imageio-ffmpeg。工作目录 D:/AI-Video/PaperMotion。OpenReview 返回 403，使用 arXiv 24 页版本 inputs/TOFU.pdf。审阅录屏 18 个时间点与教程转载。素材和成片未加入 Git。

|本地相对路径|镜头|时长|解码帧数|黑帧|抽帧数|
|---|---:|---:|---:|---:|---:|
|outputs/tofu/preview/final.mp4|4|15 秒|900|0|28|
|outputs/tofu/full/final.mp4|48|180 秒|10800|0|336|

两片均为 1920×1080、60 FPS、H.264、AAC。音频分别为 15 和 180 秒。对应目录保留 sheet.jpg、review.json 和抽帧。projects/tofu 下保留论文文本、分版本 JSON 和配音。检查拼图后调整原句裁切，修复比例引用、真值比图示、公式、比较布局和 KS 标签，增量复用 43 段并重新逐帧解码。

## 已执行

- Python unittest 三项通过，覆盖 PDF 版本与检索、样片确定性与左右画面变化、两版成片流检查。
- Node verify.mts 两版通过，核对连续帧、事件目标、时间戳和矩形。SAPI 词事件按变速换算，未逐字人工听审，英文缩写与数字发音待复核。
- YAML 单篇样片批次成功。多篇故障隔离与大规模压力未测试。
- 本地 main 已提交。指定密钥未找到，默认 SSH 可读。自动审批拒绝直接推送默认分支，远程交付待确认。

## 功能边界

11 份角色指令、Python 编排与确定性帧渲染，TypeScript 校验。TOFU 使用已审稿 JSON。新论文仍需审稿配置，author.py 只测试了校验函数，未实测本地模型推理。PDF 直链入口未单独测试，实际下载使用 curl。未接入 WhisperX、Remotion、React 或 KaTeX。部分专用图示固定数量和文案。视觉和科学复核结合机器检查与抽帧审阅，未实现通用语义判定、碰撞检测与自动返工。
