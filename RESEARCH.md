# Why edit one result?

A recurring moment in our coding sessions was “I know what feels wrong but I don't know the rule yet.” A user can sometimes correct one result long before they can specify every edge case. Earlier prototypes compared parameters, free exploration, examples and direct edits.

Two questions from Elicitive User Interfaces and CoPref shaped this design. What can the person already express? What might they discover by reacting to an example? We use these questions as design inspiration. V1 does not implement a validated preference estimator.

In a small internal simulation with the same acceptance checks, both clarification and direct interaction preserved both locked examples after repairs. The two runs passed 14/24 and 16/24 unseen checks respectively. The interaction run substituted four clicks for ten typed characters and two clicks. Both asked about a settled case. These are simulated actions, and the comparisons confound model variation with interface effects. They do not establish a human time saving or lower cognitive load.

## Decisions for V1

- Give the agent the decision to offer a Lens. Specific instructions can go straight to code.
- Remove already supplied inputs by normalized text. Among remaining cases, show the one with most unique output strings, breaking ties by order. This inexpensive heuristic cannot establish which difference matters most.
- Offer editable results. A choice applies to that example. The agent must still infer scope and test a different input.
- Leave the conversation and editor in the host. No background transcript collection.

## What could change our minds?

If people consistently answer faster in chat, never edit suggestions, or cannot predict neighboring results after a Lens, simplify or remove that intervention. Track abandoned sessions and needless prompts alongside successful changes. Ask whether someone would choose it again on a real task.

## V1 release checks

We used three isolated settings copies and the deepseek-flash route. The model received the interactive tool contract, current settings, a request to use the tool and fictional examples. Operator actions came from browser automation. This tests tool composition within a supported vocabulary. It does not measure spontaneous invocation, subjective effort, arbitrary project support or human preference.

- Layout changed 260 to 207 px. The independent page measured 162, 207 and 207 px at 360, 723 and 1200 px wide.
- Checkout changed 6 items at 10% with best savings to 8 at 15% with stacking. Five preview totals matched the application. Twelve further checks used separate arithmetic for boundaries, rounding and large coupons.
- Recaps used a custom Done / Pending edit. A model-written reusable instruction was tested on the original plus two new notes. Checks cover headings, names and sample leakage. Factual accuracy requires more evaluation.

The evidence files show successful runs after debugging. Early trials failed because of ambiguous spec instructions, non-JSON undefined fields and a browser test inheriting the preview page CSP. The final layout run was separate. No success rate is inferred. Recorded examples do not guarantee future outcomes.

## v104

### Can we reduce the effort of explaining a change?

Product Lens is evolving into an adaptive interaction layer between natural language and code. We want people to decide what the software should do, even when they cannot yet describe the change precisely.

In a simulated coding study we compared three ways to finish two visual tasks. One task changed a desktop layout. The other changed a theme and card styling. Each arm ran three times per task with the DeepSeek Harness agent loop and deepseek-flash. We checked the saved styles in Chrome at additional viewport widths. A separate, task-specific prototype connected live controls to the confirmation service. This adapter is outside the released plugin.

The initial 18 runs had two problems. The agent sometimes edited before clarifying, and the scoring required an intermediate theme even if the first draft already matched the final goal. In the follow-up we hid editing tools during the clarification turn and scored only the final state.

| Follow-up, six runs per arm | Passed | Extra text replies | Draft corrections including manual edits | Total automated seconds |
|---|---:|---:|---:|---:|
| Ordinary chat | 6 | 4 | 4 | 24.47 |
| Clarify first | 6 | 6 | 0 | 16.12 |
| Direct adjustment | 6 | 0 | 5 | 14.78 |

Direct adjustment traded typing for 27 control changes and five confirmations. It saved only 1.34 seconds across six runs compared with asking first. The simulated user knew the target. Timing includes model requests, automatic interaction, writeback and render checks. It excludes integration work and human reading, decision and input time. The two tasks and repeated runs do not establish a human productivity gain. A separate routing study saw no automatic activation in 24 eligible plugin runs on constrained configuration tasks. Explicitly ask for a preview if the agent skips it.

### 交互能减少反复解释吗？

我们用桌面布局与主题两类任务，对比普通对话、先澄清和直接调整。每组每题运行三次。首轮有模型未先澄清就修改的情况，评分也曾要求已符合最终目标的方案退回中间步骤。补测先隐藏写入工具来保证澄清，并只按最终状态评分。

补测三组都通过了六次验收。直接操作省去了追加文字，但需要 27 次控件调整和 5 次确认。相对主动澄清，六次累计只快 1.34 秒。代测预先知道目标，未计算真人阅读、思考和操作时间。真实页面控件来自实验专用适配器，未随插件发布。另一轮受限配置任务中，安装插件的 24 次代测均未主动打开预览。若模型跳过这一步，可以明确要求调用 product_lens。

### Reproduce the release checks / 复核发布版本

Run `npm test` from the source ZIP. The tests cover independent previews, session isolation, partial repairs, concurrent edits, cancellation and confirmed settings. The opt-in live test in [CONTRIBUTING.md](CONTRIBUTING.md) uses synthetic data and a paid model. These checks validate the release contract. They do not reproduce the research prototype or measure user satisfaction.

在源码包中运行 `npm test`。真实模型测试使用虚构数据并产生 API 费用，详见[贡献指南](CONTRIBUTING.md)。测试验证插件行为，不能代替真人体验研究。
