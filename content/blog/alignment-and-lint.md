---
title: Two Things I Liked About Lauren Tan’s GrokBot Workshop
date: 2027-01-02
description: Ask the AI to explain what it thinks you want, and think twice before adding another rule to AGENTS.md.
---

A couple of little thoughts after watching [Lauren Tan’s workshop on GrokBot](https://www.youtube.com/watch?v=PcO998TSzIs).

## Does the AI understand what I want?

I quite like this little trick for alignment. You can give the AI a fairly fuzzy requirement and then ask it, “Before you start, can you tell me in your own words what you think I want you to do?”

Say you are making a game and you ask the AI to make jumping feel smoother. That might work. But suppose it tells you it is going to smooth out the jump animation. What you actually find annoying is that if you press the jump button a fraction of a second after walking off a platform, nothing happens.

I think I’d find it much easier to reply “Oh, I meant I keep missing the jump” than to write a precise requirement for how jumping should feel in the first place.

This is where I think **domain knowledge still matters a lot**, even with AI. I might know the jump feels wrong and agree with the AI that the animation could be smoother. Would I think to check whether I was pressing the jump button just after leaving the platform?

Someone who knows platform games might recognise the problem straight away. Game developers even have a name for the little grace period during which you can still jump after walking off a platform. It’s called **coyote time**. Once you know that, you can just ask the AI to “add a bit of coyote time”.

But what if I know nothing about game development? How am I supposed to ask for coyote time if I’ve never even heard of it?

I think one useful way to use AI here is to ask for a list of jargon. “What terms do game developers use when they talk about how jumping feels in a platform game?”

Then I can look those terms up myself, watch a few examples and see which one describes the problem I’m having. I might start with “make the jump smoother” and end up asking for coyote time. The nice thing is that AI can give me the vocabulary I need to do my own research.

## What belongs in AGENTS.md?

I liked Lauren’s advice to use lint rules wherever you can. A linter runs the same strict check every time. You don’t have to put the rule in the agent’s memory or spend context tokens on it in `AGENTS.md` every time the agent starts a task. If the code passes, the agent never even needs to hear about the rule.

Of course, you can’t write a lint rule for everything. So how do you decide which instructions are worth keeping in `AGENTS.md`? Lauren takes a pretty hardcore computer scientist’s approach to this. She runs a **3×3 black-box test** and uses a statistical test to see whether the instruction makes a difference.

I like the question behind that experiment. Say I add a rule because the agent made a mistake. I run the task again and this time it gets it right. Great. But what if I had just run it again without adding the rule?
