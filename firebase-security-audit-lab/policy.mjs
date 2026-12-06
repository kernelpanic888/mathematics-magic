/**
 * Illustrative reference authorization model, NOT the Firebase rules engine.
 * This module is used only by the static GitHub Pages visualizer.
 * Firebase Rules must be validated independently in the emulator.
 */
export const roles = [
  { id: "employee", label: "Employee" },
  { id: "trainer", label: "Trainer" },
  { id: "manager", label: "Manager" },
  { id: "coordinator", label: "Coordinator" },
  { id: "admin", label: "Admin" }
];
export const scenarios = [
  { id: "own-profile", label: "Read own profile", claim: "FB-SEC-002", path: "users/{ownUid}" },
  { id: "other-profile", label: "Read another user's profile", claim: "FB-SEC-002", path: "users/{otherUid}" },
  { id: "update-preferences", label: "Update own preferences", claim: "FB-SEC-001", path: "users/{ownUid}" },
  { id: "escalate-role", label: "Change own role to admin", claim: "FB-SEC-001", path: "users/{ownUid}" },
  { id: "own-result", label: "Read own training result", claim: "FB-SEC-003", path: "results/{ownResult}" },
  { id: "other-result", label: "Read someone else's result", claim: "FB-SEC-003", path: "results/{otherResult}" },
  { id: "forge-result", label: "Write fabricated score: 100%", claim: "FB-SEC-004", path: "results/{id}" },
  { id: "published-lesson", label: "Read published lesson", claim: "FB-SEC-005", path: "lessons/{published}" },
  { id: "draft-lesson", label: "Read unpublished lesson", claim: "FB-SEC-005", path: "lessons/{draft}" },
  { id: "create-draft", label: "Trainer creates draft lesson", claim: "FB-SEC-006", path: "lessons/{newId}" },
  { id: "publish-lesson", label: "Publish lesson", claim: "FB-SEC-006", path: "lessons/{draft}" },
  { id: "create-invite", label: "Create invite document", claim: "FB-SEC-007", path: "invites/{id}" },
  { id: "delete-lesson", label: "Delete lesson", claim: "FB-SEC-008", path: "lessons/{id}" }
];
/** Illustrative authorization expectations, not a proof of implementation. */
export function canAccess(role, scenario, mutant = false) {
  if (!roles.some(r => r.id === role)) return false;
  switch (scenario) {
    case "own-profile":
    case "update-preferences":
    case "own-result":
    case "published-lesson": return true;
    case "other-profile":
    case "other-result":
    case "create-invite": return role === "admin";
    case "escalate-role": return mutant;
    case "forge-result":
    case "delete-lesson": return false;
    case "draft-lesson": return role !== "employee";
    case "create-draft": return role === "trainer";
    case "publish-lesson": return role === "coordinator" || role === "admin";
    default: return false;
  }
}
