# PaperMotion · TOFU V2

从仓库根目录运行。保留的原片在 outputs/tofu/v2/TOFU-v2.mp4，另有开场 preview.mp4、42–57 秒 evidence.mp4、封面 cover.png、三行发布稿 publish.txt、字幕及质检记录。新制作使用 outputs/tofu/releases 下的独立目录。无自动发布步骤。

## Windows 环境

需要 Python 3.12、Node 24、微软雅黑和 Georgia。运行以下命令，并准备本地 inputs/TOFU.pdf、原创插画 v2/carmen.png 及横屏 PNG 封面。源媒体和所有成片均不随 Git 分发。参考论文为 arXiv 2401.06121v1。摘要不一致时先核对 PDF 和图表裁切，勿直接替换批准记录。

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
.venv/Scripts/python studio.py render --cover inputs/cover.png
```

prepare 校验审稿本和论文摘要、从 PDF 还原素材、按段合成并校验词事件。首用向 Edge 在线语音发送获批台词，后续复用本地音频和词界。preview 仅制作两段样片。render 先自动验证样片，再分段生成完整版和发布材料。导演仍需试听和目视检查。变更内容后按摘要重绘失效片段。禁止同时操作同一缓存。

画面使用 Canvas 与 Three.js。v2/film.mjs 内有 11 段定制镜头。图 4 展示分布，图 7 是 1% 实验，图 8 是 5% 梯度差。曲线追踪根据原图近似坐标叠加。替换论文需重新核对所有图表和时间点。审核记录按 UTF-8 去 BOM、统一 LF 后的脚本和原 PDF 字节分别做 SHA-256，仅代表这次已批准的内容。
