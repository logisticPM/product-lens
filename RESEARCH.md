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
