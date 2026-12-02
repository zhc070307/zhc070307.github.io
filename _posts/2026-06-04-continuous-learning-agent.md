---
layout: post
title: "从外部记忆到快慢学习：持续学习个人 Agent 的架构设想"
date: 2026-06-04 12:00:00 +0800
hidden: true
lang: zh-CN
topic: 智能体记忆
subject: "Reading Notes · 智能体与持续学习"
other_lang: en
translation: /2026/06/04/continuous-learning-agent-en.html
translation_label: English version
deck: >-
  结合外部技能记忆（XSkill）、持续记忆巩固退化（Faulty Memory）与快慢权重后训练（FST）三篇论文，并放回互补学习系统与快权重的前人谱系，整理一个面向个人 Agent 的分层快慢学习设想与开放问题。
---

<details class="toc">
  <summary>目录</summary>
  <ul>
    <li><a href="#sec-background">1. 问题背景与前人谱系</a></li>
    <li><a href="#sec-papers">2. 三篇近期论文给出的关键约束</a>
      <ul>
        <li><a href="#sec-xskill">2.1 XSkill：程序性经验与技能库</a></li>
        <li><a href="#sec-faulty">2.2 Faulty Memory：持续摘要带来的记忆侵蚀</a></li>
        <li><a href="#sec-fst">2.3 FST：上下文快权重与参数慢权重协同优化</a></li>
      </ul>
    </li>
    <li><a href="#sec-tension">3. 核心矛盾：记忆必须压缩，但 LLM 摘要会引入系统性误差</a></li>
    <li><a href="#sec-proposal">4. 概念设想：个人 Agent 的快慢双系统与云端—端侧协同</a></li>
    <li><a href="#sec-questions">5. 开放研究问题</a></li>
    <li><a href="#sec-refs">References</a></li>
  </ul>
</details>

