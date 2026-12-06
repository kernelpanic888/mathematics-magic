# Firebase Security Audit Lab (training demo)

**Status: reference-policy implemented; Firestore emulator results pending.** This project is independent, contains **only synthetic data**, and does not include any client code.

Static visualizer: https://kernelpanic888.github.io/mathematics-magic/firebase-security-audit-lab/

## What it demonstrates
- Roles: employee, trainer, manager, coordinator, admin.
- Traceable claims FB-SEC-001..010 and explicit out-of-scope FB-AUTH-011, FB-SERVER-012, FB-DEPLOY-013.
- Interactive authorization matrix and an intentional privilege-escalation mutation.
- Firestore Security Rules, runnable emulator tests, and a mutation detection script.

## Run locally

Requires **Node.js 22+**, **Java 21+**, and internet access to install the npm packages.

```bash
npm install
npm run test:policy
npm run test:firestore
npm run test:mutation
```

The `demo-` Firebase project ID prevents accidentally accessing production services. Tests use `@firebase/rules-unit-testing` and run with Firestore Emulator on localhost:8080. No Firebase credentials are required.

## Important boundaries
The GitHub Pages site runs a **JavaScript reference-policy simulation**. It does NOT run the Firebase emulator in the browser and does not assert an audit of The Plastics Clinic. The test scripts have not yet been executed against Firestore in the original build environment because npm registry resolution was unavailable. Running the three commands above on a network-enabled host is required before claiming emulator verification.

For the register and the explicit exclusions, see [docs/CLAIMS.md](docs/CLAIMS.md).

### Methods
- Static visual model: can an operation be allowed by the intentionally simplified authorization policy?
- Real rules tests: Firebase emulator evaluates Firestore Security Rules with mock signed-in users and trusted test fixtures.
- Mutation: deliberately remove profile field whitelist, then require test FB-SEC-001 to fail for the right reason.

This is educational, not a penetration-testing service or production certification.
