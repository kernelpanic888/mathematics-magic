# Claim register / Boundary of claims

All cases use **synthetic accounts and records**.

| ID | Claim / testable expectation | Evidence required |
| --- | --- | --- |
| FB-SEC-001 | Users cannot elevate their own stored role | Emulator deny test and token issuance review |
| FB-SEC-002 | Profiles are readable only by their owner and admin | Emulator read cases |
| FB-SEC-003 | Results are private except for admin | Emulator read cases |
| FB-SEC-004 | Clients cannot write authoritative scores | Emulator write denial and server-code review |
| FB-SEC-005 | Draft lessons cannot be read by employees | Emulator read cases |
| FB-SEC-006 | Only coordinator/admin can publish a draft | Emulator role checks |
| FB-SEC-007 | Only admin may create invite **documents** | Emulator write checks |
| FB-SEC-008 | Client lesson deletion is denied | Emulator test |
| FB-SEC-009 | Unauthenticated profile access is denied | Emulator test |
| FB-SEC-010 | Unknown collections are denied by default | Emulator test |
| FB-AUTH-011 | Invitation-only sign-up cannot be bypassed | **NOT TESTED**; requires Auth backend and real signup flow |
| FB-SERVER-012 | Admin SDK/IAM does not bypass business authorization | **NOT TESTED**; requires backend source review |
| FB-DEPLOY-013 | Production deployment config matches tested rules | **NOT TESTED**; requires production release evidence |

Evidence ladder: **claim -> defined scope -> reference model -> Firestore Rules -> emulator outcome -> independently checked report**.

Red boundary: a passing reference-model test is not a Firestore rule test. Passing Firestore emulator tests do not establish complete authorization of the server/backend or production deployment. This demo is NOT a security audit of a client product and provides no compliance certification.
