var e=`<p>I have a small tradition. Every Christmas break, when work goes quiet, I pick a hobby project that has nothing to do with my job and do it just for fun.</p>
<p>For the last few years that project was reverse-engineering a game. One year it was Red Alert, the old strategy game: I took it apart to see how it works inside. It was not easy, and this was before AI agents were a thing, so every step meant reading memory dumps and disassembly by hand.</p>
<h2>This year: formal methods</h2>
<p>This year I did something different. I spent the break studying formal methods: writing down exactly what a program should do, and then proving, with a computer checking every step, that it does it.</p>
<p>To be honest, the first time I ever heard the term was in an interview for a university job. Someone on the panel asked me about formal methods, completely out of the blue, and I panicked. I had no idea what to say. So in a way, this project was a few years overdue.</p>
<p>It is brutal for someone who is not very good at maths. A lot of it is pages of symbols where every line seems obvious to the author and none of them seem obvious to me. But I did learn something I found really interesting, which is the way type theory people look at the world.</p>
<p>My routine was simple. Every morning, after a double-shot coffee, I gave a few hours to it. I learned with ChatGPT: I asked it to write me a textbook, chapter by chapter, and while I read I kept asking it silly questions. That part felt really good. ChatGPT never judges you for asking the same thing three times, or for a question that shows how much you do not know. I could be as slow as I needed to be.</p>
<p>A few years ago, learning this meant a professor, a reading group, or a lot of courage. Now it means a coffee and a chat window. AI has really democratised formal methods, lol.</p>
<h2>Propositions are types</h2>
<p>The idea is called the <strong>Curry\u2013Howard correspondence</strong> (I kept forgetting the name, so I am writing it down here). It says that a logical statement and a type in a programming language are the same thing, and a proof of the statement is just a program of that type.</p>
<ul>
<li>The statement \u201CA and B\u201D is a pair type. To prove it, you give a pair: a proof of A and a proof of B.</li>
<li>The statement \u201CA implies B\u201D is a function type. To prove it, you write a function that turns any proof of A into a proof of B.</li>
<li>A false statement is a type with no values at all. You cannot prove it because you cannot build anything of that type.</li>
</ul>
<p>So \u201Cproving a theorem\u201D and \u201Cwriting a program that type-checks\u201D turn out to be the same activity. Here is a tiny example in Lean. The theorem says that if A and B are both true, then B and A are both true. The proof is just a function that swaps the pair:</p>
<pre><code>theorem and_swap (A B : Prop) : A \u2227 B \u2192 B \u2227 A :=
  fun \u27E8a, b\u27E9 =&gt; \u27E8b, a\u27E9
</code></pre>
<p>One of my silly questions: why is <code>P \u2192 Q \u2192 R</code> the same as <code>(P \u2227 Q) \u2192 R</code>? I struggled with that one for a while, lol. The answer is that <code>P \u2192 Q \u2192 R</code> means \u201Cgive me a proof of P, and I will hand you back a function that takes a proof of Q and gives you R.\u201D The other one means \u201Cgive me both proofs at once, as a pair, and I will give you R.\u201D Either way you need both P and Q to get R; one just takes them one at a time. Programmers call this currying, after Haskell Curry, the same Curry as in Curry\u2013Howard. In Lean you can go back and forth between the two in one line each:</p>
<pre><code>example (P Q R : Prop) : (P \u2192 Q \u2192 R) \u2192 (P \u2227 Q \u2192 R) :=
  fun f \u27E8p, q\u27E9 =&gt; f p q

example (P Q R : Prop) : (P \u2227 Q \u2192 R) \u2192 (P \u2192 Q \u2192 R) :=
  fun g p q =&gt; g \u27E8p, q\u27E9
</code></pre>
<p>If the program type-checks, the theorem is proved. No reviewer needs to trust me; the compiler checks it. I find that idea very cool. A proof stops being a piece of writing you have to believe and becomes a piece of code that a machine has checked.</p>
<h2>Lean and GPU kernels</h2>
<p>Recently I have been trying to use Lean on GPU kernels. GPU code is a good place for this, because the bugs are nasty: an index that goes out of bounds for one unusual input size, or two threads that write to the same place. Tests only catch the cases you thought of. A proof covers all of them.</p>
<p>I am still learning, and most of the time I am stuck on a proof that I am sure is true but cannot convince Lean of. Even so, it has been a really fun process. It is a bit like the game projects, actually: you poke at a system that does not want to cooperate until you understand how it thinks.</p>
<h2>What about AI?</h2>
<p>It would be really nice if future AI agents wrote a formal specification and a proof alongside every piece of code they produce. Some tools are starting to do this already.  Then, instead of reading thousands of lines of generated code, you would only need to read the specification and let the proof checker do the rest.</p>
<p>But that is where it gets tricky. A proof only shows that the code matches the specification. It does not show that the specification matches what you wanted. If the spec says the wrong thing, you get a perfectly verified program that does the wrong thing. At the end of the day, a human still has to look at the spec and decide whether it really says what they meant.</p>
<p>That part feels hard for AI, at least for now. Knowing what someone actually wants, including the things they never said out loud, is a different problem from proving a theorem.</p>
<p>And if one day AI can do that well too, then I honestly do not know what the humans are for. Maybe we just become redundant. Or maybe we end up as the people who decide what is worth wanting in the first place. I do not have an answer. For now, I am happy to spend my Christmas arguing with a proof checker.</p>
<p>Merry Christmas!</p>`;export{e as default};
