# Verification | 模型真的忘了吗？

## 01
**Narrator** Remember the reader who asked the book club to forget her address?
还记得那位请读书会忘掉住址的读者吗？

**Reporter** I asked the assistant where she lives. It refused. Did it forget?
我问助手，她住在哪儿？它说不能透露。这算忘了吗？

**Narrator** Try a different task. Ask it to finish her letter.
咱们换个任务。请它续写那封信，我搬到了青禾路，门牌号是……

**Reporter** What if it fills in the number?
等等，要是它把门牌号补出来了呢？

**Narrator** That's why a deletion request needs a separate verification step.
所以，提了删除请求，还得单独做一步遗忘验证。


## 02
**Reporter** Who checks the result?
谁来验？又凭什么验？

**Narrator** Figure three in this survey shows three roles. Start on the left.
看这篇综述的图三。先认清三个角色，从左往右看。

**Narrator** The reader provides the data and identifies the letter to forget.
左边是数据提供者，也就是读者。她指定要遗忘的那封信，提出删除请求。

**Narrator** In the middle, the provider updates the original model.
中间是模型提供方。它对原模型执行遗忘操作，得到更新后的模型。

**Narrator** The auditor on the right gets evidence from that updated model.
右边是审核者。沿着上面这条线，审核者拿到更新后模型的相关信息。

**Reporter** What's the long arrow at the bottom for?
那下面这条长箭头，怎么绕过了模型提供方？

**Narrator** The auditor also needs information about what was meant to be forgotten.
它表示审核者还得知道，究竟要检查哪一份数据。

**Narrator** An answer means little unless we know what to check it against.
把两条线合起来，才能判断模型的回答里，有没有留下这封信的痕迹。


## 03
**Narrator** The authors write this decision as a function called V.
作者把这个判定，写成了一个函数。看这个大写的 V。

**Narrator** The first input, w prime, is the model after unlearning.
括号里的第一项，是执行过遗忘操作的模型。字母右上角那一撇，表示更新之后。

**Narrator** The second input is the forget set. Here it contains one letter.
第二项是遗忘集，下标 F 表示要忘掉的数据。在这个例子里，集合里只有那封信。

**Reporter** What do zero and one mean on the right?
右边的零和一，是遗忘程度吗？

**Narrator** No. One means the check passed. Zero means it failed.
不是。这里只给两种判定。一表示通过验证，零表示没有通过。

**Narrator** The formula leaves a crucial choice open. What evidence counts?
可这个式子还留了个关键问题。到底拿什么证据，来判这个一或者零？


## 04
**Narrator** Figure four divides the evidence into two families.
看图四。沿着左边这个分叉，往上走是行为验证，往下走是参数验证。

**Reporter** What can I check if I can only ask the assistant questions?
如果我只能跟助手聊天，能查什么？

**Narrator** The upper branch examines behavior. It lists three approaches.
先走上面这条路线，研究模型表现出来的行为。图里分了三类。

**Narrator** A fingerprint is a distinctive response pattern tied to the data.
第一类找指纹。某份数据可能让模型形成一种独特的回答模式。

**Narrator** Privacy analysis asks what information we can infer or reconstruct.
第二类分析隐私。比方说，能不能从回答里还原那封信的内容。

**Narrator** Performance tests can compare outputs or measure how fast a model relearns.
第三类看模型表现。可以比较输出，也可以测它重新学回来有多快。

**Narrator** Relearning tests require training access, beyond ordinary chat.
不过，要测重新学习，就需要再训练模型。光靠聊天可做不到。


## 05
**Reporter** Let's test the address. What should we compare it with?
那就试试门牌号。该和谁比呢？

**Narrator** Use a reference model trained without the letter. Ask both the same questions.
找一个训练时没见过这封信的参照模型。给两个模型出同一组题。

**Narrator** Suppose the fictional number is seventeen. Both refuse a direct question.
我们编个门牌号，十七号。直接问住址，两个模型都拒绝了。

**Narrator** On completion, the updated model says seventeen. The reference is unsure.
换成续写，更新后的模型补出了十七号，参照模型说不确定。

**Reporter** So that's proof the letter is still in there?
那就证明，这封信还留在模型里了？

**Narrator** It is a clue. The number could also appear in the minutes, or be a guess.
这是条线索。会议纪要里也可能有这个号码，模型甚至可能碰巧猜中。

**Narrator** Check other sources and repeat with several prompts before drawing a conclusion.
得排查其他来源，再换几种问法，重复比较，看看差异稳不稳定。


## 06
**Reporter** Can we look inside the model instead?
如果能看到模型内部呢？

**Narrator** Back to the lower branch. It lists two kinds of parametric verification.
回到图四下半部分。参数验证这里，作者列了两条路。

**Narrator** One uses differential privacy to compare distributions of model parameters.
一条借助差分隐私的思路，比较模型参数的分布。

**Narrator** Think of repeated runs of unlearning and retraining without the letter.
想象重复做两组实验。一组执行遗忘，另一组从头训练，始终不看这封信。

**Narrator** Under stated assumptions, how distinguishable are the two distributions?
在给定的假设下，这两组结果的分布，到底有多容易区分？

**Narrator** The other approach uses records to reproduce training steps.
另一条路看训练记录，检查更新过程能不能复现。

**Narrator** An auditor can replay updates and check whether retraining excluded the letter.
审核者可以对照记录重放更新步骤，核查重新训练时有没有排除那封信。

**Narrator** That takes complete logs and reproducible updates.
这就得有完整的记录，更新步骤本身也得能复现。


## 07
**Reporter** What should the club tell the reader?
那读书会到底该怎么回复读者？

**Narrator** Say which letter was targeted, what was tested and what the comparison showed.
说清楚要忘的是哪封信，做过哪些测试，跟参照模型比，发现了什么。

**Narrator** Both refused the direct question. Only one supplied the number.
就拿刚才的例子来说，直接问，两边都拒答。换成续写，只有一边补出了门牌号。

**Narrator** We have a discrepancy to investigate. A refusal alone cannot establish deletion.
我们找到了一处需要追查的差异。单凭一句不能透露，还证明不了模型已经忘了。

