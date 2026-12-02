# Blog Editorial & Technical Guidelines (`zhc070307.github.io`)

This repository is a bilingual (Chinese / English) personal research blog hosted on GitHub Pages (Jekyll). Every post—whether empirical report or conceptual essay—must follow these standards, modeled on Lilian Weng's *Lil'Log* (`lilianweng.github.io`).

## 1. Epistemic Rigor & Verification

- **No unverified claims or strawman setups**: Never write vague generalizations such as "the standard assumption is no", "models perform near chance on physics", or "a common guess is...". Every background claim must cite the exact paper, author(s), year, benchmark/setting, and verified numbers. Never invent a weak hypothesis just to refute it.
- **Situate within prior literature**: Before claiming novelty or framing a question, actively verify what prior work has already proved (e.g., model stitching and zero-shot latent translation before *Plato's Key*; CLIP vs. DINOv2 studies before Falling Tower; CoT circuit complexity and STaR/ReST before compression–reasoning conjectures; stylometry and compression work before Chinese LLM writing).
- **Do not rehash external posts**: Summarize prior work in a few precise sentences only when needed to motivate our own question or compare boundaries. Do not reproduce long summaries of another blog or paper as the first half of our post.
- **Separate evidence from conjecture**: Explicitly distinguish (a) results established in cited literature, (b) our empirical observations and their exact scope/controls, and (c) working conjectures or open questions. Never state a conjecture as an established claim.

## 2. Writing Style (Benchmark: Lilian Weng / *Lil'Log*)

- **Direct openings**: Start with a clear definition, problem statement, or cited empirical observation, followed by 1–2 sentences outlining what the post covers. Avoid theatrical rhetorical questions.
- **Plain, dense, neutral prose**: Eliminate AI-isms, padding, and affected metaphors (e.g., “心里与嘴上”, “画面立刻变了”, “泼了一盆冷水”, “拉回主轴”, “并非……而是……” clichés, self-congratulatory summaries). Every sentence should carry concrete information, reasoning, or scope.
- **Inline citations + `References`**: Cite works inline as `(Author et al., Year)` with direct links (arXiv/DOI/venue/official blog) and list every cited work in a clean `References` section at the end of the post.

## 3. Typography, LaTeX & Layout

- **Math in LaTeX (KaTeX)**: Render all equations, variables, norms, statistical metrics, intervals, and complexity classes using KaTeX (`$...$` inline, `$$...$$` display)—never hand-coded HTML `<em>` / `<sub>` math hacks or raw Unicode approximations.
- **Clean single-column scholarly layout**: Use a single readable column (`--measure`, ~720px), a compact collapsible Table of Contents (`<details class="toc">`), booktabs-style academic tables, restrained figures with informative captions, and a clean `References` list. Avoid dashboard-style KPI cards, badge-heavy card grids, and uppercase bilingual slogan banners.
- **Bilingual parity**: Keep Chinese (`hidden: true`, linked from English card) and English posts strictly consistent in structure, verified numbers, equations, citations, and caveats.
