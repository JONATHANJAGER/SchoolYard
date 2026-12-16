# SchoolYard 2.0 – Review response, December 16, 2026
Release remains BLOCKED. Development branch only; no deployment, Firebase enablement, or API charges.

## Candidate remediation
- H1: disabled broken Firebase scripts; cloud sync remains OFF, not fixed.
- H2: revision-aware three-way local merge on each save; preserve completed lessons, best scores, notes, independent edits, and concurrent histories. Storage events refresh clean inactive state. Concurrent edits to the same note retain both versions. Replacements use a generation guard. This does not provide transactional cross-tab guarantees for truly simultaneous localStorage writes; re-review this and test stale page/UI behavior.
- H3: invalid stored state is retained and copied to a recovery key; banner and raw export; normal writes blocked until compatible import or explicit reset.
- H4: archives additive, previous local state archived on replacement. Legacy curriculum remains uncredited.
- M3: validate progress fields on load/import, reject malformed records. Re-review backward compatibility and all key ranges. Self-study only; client grades are not authoritative.
- M1/M2/L1: focus and scroll selected course on Mobile School; render a locked lesson route with navigation; course-specific reader backlink.
- M4: scope-specific service worker cache and release ID; same cache-first strategy for precached app shell; only navigation receives HTML fallback. Verify service-worker upgrade/offline on real browser.
- M6: completed lesson practice resets only in-memory knowledge checks; completion and grades unchanged. Notes and lab evidence remain intentionally editable.
- L2: improved mobile input font size and Mobile School touch targets; remaining header controls and safe-area insets need device review.

## Checks
Node syntax checks for app.js, progress-store.js, service-worker.js passed. Five local Node regression tests pass (run node --test tests/progress-store.test.js).
Browser test script is provided, but cannot run here because system Chromium wrapper has no browser executable and Playwright browsers are absent. Browser behavior, real iPhone and service worker upgrades are UNVERIFIED. A preview must use a separately isolated origin, not the production storage origin.
Curriculum files unchanged. No release pass claimed.

## Pending
Claude re-review on candidate commit. Firebase authentication/rules/transactional sync and separate per-user local data, secure Claude backend, original certification item bank, real-device speech and lock-screen audio, grade rules and weights, accessibility/safe-area, local-storage race testing, and all payment/deployment decisions.
