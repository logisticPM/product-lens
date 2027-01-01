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
