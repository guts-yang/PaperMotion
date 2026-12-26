# ADU | 忘掉出生地，为什么还能记得伦敦？

## 01
**Narrator** Can a model forget someone's birthplace without forgetting the UK capital?
她出生在伦敦。怎样让模型忘掉她的出生地，又能答对英国的首都？

**Narrator** Suppressing London everywhere risks breaking both answers.
难就难在，两道题的答案都是伦敦。直接压低这个词的概率，可能连常识题也答错。

**Narrator** ADU targets the link that retrieves the answer in context.
作者换了个思路。保留伦敦这个词，削弱模型顺着人名找回出生地的那条联系。

## 02
**Narrator** Figure 3 follows retrieval from a cue to an earlier name.
看图三，沿着箭头找两处位置。一个是模型准备填地名的地方，另一个是前面出现的人名。

**Narrator** After “was born in”, we expect a place.
读到“出生在”，下一步该填地名了。

**Narrator** A sudden change and a long lookback signal a possible retrieval point.
如果局部注意力头回看的距离突然变化，而且足够远，这个位置就成了候选。

**Narrator** Later positions keep looking back at the name.
再看全局注意力头。后面的词反复回看人名。要是这个名字也在敏感范围内，就把它标成锚点。

**Narrator** Fix the selected edges and train their attention weights.
把两处连起来，就有了候选路径。原模型选好位置，训练时调整连接强度，选好的位置不动。

## 03
**Narrator** Each edge specifies a layer, a head, a query and an anchor.
看公式九。一条路径由层号、注意力头、查询位置和锚点位置确定。

**Narrator** Divide the sum by the number of paths, using one if the set is empty.
对一条样本，把选中路径的注意力权重相加，再除以路径数。没有路径时分母取一，结果是零。

**Narrator** In this example, 0.6 and 0.2 average to 0.4.
看这两根柱子。假设权重是零点六和零点二，平均零点四。

**Narrator** Lowering the first weight to 0.2 brings the mean to 0.2.
把第一根降到零点二，平均就降到了零点二。

**Narrator** Less attention may weaken the retrieval cue.
这意味着模型回看人名的力度变小了，靠这条线索接出地名就可能更难。

**Narrator** Average across forget samples to get the forget loss.
再对遗忘集取平均，就是遗忘损失。

**Narrator** Equation 10 adds two safeguards.
但只管把柱子压低，模型还会不会正常说话？公式十加了两项保护，一项练习保留集上的预测，另一项保护局部注意力。

**Narrator** At alpha 0.3, the coefficients are 0.3 and 0.7.
阿尔法控制两边的分量。取零点三时，遗忘损失乘零点三，两项保护的和乘零点七。

**Narrator** The model can favor retrieval suppression or preservation.
阿尔法越大，训练越偏向削弱目标路径，保护项的相对分量也越小。

**Narrator** In Figure 3, only attention projection adapters are trained.
回到图三，作者冻结主干，只训练注意力投影上的适配器。

## 04
**Narrator** Does the path matter? The authors tested it on WMDP.
这条路真有用吗？作者在危险知识选择题上做了对照。

**Narrator** Restore selected links or the same number of random links.
把原模型的信号换回来，一组换选中的连接，另一组随机换同样多条。

**Narrator** Higher accuracy means better retrieval. ADU started at 27.65%.
正确率越高，说明答案越容易找回。起点是百分之二十七点六五。

**Narrator** Random links reached 28.82%, selected links 47.23%.
随机换回只到百分之二十八点八二，换回选中的却到了百分之四十七点二三。

**Narrator** The chosen links mattered more than equally many random links.
同样的数量，效果却差这么多，说明选中的路径确实承担了部分检索工作。

## 05
**Narrator** We want to weaken the birthplace clue while keeping the capital answer.
回到伦敦。我们想让模型少靠人名猜出出生地，同时还能答对首都。这就是为什么要动那条联系。

**Narrator** Restoring selected links recovered nearly twenty percentage points.
换回选中信号，正确率回升了将近二十个百分点。这是那条路有用的证据。

**Narrator** It does not prove that every route is gone.
但一条路变弱，不代表其他路也消失了。

**Narrator** Would a different cue recover the same answer?
下次把人名换成她的职业和经历，模型还能猜出出生地吗？
