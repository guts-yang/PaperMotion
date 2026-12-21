# PaperMotion

以真实 PDF 为依据，生成中文学术解说。当前可复现案例为《大模型真的能忘记一个人吗？》和三分钟读懂 TOFU 与机器遗忘。采用 Python、PyMuPDF、Windows Speech、Pillow、FFmpeg、OpenCV 和 Node TypeScript。素材、成片、音频和中间数据不入库。

## Windows 快速开始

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

单篇一键运行 `papermotion run inputs/TOFU.pdf`。PDF 直链也可直接交给 run 或 analyze。批次用 `papermotion batch run batches/unlearning-001.yaml`，附加 `--mode preview` 仅跑样片。批次失败记录在 outputs/batch-errors.json。检查 outputs/tofu/preview 或 full 下的 final.mp4、sheet.jpg 和 review.json。

## 新论文

先分析，项目名取文件名小写或下载地址哈希，TOFU 根据首页识别。以 examples/tofu.json 为结构示例编写 examples/项目名.json。可选本地 Ollama 草稿命令为 `python author.py 项目名 已安装模型名`，仅使用前 12 页每页前 3000 字符。确认 projects/项目名/draft.json 中的数字、提法与页码后再放到 examples。模型服务不随项目安装。本机未实测推理。

每镜配置 title、text、keyword、page、query、component、labels、seconds。query 应是该页连续的单行短语，occurrence 从零计。修改单镜重跑，未改变的片段由哈希复用。SAPI 输出 16 kHz PCM 和词事件，按变速系数换算，最终使用 24 kHz AAC。keyword 在一个语音词内部时采用该词起始点。

详见 [制作规范](AGENTS.md)、[风格观察](STYLE.md)、[审稿记录](domains/llm-unlearning/TOFU.md)、[验收记录](REPORT.md)。
