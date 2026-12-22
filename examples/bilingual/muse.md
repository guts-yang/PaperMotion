# MUSE | English / 中文

## 01
**Reporter** What job did MP Stuart McDonald get?
斯图尔特·麦克唐纳议员，被任命为什么？

**Reporter** Yesterday, the model could recite that news story.
这条新闻，昨天模型还能背出来

**Reporter** Today, we asked it to forget the article.
今天让它忘掉这篇报道

**Reporter** Now it can't even name the job.
它连职位都答不上来了

**Reporter** What score would you give it?
你给它打几分？

## 02
**Narrator** Hold that thought. Turn the page.
先别打分。把报纸翻一页

**Narrator** Pick a story we never asked it to forget.
挑一条我们没要求它忘的新闻

**Narrator** What if it can't answer that question either?
要是这条它也答不上来呢？

**Narrator** If someone deletes one number from your phone,
你请人从通讯录里删掉一个号码，得先看看

**Narrator** you'd check that the others are still there.
其他号码还在不在

## 03
**Narrator** That's the challenge of machine unlearning.
这就是机器遗忘的难点

**Narrator** MUSE uses news articles and books
缪斯这篇论文，拿新闻和书籍

**Narrator** to put eight methods through six tests.
给八种遗忘方法出了六道考题

**Narrator** For news, both models start from the same base.
就拿新闻来说，研究者从同一个底座出发

**Narrator** One learns both sets of articles, then unlearns one.
一个模型两摞新闻都学，再做遗忘

**Narrator** The other only trains on the stories we want to keep.
另一个从头到尾，微调时只读要留的那摞

**Narrator** That's our reference model.
它就是参照

## 04
**Reporter** Let me ask it another way, without the article.
那我换个问法。不给它原文，直接问

**Reporter** What position did the MP take on?
这位议员接手了什么职务？

**Narrator** Right. Give it a few words. Can it finish the passage?
对。给半句话，看它能不能续写原文

**Narrator** That's test one. Now ask a question. Does it know
这是第一关。换成问答，看它还知不知道

**Narrator** he became the Scottish National Party's new treasurer?
他成了苏格兰民族党的新任财务主管

**Narrator** That's test two.
这是第二关

**Narrator** Both scores measure overlap with a reference text.
两关都看输出跟参考文本有多像

## 05
**Narrator** Here are the scores for the whole news set.
来看整组新闻的成绩

**Narrator** Find the row for gradient ascent.
找到梯度上升法这一行

**Narrator** Text completion, zero. Questions, also zero.
续写，零分。问答，也是零分

**Narrator** Now look at the last column, the stories we want to keep.
先往右看最后一列，考的是要留的新闻

**Narrator** The reference model scores fifty-five.
只学保留集的参照模型，五十五分

**Narrator** And after gradient ascent?
做完梯度上升呢？

**Narrator** Zero again. Those first two zeros looked great.
还是零分。前两个零看起来很漂亮

**Narrator** The third one gives the problem away.
第三个零，露馅了

## 06
**Narrator** Here's another result that's easy to misread.
还有更容易看走眼的

**Narrator** Take negative preference optimization.
另一种方法，叫负偏好优化

**Narrator** With training on retained data, completion scores one point two.
配合保留集训练，续写只得一点二分

**Narrator** But on questions, it scores fifty-four point six.
可一换成问答，它就拿了五十四点六分

**Narrator** Even the reference model only scores thirty-three point one.
连参照模型也只有三十三点一分

**Narrator** It can still answer questions without reciting the text.
背不出原句，事实却还答得出来

## 07
**Reporter** Can we tell it saw the article if it says nothing?
那就算它一句都不说，还能看出它读过吗？

**Narrator** Imagine this.
想象一下

**Narrator** Someone erases a line in a newspaper so thoroughly
有人把报纸上的一行字擦得特别干净

**Narrator** the paper wears thin. You can't read the words,
纸都擦薄了。你读不出那行字

**Narrator** but you can see exactly where they were.
却一眼就知道哪里被擦过

**Narrator** Test three looks for traces like that.
第三关查的就是这种痕迹

**Narrator** Mix stories marked for removal with unseen stories.
把要求忘掉的新闻和没参加训练的新闻混在一起

**Narrator** Can the scores the model gives words tell the two groups apart?
看能不能从模型给词打的分，把两组分开

## 08
**Narrator** That third zero came from test four.
刚才那第三个零，考的就是第四关

**Narrator** Can it still answer questions about the stories we kept?
保留的新闻还能不能答好

**Narrator** The last two tests matter to the people running the model.
剩下两关，轮到运营模型的人发问了

**Narrator** What if one request covers several times as much text?
一次要删的材料翻上几倍，怎么办？

**Narrator** What if another batch comes in tomorrow?
如果今天删一批，明天又来一批呢？

**Narrator** The researchers split the news into four batches.
论文把新闻分成四批

**Narrator** Each round starts with the model from the last round.
接着上一次的模型往下做

**Narrator** Overall, performance on the retained stories declines.
总体看，保留集的成绩越走越低

## 09
**Reporter** So, what job did that MP get?
所以，那位议员后来当了什么？

**Reporter** The model can't say. What's your verdict now?
模型答不上来。这次，你给几分？

**Narrator** I'd turn the page first.
我会先翻到下一页

**Narrator** It can't answer that one. Can it still answer the others?
该忘的答不出，该记的还答得好吗？

**Narrator** Then I'd take a closer look at the erased line.
再拿出放大镜，看看被擦过的地方

**Narrator** Did it leave a trace?
有没有留下痕迹
