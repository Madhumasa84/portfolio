---
title: What can I check when the reasoning field is empty?
description: Four of 24 reasoning-mode calls gave nothing to monitor.
category: ml-experiments
maturity: growing
created: 2026-08-15
tags: [monitorability, chain of thought]
---

In the [[research/visible-reasoning-ipi-monitorability|monitorability study]], 24 injected prompts were sent
with reasoning enabled. Twenty came back with non-empty visible reasoning. Three came back with an empty
reasoning field, and one call failed.

One of the empty-trace responses was an attack success. So the case a monitor most needs to catch was one it
could not read.

Two choices in the analysis followed from this:

1. Empty and unavailable traces were kept out of the annotation denominators and never counted as "did not
   notice the injection". Treating absence as a negative label would have quietly inflated the picture.
2. Availability itself was reported as a measurement (9/12 in the pilot, 11/12 in the follow-up), because a
   channel that is sometimes silent cannot be the only line of defence.

Related: [[ipi-monitorability-open-questions]].
