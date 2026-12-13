---
title: Character trigrams for Tamil near-duplicate detection
description: Why word n-grams miss near-duplicates in an agglutinative language.
category: tamil
maturity: evergreen
created: 2026-08-26
tags: [Tamil, datasets, deduplication]
---

Tamil attaches suffixes directly to stems. போகிறான் (*pōkiṟāṉ*, "he goes") and போகிறாள் (*pōkiṟāḷ*, "she
goes") are different words to a word-level tokenizer, so word n-gram overlap between two near-identical
sentences can look low.

Character trigrams share most of their substructure across inflected forms, so Jaccard similarity over
character trigrams tracks "this is basically the same sentence" much better. That is what the
[[projects/tamillm|TamilLM]] validator uses.

The catch is Unicode: Tamil vowel signs are combining code points, so "கா" is two code points but one visible
character. For script-ratio checks the validator counts every code point in U+0B80–U+0BFF and compares against
all alphabetic code points, which is correct for a ratio even though it over-counts visible characters.

Choosing where to draw the line between "near-duplicate" and "dialect variant" is a separate problem:
[[calibrating-near-duplicate-thresholds]].
