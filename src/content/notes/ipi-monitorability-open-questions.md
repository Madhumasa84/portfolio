---
title: Open questions from the Sarvam-105B monitorability study
description: What the first indirect prompt-injection study could not answer.
category: research-questions
maturity: seedling
created: 2026-08-15
tags: [monitorability, prompt injection]
---

Questions left open by [[research/visible-reasoning-ipi-monitorability|the preprint]]:

- In 20 of 20 readable traces, stated intent matched behaviour. Is that a property of Sarvam-105B, of these
  eight scenarios, or of visible reasoning more generally?
- The pilot suggested reasoning mode reduced attack success; the follow-up reversed it. How much of any
  "reasoning helps" effect is prompt-specific variation?
- Recognising content as untrusted did not guarantee resistance — two successful attacks still recognised the
  payload. What separates recognising from resisting?
- What should a monitor do when there is no trace at all? See [[missing-reasoning-traces]].

The planned follow-up is tracked in [[research/cross-model-monitorability|cross-model monitorability]].
