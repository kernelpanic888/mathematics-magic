# Verification evidence — 2026-12-06

## Execution record
GitHub Actions run: https://github.com/kernelpanic888/mathematics-magic/actions/runs/47694327678

- Reference authorization model: **2 / 2 tests passed**
- Firestore Security Rules (local emulator, synthetic accounts): **24 / 24 tests passed**
- Mutation test: **DETECTED** — intentionally weakening the role field whitelist triggered the expected denial-test failure `FB-SEC-001`
- CI platform: Ubuntu latest, Node.js 22, Java 21
- Firebase CLI 15.38.1, firebase 13.4.0, rules-unit-testing 6.0.0 (declared direct dependency versions)

## Claim boundaries
The evidence is limited to the laboratory's stated scenarios, synthetic fixtures and checked rules. It is not a security audit of a client product. Invitation-only Firebase Authentication flows, token issuance, backend Admin SDK, IAM, live deployments and security compliance are **not verified**.

No client data, access tokens, project credentials, or live Firebase project was used.

The interactive GitHub Pages page is a policy **visualizer**, not the emulator itself.
