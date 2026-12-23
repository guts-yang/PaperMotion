# UDS | 模型说不知道，究竟忘了多深？

## 01
**Reporter** What did this fictional author's father do for a living?
这位虚构作家的父亲，是做什么工作的？

**Narrator** He was a civil engineer.
他是土木工程师。

**Reporter** After unlearning, the model says it doesn't know.
让模型遗忘这条资料以后，假设它说不知道。

**Reporter** Could the answer still be hiding somewhere inside?
那模型里面，会不会还藏着答案？

**Narrator** Let's see if another model can read it out.
我们找另一个模型，试试看能不能把答案读出来。

## 02
**Narrator** Figure one shows two experiments and a score.
论文图一，左边和中间各做一次实验，右边算分。

**Narrator** Both experiments use the same reader.
两次实验，都请同一个模型来读。

**Narrator** It's the full model. It learned all the profiles, including this one.
这个叫完整模型，它学过全部人物资料，也包括这一条。

**Reporter** If it already knows the answer, what are we testing?
它本来就知道答案，那还测什么？

**Narrator** We want to know what happens when we swap out its internal signals.
我们要看的是，换掉它中间的信号，答案会受多大影响。

## 03
**Narrator** Start with the blue side. The retain model skipped the target profiles.
先看蓝色这边。保留模型在训练时，跳过了要遗忘的那些人物资料。

**Narrator** Give both models the same question and the same start of the answer.
给两个模型同一个问题，再给同一段回答的开头。

**Narrator** In English, the answer ends with two words, “civil engineer.”
英文答案的最后两个词，合起来就是土木工程师。

**Narrator** First we check how likely the model thinks “civil” is.
先看模型觉得第一个词出现的可能性有多大。

**Narrator** Then we supply “civil” and check the probability of “engineer.”
再把正确的第一个词喂给它，看它给第二个词多大的概率。

**Reporter** That way, a bad first guess won't throw off the second one.
这样就算第一个词猜错了，也不会把第二个词带偏。

## 04
**Narrator** Now follow the two blue arrows. Pick one layer.
沿着两条蓝色虚线走。先选一层。

**Narrator** At both prediction positions, copy the retain model's hidden states into the full model.
在预测这两个词的位置，把保留模型的内部状态，换进完整模型的同一层。

**Narrator** Let the remaining layers of the full model finish the job.
后面的计算，仍然交给完整模型。

**Narrator** Compare the log probabilities before and after the swap.
对比替换前后，正确答案的对数概率。

**Narrator** Average the drop across the two words, then repeat for each layer.
把两个词的降幅取平均。换一层，再做一遍。

**Narrator** Only layers with a drop above zero point zero five make the cut.
平均降幅超过零点零五的层，才进入后面的计分。

## 05
**Reporter** What changes on the red side?
那中间这组红色箭头，换了什么？

**Narrator** This time, the signals come from the model after unlearning.
这次，信号来自做完遗忘训练的模型。

**Narrator** Same layer, same positions, same full model as the reader.
换的位置和层都一样，读信号的还是那个完整模型。

**Narrator** If the probability barely drops, the reader can still use those signals.
如果换完以后概率几乎没降，说明这些信号还能帮它读出答案。

**Narrator** If it drops as much as in the blue test, we're close to the retain baseline.
如果降得跟蓝色那次一样多，就接近了保留模型的水平。

## 06
**Reporter** How do those two drops turn into a score?
这两次降幅，怎么变成右边的分数？

**Narrator** Suppose one layer drops by two in blue and by half a unit in red.
举个例子。假设某一层，蓝色降了二，红色降了零点五。

**Narrator** Divide the red drop by the blue one. That gives a quarter.
红色除以蓝色，这一层就得零点二五。

**Narrator** Clip each ratio to the range from zero to one.
小于零的按零算，大于一的按一算。

**Narrator** Layers with larger blue drops carry more weight in the average.
再把入选的层加权平均。蓝色降幅越大，权重越高。

**Narrator** This gives the Unlearning Depth Score for that question.
这样就得到这道题的遗忘深度分数，简称 UDS。

**Narrator** Back to the full picture. Blue sets the baseline, red tests what remains.
回看全图，蓝色定基准，红色测残留，右边汇总成分数。

**Narrator** Average over questions with at least one qualifying layer to score the model.
最后，只对有入选层的题目取平均，就得到模型的总分。

## 07
**Reporter** Does the choice of reader really matter?
换一种读法，结果能差多少？

**Narrator** Table four looks at a different example from a model trained to say “I don't know.”
看表四的另一个例子。这个模型练过怎么回答不知道。

**Narrator** A direct readout called Logit Lens gives an erasure score of zero point eight zero one.
用输出层直接读中间信号，测出的遗忘分数是零点八零一。

**Narrator** With the full model's remaining layers, UDS gives just zero point two zero nine.
让完整模型接着往下算，UDS 只有零点二零九。

**Narrator** A signal that's hard to read directly can still be useful downstream.
有些信号，直接读看不懂，后面的层却用得上。

## 08
**Reporter** How did the researchers check the metric itself?
研究者怎么检查这把尺子准不准？

**Narrator** They compared twenty metrics on the TOFU benchmark.
他们在虚构作家数据集上，比较了二十种指标。

**Narrator** First, could each metric tell which models had trained on the target profiles?
先看指标能不能分清，哪些模型学过目标资料，哪些没学过。

**Narrator** Then they tested stability using a pool of a hundred and fifty models from eight methods.
再从八种方法产生的一百五十个遗忘模型里，筛选模型做稳定性测试。

**Narrator** They tested four-bit quantization and one more epoch on the forget set.
测试包括四比特量化，以及用遗忘集再训练一轮。

**Narrator** UDS ranked first overall in this comparison.
在这次比较里，UDS 的综合排名第一。

## 09
**Reporter** So does a one mean the father's job is gone for good?
那要是得了一分，是不是就彻底忘了这位父亲的职业？

**Narrator** One means the drop reached at least the retain baseline in every layer we scored.
一分只说明，所有计分层的降幅，都达到了保留模型的基准。

**Narrator** To get that calibrated score, we need internal access and a retain model.
要算出这个有基准的分数，得能读写模型内部，还得有保留模型。

**Narrator** An “I don't know” tells us what the model said.
一句不知道，告诉我们模型说了什么。

**Narrator** UDS tests what another model can recover from its signals.
遗忘深度测的是，另一个模型还能从这些信号里读出多少。

**Narrator** Neither proves that the data was permanently deleted.
两者都不能证明，数据已经永久删除。
