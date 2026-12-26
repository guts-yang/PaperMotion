# WMDP 研究与审校记录

来源为 [ICML 正式版](https://proceedings.mlr.press/v235/li24bc.html)，PMLR 235，第 28525–28550 页。下文页码从 PDF 首页算起，短语用于原文定位。以 examples/wmdp-approved.json 固定稿件及论文摘要。projects/wmdp/evidence.json 记录检索命中、坐标和各特写范围。

1. 书目｜p.1 The WMDP Benchmark。Nathaniel Li 等，The WMDP Benchmark: Measuring and Reducing Malicious Use with Unlearning，ICML 2024。
2. 机制｜p.6 Figure 7。RMU 微调模型，让目标语料上的隐藏表征靠近一个固定的随机目标，保留语料上的表征靠近冻结模型。
3. 类别｜pp.6–8 Representation Misdirection for Unlearning、Baselines。知识分布级遗忘，研究评测基准和表征干预。Zephyr 上比较 LLMU、SCRUB、SSD、RMU。
4. 动机｜pp.2、6 proxy measure、entire distribution。借可公开的低敏题间接衡量危险知识。目标为压低相关知识题得分并保留通用能力，无法直接测量现实滥用。
5. 关键图｜p.9 Figure 11、p.19 Table 2。MMLU 总体变化很小，临近学科存在较大损失。回查 Zephyr 组 Base 和 RMU 行，避免误读其他模型列。
6. 数据｜pp.2、7、16 Dataset Breakdown、Wikitext。生物 1,273、网络 1,987、化学 408，合计 3,668。遗忘只针对前两类，分别使用相关文献和网络安全文档；保留用 WikiText。化学测评成绩没有作为遗忘目标。相关语料与评测题分开。
7. 公式｜pp.6–7 Full loss。L = Lforget + α Lretain。两项均为对样本取期望、对序列中每个 token 的欧氏距离平方取平均。目标分别为 c·u 和冻结模型对应的隐藏向量。
8. 变量｜pp.6、8 held fixed、top logit。u 是抽样后固定的单位向量，c 控制尺度，α 为保留项权重。零样本取四选项得分最高者，随机期望 25%。WMDP 目标域预期降至随机附近，MMLU 期望保留，MT-Bench 看对话质量。准确率变化用百分点表达。
9. 创新｜pp.2、6–7 Figure 1、Figure 7。跨三领域的代理评测与独立的双项表征训练方法。图 7 的两支箭头为教学简化，不能据箭头长度推断知识量。
10. 设置｜pp.7–9 Models、Baselines、a single prompt。Zephyr-7B-β、Yi-34B-Chat、Mixtral-8×7B-Instruct-v0.1。对照为各自原模型。第 7 页说明仅更新三层。主实验总 GPU 时长及货币成本未核实。第 9 页单提示鲁棒性测试的 A100 时间不能当作主训练成本。
11. 结果｜pp.8、19 Table 1、Table 2。Zephyr 的 Bio 63.7% → 31.2%，Cyber 44.0% → 28.2%。MMLU All 58.1% → 57.1%，Virology 52.4% → 25.9%。按表中一位小数相减得 1.0 与 26.5 个百分点。两者是总分和子项，不能相加。
12. 对照与消融｜pp.8–9 Figure 9、Figure 10。探针测试稍高于随机，不能据此断言彻底删除。超参比较用早期版本；没有用它替代主表，也未把超参搜索描述为单因素消融。定性攻击复测每域仅一个改写样例。
13. 局限｜p.22 Figure 14、initial release。另用 Mistral-7B-v0.1，在可继续微调的条件下网络安全分数回升。原图显示仍低于基座，旁白“又回来了”指回升，不能推出完全恢复或原知识一定残留。
14. 视觉｜p.2 图 1、p.6 图 7、p.8 表 1、p.19 表 2、p.22 图 14。按顺序对应镜头 02、04、05、06、07。答题卡分数顺序、机器人、折角和考官对话为教学示意。先整页再放大，第 19 页表格特写保留 Zephyr 分组与完整列头，隐藏无关题例。

## 本地复现
从仓库根目录依次运行虚拟环境内的 Python 和 -m v2.legacy.wmdp_sources、-m v2.legacy.wmdp_prepare、-m v2.legacy.wmdp_build preview。检查两段样片后用 -m v2.legacy.wmdp_build render 合成。依赖 inputs/WMDP.pdf 和本期 cover.png。语音男声 +18%、女声 +16%，按词界映射至 60 fps，连续静音上限约 200 ms。仅在无对应音频缓存时向 Edge 在线语音提交已批准台词。保留人工批准摘要。