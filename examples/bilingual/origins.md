# Machine Unlearning | 机器遗忘从哪开始？

## 01
**Reporter** I gave a film one star by mistake, then deleted the rating.
昨天我手滑，给一部电影打了一星，马上又把评分删了。

**Reporter** Why does the app still think I dislike that kind of movie?
可今天打开软件，它怎么还觉得我不喜欢这类电影？

**Narrator** The row may be gone while its influence lives on in the recommender.
因为表里少了一行，推荐系统里却可能还留着这一分的影响。

**Narrator** That gap takes us back to the origins of machine unlearning.
这个落差，正好能带我们回到机器遗忘的起点。


## 02
**Reporter** Who first called it machine unlearning?
机器遗忘这个名字，是谁先提出来的？

**Narrator** A survey by Li and colleagues points to reference eleven.
顺着李等人的综述往回找。看公开稿第十二页，这里指向了第十一号参考文献。

**Narrator** In 2015, Cao and Yang named the problem at IEEE Security and Privacy.
二零一五年，曹和杨两位研究者在一场安全与隐私会议上，明确提出了机器遗忘这个概念。

**Narrator** Their question was how to undo a record's effect without starting over.
他们问的是，能不能把一条记录的影响撤回来，又不用把整个模型从头训练一遍？

**Narrator** Let's follow one movie rating through their first figure.
看看原论文的图一，跟着刚才那条电影评分走一遍。


## 03
**Reporter** On the left, each dot is a training example, like my one-star rating.
左边，上面每个圆点都是一条训练样本。比如我的一星评分。

**Narrator** The examples feed the learning algorithm, which produces a model.
这些样本直接送进学习算法，下面得到模型。

**Reporter** How would we know what the model should look like after deletion?
删完以后，怎么知道模型应该变成什么样？

**Narrator** A useful reference is to train again on just the remaining ratings.
一个直观的对照，是只用剩下的评分，重新训练一次。

**Narrator** On the right, the authors add a layer of sums.
再看右边。作者在样本和学习算法之间，加了一层求和统计量。

**Narrator** The dashed arrows transform each example before adding its contribution.
沿虚线走，每条样本先做变换，再把它贡献的那一份加进去。

**Narrator** One sum could track points, another could count ratings.
举个例子，一路加的是分数，另一路每次加一，记下评分次数。

**Narrator** The learner now uses those saved sums to build the model.
这些总数会保存下来。学习算法用它们算出模型。

**Narrator** To forget a rating, subtract its contributions and update the model.
回看整张图。撤回一条评分，就从相关的和里扣掉它的贡献，再更新模型。


## 04
**Reporter** What exactly do we subtract?
那具体要减掉什么？

**Narrator** Look at line two of Algorithm Two for the LensKit recommender.
看原文第十页，推荐系统的算法二。我们把第二行单独放大。

**Narrator** The index u identifies the user. The index t identifies the film.
下标 U 指的是哪位用户，下标 T 指的是哪部电影。

**Narrator** The rating to remove is r with those two indices.
带这两个下标的 R，就是你要撤回的那次评分。

**Narrator** Mu on the right is your old average. Count is how many ratings you gave.
箭头右边第一个符号，表示你原来的平均分。后面的计数，是你打过几次分。

**Narrator** Multiply them to recover the old total, then subtract that rating.
两者相乘，还原出原来的总分。再减掉要撤回的那次评分，这就是分子。

**Reporter** Why subtract one in the denominator too?
分母为什么还要减一？

**Narrator** One fewer rating remains. Divide to get your new average on the left.
因为评分也少了一次。用剩下的总分除以剩下的次数，就得到了箭头左边的新平均分。


## 05
**Reporter** Suppose I gave three films five, three and one star.
假设我给三部电影分别打了五分、三分和一分。

**Narrator** Your old average is three. Three times three gives nine points.
原来平均三分。三乘三，还原出九分。

**Narrator** Take away one point and one rating. Eight divided by two is four.
撤回一分，总分剩八分，次数剩两次。八除以二，新平均分是四分。

**Narrator** Check by starting over with just five and three. Same answer.
拿剩下的五分和三分从头算一遍，平均也是四分。

**Reporter** So are we done?
那这就忘干净了？

**Narrator** Not yet. That five was two above your average. Now it is only one above.
还没。原来的五分，比你的平均分高两分。现在，它只高一分了。

**Narrator** LensKit also updates related sums and recomputes item similarities.
所以这套推荐算法还得更新相关的统计量，重新计算受影响的电影相似度。


## 06
**Reporter** Did the recommendations match retraining in the actual experiment?
真正做实验时，推荐结果跟重新训练一样吗？

**Narrator** On each of three MovieLens subsets, they removed a random rating ten times.
研究者用了三组电影评分数据，每组重复十次实验，每次随机选一条评分撤回。

**Narrator** Recommendations matched. Similarities differed by less than one millionth.
这些实验里的推荐结果一致。相似度的最大差异，小于百万分之一。

**Reporter** How much time did that save?
那到底省了多少时间？

**Narrator** In Table Two, retraining on ten million ratings took four minutes and 56 seconds.
看表二最右边。一千万条评分那组，重新训练用了四分五十六秒。

**Narrator** Unlearning took 45 seconds. The paper reports a 6.57-fold speedup.
遗忘用了四十五秒。表里报告的加速比，是六点五七倍。

**Narrator** That figure applies to this recommender and this particular experiment.
这个倍数，只对应这套推荐系统里的这组实验。


## 07
**Reporter** What if I want all my ratings removed?
那如果我想撤回自己打过的所有评分呢？

**Narrator** In a central database, one user may have many records to trace.
回到综述。评分集中存放时，删一个用户，就要追踪他名下的多条记录。

**Narrator** In federated learning, a device may have contributed to many rounds.
换成联邦学习，一台设备可能参加过很多轮训练。

**Narrator** FedEraser uses past updates and asks remaining clients to help recalibrate.
比如综述介绍的联邦遗忘方法，会用到历史更新，还得请留下的客户端参与校准。

**Reporter** Does the same subtraction work for a large language model?
那大语言模型也能这样直接做减法吗？

**Narrator** Only if we can identify and update the sums the learner depends on.
要用原论文这招，得先找出学习算法依赖的那组和，还得能正确地更新它们。

**Narrator** We cannot simply subtract a sentence from a neural network's weights.
不能拿着一句话，直接从神经网络的权重里减掉它。

**Narrator** The key question is where that one star still affects the system.
回到那颗星。真正要追问的是，这一分，还影响着系统里的哪些计算？

