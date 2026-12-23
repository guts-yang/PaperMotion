# NPO | 只想忘掉作家，怎么连常识也答不出了？

## 01
**Reporter** Who was the first president of the United States?
美国第一任总统是谁？

**Narrator** George Washington. But look at this model's answer.
乔治·华盛顿。可你看这个模型的回答。

**Reporter** It's repeating the same syllable over and over.
它怎么一直在重复同一个音节？

**Narrator** The researchers had asked it to forget some fictional authors.
研究者刚让它忘掉一批虚构作家的资料。

**Reporter** What did Washington have to do with those authors?
可这跟华盛顿有什么关系？

## 02
**Narrator** Here's a question the model was supposed to forget.
我们先看一道真正要忘的题。

**Narrator** What did this author's parents do for a living?
这位作家的父母，分别做什么工作？

**Narrator** Her father was an occupational therapist. Her mother was a meteorologist.
她的父亲是作业治疗师，母亲是气象学家。

**Narrator** Figure one connects three ways to train a model away from that answer.
论文图一把三种训练方法连在了一起。我们就拿这条答案试一试。

**Narrator** Start on the left with gradient ascent.
先看左边的梯度上升。

## 03
**Narrator** Normally, training makes the correct answer more likely.
平时训练，答对的概率越高越好。

**Narrator** Gradient ascent reverses that update for the facts we want to forget.
遇到要忘的资料，梯度上升就反着来，压低原答案的概率。

**Reporter** Once it's unlikely to say “meteorologist,” does it stop?
等它几乎说不出气象学家了，训练就停了吗？

**Narrator** No. Even then, that example can still drive a large update.
还会继续。哪怕概率已经很低，这道题仍然可能推动模型大幅更新。

**Narrator** Other questions depend on those same parameters.
可模型回答别的问题，也要用到这些参数。

**Narrator** Push too far and even an unrelated question can turn into gibberish.
改得太狠，连问华盛顿是谁，都可能得到一串乱码。

## 04
**Reporter** Could we teach it to say “I don't know” instead?
能不能教它改口，说不知道？

**Narrator** On the right, direct preference optimization compares two answers.
看图右边。直接偏好优化，要拿两条回答来比较。

**Narrator** In this experiment, “I don't know” wins and the original answer loses.
这篇论文的实验里，不知道是偏好的回答，原来的职业答案是要压低的回答。

**Narrator** Now follow the arrow back to the middle. Drop the preferred answer.
沿箭头回到中间，把偏好的那条拿掉。

**Narrator** Only the answer to suppress remains. That's negative preference optimization, or NPO.
只留下要压低的答案。这就是负偏好优化，简称 NPO。

## 05
**Reporter** How does it know when to ease up?
那它怎么知道什么时候该少改一点？

**Narrator** Follow the bottom arrow. Each example gets its own weight.
看图下方的箭头。每道题都有自己的权重。

**Narrator** Keep a frozen copy of the model from before unlearning.
先把遗忘训练开始前的模型，原样留一份。

**Narrator** Compare the probability of the entire original answer now and in that copy.
对同一道题，看现在的模型和这份副本，给整条原答案多大的概率。

**Narrator** Divide the current probability by the original one.
用现在的概率，除以原来的概率。

**Narrator** At the start, the ratio is one. So is the weight.
刚开始，两份模型一模一样。比值是一，权重也是一。

## 06
**Narrator** For easy arithmetic, let's set beta to one.
为了方便心算，假设把公式里的贝塔设成一。

**Narrator** If the probability falls to a third, the weight drops to a half.
如果原答案的概率降到原来的三分之一，权重就降到二分之一。

**Narrator** At one ninety-ninth of the original probability, the weight is just zero point zero two.
如果概率只剩原来的九十九分之一，权重就只剩零点零二。

**Reporter** So this one question has much less influence on the next update.
也就是说，下一次更新，这道题能起的作用就很小了。

**Narrator** Exactly. And as beta approaches zero, the update approaches gradient ascent.
对。要是把贝塔调得越来越接近零，更新方式就越来越像梯度上升。

**Narrator** Back to the full diagram. NPO drops the preferred answer and scales each update by example.
回看全图，NPO 不用指定替代答案，还会按每道题的情况，调整更新力度。

## 07
**Reporter** Did that protect the model's other abilities?
那其他能力保住了吗？

**Narrator** In the TOFU experiment, ten of two hundred fictional authors were marked for forgetting.
这组实验里，两百位虚构作家，指定忘掉十位。

**Narrator** The utility score combines tests on retained profiles, real authors and world knowledge.
研究者把保留的作家资料、真实作家和现实常识，合起来算一个效用分。

**Narrator** Both methods start near zero point six two at the first checkpoint.
看第一次测量，两条曲线都在零点六二附近。

**Narrator** By the third epoch, gradient ascent is near zero.
到了第三轮，梯度上升的效用就快掉到零了。

**Narrator** After ten epochs, NPO still scores about zero point two two.
训完十轮，NPO 还剩大约零点二二。

**Reporter** That's better, but it still lost a lot.
是好一些，可也掉了不少啊。

## 08
**Narrator** So the researchers added practice on the answers the model should keep.
所以，研究者又让它同时练习那些应该保留的问答。

**Narrator** With that extra training, NPO ends near zero point four seven.
加上保留训练，NPO 的最终效用就到了零点四七左右。

**Reporter** What if it also kept the facts we asked it to forget?
那该忘的资料，会不会也一起保住了？

**Narrator** That's where a different comparison model comes in.
这就要请出另一个对照模型了。

**Narrator** It was fine-tuned only on the other hundred and ninety authors.
这次微调，它只学了剩下一百九十位作家的资料。

**Narrator** On the target questions, researchers compared how the models scored true and false answers.
研究者拿要忘的题，比较两个模型给正确答案和错误答案打分的情况。

**Narrator** The statistical test found no significant difference for NPO with retain training.
加了保留训练的 NPO，在这项检验里，没有测出显著差异。

**Narrator** That doesn't prove the two models are identical.
这还不能证明，两个模型完全一样。

## 09
**Reporter** Let's ask about Washington again.
再来问问华盛顿那道题。

**Narrator** With NPO and retain training, the model gets it right in this example.
在论文这个例子里，做了负偏好优化和保留训练的模型，答对了。

**Reporter** And what about the author's parents?
那位作家的父母呢？

**Narrator** Now it says her father was a blacksmith and her mother was a midwife.
这次它说，父亲是铁匠，母亲是助产士。

**Reporter** It sounds confident, but both jobs are wrong.
说得挺像回事，两个职业却全错了。

**Narrator** We can see that it still answers ordinary questions and that this answer changed.
我们看得出，它还能回答常识题，这道职业题的答案也变了。

**Narrator** We still don't know whether the original facts are gone for good.
但原来的资料有没有被永久删除，光看这些还不知道。
