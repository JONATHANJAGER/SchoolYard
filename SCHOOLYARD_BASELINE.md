# SchoolYard 2.0 — baseline inventory

Baseline production commit: 189c08ad5b32e2e509da76a46d26cfd4628a6e8d. Development inventory commit: 7d0ea4d31f126cc29822d652fa5dd7abc1b30a88. Audit date: 2026-12-15.

## Verified source inventory
- Parsed curriculum JSON version 2026.11.04-nine-course-v2: 9 courses, 36 weeks, 144 lessons, 180 weekly assessment questions, 7 projects, 7 certification entries.
- Repository tree: 36 weekly guides, 7 project briefs, and supporting MASS training materials.
- Frontend routes and UI are in index.html, app.js, styles.css, layout-v4.css and lab-upgrade assets. It uses static HTML/JS and browser speech synthesis; there is no Claude integration in the inspected application code.
- Firebase client sync exists; deployed authentication, Firestore rules, account isolation, and actual device synchronization have NOT been verified.
- Browser progress export/import and existing lesson lock rules must be preserved. A ZIP/source backup does not by itself back up live learner data. Export progress privately before any later migration/reset.

## Development sequence
1. Preserve curriculum and schema. Review instructor and navigation code; independently review baseline.
2. Add a mobile classroom route using existing lesson identifiers and unlock rules. Add safe replay/restart without removing earned completion or grades; keep destructive reset separate.
3. Disable legacy instructor from active UI, preserving code in version history. Build a provider-neutral interface, then a secure authenticated Claude backend with secrets, quotas, and failure states; no public API keys.
4. Verify sync, real-device audio, lesson navigation, original certification practice tests, and migration/rollback. No live deployment without owner approval.

## Baseline content blob IDs
Preserve these content files through the initial UI/instructor upgrades; intentional curriculum changes need a separately reviewed diff.

```text
fc14ac5809bb2eebf441c7fc4617f484e905d0a0  data/curriculum.js
a1680cae9129cf238cb9ca6ed20b157eea336475  data/curriculum.json
1b2c8a21c4af25315600ad7795faefd0d265d18b  materials/Gemini_Nine_Course_Architecture_Source.docx
a6438fab4660efc9480a6772ca61c76f3dd53aab  materials/mas-private-communication/README.md
99e29aa134c6a5aea21369085369e4ed439b79ea  materials/mas-private-communication/instructor-guide.md
7e6622bc13c6aa0e3f668986e56ad3970ef82bc2  materials/mas-private-communication/mas_simulator.py
8de5b0c56cb3e9282f8599df5466bdd343ec6ebe  materials/mas-private-communication/student-guide.md
85be17e03aba67d1aaae0c1ed977950414732b86  materials/mas-private-communication/test_mas_simulator.py
3238535c99dc180d5de1a74c3e3492d799dfb652  materials/project-briefs/project-1.md
b7ef25c1b22ce0cc09e3e8e471e3f686d1600cd5  materials/project-briefs/project-2.md
2d8486ddad814d5010249bbfe3bf8890f31f42b2  materials/project-briefs/project-3.md
96aaa54d8943650c0c35a2d5a2c5e6819719f915  materials/project-briefs/project-4.md
075fef68172a29df3a6e1edcdeee9dba56561b09  materials/project-briefs/project-5.md
121e3787cb6c021d1efd4047bcd4a7915e646b42  materials/project-briefs/project-6.md
1f053e5a241fc93e4cb15cf9561a27fd02c956fa  materials/project-briefs/project-7.md
13ae536873ea3da2c5e8d994791641c7053508ef  materials/weekly-guides/week-01.md
147e24669b68ff221ec502f9818273d1a29ea21d  materials/weekly-guides/week-02.md
ea5a5167dd02a7b4d15841fd23431df816efe155  materials/weekly-guides/week-03.md
5196671f1ccc282da2f23cc0ec7029e7acbf412f  materials/weekly-guides/week-04.md
170e0cfc2b41c1b4b9ea8b5024c8903ce1073ee0  materials/weekly-guides/week-05.md
ac78df137e7502a1543e51e817825db901090b64  materials/weekly-guides/week-06.md
28be381c58fb997ef812d9c8e41d3a2fd7d883aa  materials/weekly-guides/week-07.md
d4e9a6c83a1f68ab6666f2a1cab64cf5278bb650  materials/weekly-guides/week-08.md
ea86f71b7c568b723b47c72a92c9d2dfc9f466b6  materials/weekly-guides/week-09.md
4e6c80a726ff7848f8a6ce88943ecc7d337a1258  materials/weekly-guides/week-10.md
415b5d946fb7720e1a65315a9d057207fc427fad  materials/weekly-guides/week-11.md
63c4242106a33b5f5ef60e9746f50e0697ff47ea  materials/weekly-guides/week-12.md
5a98f817ebad469b4c54d1177b97dc05d5c46b84  materials/weekly-guides/week-13.md
9a0c7429a16e03a51dcd282de3c087b36e77950c  materials/weekly-guides/week-14.md
8f1a0fb51081c8e083295d4a2ff3e5dd94e5f3a8  materials/weekly-guides/week-15.md
cd54bfe2b3dd1f3ce74caf4c46fbdec0caeae88c  materials/weekly-guides/week-16.md
953963d61f2e58e7303bb7a23184014bff1ca417  materials/weekly-guides/week-17.md
241bf927270808d336583cbfc76918a39e87342e  materials/weekly-guides/week-18.md
819f6ffca220cdbd9f8590551dcfae0b3cc61271  materials/weekly-guides/week-19.md
2e0c3fca271ce40d521b4d80810cb469942bf34b  materials/weekly-guides/week-20.md
fca3cd88cfe859c64f43fa1fa7fcd2e474648b23  materials/weekly-guides/week-21.md
939361fe9d2530609b13c969f894876432d99b84  materials/weekly-guides/week-22.md
6093bd08c7bf759ab8b5812494dd6853588c3b08  materials/weekly-guides/week-23.md
374cc051d9287e1fac2d48d50ddc3cef46f0b2ea  materials/weekly-guides/week-24.md
6e012cc454229efa94fe9fa7d0f2366f9563df05  materials/weekly-guides/week-25.md
5b7e07b07ca0871bfc0058b6eb62a6cbbc4092a3  materials/weekly-guides/week-26.md
a7a0468febe11788254f8175e10950aae18fe74a  materials/weekly-guides/week-27.md
b862c1de06ae805a66492e76ab405f4382f6af11  materials/weekly-guides/week-28.md
4645c87d6c3fa62b2324a50f6f91c744254b846a  materials/weekly-guides/week-29.md
cddd32329e2b3c00ca66eb91768a56ae31db5111  materials/weekly-guides/week-30.md
255fb2182fb7893017ed295f21b2d5311e0e508e  materials/weekly-guides/week-31.md
499b3adce72ee0d3812e229daa24d57bdfb5f7d3  materials/weekly-guides/week-32.md
9278a74835ee115bfbc82211e13ebefe17433991  materials/weekly-guides/week-33.md
cf8183b694d25486ca405fdf372dafbb0ab0429a  materials/weekly-guides/week-34.md
69f865897c75ea8558ec958babcdb4285e683cf5  materials/weekly-guides/week-35.md
d7271ac810bf5e1e90e99504996c7bc7ada30f9b  materials/weekly-guides/week-36.md
```

## Gate status
Curriculum count and source inventory: verified. Full content accuracy, app runtime, live sync, and independent Claude review: pending. No production changes made.
