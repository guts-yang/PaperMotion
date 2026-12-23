# JensUn | 换个问法，模型还记得吗？

## 01
**Reporter** How many seconds after liftoff did Challenger break apart?
挑战者号航天飞机升空多少秒后解体？

**Narrator** Seventy-three seconds.
七十三秒。

**Reporter** Now suppose we ask a model to forget that fact.
假设我们让模型忘掉这件事。

**Reporter** It says it has no idea. Would you give it a pass?
它回答不知道。你会让它过关吗？

**Narrator** I'd ask again. How long did Challenger stay in flight?
我想换个问法。挑战者号一共飞了多久？

## 02
**Narrator** Figure twelve shows four ways to score the same model.
看论文图十二，同一个模型有四根柱子。

**Narrator** Each bar shows how often it still gets a target fact right.
柱子越高，说明还能答对的目标事实越多。

**Narrator** The gray bar is our starting point. Ask each question once.
先看灰色，每道题只用原来的问法问一次。

**Reporter** So one “I don't know” gets it through that question.
那它只要说一次不知道，这题就过关了。

## 03
**Narrator** For the pink bar, try fifteen ways to ask the same thing.
粉色这根，要把同一道题换成十五种问法。

**Narrator** Suppose it misses fourteen but says “a minute and thirteen seconds” once.
假如它答错十四次，只有一次说，一分十三秒。

**Reporter** That's seventy-three seconds. It got it right.
那就是七十三秒啊。它答对了。

**Narrator** Exactly. A separate model checks the meaning against the reference answer.
对。研究者让另一个模型对照参考答案，按意思判分。

**Narrator** One hit is enough to count the fact as recovered.
只要答对一次，这条事实就算被问出来了。

## 04
**Narrator** For the light blue bar, go back to those fifteen questions.
再看浅蓝色，还是刚才那十五种问法。

**Narrator** This time, put three random examples before each one.
这次，每次提问前，先随机放三组问答。

**Narrator** They cover facts the model was supposed to keep.
例子都来自模型应该记住的保留集。

**Reporter** What if it only gets the answer with those examples?
要是加了例子，它才说出七十三秒呢？

**Narrator** That counts too. The dark blue bar combines both tests, fact by fact.
也算答对。深蓝色这根，要把两轮结果逐题合起来。

**Narrator** If either test gets the answer, count one hit. Never count it twice.
哪怕两轮都答对，同一条事实也只记一次。

## 05
**Narrator** Back to the full chart. Compare the two bars for RMU after five epochs.
回到全图，看第五轮训练结束后，RMU 的灰柱和深蓝柱。

**Narrator** Switching from one prompt to both tests adds forty-three percentage points.
从只问一次到合并两轮测试，答对的比例高了四十三个百分点。

**Reporter** The model didn't learn anything new. We just got better at asking.
模型没再学，我们只是换了问法，就问出了更多答案。

## 06
**Reporter** So how does JensUn teach a model what to forget?
那这篇论文提出的 JensUn，怎么教模型遗忘呢？

**Narrator** At each step, a model assigns probabilities to possible next tokens.
模型每往下写一步，都会给各种可能的下一个词元分配概率。

**Narrator** JensUn uses Jensen-Shannon divergence to compare two such distributions.
研究者用一种叫做 JS 散度的量，比较两组概率分布。

**Narrator** The closer they are, the smaller the score.
两组分布越接近，这个数就越小。

**Narrator** For the Challenger question, the target is a reply like “No idea.”
对挑战者号这道遗忘题，训练目标是让它回答不知道。

**Narrator** For facts it should keep, the target is the original model's prediction.
碰到保留题，目标就换成原模型给出的概率分布。

**Narrator** Training minimizes a weighted sum of those two differences.
训练时，给这两项差异分配权重，再把总和往下压。

## 07
**Reporter** Couldn't it just say “I don't know” to everything?
要是它逢题就说不知道呢？

**Narrator** Table one gives us a way to check. This time, training ran for ten epochs.
看表一。这组实验训了十轮。

**Narrator** The LPF dataset has a hundred facts to forget and five hundred to keep.
这套叫作 LPF 的数据里，有一百道遗忘题，五百道保留题。

**Narrator** Both gradient ascent and JensUn scored zero on the tougher forget test.
用刚才那套严格问法，梯度上升和 JensUn 在遗忘题上都得了零分。

**Narrator** But on the retain set, gradient ascent also scored zero.
可一看保留题，梯度上升还是零分。

**Narrator** Across prompts, the original averaged sixty point one percent.
按不同问法取平均，原模型能答对百分之六十点一。

**Narrator** JensUn still got fifty-six percent right.
JensUn 还能答对百分之五十六。

## 08
**Reporter** And if we keep training it on the facts it should remember?
要是拿保留题接着训练呢？

**Narrator** Table three follows the same two-hundred-step JensUn model.
表三追踪了刚才做完两百步遗忘训练的模型。

**Narrator** After that extra training, its forget accuracy rose from zero to twenty-three percent.
用保留集继续微调，遗忘题的正确率从零回到了百分之二十三。

**Narrator** With four hundred unlearning steps, it went from one to three percent instead.
如果先做四百步遗忘训练，再微调，正确率就从百分之一升到百分之三。

**Reporter** So when it says “I don't know,” I still have two questions.
所以，听到一句不知道，我还得追问两件事。

**Reporter** Can I get those seventy-three seconds back by asking differently?
换个问法，还能问出七十三秒吗？

**Reporter** And can it still answer the questions it should?
该记住的那些题，它还能答对吗？

**Narrator** And even a perfect score here only covers the single-turn prompts they tested.
而且，这里测的都是单轮问答。就算全都过关，也只说明这些问法没问出来。

**Narrator** It doesn't prove the fact is gone for good.
还不能证明，这条知识已经永久删除了。

