# IGD | 明明答错了，为什么还能把答案捞回来？

## 01
**Narrator** A model refuses to say who taught Transfiguration. Does that mean the answer is gone?
麦格教授教什么课？模型答成了“历史”，标准答案却是“变形术”。它看起来忘了。可这真代表答案被抹掉了吗？

**Narrator** Earlier work showed that relearning can recover forgotten facts, but how target evidence moves across layers remained unclear.
少量重学能把遗忘内容带回来。但证据在层间怎样变化，能不能在推理时直接用？

**Narrator** This paper finds that unlearning often suppresses the answer at the very last step, instead of erasing it earlier.
这篇论文发现，很多遗忘并不是把证据提前删掉，而是在最后一步把它压了下去。

## 02
**Narrator** Figure 2 tracks the ground-truth answer token and the predicted token across layers.
看图二。作者用 logit lens 追踪两类词：正确答案的首词，和模型最后实际预测的首词。

**Narrator** In 102 successfully unlearned samples, the correct token still reaches 54.9% Top-10 at the final layer.
在 102 个成功遗忘的样本里，正确答案在最后一层仍拿到百分之五十四点九的 Top-10 命中率。

**Narrator** Before the final layer, its Top-1 hit rate rises from 7.8% to 28.4%, then drops at decoding.
把最后一层之前的五层单独拿出来看，正确答案的 Top-1 命中率从百分之七点八升到百分之二十八点四，到最终输出又被压低。

**Narrator** This is the late-layer rise-and-fall trajectory: evidence builds late, then gets suppressed at the final step.
这就是后层的先升后降。证据在靠后的中间层变强，却在最终解码时被削弱。

## 03
**Narrator** Equation 3 contrasts a guide layer with a later suppress layer.
看公式三。IGD-base 选一个靠近峰值的引导层，再选一个更靠后的抑制层，取两者的分数差。

**Narrator** Delta t equals the guide-layer score minus the suppress-layer score.
第 t 步的差值 Δt，就是引导层分数减去抑制层分数。它记录的是从引导层到抑制层被压掉的 token 偏好。

**Narrator** The corrected final score is the final-layer score plus lambda times this difference.
修正后的最终分数，等于原最终层分数加上 λ 乘以这个差值。λ 控制补回多少证据。

**Narrator** In our teaching example, the correct word loses 0.4 in log-probability.
做个教学假设：正确词在两层之间掉了零点四，λ 取零点四，只补回零点一六；若假设掉一分、λ 取一，差值刚好抵消。

**Narrator** Lambda controls the recovered cross-layer signal and is not an accuracy score.
这里的 λ 是补回强度，不是准确率。真实设置里 Harry Potter 用第三十一层和第三十二层，λ 取零点四。

**Narrator** The next token is then chosen greedily from the corrected scores, without updating any parameter.
接着从修正后的分数里贪心选下一个词，全程不更新模型参数。普通请求仍走原来的解码器。

## 04
**Narrator** When facts share a concept, intermediate layers first recall a shared anchor.
如果遗忘内容围绕同一个概念，中间层还会先召回共享语义锚点，再展开到具体答案。

**Narrator** Around layers 21 to 24, overlap rises and dispersion entropy falls.
图三显示，第二十一到二十四层附近，候选词重叠上升、离散熵下降。

**Narrator** At layer 21, Harry appears in about 77% of the candidate sets.
第二十一层，“哈利”出现在约百分之七十七样本的候选里。

**Narrator** Equation 5 injects a concept direction into the hidden state at selected intermediate layers.
看公式五。IGD-CI 在选定中间层的隐藏状态上，加上 α 乘以概念方向 v_C，α 控制注入强度。

**Narrator** IGD-CI injects a concept direction before this convergence, using only coarse anchor tokens.
它只借助 Harry、Potter、Hogwarts 这类粗锚词，经 SVD 取主方向，在收敛前的中间层注入概念信号。

**Narrator** Together, IGD reuses pre-suppression evidence and optionally strengthens the concept signal.
于是 IGD 先用层间差分补回被压低的证据，必要时再加强目标概念方向，两步都不改权重。

## 05
**Narrator** Does this recover answers across different unlearning methods?
这条路真能把答案找回来吗？作者先测了 Harry Potter 的五种遗忘方法。

**Narrator** Compared with vanilla, IGD-base improves every method by 10.91 to 13.64 percentage points.
相对于默认解码，IGD-base 在五种方法上都提升十点九一到十三点六四个百分点。

**Narrator** IGD-CI adds a further 8.18 to 27.27 points, lifting SimNPO from 53.64% to 80.91%.
IGD-CI 又多补八点一八到二十七点二七个百分点，把 SimNPO 从百分之五十三点六四推到百分之八十点九一。

**Narrator** On TOFU, the same layer-wise signal improves sparse fact recovery.
在 TOFU 上，同类层间信号改善了稀疏事实的恢复。

**Narrator** On WMDP, UNDIAL under Leak@64 rises from 38.5% to 82.0%.
在 WMDP 上，UNDIAL 在 Leak@64 下从百分之三十八点五升到百分之八十二。

**Narrator** These results show that layer-wise inference-time recovery is a practical attack surface.
这些结果说明，层间推理时恢复是一条现实的攻击面，而不只是理论上的可逆性。

## 06
**Narrator** We asked whether a wrong answer proves deletion. It does not.
回到开场的问题：答错不等于已经删除，最后一步压下去的证据仍可能被重新读出。

**Narrator** The clearest result is SimNPO on Harry Potter.
最有力的数字是哈利波特上的 SimNPO。

**Narrator** Recovery rises from 40.00% to 80.91% with IGD-CI.
从默认解码的百分之四十升到 IGD-CI 的百分之八十点九一。

**Narrator** But this attack needs internal scores or hidden states, not just a black-box API.
但边界也很清楚：它需要中间层分数或隐藏状态，不是只看输入输出接口的黑盒攻击；λ 过大也会损害生成质量。

**Narrator** What should a stronger unlearning objective protect, beyond the final answer?
如果只盯最终输出远远不够，下一期可以追问：更强的遗忘目标，究竟该约束哪几层的哪些证据？
