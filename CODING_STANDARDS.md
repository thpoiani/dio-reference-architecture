# Coding Standards

## One-shot verification

A one-shot verification is accepted only when it proves both the behaviour under test and the absence of the regression it replaces.

- Pair a positive assertion with the guard that would fail on the stale or future state it supersedes.
- Write `forbid` needles in the language of the rendered artifact. Check the built HTML, not only the MDX source, before treating a guard as live.
- Name the precise false claim in a needle. A substring that would reject a correct sentence is a weak assertion; rewrite it.
- Delimit the assertion to the artifact's content. In published HTML, the decision lives in `<article>`; navigation and sidebar are outside the proof.

A guard that cannot fail on the regression is not a guard.
