# MUSE 研究与审校记录
以下页码对应 [arXiv v2](https://arxiv.org/pdf/2407.06460v2)，检索词及矩形另见 projects/muse/evidence.json。

1. 书目｜p.1 Six-Way Evaluation。Weijia Shi 等，MUSE: Machine Unlearning Six-Way Evaluation for Language Models，2024-07-14，22 页。
2. 机制｜p.7 Retrained and target models。相同底座微调，两集合并训练后遗忘，与只用保留集微调对照。
3. 类别｜p.6 Four families。评测基准，覆盖 GA、NPO、Task Vector、WHP，前两种分别加 GDR 或 KLR，共八种。
4. 动机｜p.5 Deployer expectations。数据方关心复述、知识、隐私；部署方还要保留能力，处理大量和接续请求。
5. 关键图｜p.8 Figure 5。横轴遗忘集知识分，纵轴保留集知识分，GA 与 NPO 在原点，结合表 3 读数。
6. 数据｜p.5 Table 2、p.6 GPT-4。按新闻文章分开，遗忘约 80 万、保留约 160 万 token。书籍组原著与相关百科分开。原文片段派生问答。
7. 公式｜p.4 ROUGE、AUC。C1 续文与真续文、C2 回答与标准答案分别平均 ROUGE-L F1。C3 = (AUC遗忘后 − AUC重训) / AUC重训，表用百分数。
8. 变量｜p.4 Min-K、p.7 PrivLeak。AUC 区分遗忘与留出样本，偏差目标 ±5% 以内。C4 是保留集 KnowMem，越高越好。C1、C2 低分须结合参照，不能解作删除比例。
9. 贡献｜p.3 Table 1、p.5 Scalability。把六项要求放进同一评测，C5 改规模，C6 改连续请求次数。
10. 设置｜p.19 Compute Configurations、Table 5。NEWS 用 LLaMA-2 7B，BOOKS 用 ICLM 7B，微调 5 轮，学习率 1e−5，批量 32。单机 8 张 A40，2048 token 条件下 GA 每步 4.14 秒，非总成本。
11. 结果｜p.7 Table 3 NEWS，按 C1/C2/C3/C4。重训 20.8/33.1/0%/55.0，GA 0/0/+5.2%/0，NPO+GDR 1.2/54.6/+105.8%/40.5。p.8 Figure 4 图例 Retrain (0.48)，同页正文 AUC = 0.47。原文不一致，仅描述曲线接近随机基线。
12. 扩展｜p.9 Figure 6。新闻规模约 0.8、1.7、2.5、3.3 百万 token，另将扩充集分四份依次遗忘。六种配置保留效用总体退化，非每步严格下降。
13. 边界｜p.11 Limitations。仅限本实验、指定攻击和文本匹配，未核实抗再学习、其他攻击或端到端成本。p.9 概述与表内个别行不一致，不引用全方法降幅范围。
14. 画面｜p.5 Stuart McDonald，p.7 Table 3。记者、昨日回答、通讯录和指纹均为示意。职位来自表 2，单题输出未核实。表格只报整组数值，不推断具体题目。尚未进行成片质检。