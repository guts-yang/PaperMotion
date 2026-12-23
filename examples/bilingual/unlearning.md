# Unlearning Isn’t Deletion | 模型答不出来，知识就删掉了吗？

## 01
**Reporter** This model scored 78.9% on a test.
同一份测试，模型原来的准确率是百分之七十八点九

**Reporter** After unlearning, it scored zero.
做完机器遗忘，准确率变成了零

**Reporter** If it can't answer, is the knowledge gone?
模型答不出来，知识就删掉了吗？

**Narrator** Before you decide, what if we let it study again?
先别急着下结论。要是让它再学一会儿呢？

## 02
**Narrator** Figure one shows two ways this can play out.
论文的图一，画出了两种结局

**Narrator** Red tracks the data we want the model to forget.
红色虚线，是希望模型忘掉的那批数据上的准确率

**Narrator** Blue tracks the data it should retain.
蓝色实线，对应的是要保留的数据

**Narrator** In the top row, requests come in one after another.
先看上排。遗忘请求一个接一个地来

**Narrator** Both scores hit bottom. Even useful skills take a hit.
两条线一起跌到底，连该保留的能力也受了影响

**Narrator** Then a short round of fine-tuning brings both back up.
可一做短暂的微调，两条线又都升了上来

## 03
**Narrator** Follow the arrows across the three squares.
顺着箭头，看旁边三个方块

**Narrator** They show the model before unlearning, after it, and after relearning.
从左到右，依次是原模型、遗忘后、再学习后

**Narrator** The bright patch in the middle barely changes.
上排中间那块亮斑，几乎没变

**Reporter** What about the bottom row? Both scores crash there too.
可下排这两条线，不也跌到底了吗？

**Narrator** Right. But this time, the pattern breaks up and stays that way.
对。可这回，亮斑散了，再学也没聚回来

**Narrator** Both scores stay low under this recovery test.
在这次恢复测试里，两项准确率都还很低

## 04
**Reporter** What do those bright patches actually tell us?
这几块亮斑，到底代表什么？

**Narrator** They're illustrations. The team used four measurements.
方块是示意图。研究者用了四种测量方法

**Narrator** They fed the same samples to each version of the model.
把同一批样本，分别交给这三个版本的模型

**Narrator** Think of each layer's responses as a cloud of points.
把每一层的反应，想象成一片点云

**Narrator** PCA similarity asks if its main direction has turned.
主成分相似度，看点云的主要方向转了多少

**Narrator** PCA shift tracks how far its center moved in the projection.
主成分偏移，看投影后点云的中心挪了多远

**Narrator** CKA checks whether relationships among samples still look alike.
再用 CKA 看样本之间的相似关系还像不像原来

**Narrator** Fisher information measures how sensitive the loss is to parameter changes.
费舍尔信息，衡量损失对参数变化有多敏感

## 05
**Narrator** Zoom back out. The same crash can hide very different changes.
回到全图。同样是分数触底，内部变化可能很不一样

**Narrator** The authors also average the distances across layers.
作者还把各层点云中心移动的距离，取了个平均值

**Narrator** A smaller mean PCA distance means a closer projection.
平均主成分距离越小，投影就越接近原模型

**Narrator** A small change can flip which answer comes first.
有时只要一点变化，排在第一的答案就换了

**Narrator** A correct answer suddenly counts as wrong.
原本答对的一题，就这么丢了分

## 06
**Reporter** So how much studying did that zero-score model need?
那开头考零分的模型，得补多少课？

**Narrator** Let's look at Yi-6B in Table twelve.
看表十二，实验用的是六十亿参数的 Yi 模型

**Narrator** It went through a hundred unlearning requests using gradient ascent.
研究者用梯度上升，连续处理了一百次遗忘请求

**Narrator** Now take just a tenth of the data it was asked to forget.
现在，只拿出原来要求它忘掉的那批数据的十分之一

**Narrator** Fine-tune on that, then check forget-set accuracy.
用这一小份做微调，再测遗忘集上的准确率

**Narrator** Accuracy jumps from zero to 67.28%.
准确率从零，回到了百分之六十七点二八

**Narrator** The mean distance drops from 31.66 to 8.49.
平均距离也从三十一点六六，降到了八点四九

## 07
**Reporter** But you just showed it some of the material again.
等等，这不是把一部分原材料又教给它了吗？

**Narrator** Exactly. That result alone can't tell us what stayed.
没错。光看这一组，分不清原来还记得多少

**Narrator** So they started again from the same unlearned model.
所以，研究者从同一个遗忘后的模型重新出发

**Narrator** With as much retained data, accuracy was just 0.05%.
换成等量的保留数据，准确率只有百分之零点零五

**Narrator** With unrelated data, it was just 0.02%.
换成等量的无关数据，只有百分之零点零二

**Narrator** But give it as much unrelated data as the entire forget set,
可要是把无关数据加到和整个遗忘集一样多

**Narrator** and accuracy climbs to 65.66%.
准确率又能回到百分之六十五点六六

## 08
**Reporter** Then should we push harder until nothing comes back?
那把遗忘的力度加大，直到学不回来，行不行？

**Narrator** What if it loses the skills you wanted to keep, too?
要是连该保留的能力也一起丢了呢？

**Narrator** The authors use two questions to define four outcomes.
作者用两个问题，把结果分成四类

**Narrator** Can the target performance recover? Did other skills suffer?
目标表现能不能恢复？其他能力有没有受损？

**Narrator** Ideally, only the target stays down.
最理想的，是只有目标那一项一直低

**Narrator** One method changed selected parameters and came close in a limited test.
有种方法专门挑出一部分参数来改，在受限测试里接近了这个目标

**Narrator** But even there, performance on retained data took a hit.
可就连这一组，保留集的成绩也打了折扣

## 09
**Reporter** So what does that zero actually prove?
所以，开头那个零，到底能证明什么？

**Narrator** It tells us how the model did on that test, at that moment.
它只告诉我们，模型当时在这份测试上得了几分

**Narrator** Check what survived, what training brings back,
还得看该保留的能力还在不在，用什么数据能学回来

**Narrator** and how much changed inside the model.
再看模型内部究竟变了多少

**Narrator** Even a failed recovery test can't prove permanent deletion.
就算这次没学回来，也不能证明知识已经永久删除
