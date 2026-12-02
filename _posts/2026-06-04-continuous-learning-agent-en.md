---
layout: post
title: "From External Memory to Fast and Slow Learning: Architectural Notes on Continual Learning Personal Agents"
date: 2026-06-04 12:00:00 +0800
lang: en
other_lang: zh-CN
translation: /2026/06/04/continuous-learning-agent.html
translation_label: 中文版
topic: Agent memory
subject: "Reading notes · Agents & continual learning"
description: Synthesizing external procedural memory (XSkill), streaming memory erosion (Faulty Memory), and fast-slow post-training (FST) into a layered personal-agent proposal and open research questions.
deck: >-
  Synthesizing three 2026 papers—XSkill, Faulty Memory, and Fast-Slow Training—against prior complementary learning systems and fast-weights literature to outline a layered fast–slow personal agent design and its open problems.
---

<details class="toc">
  <summary>Table of Contents</summary>
  <ul>
    <li><a href="#sec-background">1. Problem Framing and Prior Lineage</a></li>
    <li><a href="#sec-papers">2. Constraints from Three Recent Papers</a>
      <ul>
        <li><a href="#sec-xskill">2.1 XSkill: Procedural Experience and Skill Libraries</a></li>
        <li><a href="#sec-faulty">2.2 Faulty Memory: Erosion Under Continuous Summarization</a></li>
        <li><a href="#sec-fst">2.3 FST: Co-Optimizing Fast Context and Slow Parameters</a></li>
      </ul>
    </li>
    <li><a href="#sec-tension">3. The Core Trade-Off: Compression Is Necessary, Yet LLM Abstraction Is Lossy</a></li>
    <li><a href="#sec-proposal">4. Conceptual Proposal: A Fast–Slow Dual System with Cloud–Device Collaboration</a></li>
    <li><a href="#sec-questions">5. Open Research Questions</a></li>
    <li><a href="#sec-refs">References</a></li>
  </ul>
</details>

