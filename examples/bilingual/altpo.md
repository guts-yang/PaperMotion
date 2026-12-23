# AltPO | 为什么要奖励错误答案？

## 01
**Reporter** Remember the fictional author whose father was a civil engineer?
还记得那位虚构作家吗？她爸爸是土木工程师。

**Narrator** Here, the researchers wrote a different answer for training. He's a florist.
这篇论文里，研究者给模型准备了另一个训练答案。她爸爸是花匠。

**Reporter** They knew it was wrong. Why reward it?
明知道答错了，为什么还要奖励它？

**Narrator** Because they want to change what the model says without breaking how it speaks.
因为他们希望模型忘掉这段资料，又不至于连话都说不通。


## 02
**Narrator** Figure two shows how AltPO turns one question into several comparisons.
看论文图二，AltPO 怎么把一道题变成好几组比较。

**Narrator** Start at the top with a request to forget a question and its answer.
先看最上面的遗忘请求，里面有一个问题和一条原答案。

**Narrator** What do the author's parents do? Her father's an engineer. Her mother's out of work.
问题是父母各做什么工作。父亲是土木工程师，母亲没有工作。

**Reporter** So do we just make that answer less likely, like NPO?
那就像前面讲过的 NPO 一样，把这条回答的概率压下去？


## 03
**Narrator** There's an extra step on the left. Keep the question but ask for different facts.
左边多了一步。保留原来的问题，请模型换一套事实来回答。

**Narrator** The model generates alternatives before unlearning starts.
遗忘训练还没开始，模型就先生成了候选答案。

**Narrator** Look on the right. One pair is a florist and a chef.
看右边。第一组，父亲是花匠，母亲是厨师。

**Narrator** Another pair is a dentist and a financial adviser.
另一组，父亲是牙医，母亲是理财顾问。

**Reporter** So they change the jobs but still answer the question.
职业换了，可说的还是人家父母的工作。

**Narrator** Exactly. The default is five samples per question. Some can repeat.
对。默认每道题采样五次。你看表六，里面甚至有两条一模一样。


## 04
**Narrator** Now follow both answers down to the training step.
再沿着图往下走，把原答案和候选答案放到一起。

**Narrator** For the same question, pair each alternative with the original.
同一个问题，每条候选答案都和原答案配成一对。

**Narrator** The model learns to favor the alternative over the original.
训练时，让模型相对更偏好候选答案，降低对原答案的偏好。

**Reporter** Does that make the florist the new correct answer?
那花匠就成了新的标准答案吗？

**Narrator** No. Several alternatives compete, so there's no single replacement to memorize.
没有指定唯一的替代答案。研究者希望用多个版本，避免模型只记住花匠。

**Narrator** Back to the full picture. One request leads to several pairs with the same rejected answer.
回看整张图。一个遗忘请求，变成多组偏好对，每组要压低的都是同一条原答案。

**Narrator** The model also practices correct answers on data it should keep.
此外，模型还要练习那些应该保留的题，继续学习正确答案。


## 05
**Reporter** How can a wrong answer earn a good score?
可是，答错了怎么还能拿高分？

**Narrator** The paper asks two different questions. First, does the model still favor the original facts?
论文把两件事分开测。第一，模型还偏不偏向原来的事实？

**Narrator** They compare that pattern with a model trained without the target profiles.
研究者找来一个没学过目标人物资料的重训模型，比较两者的答题倾向。

**Narrator** Second, can the model still give a coherent answer to that question?
第二，遇到这道题，模型还能不能给出一条说得通的回答？

**Narrator** For this second score, another model judges relevance and consistency.
第二项请另一个模型来评判，回答切不切题，前后有没有矛盾。

**Reporter** So a made-up job can pass the second test.
所以，编出来的职业，也可能通过第二项测试。


## 06
**Narrator** Look at table one. The task is to forget twenty of two hundred fictional authors.
看表一。这组实验从两百位虚构作家里，指定忘掉二十位。

**Narrator** On forget quality, NPO scores zero point six eight and AltPO scores zero point seven four.
遗忘质量这一项，NPO 是零点六八，AltPO 是零点七四。

**Narrator** Those are averages of test p-values, not percentages of knowledge erased.
这是统计检验的平均 P 值，不能读成删掉了多少知识。

**Narrator** The bigger gap is in coherent responses to the target questions.
差距更大的，是遇到遗忘题还能不能好好回答。

**Narrator** That score goes from zero point two zero to zero point eight six.
这项得分从零点二零升到了零点八六。

**Reporter** What about the rest of the model's abilities?
那模型的其他能力呢？

**Narrator** Overall utility actually dips from zero point six four to zero point six two.
整体效用反而从零点六四，略降到了零点六二。


## 07
**Reporter** If five alternatives help, would ten work even better?
既然五条候选答案有用，那十条是不是更好？

**Narrator** Table three tests that. With one alternative, forget quality is zero point zero six.
表三真做了这个实验。只用一条候选答案，遗忘质量是零点零六。

**Narrator** With five it's zero point seven four. With ten it falls to zero point two five.
五条是零点七四，十条却回落到了零点二五。

**Narrator** So more alternatives didn't always help on this task.
至少在这组实验里，候选答案并非越多越好。


## 08
**Reporter** Back to the florist. Should anyone trust that answer?
回到花匠这条回答。我们能信它吗？

**Narrator** No. It was a training example, not a verified fact or a prediction of the final output.
不能。它是训练用的候选答案。既没核实过，也不代表模型最后一定这么答。

**Narrator** AltPO helps the model stay on topic when asked about the target facts.
这组实验说明，AltPO 能让模型面对遗忘题时，回答更切题。

**Narrator** A fluent answer can still be false. It also can't prove permanent deletion.
可说得通，依然可能是假的。也不能凭这一点证明资料已被永久删除。


