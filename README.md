# Product Lens for DeepSeek Harness

[简体中文](README.zh-CN.md) · [中文演示](product-lens-demo-zh.html) · [中文视频](assets/Product-Lens-30s-zh.mp4)

**Would you charge $108 or $99?** Try a checkout rule, see who pays more and give your coding agent a concrete decision.

[Watch the 30-second demo](assets/Product-Lens-30s.mp4) · [Download the offline demo](product-lens-demo.html) · [Research notes](RESEARCH.md)

![Checkout preview with the $120 basket dropping from $108 to $99 when both offers apply](assets/discounts.png)

## First minute

1. Open [product-lens-demo.html](product-lens-demo.html). On GitHub, use **Download raw file**, then open the saved HTML in your browser. No server, installation or API key required.
2. Turn on **Combine the discount with coupons**. Watch the last basket drop from **$108 to $99**.
3. Set **Discount percent** to 15 and **Items needed** to 8. The last basket now costs **$93**. The six-item order loses the bulk discount.
4. Click **Review my choice**, then **Copy for my agent**. The demo only prepares text. You decide whether to paste it into your coding chat.

## Launch with DeepSeek Harness

The plugin alone supports Node 22+. DSH 0.4.0-alpha.1 requires Node `^24.22.3 || >=26.13.1`. We used Node 24.24.0. Check `node -v` and `dsh --help` first.

Extract the source ZIP. In the folder containing `package.json`, run the following with npm, a compatible Node.js version and an already configured `dsh` command on your PATH.

```sh
npm start
```

No npm install needed. This opens DSH Web with the plugin for this session. The plugin has no runtime npm dependencies. Model calls use your existing provider configuration and may incur charges. Tested with Node 24 and DSH Web 0.4.0-alpha.1 on Windows.

Paste this into the local DSH chat in a **disposable source copy**.

> Inspect examples/settings.json and examples/shop.mjs. I want to reward bigger baskets but I’m unsure about the threshold and coupon stacking. Use product_lens with the checkout preview. Include 10 items at $12 each with a $9 coupon. Wait for my choice. Then update only the checkout section and test the boundaries.

Open the private link on the same machine. Choose a rule, click **Use this result**, then paste **Copy follow-up** into the same chat. The agent should edit and test the example. Check the diff and test output before accepting. Confirmation alone never changes files.

### Use your own project

From a trusted project, run this with the actual absolute path to the extracted plugin.

```sh
dsh web --patch "/absolute/path/to/product-lens/local.yml" --host 127.0.0.1
```

For an npm archive, install in a separate empty folder using `npm install --ignore-scripts /path/to/dsh-product-lens-1.0.2.tgz`. Pass the absolute path to `node_modules/dsh-product-lens/cordis.patch.yml` instead. Load one patch only. Restart without it to remove the tool.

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

## Privacy and verification

The local server keeps up to 64 decisions in memory for 30 minutes. Links allow editing until confirmation or cancellation. Keep them private. The plugin has no telemetry and makes no external requests. Agent and provider retention are separate. Restart clears server state. Use fictional inputs for public reports.

Run `npm test` from source. See CONTRIBUTING.md for browser and paid model tests, RESEARCH.md for limitations and evidence/ in the source archive for the tested changes. MIT license.

