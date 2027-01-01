# Product Lens · DeepSeek Harness 交互插件

**Product Lens 正在成为自然语言与代码之间的自适应交互层。** 它是一款开源的 DeepSeek Harness 插件。需求清楚时，编程助手可以直接改代码。拿不准时，助手可以让你试算一条业务规则、拖动侧栏或改写一段 AI 输出，再按你确认的结果实施和验证。

**[直接体验](https://logisticpm.github.io/product-lens/zh.html)** · [看 30 秒视频](https://logisticpm.github.io/product-lens/Product-Lens-30s-zh.mp4) · [English](README.md)

网页体验无需安装、账号或 API Key。也可以[下载单文件离线演示](https://github.com/logisticPM/product-lens/releases/latest/download/product-lens-demo-zh.html)。

## 只改你想改的部分

已经选好满 8 件、优惠 15%、允许叠券，又想看看 12% 的效果？在同一个 DSH 对话里试试这两句话。

> 请用 product_lens 打开结算预览。满 8 件优惠 15%，允许叠券。用虚构的 7、8、9 件订单展示差别，先等我确认。

点 **Use this result**，复制页面提供的后续消息回原对话，把下面的要求一起发给助手。

> 先读回我确认的结果。用这份预览的 id 和 changes 只把折扣改到 12%，保留我的门槛、叠券选择和订单。先给我看新预览，不要改代码。

在新预览里核对保留的值。确认后，助手才能据此修改你的项目。也可以取消新草稿，继续使用上次确认的方案。此功能需要安装插件，在线演示只有单次预览。

**自适应的边界**　模型决定是否提问、选哪种预览和提供哪些样例。插件提供受限控件、校验和会话内的确认记录。实际项目的源码修改和测试由编程助手完成。当前版本没有自动接管任意运行中的网页。参见[公开实验与限制](RESEARCH.md#v104)。

[![拖动布局、切换业务规则、改写一个示例](assets/overview-zh.png)](https://logisticpm.github.io/product-lens/zh.html)

## 哪个细节最难说清楚？

| 你的想法 | 直接试一试 | 交给 AI 的内容 |
| --- | --- | --- |
| “侧栏再窄一点。” | [拖动分隔线](https://logisticpm.github.io/product-lens/zh.html?try=layout)，看右侧写作空间如何变化。 | 具体宽度。示例在窄屏仍保留 45% 的上限。 |
| “两种优惠一起用，谁会受到影响？” | [试一条业务规则](https://logisticpm.github.io/product-lens/zh.html?try=checkout)，打开叠加开关，对照调整前后两列。两笔实付变化，没用券的那笔仍是 $27。 | 满件门槛、优惠比例、是否叠加。 |
| “四种周报都不太对。” | [直接改写第五种](https://logisticpm.github.io/product-lens/zh.html)，试试「已完成 / 待跟进」，再看下一份周报。 | 一条输入和理想输出，供编程助手提炼生成规则。 |

**交互控件让你表达怎么改，规则可视化让你看见改了会怎样。** 模型在支持的控件中选择类型、范围、标签和样例。示例结算器会调用与示例后端相同的函数，逐笔重算。项目规则不同时，请用[对比结果](https://logisticpm.github.io/product-lens/zh.html?try=shipping)核对项目实测值。

周报页面仅在改写与历史样例相同时显示[实测回放](evidence/copy.json)。当时的测试脚本明确要求保留栏目名。自定义改写只生成可复制的指令，网页不调用模型，也不会修改文件。中文演示使用译文，插件的固定操作界面为英文，模型可生成中文控件标签和内容。

## 怎么让 AI 编程助手理解我想要的结果？

在 DSH 对话中请助手调用 `product_lens`，例如：

> 我还没决定满件折扣和优惠券能不能叠加。请用同一组订单展示两种规则的实付金额，等我选好再改代码。

在[结算演示](https://logisticpm.github.io/product-lens/zh.html?try=checkout)中切换叠加选项，看看哪些订单受影响。在 DSH 中，把确认的结果交回对话，再让助手实现规则并测试。单击确认不会修改文件。

### 和通用生成式 UI 工具有什么区别？

Product Lens 专门用来澄清需求。助手从布局、结算、文案和结果对比四类预览中选择合适的控件。你可以直接修改示例，把期望的结果交给助手。预览不会自动读取或改动正在运行的应用。

### 需要 API Key 吗？

在线和离线演示都不需要密钥。演示中的周报回放来自已记录的测试。要让模型根据自己的修改生成新结果，请在 DSH 中使用已配置的模型服务，调用可能产生费用。

## 接入 DeepSeek Harness


插件自身支持 Node 22+，但 DSH 0.4.0-alpha.1 要求 Node 版本满足 `^24.22.3 || >=26.13.1`。本次使用 24.24.0。先用 `node -v` 确认版本。

本机还需要 npm 和已配置模型的 DeepSeek Harness。终端应能运行 `dsh --help`。

解压源码包，在包含 `package.json` 的目录运行以下命令。无需安装插件依赖。

```sh
npm start
```

在[源码包](https://github.com/logisticPM/product-lens/releases/download/v1.0.4/product-lens-1.0.4-source.zip)的解压副本中启动后，可以直接对 DSH 说：

> 我在做周报工具，看完还是不清楚哪些事情需要跟进。请查看 examples/settings.json 和 examples/app.mjs，用 product_lens 的 copy 预览让我先改一条例子。记录是「小芮发了初稿，小博在等报价，发布日期未定」。确认后只改 copy.instruction，再换一批记录验证。

在同一台电脑打开私有链接，选定后点 **Use this result**，再点 **Copy follow-up**，把指令粘回原对话。检查源码差异与新样本。真实模型可能产生费用。

### 在自己的项目中使用


在受信任的项目目录运行以下命令，把路径换成插件文件的真实绝对路径。只加载一个补丁。重启时去掉补丁即可停用。

```sh
dsh web --patch "/absolute/path/to/product-lens/local.yml" --host 127.0.0.1
```

也可以在独立空目录中执行 `npm install --ignore-scripts /path/to/dsh-product-lens-1.0.4.tgz`，再将上面的路径换成 `node_modules/dsh-product-lens/cordis.patch.yml` 的绝对路径。

## 给插件开发者

- 在同一会话中用已确认的布局或结算预览 id 和 changes 修改参数，例如 `{"id":"<id>","changes":"{\"percent\":12}"}`。同一份方案只能有一个待确认的修订。新建独立方案仍可用 spec。
- 预览返回 `needs_input` 时，只用最新的 id 和 fixes 补充列出的字段。金额修复需明确标注单位，如 `cents 250` 或 `USD 2.50`。缺少数据时请询问用户。未完成的修复会在 30 分钟后失效。

## 常见问题与边界

- 找不到 dsh 时，先检查本机 DSH 安装和 PATH。只想试用可直接打开离线 HTML。
- 没有生成控件时，确认已加载补丁，在对话中明确要求使用 `product_lens`。模型可能跳过明确的修改。
- 链接有效期为 30 分钟。请勿分享链接或放入 Issue。重启后需重新生成。
- 结算示例只适用于整单满件折扣、按美分舍入以及优惠叠加或二选一的规则。其他项目需要复核实际计算逻辑。侧栏预览和文案候选也不能替代原项目验证。
- 插件不收集遥测，预览服务只监听本机。模型服务和聊天记录遵循各自配置。

运行 `npm test` 做本地检查。[研究记录](RESEARCH.md) 和 [验证结果](evidence/) 说明了哪些结论来自自动化代测。欢迎用虚构示例提交体验反馈。采用 MIT 许可证。
