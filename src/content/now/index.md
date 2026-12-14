---
updated: 2026-12-13
# Shown on the homepage as "Currently exploring". Edit freely: topic, an optional one-line note, an optional link.
exploring:
  - topic: Reading a model’s reasoning
    note: Can I predict whether a model will follow a hidden instruction before I see its answer?
    href: /research/cross-model-monitorability/
  - topic: What did the model see?
    note: If a model says it read a sign in a photo, does covering the sign change its answer?
  - topic: Checking a coding agent’s work
    note: Which commands should make an agent stop and ask me first?
    href: /projects/jev-reflex/
  - topic: Tamil and Tanglish
    note: How do I catch duplicate examples without throwing away differences between dialects?
    href: /projects/tamillm/
---

## A follow-up to my first paper

In my [Sarvam-105B study](/research/visible-reasoning-ipi-monitorability/), I could read the model’s
reasoning in 20 of 24 attempts. Each time, it did what it said it would do. I’m planning a
[second study](/research/cross-model-monitorability/) to see whether that holds for other models
and for prompts written by other people.

## JEV Reflex

I released [v0.3.0](/projects/jev-reflex/) on 23 November. The local model catches more attacks in
my tests, but it also interrupts more ordinary commands. I’m looking at how much time those checks add.

## Open source

I’ve been fixing how [Prismor](/open-source/#prismor) checks shell commands and how
[llm-d-router](/open-source/#llm-d-router) estimates the length of a model’s reply.

<!--
Optional sections — uncomment and fill in when there's something true to say:

## Reading

## Learning

## Open questions

## Collaborations
-->
