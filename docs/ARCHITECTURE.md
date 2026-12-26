# PaperMotion 项目结构与维护指南

在仓库根目录运行命令。新片使用 `studio.py`，以源码工作区运行，依赖本地素材和 Node 模块。

## 代码与内容

| 任务 | 修改位置 | 维护约定 |
| --- | --- | --- |
| 增加制作阶段或参数 | studio.py | 解析命令和分派任务 |
| 中文制作与合成 | v2/mandarin_build.py、mandarin.py、reference_voices.py | 管理时间轴、配音和素材依赖 |
| 新增论文镜头 | v2/renderers/论文ID.mjs | 在渲染目录中维护论文场景，复用 v2 下的字幕、原图适配和片头 |
| 质检与交付 | v2/finish.py、covers.py、release.py | 通过检查后写入 outputs |
| 学术证据、脚本、发布信息 | domains/、examples/bilingual/、examples/ | 保持论文 ID 一致，保留批准记录 |
| 角色规则 | tools/bootstrap_agents.py → agents/ | 先改生成器，再生成角色卡并校验 |
| 测试、维护、规范 | tests/、tools/、docs/ | 新测试和工具分别归类，根目录不放临时脚本 |

## 本地数据与保存策略

| 位置 | 内容 | 维护原则 |
| --- | --- | --- |
| inputs/voices/ | male.m4a、male.txt、profile.json、review.html | 原声、整理稿、确认记录和审听页一起备份。禁止入库、外发和打包 |
| inputs/、projects/ | 原论文、插画与素材工程 | 独立备份，保留原始路径 |
| cache/zh/论文ID/ | 语音、词界、分镜、质检与 work 临时片 | 分论文隔离。合成结果与手工校对保存在本地 |
| outputs/ | 按交付日期与论文分目录的成品 | 每期保留 MP4、发布稿和两张封面，同日重做追加序号 |

正式男声参考通过本地 `profile.json` 中的文件名、角色、确认状态和 SHA-256 校验。替换参考前复核新音频并重新登记。整理稿省略重复起音，切片时按实际读音对齐。单人模式使用本地 ZipVoice 和 SenseVoice，见[部署和试音](../v2/README.md#正式男声与本地合成)。

## 维护检查

以下命令假定已在仓库根目录激活虚拟环境并安装 V2 依赖。

    python studio.py voices
    python studio.py status --paper adu
    python -m unittest discover
    python tools/bootstrap_agents.py --check
    python tools/check_index.py
    node --check v2/renderers/adu.mjs
    ./tools/clean-previews.ps1

最后一条仅预览。逐项核对范围后才使用 `-Apply`。索引检查只覆盖已暂存或已跟踪的文件，提交前还要检查新增文件和 Git 状态。
