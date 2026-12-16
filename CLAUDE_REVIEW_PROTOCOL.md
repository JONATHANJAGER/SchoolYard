# SchoolYard Academy — independent review protocol

Scope: development/schoolyard-2.0. Keep the production main branch unchanged until the owner approves release. This is a documented human-supervised gate, not an active Claude API or GitHub integration.

## Roles
- ChatGPT: implement discrete changes, document them, run tests, and respond to findings.
- Claude: independent, read-only review of the exact commit or diff; no parallel code edits, merges, deployments, or access to credentials.
- Owner: approves scope changes, paid services, production merges/deployments, and final release.

## Required checkpoints
1. Baseline curriculum inventory and preservation (lessons, quizzes, progress schema; archive David's functionality without deleting it).
2. Mobile School navigation, classroom UI, lesson restart/resume, course selection, accessibility.
3. Instructor/backend interface and Claude integration: authentication, authorization, input validation, secret handling, rate/cost limits, failure handling, and privacy.
4. Cross-device progress sync and conflict handling; verify no student data loss.
5. Voice/audio playback in supported mobile environments; document operating-system restrictions and verify real-device behavior.
6. Original certification practice questions, answer rationales, scoring, and objective coverage; do not reproduce proprietary exam questions.
7. Release candidate: regression tests, security checks, mobile and desktop tests, data migration/rollback, and owner approval.

## Review gate for each major change
- Record the base/head commit SHAs, affected files, acceptance criteria, and reproducible test commands/results.
- Give Claude the exact diff, relevant non-sensitive files, acceptance criteria, and test evidence. Ask for findings sorted by Severity: Blocker, High, Medium, Low, with file/line references, impact, evidence and suggested corrections. Ask it to distinguish verified results from hypotheses and untested claims.
- Claude must not receive API keys, tokens, personal student data, or production configuration secrets. Public source code must not contain credentials.
- ChatGPT triages each finding, documents accepted/rejected/deferred decisions with reasons, implements accepted corrections, and re-runs relevant tests.
- Re-review material fixes. Do not mark a gate passed while material findings remain unresolved, required tests are missing, or independent review has not actually been received.
- Record review date, reviewer, reviewed SHA, findings, test evidence, status (pending / blocked / passed), and owner release approval when applicable.

## Independent reviewer prompt
Review the SchoolYard Academy change against its acceptance criteria. Identify correctness, security, data-integrity, accessibility, mobile compatibility, and maintainability defects. Check that existing curriculum and progress remain intact. Cite precise files and lines and explain reproducible evidence; label assumptions. Report severity and recommend fixes. Do not change code or deploy anything. Do not claim tests were run unless you ran them or verified supplied output. End with a pass/block recommendation and outstanding tests.

Until an authorized Claude review connection or manual handoff is available, keep each independent review gate pending. No production deployment or spending without owner approval.
