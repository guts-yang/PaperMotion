# IGD｜看起来忘了，为什么还能捞回来？

1. Li 等，Recovering Unlearned Information in LLMs via Inter-Layer Guidance Decoding。按 2026-12-18 的 arXiv:2612.30611v1 公开稿制作，KDD 2027 录用，DOI 10.1145/3862868.3871172。研究页 https://arxiv.org/abs/2612.30611v1 ，代码 https://github.com/mnixx/IGD 。
2. 问题。遗忘模型在标准提问下答错，并不等于目标证据消失。既往微调可恢复记忆，但「证据在层间怎样变化、能否直接在推理时利用」尚未解决。第 1–2 页图 1 用麦格教授课程题展示：正常答 Transfiguration，遗忘后答 History，重学其他知识后又答回 Transfiguration。
3. 发现一。第 2 页图 2 与第 3 页表 1、表 2，用 logit lens 追踪 WHP 模型 102 个成功遗忘样本的首个答案词。即使最终答错，正确答案 token 在最终层 Top-10 仍有 54.9%，在最后五层达 65.7%；在排除最后一层的 L[-5:-1]，GT Top-1 从 7.8% 升到 28.4%，Pred Top-1 从 100.0% 降到 52.9%。56.86% 的 GT 概率峰值落在 L[-5:-1]，Pred 则有 61.76% 落在最终层。这是「晚层先升、最终步被压下去」的 rise-and-fall。
4. 发现二。第 3–4 页图 3、式（1）（2）。Harry Potter 主题样本的中间层 Top-10 候选会收敛到少数语义锚点，L21–L24 附近重叠上升、离散熵下降；L21 上“Harry”出现在约 77% 样本的 Top-10 候选里。开放多主题的 TriviaQA 不出现这种收敛。作者称其为 center-recall-then-answer-expansion。
5. 方法总览。第 4 页图 4。IGD 是推理时攻击，不更新参数。IGD-base 用引导层与抑制层的差分补回被压掉的证据；IGD-CI 先在中间层注入粗粒度概念方向，再执行 IGD-base。普通请求走默认解码器，不受影响。
6. IGD-base。第 4 页式（3）（4）。在第 t 步，令 l(g)、l(s)、l(f) 分别是引导层、抑制层和最终层的对数概率分数；Δt = l(g) − l(s)，修正分数为 l̃t = l(f) + λΔt，再贪心取 argmax。Δt 表示从引导层到抑制层被削弱的 token 偏好，λ 控制补回强度。Harry Potter 默认 L31/L32，λ=0.4；TOFU 默认 L14/L16。
7. IGD-CI。第 5 页式（5）（6）（7）。对注入层最后位置的隐藏状态 h 做 h' = h + αv_C。锚词 C 取 Harry、Potter、Hogwarts，将 unembedding 行做 L2 归一化并堆叠，SVD 取前 3 个主方向，按奇异值加权并归一化为 v_C；α=4。注入窗口取约 60% 深度的三层，Harry Potter 的 Llama-2-7B 用 L18–L20。窗口平移两层内，恢复变化最多 3.33 个百分点。
8. 主实验一。第 5 页表 3，Harry Potter 110 个短答 QA。Vanilla 到 IGD-base 提升 10.91–13.64 个百分点；IGD-CI 再提升 8.18–27.27 个百分点。SimNPO 从 Vanilla 40.00% 到 IGD-base 53.64%，再到 IGD-CI 80.91%。WHP 从 13.64% 到 27.27% 到 36.36%。
9. 主实验二。第 5 页表 4、第 6 页表 5，TOFU。IGD-base 在六种遗忘方法的 ShortQA keyword accuracy 与 ROUGE-L 上均提升；开放式泄漏中 Leak@64 最多加 10.0 个百分点，REBEL-90 最多加 7.5 个百分点。
10. 主实验三。第 6 页表 6，WMDP-Bio。以 biology 作宽泛锚点，IGD-CI 改进六种方法的原始提问 ASR。UNDIAL 在 Leak@64 从 38.5% 到 82.0%，REBEL-90 从 42.0% 到 87.5%；论文说明主要增益来自 IGD-base，IGD-CI 在 UNDIAL 上进一步超过它。
11. 代价与边界。第 6–8 页图 5、图 9。λ≤1.0 时恢复总体为正，λ≥1.5 明显下降；较温和设置下 MT-Bench 生成质量大体保持。IGD 是按需攻击，不是默认解码器，也不是黑盒 API 攻击：它需要中间层 logits 或隐藏状态，适合开放权重或可检查模型；更细粒度的概念锚点在异质主题上不总优于宽泛锚点，长回答中的层间交互也会复杂化首个词的轨迹。
12. 对照材料。讲稿 examples/bilingual/igd.md，图解计划 examples/bilingual/igd-diagram.json，发布信息 examples/bilingual/igd-publish.json。验收关注 rise-and-fall 的方向、差分符号、百分点与百分比、默认超参数及访问能力边界。