A long-lived personal AI agent needs to accumulate user preferences, project context, and tool-use procedures across tasks rather than restarting from scratch in every session. This problem connects to a long lineage across neuroscience and machine learning: Complementary Learning Systems theory (CLS; [McClelland et al., 1995](#ref-1)) separates fast episodic encoding in the hippocampus from slow structured consolidation in the neocortex, and fast-weights architectures ([Hinton & Plaut, 1987](#ref-2); [Ba et al., 2016](#ref-3)) study multi-timescale neural memory. In LLM agents, earlier systems explored parameter-free adaptation via episodic reflection buffers (Reflexion; [Shinn et al., 2023](#ref-4)), executable code skill libraries (Voyager; [Wang et al., 2023](#ref-5)), and hierarchical virtual context paging (MemGPT; [Packer et al., 2023](#ref-6)).

These notes synthesize three 2026 papers—[XSkill](#ref-7) (external procedural experience and skills), [Faulty Memory](#ref-8) (degradation under streaming memory consolidation), and [Learning, Fast and Slow (FST)](#ref-9) (fast-context and slow-parameter co-optimization)—to clarify the boundary of non-parametric memory. Building on those constraints, I outline an **untested conceptual architecture** pairing a fast external harness with a low-frequency on-device adaptation layer and a cloud auditor/teacher, followed by five open research questions.

<h2 id="sec-background">1. Problem Framing and Prior Lineage</h2>

Current LLM agents perform well on isolated tasks—reading codebases, calling tools, and running multi-step workflows—yet operate largely statelessly across sessions. Two straightforward adaptation routes carry opposite failure modes:

- **Frequent parameter updates:** expensive, hard to audit or roll back, and prone to catastrophic forgetting and behavioral drift.
- **Purely external context and memory (the harness):** cheap, editable, and auditable, but bounded by context length, retrieval quality, and summarization fidelity.

The central design question is therefore not whether to update parameters or maintain external memory exclusively, but how to partition fast, reversible adaptation from slow, verified internalization.

<h2 id="sec-papers">2. Constraints from Three Recent Papers</h2>

<h3 id="sec-xskill">2.1 XSkill: Procedural Experience and Skill Libraries</h3>

[Jiang et al. (2026)](#ref-7) introduce XSkill for multimodal tool-using agents. Keeping model weights frozen, the system distills past execution trajectories into two distinct granularities of procedural knowledge: local, context-sensitive **experience** (e.g., brighten dark images or crop small objects before searching) and structured, task-level **skills** (reusable multi-step tool workflows).

Three architectural choices stand out: (1) **visual grounding**, extracting lessons from image observations alongside tool outcomes rather than text logs alone; (2) **retrieval-then-adaptation**, rewriting retrieved knowledge to match the current image and query instead of pasting static templates; and (3) **separation of execution and knowledge management**, allowing a stronger model to curate trajectories while the execution model stays lightweight. XSkill shows that external procedural memory can stabilize tool orchestration without weight updates.

<h3 id="sec-faulty">2.2 Faulty Memory: Erosion Under Continuous Summarization</h3>

[Zhang et al. (2026)](#ref-8) establish a critical failure mode of LLM-driven external memory. Distinguishing raw **episodic memory** (full task trajectories, tool calls, and feedback) from LLM-summarized **abstract memory** (compressed lessons or rules), the paper shows that continuous rewriting degrades memory quality over time:

- Even when constructing memory from **ground-truth solutions** to ARC-AGI problems that the base model can already solve without memory, streaming consolidation causes performance to decline below the no-memory baseline.
- **Update schedule matters:** streaming batch updates and heterogeneous task mixes erode memory far faster than offline, task-grouped consolidation—yet deployed personal agents operate natively in streaming, heterogeneous environments.
- Retaining raw episodes as in-context demonstrations frequently matches or outperforms abstracted memory. The authors trace failures to **incorrect grouping** (merging structurally distinct tasks), **overgeneralization** (dropping applicability conditions), and **narrow-sample overfitting** (treating coincidental features as general laws).

The takeaway is that an external memory store cannot operate as an unconstrained, self-overwriting summary bank; raw episodes must remain first-class evidence, and abstraction must be gated and reversible.

<h3 id="sec-fst">2.3 FST: Co-Optimizing Fast Context and Slow Parameters</h3>

[Tiwari et al. (2026)](#ref-9) study continual post-training rather than deployed agent memory, but introduce a directly transferable abstraction: model weights act as **slow weights** (updated via RL; durable yet costly), while prompts and textual scaffolds act as **fast weights** (updated via prompt optimization such as GEPA). Co-evolving both across sequential tasks lets context absorb task-specific shifts so parameters move less from the base model, preserving plasticity and reducing forgetting.

Extending this framing from a single prompt to an agent system, the entire external **harness**—episodic logs, gated skills, tool policies, retrievers, workflows, and evaluation rubrics—serves as the fast-learning channel.

<h2 id="sec-tension">3. The Core Trade-Off: Compression Is Necessary, Yet LLM Abstraction Is Lossy</h2>

Together, these papers highlight a structural bottleneck: keeping every raw trajectory forever breaks context, retrieval, and privacy budgets, while asking current LLMs to compress trajectories continuously into abstract rules triggers the erosion documented by [Zhang et al. (2026)](#ref-8). A single memory tier cannot simultaneously provide high-fidelity traceability, compact reuse, and long-term stability.

The table below outlines a three-tier decomposition (a conceptual design hypothesis rather than an evaluated system):

| Tier | Substrate | Update cadence | Primary role | Primary failure risk |
|---|---|---|---|---|
| Tier 1: Episodic evidence | Raw trajectories & explicit feedback logs | Append per interaction | Preserve verifiable provenance and in-context exemplars | Unbounded growth, retrieval noise, storage/privacy cost |
| Tier 2: Gated abstraction (fast system) | Agent harness (experience, skills, preferences, workflows) | Gated on repeated evidence & validation | Low-cost, editable, rollbackable short-term adaptation | Misgrouping, overgeneralization, stale rules |
| Tier 3: Long-term internalization (slow system) | On-device small model or local personalized adapter | Low-frequency offline cycles | Consolidate stable user style, privacy routing, and context assembly | Overfitting transient habits, forgetting, auditing difficulty |

<h2 id="sec-proposal">4. Conceptual Proposal: A Fast–Slow Dual System with Cloud–Device Collaboration</h2>

Drawing on these constraints, one candidate architecture for personal agents separates roles across three components (all stated as working design hypotheses):

1. **Fast system (agent harness) for short-term adaptation and evidence governance:** stores raw episodic traces, explicit user corrections, and transient preferences; promotes lessons into reusable skills only after repeated evidence with clear applicability conditions, retaining provenance links for deletion or rollback.
2. **Slow system (on-device small model / local adapter) for low-frequency personalization and privacy boundaries:** rather than attempting to compress a general frontier model onto a device without capability loss, the local model specializes in user-specific tasks—deciding what private local context should not leave the device, assembling concise user-aligned prompts for cloud calls, and adapting final responses to user style.
3. **Cloud frontier model as complex reasoner and offline auditor:** handles hard reasoning tasks and periodically audits desensitized, stable patterns to construct training examples, counterexamples, and compact validation suites for low-frequency on-device updates—deploying updates only if validation passes, and rolling back otherwise.

This split aims to avoid both unbounded, eroding text memory and frequent, unaudited weight updates. However, migration thresholds, privacy-preserving desensitization loss, and synthetic-data bias remain open empirical challenges rather than solved engineering details.

<h2 id="sec-questions">5. Open Research Questions</h2>

Turning this architecture into a testable research program requires addressing five concrete questions:

1. **Memory governance:** What retention, expiration, and deduplication policies prevent incorrect grouping and narrow-sample overfitting ([Zhang et al., 2026](#ref-8)) under heterogeneous streaming interactions?
2. **Abstraction gating:** Under what statistical or structural consistency criteria should the system refuse to summarize and keep raw episodes instead?
3. **Fast–slow migration boundary:** Which user patterns should remain permanently editable in the external harness versus migrating into on-device weights?
4. **Privacy-preserving cloud–device distillation:** How can a cloud teacher audit patterns and generate training data without exposing raw private logs or introducing synthetic-data degradation?
5. **Auditable evaluation and rollback:** After an on-device adapter update, how can a compact personal evaluation set reliably distinguish durable personalization gains from overfitting to recent feedback?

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
