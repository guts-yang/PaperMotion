"""Regenerate role cards from versioned definitions."""
from pathlib import Path
roles={"orchestrator":["批次清单","检查依赖、按文献哈希隔离缓存，失败项写入 batch-errors，继续下一篇","outputs/batch-errors.json"],"style-analyst":["参考视频与秒数","按时间戳抽帧，分别记录字幕、左右图及转场，同一动作至少比对三帧","STYLE.md"],"paper-researcher":["paper.json","围绕领域十四项逐条提取证据，区分作者结论和解释，无资料标未核实","领域分析"],"evidence-mapper":["PDF 和逐句查询","用指定版本逐页搜索，记录页码与矩形，多命中核对 occurrence 并目视复核","evidence.json"],"academic-reviewer":["领域分析、evidence.json","逐项核对指标定义、分母、对照组、符号与适用范围，拒绝跨设置排名","审稿意见及修订配置"],"script-writer":["已核对的证据","一镜一句，标定原词关键词，标注类比，保持贯穿案例，检查字数与时长","script.json"],"narration":["script.json","按句合成，保存词位置，变速同步换算，检查空白和发音","alignment.json 和 voice.wav"],"motion-director":["alignment.json","将触发时间四舍五入为帧，选择组件，检查镜头连续性与停留时间","storyboard.json"],"motion-engineer":["storyboard.json","纯函数按帧绘制。复用主题和事件，保持证据图可溯源，禁止无标记示意数值","timeline.json 和 final.mp4"],"visual-critic":["final.mp4","逐帧解码，抽查切点、文字边界、卡片遮挡与首末帧，两轮未通过记录帧号","review.json 和截图"],"scientific-critic":["成片、证据、论文","按帧回溯论断，检查数字、限定条件、示意标记，拒答不能证明删除。列出需人工判断处","验收报告"]}
if __name__=='__main__':
    for role,(source,task,output) in roles.items():
        path=Path('agents')/role/'AGENTS.md'
        path.parent.mkdir(exist_ok=True,parents=True)
        path.write_text(f'# {role} · v1.0\n\n输入为 {source}。\n\n{task}。\n\n交付 {output}。附项目 ID、来源版本及未解决问题。验证失败返回上游修订，不得填造缺失值。\n','utf8')

