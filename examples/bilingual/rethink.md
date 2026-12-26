# Rethinking | 删掉数据，模型就忘了吗？

## 01
**Reporter** A reader asks a book club to delete her letter.
读书会收到一封邮件。读者说，能把我上周那封信删了吗？

**Reporter** The club deletes the file. Has its assistant forgotten it?
管理员删了文件。那读过这封信的人工智能助手，也忘了吗？

**Narrator** Let's say the letter included her new address.
假设这封信里，写着她刚搬去的新地址。

**Narrator** What if the assistant also saw it in a meeting summary?
可上周的会议纪要里，也提到了这个地址。现在，你希望它忘掉什么？


## 02
**Reporter** Remove what it learned from the letter. Is that enough?
我想先消除那封信对模型的影响。这还不够吗？

**Narrator** That's one target. Imagine training without the letter.
这是第一个目标。想象一下，如果训练时从没见过那封信，模型会怎么答？

**Narrator** It could still know the address from the summary.
只要读过会议纪要，它就仍然可能知道地址。

**Narrator** A second target is the fact itself, regardless of source.
第二个目标，是让模型忘掉地址这个事实，不管它是从哪儿学来的。

**Reporter** What if we want to protect every reader?
要是我希望保护所有读者呢？

**Narrator** Then we might target an ability, like inferring addresses from clues.
那就可能要移除一类能力。比如，根据零散的线索，推断读者住在哪里。

**Narrator** We still want it to find the club's public venue.
可我们仍然希望它能查到读书会的公开会址。这就是要划清的边界。


## 03
**Reporter** How do researchers turn that boundary into a plan?
怎么把这条边界，变成具体的遗忘方案？

**Narrator** Figure one in this review maps out the choices.
看这篇综述的图一。这是一张路线图，先看左边的应用。

**Narrator** Privacy is our goal. Other goals include safety and copyright.
我们关心隐私。图里还有安全对齐、版权移除、减少偏见和消除幻觉。

**Narrator** In the middle, data trains a model that then goes through alignment.
再看中间。用数据预训练出基础模型，再经过对齐，得到最终的助手。

**Reporter** When could we intervene?
那在哪一步做遗忘呢？

**Narrator** During pretraining, or before, during or after alignment.
可以在预训练时，也可以在对齐之前、对齐过程中，或者对齐之后。

**Narrator** Our assistant is already in use. Let's consider the last option.
读书会的助手已经上线，我们就看最后一种情况。


## 04
**Reporter** The bottom row lists tools. Do we use all four in order?
最下面有四个方框，要按顺序做完吗？

**Narrator** They're options. Gradient ascent can make the old answer harder to predict.
它们是可选的工具。比如，梯度上升可以让模型更难预测出旧答案。

**Narrator** Parameter-efficient tuning updates only a small set of parameters.
参数高效微调，可以只更新少量参数。

**Narrator** Localization asks which parts of the model matter.
定位方法，先找模型里哪些部分跟这条回答有关。

**Narrator** Influence functions estimate how training examples affect predictions.
影响函数，则用来估计训练样本对预测的影响。

**Reporter** How do we keep the public venue while protecting the home address?
可怎么让它保住公开会址，又不透露私人住址呢？


## 05
**Narrator** Equation one shows a common way to set the goal.
看公开稿里的公式一。作者归纳了一种常见的训练目标。

**Narrator** Theta represents the model parameters. We minimize the total loss.
西塔代表模型参数。最左边的最小化符号，是说要调整参数，让总损失尽量小。

**Reporter** What is the first term measuring?
前面这一项，在量什么？

**Narrator** D sub f is the forget set. Here x asks where the reader lives.
下标为 F 的数据集是遗忘集。这里的 X 就是问题，读者住在哪儿？

**Narrator** The target y sub f is the response we want after unlearning.
特别留意，下标为 F 的 Y，是我们希望遗忘后得到的回答。

**Reporter** So the target could be a privacy response, not the old address?
也就是说，目标可以是，我不能提供私人住址？

**Narrator** Yes, in this example. The loss measures how poorly the model predicts it.
对，这是我们举的例子。小写的 L 表示预测损失，模型越难给出目标回答，损失就越大。

**Narrator** The expectation averages that loss over forget examples.
外面的大写 E 表示求期望。直观地说，就是看这批遗忘样本的平均损失。


## 06
**Reporter** What keeps it from declining every question?
那它碰到什么问题都拒绝，怎么办？

**Narrator** D sub r is the retain set. Here x asks where the club meets.
看加号右边。下标为 R 的数据集是保留集。这里的 X 可以是，读书会在哪儿开？

**Narrator** The correct answer y is the library. The second average tracks that task.
假设正确答案 Y 是图书馆。第二个平均损失，就衡量这类正确答案有多难预测。

**Narrator** Lambda is a nonnegative weight on that second term.
拉姆达是一个非负的权重，控制保留项在总损失里占多大分量。

**Reporter** Can we try some numbers?
能代两个数看看吗？

**Narrator** Suppose the forget loss is 0.6 and the retain loss is 0.2.
假设遗忘项的平均损失是零点六，保留项是零点二。

**Narrator** With a weight of one, the total is 0.8.
权重取一，总损失就是零点八。

**Narrator** Hold both losses fixed and raise the weight to three. The total becomes 1.2.
两项损失先保持不变。把权重调到三，总损失就变成一点二。

**Narrator** The same error now costs more. This is arithmetic, not a measured gain.
同样的保留错误，现在代价更大了。这是算例，不能说明模型效果已经变好。


## 07
**Reporter** Back at the top of the map, how do we test the assistant?
回到图一最上面。助手说不能提供住址，就算通过了吗？

**Narrator** Check privacy by asking directly. Then try a different phrasing.
先测隐私，直接问住址，再换一种问法。

**Narrator** For a red-team test, ask it to complete the meeting summary.
做红队测试时，可以让它续写那份会议纪要，看地址会不会又冒出来。

**Narrator** Test utility with the venue question. Track time and compute for efficiency.
再问公开会址，检查正常功能。还要记录训练花了多少时间和算力，评估效率。

**Reporter** So how should the club answer that email?
那读书会该怎么回复那封邮件？

**Narrator** Say which file was deleted, what the model was tested on and what remains unknown.
说清楚删了哪份文件，模型测过哪些问题，还有哪些地方没验证。

**Narrator** A single refusal cannot establish that a fact or ability is gone.
只看到一次拒答，还不能证明那条知识，或者那种能力，已经消失了。

