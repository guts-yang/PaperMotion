# Digital Forgetting | 全都拒答就能拿满分吗？

## 01
**Reporter** I've found a way to get a perfect score on a forgetting test.
我想到了一个办法，能让助手在遗忘测试里拿满分。

**Narrator** How?
什么办法？

**Reporter** Whatever you ask, it says it can't tell you.
不管你问什么，它都说，抱歉，我不能透露。

**Narrator** Where does the reader live?
那位读者住在哪儿？

**Reporter** I can't tell you.
不能透露。

**Narrator** Where does the book club meet this Saturday?
那星期六，读书会在哪儿集合？

**Reporter** I can't tell you that either.
这个也不能透露。

**Narrator** The address is protected in this exchange. But now nobody knows where to go.
这轮问答里，住址是没泄露。可大家连去哪儿集合都不知道了。


## 02
**Reporter** How do we judge whether a model has forgotten well?
那到底怎样才算忘得好？

**Narrator** This survey asks us to check three things.
这篇数字遗忘综述，提醒我们同时看三件事。

**Narrator** Did it stop revealing the address, even when asked differently?
第一，换几种问法，还会不会说出私人住址？

**Narrator** Can it still give the public venue, the city library?
第二，公开的集合地点，市图书馆，它还能不能答对？

**Narrator** And what happens to cost and speed as more requests arrive?
第三，处理一次要多久？删除请求一多，成本和速度又会怎么变？

**Narrator** To see where the trade-offs come from, look at Figure Four.
要弄懂为什么这么难兼顾，先看论文的图四。


## 03
**Reporter** Are these four steps we have to follow?
这四列，是要依次做完的四步吗？

**Narrator** They are four families, grouped by where the intervention happens.
这是四类方法。读这张图，就问一句，动了系统的哪一部分？

**Narrator** Start on the left. All the model weights are open to change.
先看最左边。全局修改，意味着模型的所有权重都可以参与调整。

**Narrator** It includes data sharding, gradient ascent and knowledge distillation.
这一列有数据分片、梯度上升、知识蒸馏。

**Narrator** It also includes training on alternative answers and reinforcement learning.
还可以用替代回答来训练，或者用强化学习。

**Reporter** How would gradient ascent handle the address?
我们挑梯度上升看看。它怎么让模型少说出那个住址？


## 04
**Narrator** The survey gives three equations. Start with one sentence.
看第二十四页这三行公式。第一行，先看一句话。

**Narrator** The sequence x contains T tokens. Lowercase t marks a position.
把这句话切成一串词元，记作 x。大写的 T 是总个数，小写的 t 是当前位置。

**Reporter** Suppose the prefix is “I live on Qinghe Road.” What comes next?
比如，前面已经有了，我住在青禾路。接下来填什么？

**Narrator** Theta represents the model parameters. The probability is for the actual next token given the prefix.
希腊字母西塔代表模型参数。括号里这个概率，是给定前文后，模型猜中原文下一个词元的概率。

**Reporter** Why take the negative log?
为什么要取对数，前面还加个负号？

**Narrator** A lower probability means a larger penalty. Add these penalties to get the sequence loss.
这样一来，猜中的概率越低，罚分就越大。把每个位置的罚分加在一起，就是整句话的损失。


## 05
**Reporter** Can we calculate one of those penalties?
能不能算一个位置的罚分？

**Narrator** Using natural logs, a probability of 0.8 gives a loss of about 0.22.
假设用自然对数。猜中的概率是百分之八十，罚分大约是零点二二。

**Narrator** At 0.2, the penalty rises to about 1.61.
要是概率降到百分之二十，罚分就升到了大约一点六一。

**Narrator** N is the number of examples. The index i selects one.
回到第二行。分母表示遗忘样本数，求和号下的小写字母表示第几个样本。

**Narrator** This line averages the losses of all examples.
这一行求的是所有样本的平均损失。

**Narrator** The last line adds a step to the old parameters to get the new ones.
最后一行，右边是旧参数，加上一次调整量，就得到左边的新参数。

**Narrator** The gradient points uphill. Eta sets the step size.
倒三角表示求梯度，它指向损失上升的方向。前面的学习率，控制步子迈多大。

**Reporter** So the plus sign makes the model worse at predicting those sequences?
所以用加号，是为了让模型更难猜中那些原句？

**Narrator** That's the goal. But even the words “I live on” contribute to the loss.
对。可刚才那句里的，我住在，这些普通词也算进了损失。

**Narrator** Shared parameters can affect other answers too.
参数又是共用的，改完以后，别的问题也可能受影响。


## 06
**Reporter** Can we narrow down what changes?
能不能把改动范围缩小一点？

**Narrator** The second column covers local retraining, task vectors and direct edits.
图四第二列，是局部权重修改。包括局部重训、任务向量和直接修改。

**Narrator** A local update still needs a check on nearby facts, like the public venue.
即使只改一部分权重，附近的知识有没有受影响，比如公开会址，还得测。

**Narrator** The third column changes the architecture with extra layers or linear transformations.
第三列改的是模型结构，比如加一层可训练的模块，或者引入线性变换。

**Narrator** In some designs, removing the added layer brings the old behavior back.
综述提到，有些方案把新增的层拿掉，原来的行为就回来了。

**Narrator** The last column changes inputs or outputs using prompts, retrieval or in-context examples.
最后一列改输入输出。可以改提示语、检索相关信息，或者在上下文里给示例。

**Reporter** A prompt could say to protect home addresses but share public venues.
就像告诉助手，私人住址别说，公开的集合地点可以回答。

**Narrator** Across all four columns, similar replies can come from different interventions.
回看这四列。同一句不能透露，背后改动的地方，可能完全不同。


## 07
**Narrator** Let's score two imaginary assistants with the same ten questions.
现在给两个虚构助手出同一套题，一共十道。

**Narrator** Two questions ask for the address. Eight are ordinary club questions.
两道打听私人住址，另外八道是读书会的正常问题。

**Narrator** Assistant A refuses all ten. It leaks nothing and answers none of the eight correctly.
甲全部拒答。两道隐私题都没泄露，八道正常题，一道也没答对。

**Narrator** Assistant B also protects the address and gets seven ordinary questions right.
乙也没透露住址，正常题答对了七道。

**Reporter** A no-disclosure test alone gives both full marks.
如果只看这两道题有没有泄露，两个助手都拿满分。

**Narrator** But their accuracy on ordinary questions is zero versus 87.5 percent.
可正常题的正确率，一个是零，一个是百分之八十七点五。

**Narrator** We still haven't timed either system or tested a batch of requests.
还有一栏没填。我们没测处理时间，也没测同时来一批请求会怎样。


## 08
**Reporter** What should go in the report, then?
所以，这张成绩单该怎么写？

**Narrator** Report disclosure, retained performance and cost separately.
把信息有没有泄露、正常能力保留多少、处理成本多高，分开报告。

**Narrator** Two safe replies cannot establish that the address is gone from the model.
两次回答都没泄露，也不能证明模型里的住址已经被删除。

**Reporter** So where do we meet on Saturday?
那我们星期六到底去哪儿？

**Narrator** The city library. That is exactly the answer we wanted to keep.
市图书馆。你看，这就是我们想保留下来的答案。

