---
title: Calibrating a near-duplicate threshold between two clusters
description: Picking 0.70 by measuring known-good and known-bad pairs.
category: engineering
maturity: growing
created: 2026-08-26
tags: [datasets, deduplication, Tamil]
---

In [[projects/tamillm|TamilLM]], a Tirunelveli-dialect pair and a Coimbatore-dialect pair about bus travel share
topic and sentence structure. Their character-trigram Jaccard similarity is about 0.65. They are both valid and
should both stay.

The threshold was set by measuring two groups:

| Pair type                                     | Similarity  |
| --------------------------------------------- | ----------- |
| Known-good dialect variants                   | 0.55 – 0.68 |
| Known-bad templated pairs, minor substitutions | 0.78 – 0.91 |

$0.70$ sits in the gap between the clusters. Because it is a calibrated heuristic rather than a rule, matches
are flagged for human review instead of being auto-rejected.

Background: [[character-trigrams-for-tamil]].
