# Blog Editorial & Technical Guidelines (`zhc070307.github.io`)

This repository is a bilingual (Chinese / English) personal research blog hosted on GitHub Pages (Jekyll). Posts fall into two genres—**working notes / thinking essays** and **empirical research blogs**—and must match the tone and structure of their genre rather than turning every post into a stiff academic paper.

## 1. Epistemic Rigor Without Citation Bloat

- **Verify everything, cite selectively**: Always check primary papers and real numbers before writing so there are zero unverified claims, zero strawman setups ("the standard assumption is no", "a common guess is..."), and no false novelty claims. However, **verifying literature for accuracy does not mean stuffing every checked paper into the post**. Only link works that directly ground a specific number, borrowed concept, or contrast.
- **Distinguish genre**:
  - *Working notes / essays* (e.g., compression & reasoning, continual learning agents): Keep the voice natural, direct, and idea-driven—a clear record of thoughts, tensions, and open questions, not a mini literature survey or conference paper.
  - *Empirical research blogs* (e.g., Falling Tower, Chinese LLM writing): Keep background concise and link only the few closest works needed to motivate the question and place the findings.
- **Separate evidence from conjecture**: Explicitly distinguish verified facts/measurements from personal working conjectures and open questions. Never state a conjecture as an established conclusion.

## 2. Narrative Structure for Research Blogs

- **Organize by final findings, not by lab-diary chronology**: Research is iterative trial and error, but a blog post should not narrate every debugging detour ("first we tried X, realized our scaling was wrong, wondered if the model was too old, then tried Y"). Decide the cleanest logical outline from the final results—e.g., clear problem & setup followed by cleanly grouped experiments/findings—and populate each section with the relevant evidence and caveats.

## 3. Writing Style & Typography

- **Clear, direct prose (no AI-isms or affected phrasing)**: Aim for the clarity and directness of strong technical blogs like *Lil'Log*, calibrated to the post's genre. Avoid empty transitions, rhetorical drama, and clichés ("心里与嘴上", "画面立刻变了", "泼冷水", "拉回主轴").
- **Follow global sentence-craft defaults (`~/.agents/AGENTS.md`)**: Express one main idea per sentence; split long multi-clause sentences and convert complex parallel items into vertical lists. Use concrete subjects and active voice ("who does what, under what condition, with what result"), keep terminology consistent after first definition, and avoid ambiguous pronouns (`这 / 其 / 它 / 上述 / This / It`).
- **LaTeX math where appropriate**: Use KaTeX (`$...$` inline, `$$...$$` display) cleanly for equations, metrics, intervals, and statistical quantities—never HTML `<em>`/`<sub>` math hacks. In HTML posts, write `\lt` / `\gt` (never bare `<` or `>`) inside math delimiters.
- **Clean single-column layout**: Single reading column (`736px`), optional collapsible TOC (`<details class="toc">`), clean booktabs tables, restrained figures, and no dashboard KPI cards, badge-heavy grids, or shouting callout banners.
- **Bilingual parity**: Keep Chinese (`hidden: true`, linked from the English card) and English versions consistent in structure, numbers, and caveats.
