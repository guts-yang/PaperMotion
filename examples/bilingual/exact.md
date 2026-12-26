# Exact | 没读过这封信，怎么也知道地址？

## 01
**Narrator** Two assistants finish the same private letter with the very same house number.
两位读书会助手，续写同一封私人来信，居然填出了完全一样的门牌号。

**Narrator** One was trained without that letter. How did it know?
可其中一位，训练时压根没见过这封信。它怎么也知道？

**Narrator** Suppose the reader also runs a bookstore at home. The address appears on a public event poster.
假设这位读者在家经营一家书店。读书会的公开海报上，也印着这个地址。

**Narrator** She only asked to remove her letter. The poster stays.
她要求撤回的，只有那封私人来信。海报还在。

**Narrator** So how can we tell what influence the letter left behind?
那怎么判断，这封信还留下了多少影响？


## 02
**Narrator** Figure three in this survey shows three ways to compare models.
看这篇综述的图三。左边三排曲线，画出了三种比较方法。

**Narrator** On the right, a prompt goes in at the top. The model uses its parameters to produce an output below.
先看右边。最上面输入半句话，中间是模型参数，下面是模型给出的续写结果。

**Narrator** The arrows tell us where to look. The top two rows compare parameters. The bottom row looks at the output.
顺着箭头看，左边上面两排，都看模型内部的参数。最下面一排，看的是输出端。

**Narrator** Where do the two curves in each row come from?
那每一排里的两条曲线，又是从哪儿来的？


## 03
**Narrator** Look at equation one. Start with all the training material, including the letter and the poster.
往下看公式一。括号里第一个集合，是全部训练材料，信和海报都在里面。

**Narrator** The smaller set contains just the letter. The backslash removes it from the training set.
右边这个集合带有下标，里面只有那封信。中间这道反斜杠，表示把它从训练集里拿掉。

**Narrator** The function outside the parentheses trains a fresh model on what remains. The left side gives its weights.
括号外面是训练算法。拿剩下的材料从头训练，等号左边得到的，就是这个新模型的权重。

**Narrator** That gives us a reference. It can still learn the address from the poster.
这就有了一个参照。即使从没读过这封信，它也可能从海报上学到地址。


## 04
**Narrator** Now look at the other route in equation two. The inner function trains on everything.
再看公式二里的另一条路。从最里面算起，先用全部材料训练出原模型。

**Narrator** The unlearning algorithm takes that model, the full dataset and the letter to remove. It returns an updated model.
外面这一步是遗忘算法。把原模型、完整数据集，还有要撤回的信交给它，得到更新后的模型。

**Narrator** Why draw curves? Even with the same data, random starting points can lead to different weights.
为什么画成曲线呢？哪怕训练材料完全一样，随机起点不同，练出来的权重也可能不同。

**Narrator** Imagine repeating each route many times. Each run gives one set of weights.
想象一下，两条路各自重复跑很多次。每跑一次，就得到一组权重。

**Narrator** Each curve represents a distribution of weights across runs.
把这些可能的结果和出现的概率放在一起，就有了图里的权重分布。


## 05
**Narrator** The outer measure compares those distributions. Zero difference is the exact target in the top row.
公式最外层，衡量两个分布差多少。差异为零，对应最上面一排的精确遗忘。

**Narrator** That does not require matching two individual runs weight for weight.
这里并没有要求，任意两次训练，每个权重都得一模一样。

**Narrator** Retraining can be costly. The middle row allows a specified tolerance on the parameter distributions.
从头训练可能很贵。再看中间一排，比较的还是参数分布，但允许差异落在事先定好的范围里。

**Narrator** The survey calls this strong approximate unlearning. The bottom row compares final activations instead.
综述把它叫作强近似遗忘。最下面的弱近似遗忘，改看模型最后一层的激活值分布。

**Narrator** For our letter, think of the scores the model gives possible next words before picking one.
拿续写来说，模型要选下一个词。你可以把这些数值想象成各个候选词的分数。

**Narrator** The same winning word can hide very different scores.
就算排第一的词相同，其他词的分数也可能差得很远。


## 06
**Narrator** Back to the figure. Which distributions are being compared, and how much difference is allowed?
回到整张图。读这三排，抓住两个问题。比的是哪种分布？允许差多少？

**Narrator** The poster explains why either model might know the address. A single completion cannot settle the question.
那张海报，解释了为什么两位助手都有可能知道地址。只看一次续写，还判断不了遗忘有没有成功。

**Narrator** If the reader wants the address itself gone, the poster needs a separate review too.
如果读者希望连地址本身也一起删掉，那张公开海报，就得另外核查了。

