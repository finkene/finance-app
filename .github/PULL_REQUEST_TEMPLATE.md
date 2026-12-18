## Summary

Describe the requested change and the implemented outcome.

Closes #<!-- issue number, e.g. 1. Delete this line if there is no linked issue -->

## Motivation

Explain why this change is needed for the finance dashboard lab or application.

## Change Type

- [ ] Initial application delivery
- [ ] Dashboard enhancement
- [ ] Data integration update
- [ ] Test / validation improvement
- [ ] GitHub workflow improvement

## Bob Collaboration Notes

Document how IBM Bob supported this change:
- repository analysis
- implementation
- validation
- diff review
- PR description generation

## Validation

List the commands or checks used to validate the change. All must exit with code 0.

```bash
cd finance-app
npm ci
npm run check   # lint + typecheck + tests (single run) + build
```

- [ ] `npm run check` passes locally
- [ ] New or changed behavior has tests
- [ ] CI is green on this PR

## Feature Request Alignment

If this PR addresses a GitHub issue or enhancement request, map each acceptance criterion from the issue to the change:

| Acceptance criterion (from the issue) | Where implemented | Test or check that proves it |
| --- | --- | --- |
| | | |

Also note anything in the request that was intentionally not done.

## Screenshots / Demo Notes

Add screenshots, short recordings, or demo notes if relevant.

## Risks / Follow-Up

List known limitations, future improvements, or follow-up items.
