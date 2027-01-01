# Product Lens · DeepSeek Harness 交互插件

[English](README.md) · [30 秒中文视频](assets/Product-Lens-30s-zh.mp4) · [中文离线演示](product-lens-demo-zh.html)

**同一笔 $120 的订单，顾客应该付 $108 还是 $99？** 拿不准时，先动手试试。Product Lens 让你在 AI 写代码之前看到选择对不同订单的影响。

![打开叠加开关后，最后一笔订单实付从 108 美元变为 99 美元](assets/discounts-zh.png)

## 第一次体验

1. 下载并用浏览器打开 `product-lens-demo-zh.html`。在 GitHub 文件页选择 Download raw file。无需服务器、模型或密钥。
2. 打开「允许折扣和优惠券叠加」。看最后一笔订单，$120 打九折后再减 $9，顾客只需付 $99。
3. 把优惠比例调到 15%，再把门槛提高到 8 件。买 10 件的顾客付 $93，买 6 件的顾客失去满件折扣。
4. 点「查看我的选择」，再点「复制给编程助手」。你可以自行决定是否把它粘贴到编程对话中。离线演示不会修改文件。

还可以拖动笔记侧栏、改写 AI 摘要，或输入候选结果之外的答案。中文离线版使用翻译后的示例，真实插件的固定操作界面为英文，模型可生成中文标题、控件标签和内容。

## 接入 DeepSeek Harness

插件自身支持 Node 22+，但 DSH 0.4.0-alpha.1 要求 Node 版本满足 `^24.22.3 || >=26.13.1`。本次使用 24.24.0。先用 `node -v` 确认版本。

本机还需要 npm 和已配置模型的 DeepSeek Harness。终端应能运行 `dsh --help`。

解压源码包，在包含 `package.json` 的目录运行以下命令。无需安装插件依赖。

```sh
npm start
```

第一次请在解压的示例副本中使用。可以直接把下面这段话发给 DSH。

> 请查看 examples/settings.json 和 examples/shop.mjs。我想鼓励顾客多买一些，但还没想好门槛和优惠券能否叠加。请用 product_lens 的 checkout 预览，生成中文控件，并包含一笔买 10 件、每件 $12、优惠券 $9 的订单。等我确认后，只修改 checkout 配置并测试门槛前后和优惠券叠加的情况。

在同一台电脑打开私有链接，选定规则后点击 **Use this result**，再用 **Copy follow-up** 把后续指令粘回原对话。等 Agent 修改后，检查源码差异与测试结果。使用真实模型可能产生费用。

### 在自己的项目中使用

在受信任的项目目录运行以下命令，把路径换成插件文件的真实绝对路径。只加载一个补丁。重启时去掉补丁即可停用。

```sh
dsh web --patch "/absolute/path/to/product-lens/local.yml" --host 127.0.0.1
```

也可以在独立空目录中执行 `npm install --ignore-scripts /path/to/dsh-product-lens-1.0.2.tgz`，再将上面的路径换成 `node_modules/dsh-product-lens/cordis.patch.yml` 的绝对路径。

## 常见问题与边界

- 找不到 dsh 时，先检查本机 DSH 安装和 PATH。只想试用可直接打开离线 HTML。
- 没有生成控件时，确认已加载补丁，在对话中明确要求使用 `product_lens`。模型可能跳过明确的修改。
- 链接有效期为 30 分钟。请勿分享链接或放入 Issue。重启后需重新生成。
- 结算示例只适用于整单满件折扣、按美分舍入以及优惠叠加或二选一的规则。其他项目需要复核实际计算逻辑。侧栏预览和文案候选也不能替代原项目验证。
- 插件不收集遥测，预览服务只监听本机。模型服务和聊天记录遵循各自配置。

运行 `npm test` 做本地检查。[研究记录](RESEARCH.md) 和 [验证结果](evidence/) 说明了哪些结论来自自动化代测。欢迎用虚构示例提交体验反馈。采用 MIT 许可证。
