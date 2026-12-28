# MSI Technologies Engineering Wiki

This local demo combines a searchable engineering handbook with **Ask KAI**.
The fictional MSI articles supply the evidence behind each cited answer.

## Run the Wiki

Use Node.js 22.12+ and npm in the Wiki directory.

```bash
npm ci
npm run dev
```

Open [the engineering Wiki](http://localhost:3000). The Express server
serves the React interface and the complete JSON snapshot at
[/api/knowledge-corpus](http://localhost:3000/api/knowledge-corpus).
Use the Express development server for chat. Static preview serves only
the frontend.

## Ask KAI

The **Ask KAI** panel uses the local Express route `POST /api/kai`.
It expects a sibling `Project-KAI` directory with its configured
`.venv/bin/python`, `.env`, and local index. Set the server environment
variable `KAI_ROOT` to override that directory. Keep the Gemini key in
Project-KAI. Static preview alone cannot run the Python worker.

The panel keeps the conversation in memory across article navigation.
Refresh or choose **New chat** to clear it. For follow-ups, up to three
recent verified or partial exchanges are sent to Gemini for query analysis.
Each answer links to its own freshly retrieved sources.

Check [the local corpus](http://localhost:3000/api/knowledge-corpus) and
browse the [renewal policy](http://localhost:3000/docs/authentication-identity/token-lifecycle#proactive-renewal)
even when Gemini quota is exhausted. The sibling Python project's
`docs/demo.md` includes a retrieval check that runs without Gemini calls.

## Check a citation

Ask “What is the maximum lifetime of an access token?” and follow up with
“When does the BFF refresh it?” Open the renewal citation to inspect the
120-second threshold. Reopen the panel to see both turns and their
individual sources.

## Refresh content and verify the UI

After editing an article, restart the Wiki server to reload the corpus
extractor. In the activated Python project run
`python -m retrieval.sync_wiki --dry-run`. Review any deletions, then
run `python -m retrieval.sync_wiki` to publish the complete snapshot.
Keep article and section IDs stable so existing citations resolve.

Run these checks in the Wiki directory.

```bash
npm run lint
npm run build
npx --no-install tsx --test src/lib/knowledge.test.ts src/components/KaiAnswer.test.tsx
```

The local demo accepts one question at a time. A busy worker returns
HTTP 429. The maximum worker runtime is four minutes. The browser sends
questions and eligible conversation history to the Python project,
which uses Gemini for analysis and verified answers.
