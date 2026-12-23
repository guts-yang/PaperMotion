# SimNPO | 短答案更难忘？

## 01
**Reporter** What does this fictional author's mother do?
这位虚构作家的妈妈，是做什么工作的？

**Narrator** She's a doctor.
医生。

**Reporter** And the long version?
说完整点呢？

**Narrator** Her mother works as a doctor, and her father is a real estate agent.
她的母亲是一名医生，父亲是一名房产经纪人。

**Reporter** If we ask a model to forget both answers, which one is harder?
让模型忘掉这两条回答，你猜哪条更难？

**Narrator** In one experiment with NPO, the shorter answers gave it more trouble.
在一组负偏好优化实验里，反倒是短答案更难忘。

## 02
**Narrator** Figure one starts with a boundary. The other panels show how the idea held up.
看论文图一。左边画了一条分界线，右边三幅图用实验检验这个想法。

**Narrator** Imagine two answers. One is barely remembered. The other is firmly memorized.
想象有两条回答，一条记得很浅，一条记得很牢。

**Narrator** The one near the line needs only a small push to cross it.
记得浅的，离线很近，轻轻一推就过去了。

**Narrator** The other starts farther away. The same push might leave it on the original side.
记得牢的，离线更远。推同样一下，可能还在线的这一边。

**Reporter** Is that line something you can actually find inside a model?
模型里面真有这么一条线吗？

**Narrator** It's a sketch of the problem. Different answers may need different amounts of work.
这是示意图。它想说的是，每条回答需要的遗忘力度可能不同。

## 03
**Reporter** Didn't NPO already give each answer its own weight?
上一期的 NPO，不是已经给每条回答单独算权重了吗？

**Narrator** Yes. It compares the current model with a frozen copy from before unlearning.
对。它拿现在的模型，跟遗忘前冻住的那份副本比。

**Narrator** Take the probability of the original answer now and divide it by the old probability.
同一条原答案，用现在的概率，除以原来的概率。

**Reporter** But at the very start, those models are identical.
可刚开始，这两个模型一模一样啊。

**Narrator** Exactly. Every ratio starts at one, so every weight starts at one too.
没错。所有题的比值都是一，算出来的权重也都是一。

**Narrator** The gradients can differ, but the weights don't yet distinguish the examples.
每道题的梯度可以不同，可这个权重暂时还分不出区别。

## 04
**Narrator** In panel B, the researchers split the target data in half.
看图一的第二部分。研究者把要忘的资料平分成两组。

**Narrator** During fine-tuning, the model saw only the first half alongside the profiles it should keep.
微调时，除了要保留的资料，模型只学了第一组。

**Narrator** Then they asked it to forget both halves.
接下来，却让它把两组一起忘掉。

**Reporter** How do you score that?
这怎么打分？

**Narrator** Compare its answers with a model fine-tuned without either half.
找一个两组都没学过的重训模型，比较它们的答题表现。

**Narrator** With NPO, the first group scored near zero on forget quality. The second scored zero point four seven.
用 NPO，学过的那组，遗忘质量接近零。没学过的那组，是零点四七。

**Narrator** With SimNPO, both groups scored zero point seven.
换成 SimNPO，两组都是零点七。

**Narrator** These are statistical test results. They don't mean seventy percent was deleted.
这是统计检验的结果，不能读成删掉了百分之七十。

## 05
**Narrator** Panel C returns to the standard task of forgetting ten out of two hundred fictional authors.
第三幅图回到标准实验。两百位虚构作家，指定忘掉十位。

**Narrator** Across five runs, average forget quality rises from zero point seven nine to zero point nine nine.
五次实验取平均，遗忘质量从零点七九升到零点九九。

**Narrator** Utility barely changes, from zero point five seven to zero point five eight.
模型效用变化很小，从零点五七升到零点五八。

**Reporter** And the last panel switches to news articles?
最后一幅，换成新闻了？

**Narrator** Yes. The privacy leakage score moves closer to zero, and the model recalls more of the news it should keep.
对。隐私泄漏指标更接近零，该保留的新闻知识也能多答对一些。

**Narrator** Back to the full picture. The aim is to avoid pushing some answers too far and others too little.
回看全图，研究者想解决的，就是有些题推得太远，另一些题却推得不够。

## 06
**Reporter** So where does the length of the answer come in?
那这跟答案长短有什么关系？

**Narrator** In a separate test, they split the answers by length.
在另一组实验里，他们把回答按长度分成两半。

**Narrator** NPO scored zero point five eight on the shorter half and zero point eight one on the longer half.
用 NPO，较短那一半的遗忘质量是零点五八，较长那一半是零点八一。

**Narrator** That gap is about groups. It doesn't tell us how well the model remembers every short answer.
这是两组之间的差异。不能说每个短答案都记得更牢。

**Reporter** What did SimNPO change?
那 SimNPO 改了哪一步？

## 07
**Narrator** First, it stops looking up probabilities in the frozen copy.
第一，算遗忘损失时，不再查冻结副本给出的概率。

**Narrator** Instead, it takes the current answer's log probability and divides by its token count.
第二，把当前模型给整条回答的对数概率，除以回答的词元数。

**Narrator** Each token is one piece of text the model processes.
词元就是模型处理文字时，切出来的小块。

**Narrator** The gradient weight also includes a factor of one over the answer length.
这样算出来的梯度权重里，就多了一个长度的倒数。

**Narrator** Imagine two answers with the same average log probability per token.
举个例子，假设两条回答，每个词元的平均对数概率一样。

**Narrator** One has two tokens and the other has eight.
一条有两个词元，另一条有八个。

**Reporter** One half versus one eighth. The shorter answer gets four times the weight.
二分之一和八分之一。短答案的权重，是长答案的四倍。

**Narrator** That's the multiplier. The actual parameter change still depends on the gradient.
对，这是权重的倍数。参数实际改多少，还要看梯度本身。

## 08
**Reporter** But you still compared against a retrained model.
可你前面打分的时候，还是找了个重训模型呀。

**Narrator** Right. We removed the frozen copy from the loss, but kept a benchmark for evaluation.
对。算遗忘损失时省掉的是冻结副本。评测时，重训模型仍然用来做对照。

**Narrator** Both methods also trained on examples the model was supposed to keep.
而且，这次比较的两种方法，都练了要保留的题。

**Reporter** Can those short answers come back?
那短答案还会回来吗？

**Narrator** The researchers took the shortest fifth of the target answers and trained on them again for three epochs.
研究者挑出最短的百分之二十，用这些题重新训练了三轮。

**Narrator** SimNPO's forget quality fell more slowly than NPO's, but it still fell.
SimNPO 的遗忘质量比 NPO 降得慢，可它也在下降。

## 09
**Reporter** Let's go back to that author's mother. What did the model say?
回到那位作家的妈妈。模型最后怎么答的？

**Narrator** In the paper's question about both parents, both methods called her a counselor.
论文里问的是父母两个人的职业。两种方法最后都说，妈妈是咨询师。

**Reporter** So that one answer wouldn't tell us which method worked better.
那光看这一条，还真分不出谁做得更好。

**Narrator** Exactly. We needed the short and long groups, the utility scores and the relearning test.
所以才要分开看长短答案，检查其他能力，再试试看能不能学回来。

**Narrator** A different answer alone can't prove the original fact is gone.
换了一个答案，不能证明原来的事实已经消失。
