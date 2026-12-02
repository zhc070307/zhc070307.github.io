---
layout: post
title: "From External Memory to Fast and Slow Learning: Notes on Continual Learning Personal Agents"
date: 2026-06-04 12:00:00 +0800
lang: en
other_lang: zh-CN
translation: /2026/06/04/continuous-learning-agent.html
translation_label: 中文版
topic: Agent memory
subject: "Reading notes · Agents & continual learning"
description: Reading notes on XSkill, Faulty Memory, and Learning, Fast and Slow—why external agent memory degrades under continuous updates, and an architecture sketch pairing a fast harness with a slow on-device model.
deck: >-
  Notes after reading XSkill, Faulty Memory, and Learning, Fast and Slow: why LLM-updated external memories erode under streaming updates, and a personal-agent sketch pairing a fast external harness with a slow on-device personalization layer.
---

I recently read three papers on continual learning and agent memory:

- [XSkill](https://arxiv.org/abs/2603.12056): accumulates procedural experience and reusable skills externally in multimodal agents.
- [Faulty Memory](https://arxiv.org/abs/2605.12978): evaluates continuous LLM summarization of external memory and shows systematic degradation under streaming updates.
- [Learning, Fast and Slow (FST)](https://arxiv.org/abs/2605.12484): co-optimizes context as fast weights and model parameters as slow weights during continual post-training.

Fast–slow memory splits and external agent memories have earlier roots in neuroscience and prior agent systems, while these three recent papers highlight the core engineering constraints for a long-lived personal agent. These notes summarize the constraints from each paper, then outline an **untested architectural sketch**—combining a fast external harness, a low-frequency on-device adaptation layer, and a cloud auditor/teacher—along with five concrete problems to solve.

## 1. Limits of Pure Parameter Updates and Pure External Memory

Modern AI agents read code, invoke tools, and execute multi-step workflows within a single session. Once a session ends, however, the system resets to a stateless default and repeats the same exploration or mistakes next time. Two straightforward ways to add long-term adaptation carry opposite failure modes:

- **Frequent parameter updates:** costly to run, difficult to audit or roll back, and prone to forgetting and behavioral drift.
- **Purely external context and memory stores:** inexpensive, editable, and easy to roll back, yet constrained by context windows, retrieval noise, and the quality of automated summarization.

The core design problem is dividing labor: deciding which adaptations should stay fast and reversible outside the model, and which stable long-term habits merit slow, audited updates inside model weights.

## 2. Constraints from the Three Papers

### 1. XSkill: Splitting Procedural Knowledge into Experience and Skills

[XSkill](https://arxiv.org/abs/2603.12056) studies multimodal tool-using agents whose main bottleneck is unstable tool orchestration rather than missing tools. Keeping model weights frozen, XSkill extracts two granularities of external procedural knowledge from past trajectories: **experience** captures local situational lessons (such as brightening dark images or cropping small targets before searching), while **skills** capture reusable task-level workflows (such as locating, cropping, image search, and web synthesis).

Three engineering choices stand out in XSkill:

- **Visual grounding:** lessons are tied to visual observations rather than text logs alone.
- **Retrieval-then-adaptation:** retrieved rules are rewritten for the current image and question instead of pasted as rigid templates.
- **Decoupled execution and curation:** a stronger model can reflect on trajectories and maintain the external knowledge store.

XSkill shows that external stores can accumulate procedural “how-to” knowledge without updating weights, not just retrieve static reference documents.

### 2. Faulty Memory: Continuous Summarization Erodes External Memory

[Faulty Memory](https://arxiv.org/abs/2605.12978) tests what happens when an LLM continuously compresses and rewrites external text memory. The paper separates **episodic memory** (raw trajectories, actions, errors, and feedback) from **abstract memory** (rules or lessons synthesized by an LLM across multiple episodes). Under streaming consolidation, abstract memory utility often rises briefly and then declines, eventually falling below a no-memory baseline.

The sharpest counterexample appears on ARC-AGI. Even when the memory store is built from **ground-truth solutions** to tasks the base model could already solve, streaming consolidation introduces errors on those exact problems. Streaming batches and mixed task types erode memory much faster than offline, task-grouped consolidation—yet deployed personal agents operate precisely in streaming, heterogeneous environments. In multiple comparisons, retaining raw trajectories directly as in-context exemplars matches or beats abstract memory. The authors trace this failure to three causes: **incorrect grouping**, **overgeneralization** (dropping applicability conditions), and **narrow-sample overfitting**. Raw episodic memory therefore needs to remain first-class evidence, and abstraction writes need explicit gating and rollback.

### 3. FST: Extending “Fast and Slow Weights” to the Agent Harness

[FST](https://arxiv.org/abs/2605.12484) studies continual LLM post-training rather than deployed agents, yet offers a clean abstraction: model parameters act as **slow weights** and prompts or context act as **fast weights** co-evolving across sequential tasks. Letting context absorb part of task adaptation keeps parameters closer to the base model, preserving plasticity and reducing forgetting.

Applied to an agent system, the fast channel expands beyond a single prompt to the entire **external harness** wrapping the model—episodic logs, gated skills, tool policies, retrievers, workflows, and evaluation rules.

## 3. Core Tension and a Three-Tier Split

Taken together, the three papers expose a direct tension for continual personal agents: keeping all raw trajectories forever exceeds context limits, increases retrieval noise, and raises privacy risks, while asking current LLMs to summarize continuously triggers memory erosion.

Rather than choosing one extreme, one approach is to separate memory and adaptation into three tiers by update speed and reliability (a personal design sketch, not an evaluated system):

| Tier | Substrate | Update cadence | Primary role | Primary failure risk |
|---|---|---|---|---|
| Tier 1: Episodic evidence | Raw trajectories & explicit feedback logs | Append per interaction | Verifiable provenance and in-context exemplars | Unbounded growth and retrieval noise |
| Tier 2: Gated abstraction (fast system) | Agent harness (experience, skills, preferences, workflows) | Updated after repeated evidence & validation | Low-cost, editable, rollbackable short-term adaptation | Misgrouping, overgeneralization, stale rules |
| Tier 3: Long-term internalization (slow system) | On-device small model or local personalized adapter | Low-frequency offline cycles | Consolidate durable user style, privacy routing, and context assembly | Overfitting transient feedback, forgetting, auditing difficulty |

## 4. Sketch: A Fast–Slow Dual System with Cloud–Device Collaboration

Following this three-tier split, a personal agent can divide responsibilities across three modules:

1. **Fast system (agent harness) for short-term adaptation and evidence management:** the harness logs raw episodic memory and explicit user corrections during daily use. It promotes a pattern into editable experience or skills only after repeated evidence, clear applicability conditions, and validation, keeping source pointers so entries can be deleted or rolled back.
2. **Slow system (on-device small model / local adapter) for low-frequency personalization and privacy routing:** the local model does not try to replace a frontier cloud model at smaller scale; instead, it specializes in one user. It filters sensitive local context before cloud calls, assembles concise prompts reflecting user preferences, and adapts cloud outputs to the user's style.
3. **Cloud large model for complex reasoning and offline auditing:** the cloud model handles difficult reasoning tasks and periodically audits desensitized stable patterns to build preference data, counterexamples, and compact validation sets for updating the on-device adapter. Updated adapters deploy only if they pass local validation and roll back otherwise.

This division aims to avoid both unbounded, eroding text memory and frequent, unaudited weight changes. Migration thresholds from logs to local parameters, information loss during desensitization, and bias in cloud-generated training data remain untested hypotheses.

## 5. Five Open Problems

Turning this sketch into a testable system requires solving five concrete problems:

1. **Memory governance:** What retention, expiration, and deduplication policies curb incorrect grouping and narrow-sample overfitting under heterogeneous streaming tasks?
2. **Abstraction gating:** Under what criteria should the system refuse to summarize and retain raw episodic memory instead?
3. **Fast–slow boundary:** Which user habits should remain permanently editable in the external harness, and which durable patterns belong inside on-device parameters?
4. **Privacy-preserving cloud–device distillation:** How can a cloud model audit patterns and generate training examples without seeing raw private logs or introducing synthetic-data bias?
5. **Lightweight evaluation and rollback:** After an on-device adapter updates, how can a compact personal validation set separate durable personalization gains from overfitting recent feedback?
