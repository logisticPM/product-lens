# Contributing

Try a real task. Report one moment when you wanted to show a result instead of explaining it, or when a Lens got in your way. Include the smallest fictional reproduction, expected result and a neighboring case that should stay unchanged. Remove session URLs, credentials, private code and customer records.

Run `npm test` before proposing changes. For a full smoke test, generate the demo once with `npm run demo`, make playwright-core and Chrome available, then run `node tests/smoke.mjs /absolute/path/to/dsh/lib/bin.js`. This starts a disposable web profile on port 47476. The test probe only belongs in the test process.

Keep model decisions in the agent, keep the local server free of arbitrary execution, and cover changes with a failing example. Contributions should not add analytics by default.

## Optional live run

In the source directory set DSH_BIN to the absolute path of the installed DSH lib/bin.js, PW_PATH to playwright-core/index.mjs and DEEPSEEK_API_KEY through your secret manager. With Chrome available, run `node tests/live.mjs`. This sends example code and synthetic operations to the official DeepSeek endpoint and incurs API charges. Do not share private URLs or credentials. The runner never needs access to your own project.

The run uses the real Cordis Agent loop and DeepSeek adapter. It requests a panel explicitly. It drives Chrome and permits one confirmed settings section per disposable copy. Look for a temporary run directory, JSON outputs and screenshots. Generated controls can vary and validation may fail. Check failures before reporting success.
