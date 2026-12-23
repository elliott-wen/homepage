---
title: xQc Vibe Coding Is Actually Good Practice
date: 2026-12-23
description: Watching xQc vibe code is funny, but the way he talks to his agents and runs them as a swarm is a pretty good model of how to work with AI.
---

If you have seen clips of xQc vibe coding, you probably laughed. There is a lot of yelling at the screen, a pile of agent windows all running at once, and very little reading of the code itself. It looks like the opposite of software engineering.

I laughed too. But after watching for a while, I have come to think he is doing a good job. Under the chaos, two things he does are what we should be doing when we work with AI agents.

## He says what he wants, plainly

Most people write a prompt the way they would write a ticket for a colleague who already knows the codebase. They give half the context, assume the rest, and use words that only make sense inside their own head. Then they blame the model when it guesses wrong.

xQc does not do that. He says what he wants out loud, in plain words, and he says it in terms of the result: what it should look like, what it should do, what is wrong with it right now. He does not try to micromanage how the code is written. He describes the goal and the problem, and he keeps correcting until the result matches.

<!-- TODO: add a specific clip or example of how he phrases a request -->

That turns out to be a very agent-friendly way to talk. An agent is good at the *how*. What it cannot know is the *what* and the *why* that live in your head. Saying those clearly, and then checking the result against them, is most of what people mean by human–AI alignment in day-to-day work. It is not a research problem here; it is just stating intent well and closing the loop.

## “Swarm it”

Then there is the swarm. At some point xQc clearly got tired of explaining, task by task, which agent should do what. So he stopped explaining. He just told Claude to **“swarm it.”** And when it did not get the hint, he spelled it out: when he says swarm, he means open up a bunch of subagents and start macrotasking.

<figure class="video vertical">
  <iframe src="https://www.youtube-nocookie.com/embed/Z4U6uRPR6Hk" title="xQc Tells His AI Agents To SWARM Everything" width="315" height="560" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
  <figcaption><a href="https://www.youtube.com/shorts/Z4U6uRPR6Hk">xQc tells his AI agents to SWARM everything</a> (YouTube)</figcaption>
</figure>

Car needs wheels? Swarm it. Map looks empty? Swarm it. Bug in the swarm? Believe it or not, swarm it. By some reports he ended up with dozens of agents going at once, and at one point his “AI workers” apparently took a break to play the game they were supposed to be building. Every software team has that one coworker; he managed to hire fifty of them.

It is a meme, and it deserves to be. But I think “swarm it” is the most interesting thing he does.

In traditional software engineering, adding people to a project does not scale linearly. Every new person has to be brought up to speed, and every pair of people is another channel that has to stay in sync. Brooks wrote this down in 1975: adding manpower to a late software project makes it later. If xQc had hired fifty human contractors and shouted “swarm it” at them, he would have gotten fifty Slack threads, a stand-up meeting that never ends, and no game.

Agents change that equation. They share context far more cheaply than people do. An agent can read the whole repository, the notes another agent left, and the instructions file in seconds, every time, without getting tired or forgetting. The expensive part of coordination, getting everyone to the same understanding, is mostly gone. What is left is splitting the work into pieces that do not step on each other, and that is exactly what “swarm it” asks for.

This does not mean the swarm is free. Agents still collide, still duplicate work and still need someone to decide what “done” means. But the cost curve is different, and the person in charge becomes the bottleneck, not the communication between workers. That is a better problem to have.

## Funny, but right

So yes, it is funny to watch. But if you strip away the volume, the method is sound: be clear about what you want, judge the result rather than the code, and when in doubt, swarm it, because sharing context is now cheap.

I suspect in a few years this will not look like a meme. It will look like normal practice.
