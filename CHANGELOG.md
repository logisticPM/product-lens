# Product Lens v1.0.4 · Keep confirmed choices

- Revise a confirmed layout or checkout without rebuilding the rest.
- Correct missing fields in stages with explicit money units.
- Reject competing drafts, stale revisions and cross-session access.
- Update bilingual onboarding and publish research limitations.

# Product Lens v1.0.3 · Show your coding agent what you mean

[Try it now](https://logisticpm.github.io/product-lens/) · [中文体验](https://logisticpm.github.io/product-lens/zh.html) · [30-second video](https://logisticpm.github.io/product-lens/Product-Lens-30s.mp4) · [中文视频](https://logisticpm.github.io/product-lens/Product-Lens-30s-zh.mp4)

- [Drag a divider](https://logisticpm.github.io/product-lens/?try=layout) and give your agent an exact width.
- [Toggle a business rule](https://logisticpm.github.io/product-lens/?try=checkout) and compare the affected examples side by side.
- Edit a team update. Replay a recorded run for the matching example, or copy your own edit into a coding chat.

The browser demo runs locally and never writes code. For the plugin, extract product-lens-1.0.3-source.zip and run `npm start` with DSH configured. DSH 0.4.0-alpha.1 requires Node `^24.22.3 || >=26.13.1`. Tested with 24.24.0. See the [setup guide](https://github.com/logisticPM/product-lens#launch-with-deepseek-harness).

# Product Lens V1 · v1.0.2

中文用户可下载 product-lens-demo-zh.html 和 Product-Lens-30s-zh.mp4。源码内附 README.zh-CN.md。

## Should this customer pay $108 or $99?

Try a checkout rule before asking your agent to change code. Open **product-lens-demo.html** locally and turn on **Combine the discount with coupons**. The last order drops from $108 to $99. The demo works offline.

### First release

- Explore a checkout rule, adjust a sidebar, rewrite an AI recap or compare two outcomes.
- Launch the plugin with `npm start` from the source folder if you already have DSH on your PATH.
- Hand a confirmed decision to the same chat. Review the source diff and verify the behavior in your project.

### Which download?

| File | Use it for |
| --- | --- |
| product-lens-demo.html | Try the interactive demo without installing anything |
| Product-Lens-30s.mp4 | Watch the English walkthrough |
| product-lens-1.0.2-source.zip | Run the plugin, inspect the sample and reproduce the checks |
| dsh-product-lens-1.0.2.tgz | Install the package into an existing local setup |
| SHA256SUMS.txt | Check downloaded files |

Tested with DSH Web 0.4.0-alpha.1 on Windows. This is an independent community project. The checkout simulator uses a specific example policy. It does not discover arbitrary pricing logic. Confirmation requires returning to the chat. No telemetry. MIT license.

**Feedback wanted** — What rule in your own project would you rather try than explain? Please share a fictional example and omit private links.