长期使用的个人 AI Agent 需要跨任务积累用户偏好、项目上下文与工具使用经验，而不是每次会话都从零开始。这一需求牵涉神经科学与机器学习中一条由来已久的线索：互补学习系统理论（Complementary Learning Systems, CLS；[McClelland et al., 1995](#ref-1)）区分海马体的快速情景编码与新皮层的慢速结构化内化；神经网络中的快权重研究（[Hinton & Plaut, 1987](#ref-2)；[Ba et al., 2016](#ref-3)）则探索多时间尺度记忆机制。在 LLM Agent 方向，早期系统已尝试通过外部反思缓冲（Reflexion；[Shinn et al., 2023](#ref-4)）、可执行代码技能库（Voyager；[Wang et al., 2023](#ref-5)）与分层虚拟上下文管理（MemGPT；[Packer et al., 2023](#ref-6)）在冻结参数的前提下实现跨任务适应。

本文结合三篇 2026 年论文——[XSkill](#ref-7)（外部经验与技能积累）、[Faulty Memory](#ref-8)（流式记忆巩固退化）与 [Learning, Fast and Slow (FST)](#ref-9)（后训练快慢权重协同优化）——梳理非参数外部记忆的潜力与边界，并提出一个**未经实验验证的概念设想**：将个人 Agent 拆分为“外部运行框架（harness）快系统 + 端侧低频个性化慢系统 + 云端审计教师”三层协同结构，最后列出该设想面临的五项具体研究挑战。

<h2 id="sec-background">1. 问题背景与前人谱系</h2>

当前基于大语言模型的 Agent 在单次任务中已能读文档、写代码并调用工具，但默认处于无状态工作模式：任务结束后不会将有效工作流、报错恢复方式或用户偏好稳定沉淀下来。要让 Agent 在长期交互中持续适应，最直接的两条路径各有明确代价：

- **频繁更新模型参数**：难以审计与回滚，算力开销高，且容易引发灾难性遗忘与分布漂移。
- **仅维护外部上下文与记忆库（harness）**：可编辑、可追溯、更新成本低，但受限于上下文预算、检索精度以及摘要重写质量。

因此，真正的问题不是在“只改参数”与“只堆记忆”之间二选一，而是界定哪些信息适合快速存放在外部运行结构中，哪些长期稳定模式适合以低频、可验证的方式内化到参数中。

<h2 id="sec-papers">2. 三篇近期论文给出的关键约束</h2>

<h3 id="sec-xskill">2.1 XSkill：程序性经验与技能库</h3>

[Jiang et al. (2026)](#ref-7) 针对多模态工具 Agent 提出 XSkill：冻结基础模型参数，从历史执行轨迹中抽离两类不同粒度的程序性知识——动作级、情境敏感的**经验（experience）**（例如图像过暗先调亮度、目标过小先裁剪放大），以及任务级、结构化可复用的**技能（skill）**（完整的定位—裁剪—图像搜索—网页综合工作流）。

XSkill 有三处值得借鉴的系统设计：（1）**视觉锚定**，抽取经验时绑定图像观察而非仅看纯文本日志；（2）**检索后适配**，根据当前图像与问题改写旧经验，避免机械套用模板；（3）**执行与知识管理解耦**，由独立（可更强）的模型负责轨迹总结、知识合并与检索适配。它表明在不更新权重的情况下，外部程序性知识库可以显著稳定工具编排。

<h3 id="sec-faulty">2.2 Faulty Memory：持续摘要带来的记忆侵蚀</h3>

[Zhang et al. (2026)](#ref-8) 则对“由 LLM 持续把轨迹压缩成抽象记忆”提出了系统性反例。作者区分了两类记忆：**情景记忆（episodic memory）**保留原始任务、动作、反馈与结果，信息完整但难以无限累积；**抽象记忆（abstract memory）**经 LLM 总结成更短的规则或技能，却在每次重写时承受有损压缩风险。

该文的关键实验发现包括：

- 即使在 ARC-AGI 任务上向记忆系统输入模型原本就会做的题目的**真实正确解**，经过流式巩固重写后，记忆效用仍会随更新轮次退化，甚至低于无记忆基线。
- **更新方式决定退化速度**：流式分批更新与异质任务混编比离线全量按任务族汇总更容易触发记忆侵蚀——而真实部署中的个人 Agent 恰恰运行在异质流式环境中。
- 直接保留原始轨迹作为上下文示例，在多项对照中可与抽象记忆持平甚至更优。作者将失败归因于三类机制：**错误分组**（合并底层结构不同的任务）、**过度泛化**（删去适用前提）与**窄样本过拟合**（把局部偶然特征上升为普遍规则）。

这说明外部记忆系统不能只是自动覆写的抽象库，必须将原始情景保留为一等证据，并对抽象写入施加门控与回滚机制。

<h3 id="sec-fst">2.3 FST：上下文快权重与参数慢权重协同优化</h3>

[Tiwari et al. (2026)](#ref-9) 的研究对象是 LLM 连续后训练而非部署态 Agent 记忆，但它提供了直接可迁移的分工框架：将模型参数视为**慢权重**（通过 RL 更新，持久但高成本），将 prompt 与文本支架视为**快权重**（通过 GEPA 等提示优化方法快速更新），在连续任务流中协同演化。当一部分任务适应压力由上下文承担时，模型参数无需偏离基座过远，从而缓解遗忘并保持后续可塑性。

把这一思路从单段 prompt 推广到 Agent 系统，整个外围运行框架（harness：记忆库、技能库、工具策略、检索器、工作流与评估规则）都可以视作快学习通道。

<h2 id="sec-tension">3. 核心矛盾：记忆必须压缩，但 LLM 摘要会引入系统性误差</h2>

综合三篇论文，持续学习个人 Agent 面对一个结构性权衡：只留原始情景轨迹会受限于上下文长度、检索噪声与存储隐私；依赖当前 LLM 自动流式压缩成抽象规则，又会触发 [Zhang et al. (2026)](#ref-8) 报告的记忆侵蚀。单靠一层记忆难以同时满足高保真追溯、低成本复用与长期稳定性。

下表总结将记忆与适应拆分为三层后的职责边界（属于设计构想，尚待实证评估）：

| 层级 | 承载载体 | 更新频率 | 主要职责 | 主要风险 |
|---|---|---|---|---|
| 第一层：情景证据 | 原始轨迹与用户反馈日志 | 每次交互追加 | 保留可追溯证据与上下文示例 | 随时间膨胀、检索成本上升 |
| 第二层：门控抽象（快系统） | Agent harness（经验、技能、偏好、工作流） | 经证据阈值与验证门控后更新 | 低成本快速适应、显式可编辑与回滚 | 错误分组、过度泛化与过时积累 |
| 第三层：长期内化（慢系统） | 端侧小模型或本地个性化 adapter | 低频离线周期更新 | 固化反复验证的稳定风格、隐私路由与上下文组装 | 过拟合短期习惯、遗忘与审计困难 |

<h2 id="sec-proposal">4. 概念设想：个人 Agent 的快慢双系统与云端—端侧协同</h2>

基于上述文献约束，我设想一种面向个人 Agent 的三方协同架构（以下均为待验证的设计假设）：

1. **快系统（Agent harness）负责短期适应与证据治理**：保存原始情景记录、用户显式纠正与临时偏好；仅当同类模式反复出现、适用条件清晰且通过验证时，才将情景抽象为可编辑的经验或技能，并保留来源指针以支持删除和回滚。
2. **慢系统（端侧小模型 / 本地 adapter）负责低频个性化与隐私边界**：端侧小模型不必充当云端通用大模型的缩小替代品，而是聚焦于“本地个性化、隐私筛选与上下文压缩”——例如判断哪些本地信息不应外发云端、按用户习惯组织发送给云端的提示词，并在云端返回复杂推理结果后做本地风格适配。
3. **云端大模型充当复杂推理者与离线审计教师**：负责高难度推理任务，并在低频周期内审计经过脱敏或本地筛选的稳定模式，协助构造偏好样本、反例与小型验证集，用于端侧 adapter 的离线更新；只有在新版本通过验证集检验时才发布，否则直接回滚。

这一构想试图避开两个极端：一是无上限堆砌外部文本记忆直至侵蚀，二是频繁微调模型权重导致不可审计的漂移。但需要明确，从情景日志到端侧参数迁移的触发阈值、隐私脱敏损失以及云端生成训练数据的偏差放大，目前均缺乏端到端实证支持。

<h2 id="sec-questions">5. 开放研究问题</h2>

如果把上述设想落成可检验的研究议程，至少需要逐一回答五个问题：

1. **记忆治理策略**：如何设计面向流式异质任务的保留、过期与去重规则，定量压制 [Zhang et al. (2026)](#ref-8) 指出的错误分组与窄样本过拟合？
2. **抽象门控判据**：在什么统计或任务一致性条件下，系统应拒绝摘要而直接保留原始情景？
3. **快慢迁移边界**：哪些模式应永久留在显式可编辑的外部 harness 中，哪些长期稳定特征才值得迁移到端侧参数？
4. **隐私约束下的云端—端侧蒸馏**：在不向云端暴露原始敏感数据的前提下，云端教师如何参与审计与数据构造，且不引入合成数据退化？
5. **可审计的更新评估与回滚**：端侧 adapter 更新后，如何用足够小的个人验证集可靠区分“真正更符合用户长期偏好”与“对近期偶发反馈过拟合”？

<h2 id="sec-refs">References</h2>

1. <span id="ref-1"></span>McClelland, J. L., McNaughton, B. L., & O'Reilly, R. C. (1995). Why there are complementary learning systems in the hippocampus and neocortex: Insights from the successes and failures of connectionist models of learning and memory. *Psychological Review*, 102(3), 419–457.
2. <span id="ref-2"></span>Hinton, G. E., & Plaut, D. C. (1987). Using fast weights to deblur old memories. *Proceedings of the 9th Annual Conference of the Cognitive Science Society*, 177–186.
3. <span id="ref-3"></span>Ba, J., Hinton, G. E., Mnih, V., Leibo, J. Z., & Ionescu, C. (2016). Using Fast Weights to Attend to the Recent Past. *NeurIPS 2016*. [arXiv:1610.06258](https://arxiv.org/abs/1610.06258).
4. <span id="ref-4"></span>Shinn, N., Cassano, F., Gopinath, A., Narasimhan, K., & Yao, S. (2023). Reflexion: Language Agents with Verbal Reinforcement Learning. *NeurIPS 2023*. [arXiv:2303.11366](https://arxiv.org/abs/2303.11366).
5. <span id="ref-5"></span>Wang, G., Xie, Y., Jiang, Y., Mandlekar, A., Xiao, C., Zhu, Y., Fan, L., & Anandkumar, A. (2023). Voyager: An Open-Ended Embodied Agent with Large Language Models. [arXiv:2305.16291](https://arxiv.org/abs/2305.16291).
6. <span id="ref-6"></span>Packer, C., Wooders, S., Lin, K., Fang, V., Patil, S. G., Stoica, I., & Gonzalez, J. E. (2023). MemGPT: Towards LLMs as Operating Systems. [arXiv:2310.08560](https://arxiv.org/abs/2310.08560).
7. <span id="ref-7"></span>Jiang, G., Su, Z., Qu, X., & Fung, Y. R. (2026). XSkill: Continual Learning from Experience and Skills in Multimodal Agents. [arXiv:2603.12056](https://arxiv.org/abs/2603.12056).
8. <span id="ref-8"></span>Zhang, D., Lin, Y., Wu, Z., Sun, Y., Li, B., Li, D., & Peng, H. (2026). Useful Memories Become Faulty When Continuously Updated by LLMs. [arXiv:2605.12978](https://arxiv.org/abs/2605.12978).
9. <span id="ref-9"></span>Tiwari, R., Sareen, K., Agrawal, L. A., Gonzalez, J. E., Zaharia, M., Keutzer, K., Dhillon, I. S., Agarwal, R., & Khatri, D. (2026). Learning, Fast and Slow: Towards LLMs That Adapt Continually. [arXiv:2605.12484](https://arxiv.org/abs/2605.12484).
{: .references}
