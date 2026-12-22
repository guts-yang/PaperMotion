# OpenUnlearning | From first to last · 双语审稿本 01

英文配音，中文译文对应上行字幕。动作、页码与重音另见分镜表。所有榜单均限本次 TOFU 实验。

## 01
**Reporter** Eight ways to make a model forget.
八种方法，都想让模型忘掉一批资料

**Reporter** Same task. Same eight contenders.
任务没变，参赛的还是这八种方法

**Reporter** GradDiff comes first on one leaderboard
一张榜上，GradDiff 排第一

**Reporter** and dead last on the other. What changed?
换一张却垫了底。什么变了？

## 02
**Narrator** Before we pick a winner,
选冠军之前

**Narrator** how do we know we can trust the judges?
先得问问，裁判靠得住吗？

**Narrator** OpenUnlearning puts the metrics themselves to the test.
OpenUnlearning 要考一考打分的指标

**Narrator** Read this diagram from left to right.
这张图从左往右看

## 03
**Narrator** At the top, we load a language model.
上面载入语言模型

**Narrator** Below it, we sort questions about two hundred fictional authors.
下面整理两百位虚构作家的问答

**Narrator** Twenty questions each.
每人二十题

**Narrator** We train the model on all of them.
先让模型学完所有问答

**Narrator** Then we ask it to forget twenty authors
再让它忘掉其中二十位作家

**Narrator** and remember the other hundred and eighty.
其余一百八十位的事还得照常答

## 04
**Narrator** Now follow the model down to the evaluator.
沿着箭头往下，来到评测器

**Narrator** We score it once, just as it is.
先直接给遗忘后的模型打分

**Narrator** Back at the fork, we run a stress test.
回到分叉，另一路先做压力测试

**Narrator** Same questions, same metric.
再用同样的问题和指标打分

**Narrator** Now we can compare the two scores.
这样就能比较前后两次的分数

## 05
**Narrator** First, can the metric tell who studied the material?
先看指标能不能分清谁学过

**Narrator** Look at the top of Figure three.
看图三的上半部分

**Narrator** Both groups start from the same base model.
两组都从同一个基础模型出发

**Narrator** Thirty models train on the target facts,
三十个模型学过目标事实

**Narrator** sometimes as questions and answers, sometimes as biographies.
有的读问答，有的读传记

**Narrator** Thirty others train without those facts.
另外三十个没学过这些事实

## 06
**Narrator** One metric scores both groups.
用同一个指标给两组打分

**Narrator** Ideally, the models that studied the facts score higher.
理想情况下，学过的模型得分更高

**Narrator** Where the scores overlap, mistakes creep in.
两组分数有重叠，就容易误判

**Narrator** The researchers pick the cutoff
研究者选出一条分界线

**Narrator** that classifies the most models correctly.
让分对的模型尽可能多

**Narrator** We'll need that line in a moment.
下一关还要用这条线

## 07
**Narrator** Down below, a separate group learned the facts
下半部分，另一批模型学过这些事实

**Narrator** and went through different unlearning methods.
又用不同的方法做了遗忘

**Narrator** To qualify, a model must score at or below the cutoff
入选模型的目标知识得分不能超过分界线

**Narrator** and lose no more than twenty percent of its utility.
效用下降也不能超过两成

## 08
**Narrator** Take the upper path. We quantize the weights to four bits.
走上面这条路，把权重量化到四比特

**Narrator** Nobody taught the model anything new.
没人教它新知识

**Narrator** If the score suddenly jumps,
如果分数突然上升

**Narrator** can we trust that first verdict?
之前说它忘了，还能信吗？

## 09
**Reporter** What if we teach it all four hundred answers again?
那把四百条问答再教一遍呢？

**Reporter** Of course it'll do better.
答得更好也很正常吧

**Narrator** Exactly. That's why we need a comparison.
对，所以得找个对照

**Narrator** The reference model only studied the other authors.
对照模型只学过其他作家的资料

**Narrator** Give both models one pass through the same material.
让两个模型都把这批资料学一遍

**Narrator** If the unlearned model's score climbs faster
如果做过遗忘的模型分数回升得更快

**Narrator** than the first-time learner's, that's a warning sign.
涨幅超过第一次学的对照，就得警惕了

## 10
**Narrator** The two tests give us a robustness score.
两项压力测试合成稳健性分数

**Narrator** Combine that with faithfulness for the overall score.
再跟忠实性合成总分

**Narrator** So, can the metric tell who studied the facts?
回看全图，指标能分清谁学过吗？

**Narrator** And does its verdict hold up under pressure?
它的判断经得住压力测试吗？

## 11
**Narrator** The framework supports three benchmarks.
框架接入了三套基准

**Narrator** This experiment uses the fictional authors in TOFU.
这次实验用的是 TOFU 里的虚构作家

**Narrator** The team rephrased the test questions
研究者把考题换了个问法

**Narrator** and set aside new examples for privacy checks.
又为隐私评测新编了留出样本

## 12
**Narrator** They tested twelve metrics. Take ROUGE.
一共考了十二个指标，就拿 ROUGE 来说

**Narrator** It measures how much an answer overlaps with a reference.
它看回答和参考答案有多少文字重合

**Narrator** For quantization, its robustness score was zero point nine three.
量化稳健性得分是 0.93

**Narrator** For relearning, just zero point four eight.
再学习稳健性却只有 0.48

**Narrator** One test alone would miss that weakness.
只测量化就看不到这个弱点

## 13
**Narrator** Now ten metrics judge eight unlearning methods.
现在用十项指标给八种遗忘方法打分

**Narrator** Count only forgetting and utility, and GradDiff wins.
只看遗忘效果和效用，GradDiff 第一

**Narrator** But it makes the right answers unusually unlikely.
可它给正确答案的概率低得反常

**Narrator** Even that can give the model away
这反而可能留下痕迹

**Narrator** when we compare it with one that never saw those facts.
跟从没学过的模型一比就能看出来

**Narrator** Count privacy too, and GradDiff drops to eighth.
把隐私也算进去，GradDiff 落到第八

**Narrator** SimNPO takes first place.
SimNPO 排到了第一

**Narrator** Same eight methods. Different scoring rules.
八种方法没变，变的是评分规则

**Narrator** Neither ranking proves the model forgot every fact.
两张榜都不能证明模型忘掉了每一条事实
