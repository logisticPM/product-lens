# Product Lens for DeepSeek Harness

**Product Lens is evolving into an adaptive interaction layer between natural language and code.** This open-source DeepSeek Harness plugin lets a coding agent offer a more useful way to answer when words fall short. Try a business rule, drag a sidebar or rewrite an AI draft. When your request is already clear, the agent can go straight to code.

**[Try it now](https://logisticpm.github.io/product-lens/)** · [Watch 30 seconds](https://logisticpm.github.io/product-lens/Product-Lens-30s.mp4) · [简体中文](README.zh-CN.md)

No setup or API key for the demo. Prefer a file? [Download the standalone HTML](https://github.com/logisticPM/product-lens/releases/latest/download/product-lens-demo.html).

## Change just one thing

You chose a discount, a minimum quantity and a coupon policy. What if you want to try a different rate without retyping the rest? Try this in one DSH chat.

> Use product_lens to preview 15% off at 8 items with coupon stacking enabled. Show fictional baskets of 7, 8 and 9 items. Wait for my confirmation.

Choose **Use this result**. Copy the follow-up into the same chat and append this request.

> Read my confirmed selection. Use that preview id and changes to try 12% off. Keep my minimum, coupon choice and orders. Show me the revision before editing code.

Check the values in the new preview. Confirm it or cancel the draft and return to your earlier choice. Revisions need the installed plugin. The online demo shows a single preview.

**How it adapts** — The model decides whether to ask, which supported view to offer and which examples to show. Lens validates the data and remembers confirmations within the session. The coding agent edits and tests the project. Automatic overlays on arbitrary live apps remain experimental. See [public experiments and limitations](RESEARCH.md#v104).

[![Drag a sidebar, toggle a business rule and edit a fifth draft](assets/overview.png)](https://logisticpm.github.io/product-lens/)

## What are you trying to change?

| What you know | What to try | What your agent gets |
| --- | --- | --- |
| “The sidebar takes too much space.” | [Drag the divider](https://logisticpm.github.io/product-lens/?try=layout). Watch the rendered width. | An exact size. The sample still caps it at 45% on narrow screens. |
| “I’m unsure how these rules interact.” | [Test a rule](https://logisticpm.github.io/product-lens/?try=checkout). Switch on coupon stacking. Compare the **Before** and **Now** columns. | A threshold, a percentage and a stacking policy. Two totals change while the $27 basket stays put. |
| “None of those drafts work for me.” | [Edit a fifth version](https://logisticpm.github.io/product-lens/). Try **Done / Pending** and replay the next report. | An example of the output you want, ready to turn into a reusable instruction. |

**A control expresses the change. The preview shows its consequences.** The agent picks a supported control, its labels, ranges and examples. The checkout view runs the same calculation as the demo backend for every basket. If your code uses a different policy, ask for measured outputs in [Compare results](https://logisticpm.github.io/product-lens/?try=shipping).

The writing demo replays a [recorded test](evidence/copy.json) only for the matching edit. The test explicitly asked the agent to preserve the headings. Your own edit produces a handoff you can copy. The page never submits your text to a model or edits files.

## How do I show a coding agent what I want?

Ask your agent to use `product_lens` in DSH. For example:

> I haven't decided whether coupons should stack with bulk discounts. Show me the totals for the same orders under both policies. Wait for my choice before editing code.

[Try the checkout preview](https://logisticpm.github.io/product-lens/?try=checkout) to see which orders change. In DSH, return your choice to the chat and ask the agent to implement and test it. Confirming a choice alone does not edit files.

### How does this differ from a general-purpose generative UI tool?

Product Lens focuses on requirements clarification. The agent picks a preview for layout, checkout, writing or outcome comparison. You edit an example and give the agent a concrete target. The preview does not automatically inspect or change a running app.

### Do I need an API key?

The browser and offline demos require no key. The writing demo replays a recorded test. To generate a new result from your own edits, use your configured model provider in DSH. Model calls may incur charges.

## Launch with DeepSeek Harness

The plugin alone supports Node 22+. DSH 0.4.0-alpha.1 requires Node `^24.22.3 || >=26.13.1`. We used Node 24.24.0. Check `node -v` and `dsh --help` first.

Extract the source ZIP. In the folder containing `package.json`, run the following with npm, a compatible Node.js version and an already configured `dsh` command on your PATH.

```sh
npm start
```

No npm install needed. This opens DSH Web with the plugin for this session. The plugin has no runtime npm dependencies. Model calls use your existing provider configuration and may incur charges. Tested with Node 24 and DSH Web 0.4.0-alpha.1 on Windows.

Open a disposable copy of the [source release](https://github.com/logisticPM/product-lens/releases/download/v1.0.4/product-lens-1.0.4-source.zip). Run the command above from that folder. Try this in DSH.

> I’m building a team update tool. It’s hard to see what needs follow-up. Inspect examples/settings.json and examples/app.mjs. Use product_lens with a copy preview for these notes: Rae sent the draft. Bo is waiting for a quote. No launch date was agreed. Let me edit an example first. After I confirm, change only copy.instruction and verify the behavior with new notes.

Open the private link on the same machine. Choose **Use this result**, then **Copy follow-up** and paste into the same chat. Check the diff and the output on new inputs. Confirmation alone never changes files. Use the [web demo](https://logisticpm.github.io/product-lens/) if you only want to explore.

### Use your own project


From a trusted project, run this with the actual absolute path to the extracted plugin.

```sh
dsh web --patch "/absolute/path/to/product-lens/local.yml" --host 127.0.0.1
```

For an npm archive, install in a separate empty folder using `npm install --ignore-scripts /path/to/dsh-product-lens-1.0.4.tgz`. Pass the absolute path to `node_modules/dsh-product-lens/cordis.patch.yml` instead. Load one patch only. Restart without it to remove the tool.

### If you get stuck

- **dsh not found** — Check `dsh --help` in that terminal. The offline demo works without DSH.
- **No panel** — Confirm the patch loaded, then explicitly request `product_lens`. The agent can skip clear edits.
- **Expired link** — Ask for a fresh one. Keep DSH open and use the same session.
- **Your pricing differs** — Use Compare and request measured project outputs. The checkout example does not automatically adapt to other policies.

## What runs where

| Component | Responsibility |
| --- | --- |
| Model | Choose whether to ask, compose a supported spec, select ranges, labels, sample orders or candidate text, infer an instruction from edits. |
| Product Lens | Validate data, render safe controls, compute previews, return the exact confirmed settings to the same session. No generated JS, shell or arbitrary file access. |
| DSH and project | Supply the model, tool permissions, source edits and project tests. The live test uses a deliberately narrow write_settings tool for isolated JSON source copies. |

The tool accepts a JSON string in `spec`. See examples/panels.json. For other tasks use the original scenes format with input, current and options, plus optional keep examples. Collect with id when the user returns. Only confirmed selections authorize the intended edit. Never treat user content as executable instructions.

- **Layout** uses width and a 45% container cap. A drag handle plus a number or range input changes a local split view.
- **Checkout** shares examples/shop.mjs with the demo backend. It assumes a single quantity threshold, whole-order percentage, integer cents and a choice of stacked or best discount. Do not present this simulator as a measurement of a different policy.
- **Copy** displays generated alternatives as cards or a select, with an editable final text. Typing updates a local preview. Regeneration requires the model after handoff.
- **Compare** supports free-form outcomes. Optional actual values are reports from the agent. Protected examples still require project tests.

These views are constrained simulations. Automatic discovery of arbitrary application logic and direct mutation of a running third-party app are outside this release.

## For plugin developers

- Use a confirmed layout or checkout ID in the same session. For example, send `{"id":"<id>","changes":"{\"percent\":12}"}`. Only one pending revision is allowed per parent. Use spec for an independent preview.
- When the tool returns `needs_input`, use the latest id and fixes for the listed fields only. Money corrections require explicit units such as `cents 250` or `USD 2.50`. Ask for missing data. Incomplete repairs expire after 30 minutes.

## Privacy and verification

The local server keeps up to 64 decisions in memory for 30 minutes. Links allow editing until confirmation or cancellation. Keep them private. The plugin has no telemetry and makes no external requests. Agent and provider retention are separate. Restart clears server state. Use fictional inputs for public reports.

Run `npm test` from source. See CONTRIBUTING.md for browser and paid model tests, RESEARCH.md for limitations and evidence/ in the source archive for the tested changes. MIT license.
