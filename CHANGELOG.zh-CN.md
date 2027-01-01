# Product Lens v1.0.4 · 保留已确认的选择

- 同一会话可单独修改已确认的布局或结算参数。其他选择和示例订单保持不变。
- 补齐无效字段时保留已验证的输入，金额必须注明单位。
- 阻止并发覆盖、过期修订和跨会话误用。
- 更新中英文使用指南及公开实验记录。

# Product Lens v1.0.3 · 说不清怎么改？直接试给 AI 看

[直接改写第五种周报](https://logisticpm.github.io/product-lens/zh.html) · [拖动侧栏](https://logisticpm.github.io/product-lens/zh.html?try=layout) · [试一条业务规则](https://logisticpm.github.io/product-lens/zh.html?try=checkout)

调整控件，把含糊的要求变成具体选择。切换规则，立即看到不同样例的变化。中英文演示无需安装或密钥。只有与已测样例匹配时才显示历史回放。自定义改写可以复制给编程助手。

使用插件时解压 product-lens-1.0.3-source.zip，配置 DSH 后运行 `npm start`。建议使用 Node 24.24.0，详见[中文文档](https://github.com/logisticPM/product-lens/blob/main/README.zh-CN.md)。

# Product Lens V1 首次开源发布 · v1.0.2

商品打九折后，还可以再用优惠券吗？打开中文离线演示，切换一次开关，看同一笔订单的实付金额从 $108 变成 $99。

- **先试用**　下载 product-lens-demo-zh.html，直接用浏览器打开。
- **看视频**　Product-Lens-30s-zh.mp4 为中文 30 秒演示，另附 SRT 字幕。
- **接入 DSH**　解压 product-lens-1.0.2-source.zip，在源码目录执行 `npm start`。需要已配置的 DSH 和 Node.js。
- **独立安装包**　dsh-product-lens-1.0.2.tgz 适用于已有本地环境。SHA256SUMS.txt 提供文件校验值。

V1 还支持侧栏调整、AI 文案改写和结果对比。示例结算器只覆盖特定规则。确认后需回到原对话，让 Agent 执行修改和验证。真实插件的固定界面为英文。

这是独立社区项目。欢迎分享一个你更想动手试、很难用一句话说清的规则。请使用虚构数据，勿公开密钥、会话链接或私人项目内容。
