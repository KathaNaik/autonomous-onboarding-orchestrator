import {
  ATTENTION_BLOCKER_CLASSES,
  ATTENTION_BLOCKERS,
  ATTENTION_REQUEST_STATUSES,
  type TimelineEntry,
  type WorkflowObservabilityView,
  type WorkflowSummary,
} from "@aoo/shared";

/**
 * Presentation model for the operator console: plain-language labels, status tones and
 * summaries derived from the read model. Pure functions; nothing here changes behavior, and
 * every raw code stays available on the detail page under technical details.
 */

export type Tone = "green" | "amber" | "blue" | "red" | "gray";

/** "PROVISIONING_FAILED" → "Provisioning failed". */
export function humanize(value: string | null | undefined): string {
  if (!value) return "Not available";
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export const WORKFLOW_STATE_LABELS: Record<string, string> = {
  RECEIVED: "Received",
  ACCESS_PLANNING: "Planning access",
  POLICY_REVIEW: "Policy review",
  AWAITING_APPROVAL: "Awaiting approval",
  PROVISIONING: "Setting up access",
  ONBOARDING_GENERATION: "Writing plan",
  COMPLETED: "Completed",
  FAILED: "Failed",
};

/**
 * The list's filters, in operator words. The intermediate phases (received, planning access,
 * policy review, writing the plan) last seconds, so they are not offered as filters; the API
 * still accepts them.
 */
export const STATE_FILTERS: readonly { state: string; label: string }[] = [
  { state: "AWAITING_APPROVAL", label: "Waiting on an approver" },
  { state: "PROVISIONING", label: "Setting up access" },
  { state: "COMPLETED", label: "Completed" },
  { state: "FAILED", label: "Failed" },
];

const TONES: Record<string, Tone> = {
  // Done
  COMPLETED: "green",
  PROVISIONED: "green",
  ACCEPTED: "green",
  SUCCEEDED: "green",
  APPROVED: "green",
  COMPLETE: "green",
  ALLOW: "green",
  AUTHORIZED_BY_POLICY: "green",
  AUTHORIZED_BY_APPROVAL: "green",
  PROCESSED: "green",
  FULFILLED: "green",
  // Waiting on someone
  AWAITING_APPROVAL: "amber",
  PENDING_APPROVAL: "amber",
  REQUIRES_APPROVAL: "amber",
  MANUAL_ACTION_REQUIRED: "amber",
  PENDING: "amber",
  OUTCOME_UNKNOWN: "amber",
  // Running
  ACCESS_PLANNING: "blue",
  POLICY_REVIEW: "blue",
  PROVISIONING: "blue",
  ONBOARDING_GENERATION: "blue",
  READY_FOR_PROVISIONING: "blue",
  GENERATING: "blue",
  RUNNING: "blue",
  IN_PROGRESS: "blue",
  ACTIVE: "blue",
  // Stopped
  FAILED: "red",
  PROVISIONING_FAILED: "red",
  CONFLICT: "red",
  DENIED: "red",
  DENY: "red",
  REJECTED: "red",
  DENIED_BY_POLICY: "red",
  REJECTED_BY_APPROVER: "red",
  DEAD_LETTERED: "red",
  // Neutral: RECEIVED, NOT_STARTED and anything unknown
};

export function toneOf(code: string | null | undefined): Tone {
  return (code && TONES[code.toUpperCase()]) || "gray";
}

export const stateLabel = (state: string) => WORKFLOW_STATE_LABELS[state] ?? humanize(state);

const TERMINAL = new Set(["COMPLETED", "FAILED"]);

/** True when the hire's start date (YYYY-MM-DD, UTC) is before today. */
export function startDatePassed(startDate: string | null | undefined, now = new Date()): boolean {
  return !!startDate && startDate < now.toISOString().slice(0, 10);
}

/**
 * The workflow badge, honest about stalls: a blocked or failed tool shows "Blocked", and a
 * start date that has passed shows "Late", instead of the phase name ("Setting up access").
 */
export function workflowBadge(
  state: string,
  { blocked, late }: { blocked: boolean; late: boolean },
): { tone: Tone; label: string; code: string } {
  if (!TERMINAL.has(state)) {
    if (blocked) return { tone: "red", label: "Blocked", code: state };
    if (late) return { tone: "amber", label: "Late", code: state };
  }
  return { tone: toneOf(state), label: stateLabel(state), code: state };
}

/** The list row's badge, from its summary. */
export function listBadge(w: {
  state: string;
  employee: { startDate?: string | null };
  blockers: readonly { status: string; blockerClass: string | null }[];
}) {
  return workflowBadge(w.state, {
    blocked: w.blockers.some(
      (b) => b.status === "PROVISIONING_FAILED" || b.blockerClass === "DETERMINISTIC_FAILURE",
    ),
    late: startDatePassed(w.employee.startDate),
  });
}

export const DECISION_LABELS: Record<string, string> = {
  ALLOW: "Allow",
  DENY: "Deny",
  REQUIRES_APPROVAL: "Requires approval",
};

export const AUTHORIZATION_LABELS: Record<string, string> = {
  AUTHORIZED_BY_POLICY: "Allowed by policy",
  AUTHORIZED_BY_APPROVAL: "Approved",
  PENDING_APPROVAL: "Awaiting approval",
  DENIED_BY_POLICY: "Denied by policy",
  REJECTED_BY_APPROVER: "Rejected by approver",
};

export const RESOURCE_STATUS_LABELS: Record<string, string> = {
  READY_FOR_PROVISIONING: "Ready",
  PROVISIONING: "In progress",
  PROVISIONED: "Provisioned",
  PROVISIONING_FAILED: "Failed",
  MANUAL_ACTION_REQUIRED: "Manual setup",
  AWAITING_APPROVAL: "Awaiting approval",
  DENIED: "Not granted",
  REJECTED: "Not granted",
};

export const PLAN_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "Not started",
  GENERATING: "Generating",
  FAILED: "Failed",
  ACCEPTED: "Accepted",
};

export const PROVIDER_LABELS: Record<string, string> = {
  SERVICENOW: "ServiceNow",
  OKTA: "Okta",
  GITHUB: "GitHub",
  MANUAL: "Manual",
  NONE: "None",
  servicenow: "ServiceNow",
  okta: "Okta",
  github: "GitHub",
};
export const providerLabel = (p: string | null | undefined) =>
  p ? (PROVIDER_LABELS[p] ?? humanize(p)) : "Not available";

export const PHASE_LABELS: Record<string, string> = {
  DAY_ONE: "Day one",
  FIRST_WEEK: "First week",
  FIRST_30_DAYS: "First 30 days",
};

export const EMPLOYMENT_LABELS: Record<string, string> = {
  FULL_TIME: "Full-time",
  CONTRACTOR: "Contractor",
};

export const ROLE_FAMILY_LABELS: Record<string, string> = {
  SOFTWARE_ENGINEER: "Software engineer",
  SRE: "Site reliability engineer",
  ENGINEERING_MANAGER: "Engineering manager",
  PRODUCT_MANAGER: "Product manager",
  ACCOUNT_EXECUTIVE: "Account executive",
};

/** Offer-letter proposal field names, as the review form labels them. */
export const PROPOSAL_FIELD_LABELS: Record<string, string> = {
  firstName: "First name",
  lastName: "Last name",
  workEmail: "Work email",
  jobTitle: "Job title",
  department: "Department",
  managerName: "Manager",
  startDate: "Start date",
  jobSummary: "Job description",
};

export function factsLine(
  facts: { departmentCode: string; roleFamilyCode: string; employmentType: string } | null,
): string | null {
  if (!facts) return null;
  return [
    humanize(facts.departmentCode),
    ROLE_FAMILY_LABELS[facts.roleFamilyCode] ?? humanize(facts.roleFamilyCode),
    EMPLOYMENT_LABELS[facts.employmentType] ?? humanize(facts.employmentType),
  ].join(", ");
}

/** "2026-09-30T00:00:08Z" → "Sep 30, 2026, 00:00 UTC" (stable server rendering). */
export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
  return `${date}, ${time} UTC`;
}

/** Relative age for tables ("3 min ago"), with the exact time available as a title. */
export function formatAge(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  // Older than a day: always the same short date, never a mix of "29 d ago" and full dates.
  return formatDate(iso.slice(0, 10)).replace(/^\w+, /, "");
}

// ---------------------------------------------------------------------------------------------
// Needs attention: plain-language summaries of blockers (raw codes stay on the detail page).

type BlockerLike = {
  resourceId: string;
  displayName?: string | null;
  status: string;
  blocker: string | null;
  blockerClass: string | null;
};

const ATTENTION_STATUSES = new Set<string>(ATTENTION_REQUEST_STATUSES);
const ATTENTION_CODES = new Set<string>(ATTENTION_BLOCKERS);
const ATTENTION_CLASSES = new Set<string>(ATTENTION_BLOCKER_CLASSES);

export function needsAttention(b: BlockerLike): boolean {
  return (
    ATTENTION_STATUSES.has(b.status) ||
    (b.blocker !== null && ATTENTION_CODES.has(b.blocker)) ||
    (b.blockerClass !== null && ATTENTION_CLASSES.has(b.blockerClass))
  );
}

interface Issue {
  kind: string;
  text: string;
  plural: (n: number) => string;
}

/** One blocked resource → what a person should know, in plain words. */
export function describeBlocker(b: BlockerLike): Issue {
  const name = b.displayName ?? humanize(b.resourceId.replace(/-/g, "_"));
  if (b.status === "AWAITING_APPROVAL")
    return { kind: "approval", text: `${name} approval`, plural: (n) => `${n} approvals pending` };
  if (b.status === "MANUAL_ACTION_REQUIRED")
    return {
      kind: "manual",
      text: `Manual setup: ${name}`,
      plural: (n) => `${n} manual setups pending`,
    };
  if (b.status === "PROVISIONING_FAILED")
    return { kind: "failed", text: `${name} failed`, plural: (n) => `${n} tools failed` };
  switch (b.blocker) {
    case "GITHUB_IDENTITY_CLAIM_REQUIRED":
      return {
        kind: "github-username",
        text: "GitHub username required",
        plural: () => "GitHub username required",
      };
    case "GITHUB_INVITATION_PENDING":
      return {
        kind: "github-invite",
        text: "GitHub invitation not accepted yet",
        plural: () => "GitHub invitation not accepted yet",
      };
    case "SERVICENOW_FULFILLMENT_PENDING":
    case "SERVICENOW_FULFILLMENT_IN_PROGRESS":
      return {
        kind: "fulfillment",
        text: `${name} fulfillment pending`,
        plural: (n) => `${n} fulfillments pending`,
      };
    case "DEPENDENCIES_NOT_READY":
      return {
        kind: "dependency",
        text: `${name} waits on another resource`,
        plural: (n) => `${n} tools wait on others`,
      };
    case "TRANSIENT_PROVIDER_FAILURE":
      return { kind: "retry", text: `Retrying ${name}`, plural: (n) => `Retrying ${n} resources` };
    case "PROVIDER_NOT_CONFIGURED":
      return {
        kind: "config",
        text: `${name}: provider not configured`,
        plural: (n) => `${n} tools need configuration`,
      };
    case "MISSING_AUTHORIZED_DEPENDENCY":
    case "DEPENDENCY_NOT_AUTHORIZED":
      return {
        kind: "dependency-denied",
        text: `${name}: a required resource isn't authorized`,
        plural: (n) => `${n} tools blocked by dependencies`,
      };
    case "GITHUB_IDENTITY_OWNED_BY_OTHER_EMPLOYEE":
      return {
        kind: "github-owned",
        text: `${name}: GitHub account already linked to another employee`,
        plural: (n) => `${n} tools blocked by a GitHub account linked to another employee`,
      };
    case "GITHUB_IDENTITY_NOT_FOUND":
      return {
        kind: "github-not-found",
        text: `${name}: GitHub username not found`,
        plural: (n) => `${n} tools wait for a valid GitHub username`,
      };
    case "GITHUB_IDENTITY_CONFLICT":
      return {
        kind: "github-conflict",
        text: `${name}: GitHub account doesn't match the recorded username`,
        plural: (n) => `${n} tools blocked by a GitHub account mismatch`,
      };
    default:
      if (b.blocker?.endsWith("_TARGET_NOT_CONFIGURED"))
        return {
          kind: "config",
          text: `${name}: target not configured`,
          plural: (n) => `${n} tools need configuration`,
        };
      // A blocker says more than the status (a READY request can still be blocked).
      return {
        kind: `other:${b.blocker ?? b.status}`,
        text: `${name}: ${b.blocker ? humanize(b.blocker) : (RESOURCE_STATUS_LABELS[b.status] ?? humanize(b.status))}`,
        plural: (n) => `${n} tools in progress`,
      };
  }
}

/** A short headline plus detail lines for a list row (null when nothing is pending). */
export function attentionSummary(
  blockers: readonly BlockerLike[],
): { tone: "amber" | "red" | "gray"; headline: string; details: string[] } | null {
  const pressing = blockers.filter(needsAttention);
  const list = pressing.length ? pressing : blockers;
  if (list.length === 0) return null;
  const issues = list.map(describeBlocker);
  const kinds = new Set(issues.map((i) => i.kind));
  const headline =
    issues.length === 1
      ? issues[0]!.text
      : kinds.size === 1
        ? issues[0]!.plural(issues.length)
        : pressing.length
          ? `${issues.length} actions required`
          : `${issues.length} tools in progress`;
  return {
    tone: pressing.some((b) => b.status === "PROVISIONING_FAILED")
      ? "red"
      : pressing.length
        ? "amber"
        : "gray",
    headline,
    details: issues.length > 1 ? issues.map((i) => i.text) : [],
  };
}

export function progressLine(w: WorkflowSummary): string {
  const p = w.resourceProgress;
  if (p.total === 0) return w.state === "COMPLETED" ? "No access requested" : "Not planned yet";
  const grantable = p.total - p.denied - p.rejected;
  if (grantable === 0) return "No tools to set up";
  return `${p.provisioned} of ${grantable} tools ready`;
}

// ---------------------------------------------------------------------------------------------
// Lifecycle: Intake → Access planning → Approval → Provisioning → Onboarding plan → Complete.

export const LIFECYCLE_STEPS = [
  "Intake",
  "Access planning",
  "Approval",
  "Provisioning",
  "Onboarding plan",
  "Complete",
] as const;

const STEP_OF: Record<string, number> = {
  RECEIVED: 0,
  ACCESS_PLANNING: 1,
  POLICY_REVIEW: 1,
  AWAITING_APPROVAL: 2,
  PROVISIONING: 3,
  ONBOARDING_GENERATION: 4,
  COMPLETED: 5,
};

export type StepStatus = "done" | "current" | "upcoming" | "skipped" | "failed";

export function lifecycle(
  view: WorkflowObservabilityView,
): { label: string; status: StepStatus }[] {
  const failedFrom =
    view.workflow.state === "FAILED"
      ? ([...view.timeline].reverse().find((e) => e.toState === "FAILED")?.fromState ?? "RECEIVED")
      : null;
  return lifecycleSteps(view.workflow.state, {
    approvalNeeded:
      view.approvals.length > 0 ||
      view.policyDecisions.some((d) => d.decision === "REQUIRES_APPROVAL") ||
      view.timeline.some((e) => e.toState === "AWAITING_APPROVAL"),
    failedFrom,
  });
}

/** The lifecycle from a workflow state alone (also used by the public demo). */
export function lifecycleSteps(
  state: string,
  { approvalNeeded, failedFrom = null }: { approvalNeeded: boolean; failedFrom?: string | null },
): { label: string; status: StepStatus }[] {
  const failed = state === "FAILED";
  const current = failed ? (STEP_OF[failedFrom ?? "RECEIVED"] ?? 0) : (STEP_OF[state] ?? 0);
  return LIFECYCLE_STEPS.map((label, i) => {
    if (state === "COMPLETED") {
      return { label, status: i === 2 && !approvalNeeded ? "skipped" : "done" };
    }
    if (i < current) return { label, status: i === 2 && !approvalNeeded ? "skipped" : "done" };
    if (i === current) return { label, status: failed ? "failed" : "current" };
    return { label, status: "upcoming" };
  });
}

// ---------------------------------------------------------------------------------------------
// Timeline actors.

export type ActorKind =
  | "HR"
  | "HRIS"
  | "AI"
  | "Policy"
  | "Worker"
  | "ServiceNow"
  | "GitHub"
  | "Okta"
  | "Operator"
  | "System";

export function actorOf(e: Pick<TimelineEntry, "actor" | "type">): ActorKind {
  const actor = e.actor ?? "";
  const type = e.type;
  if (actor.startsWith("hr:")) return "HR";
  if (actor === "hris-webhook" || type.startsWith("hris.")) return "HRIS";
  if (
    type.startsWith("agent.") ||
    type.startsWith("onboarding_plan.") ||
    actor === "onboarding-plan"
  )
    return "AI";
  if (
    actor === "access-authorization" ||
    /^access\.(allowed|denied|approval_required|policy_evaluated)/.test(type)
  )
    return "Policy";
  if (
    /servicenow|approval-verifier/.test(actor) ||
    type.startsWith("servicenow.") ||
    type.startsWith("approval.")
  )
    return "ServiceNow";
  if (actor === "github-provisioning" || type.startsWith("github.")) return "GitHub";
  if (actor === "okta-provisioning" || type.startsWith("okta.")) return "Okta";
  if (type.startsWith("operator.")) return "Operator";
  if (type.startsWith("external_operation.") && !/test/.test(actor)) return "Worker";
  if (/worker|coordinator|provisioning|access-planning/.test(actor)) return "Worker";
  return "System";
}

const PHASE_SENTENCES: Record<string, string> = {
  ACCESS_PLANNING: "AI started suggesting tools",
  POLICY_REVIEW: "Access rules started checking each tool",
  AWAITING_APPROVAL: "Waiting for an approver",
  PROVISIONING: "Setting up access",
  ONBOARDING_GENERATION: "Every tool settled; writing the first-month plan",
  COMPLETED: "Onboarding complete",
  FAILED: "Onboarding stopped",
};

/** Timeline wording in the operator's language ("Slack engineering channels is ready"). */
export function timelineSummary(
  e: TimelineEntry,
  names?: ReadonlyMap<string, string>,
  { fromOfferLetter = false }: { fromOfferLetter?: boolean } = {},
): string {
  const id = typeof e.details.resourceId === "string" ? e.details.resourceId : null;
  const name = id ? (names?.get(id) ?? resourceName(id, null)) : "A tool";
  switch (e.type) {
    case "workflow.transitioned":
      return e.toState
        ? (PHASE_SENTENCES[e.toState] ?? `Moved to ${stateLabel(e.toState)}`)
        : e.label;
    case "workflow.created":
      return "Onboarding started";
    case "hris.offer.signed":
      return fromOfferLetter || (e.actor ?? "").startsWith("hr:")
        ? "Offer letter confirmed by an operator"
        : "Signed offer received from the HR system";
    case "offer_letter.submitted":
      return "Offer letter details confirmed";
    case "access.policy_evaluated":
      return "Access rules decided every tool";
    case "access.approval_verified":
      return `${name} approved in ServiceNow`;
    case "access.approval_rejected":
      return `${name} rejected in ServiceNow`;
    case "access.approval_rerequested":
      return `New approval ticket opened for ${name}`;
    case "access.approval_rerequest_refused":
      return `${name}: the old approval ticket still exists`;
    case "github.identity_claim_recorded":
      return "GitHub username recorded";
    case "github.identity_claim_changed":
      return "GitHub username corrected";
    case "github.org_invitation_created":
      return "GitHub invitation sent to the employee";
    case "provisioning.manual_resource_completed":
      return `${name} marked as done`;
    case "resource.provisioned":
      return `${name} is ready`;
    case "resource.provisioning_failed":
      return `${name} failed to set up`;
    case "resource.retry_requested":
      return `Retry requested for ${name}`;
    case "onboarding_plan.generated":
      return "First-month plan written";
    case "operator.servicenow_record_opened": {
      const ticket = typeof e.details.ticketNumber === "string" ? e.details.ticketNumber : null;
      return `Opened ${ticket ?? `the ${name} record`} in ServiceNow`;
    }
    case "onboarding_plan.generation_failed":
      return "The first-month plan couldn't be written";
  }
  return e.label.replace(/\bGithub\b/g, "GitHub");
}
export const NEW_ONBOARDING_STEPS = ["Upload offer", "Review details", "Start onboarding"];

// ---------------------------------------------------------------------------------------------
// Workflow detail for HR/IT: one row per tool, who acts next, and a one-line status.

type DetailView = WorkflowObservabilityView;
export type ResourceView = DetailView["resources"][number];

export const resourceName = (id: string, displayName: string | null | undefined) =>
  displayName ?? humanize(id.replace(/-/g, "_"));

/** Who has to act next. `you` = the operator viewing the page. */
export interface Owner {
  label: string;
  you: boolean;
}

export interface ToolRow {
  resource: ResourceView;
  name: string;
  tone: Tone;
  status: string;
  owner: Owner | null;
  /** One short plain-language line about where it stands. */
  note: string | null;
  /** ServiceNow ticket number when one is involved. */
  ticket: string | null;
  /** Sort order: things needing the operator first, settled things last. */
  rank: number;
}

const YOU: Owner = { label: "You", you: true };
const ADMIN: Owner = { label: "Swift administrator", you: false };
const SWIFT: Owner = { label: "Swift (automatic)", you: false };

const isConfigBlocker = (code: string | null) =>
  code === "PROVIDER_NOT_CONFIGURED" || /_TARGET_NOT_CONFIGURED$/.test(code ?? "");

/** One resource as an HR/IT person sees it: a single status, who acts next and why. */
/** The resource's current approval ticket: the latest one an operator re-request didn't replace. */
export function currentApproval(view: DetailView, resourceId: string) {
  return [...view.approvals]
    .reverse()
    .find((a) => a.resourceId === resourceId && a.status !== "SUPERSEDED");
}

export function toolRow(r: ResourceView, view: DetailView): ToolRow {
  const name = resourceName(r.resourceId, r.displayName);
  const approval = currentApproval(view, r.resourceId);
  // The latest fulfillment record (an operator retry opens a new one).
  const fulfillment = [...view.fulfillments]
    .reverse()
    .find((f) => f.accessRequestId === r.accessRequestId);
  const explanation = view.policyDecisions.find((d) => d.resourceId === r.resourceId)?.explanation;
  const row = (
    tone: Tone,
    status: string,
    owner: Owner | null,
    note: string | null,
    rank: number,
    ticket: string | null = null,
  ): ToolRow => ({ resource: r, name, tone, status, owner, note, ticket, rank });

  if (r.status === "PROVISIONED")
    return row(
      "green",
      "Ready",
      null,
      r.provisionedAt ? `Ready since ${formatTime(r.provisionedAt)}` : null,
      4,
      fulfillment?.ticketNumber ?? null,
    );
  if (r.status === "DENIED")
    return row(
      "gray",
      "Not granted",
      null,
      explanation ?? "Not allowed by policy for this role.",
      5,
    );
  if (r.status === "REJECTED")
    return row(
      "gray",
      "Not granted",
      null,
      "The approver rejected this request.",
      5,
      approval?.ticketNumber ?? null,
    );
  if (r.status === "AWAITING_APPROVAL")
    return row(
      "amber",
      "Needs approval",
      { label: "Approver in ServiceNow", you: false },
      approval
        ? "Sensitive access: a person has to approve it before it's set up."
        : "A new approval ticket is being opened in ServiceNow.",
      2,
      approval?.ticketNumber ?? null,
    );
  if (r.status === "MANUAL_ACTION_REQUIRED")
    return row(
      "amber",
      "Action needed",
      YOU,
      "No automatic setup for this tool: set it up, then mark it as done.",
      0,
    );
  if (r.status === "PROVISIONING_FAILED")
    return row(
      "red",
      "Failed",
      YOU,
      r.provisioningErrorCode === "SERVICENOW_FULFILLMENT_FAILED"
        ? "IT marked the ServiceNow request as failed."
        : `Setup failed: ${humanize(r.provisioningErrorCode ?? "unknown error").toLowerCase()}.`,
      0,
      fulfillment?.ticketNumber ?? null,
    );

  switch (r.blocker) {
    case "GITHUB_IDENTITY_CLAIM_REQUIRED":
      return row("amber", "Action needed", YOU, "Record the employee's GitHub username.", 0);
    case "GITHUB_IDENTITY_NOT_FOUND":
      return row("amber", "Action needed", YOU, "The recorded GitHub username doesn't exist.", 0);
    case "GITHUB_IDENTITY_CONFLICT":
      return row(
        "amber",
        "Action needed",
        YOU,
        "The GitHub account doesn't match the recorded username.",
        0,
      );
    case "GITHUB_IDENTITY_OWNED_BY_OTHER_EMPLOYEE":
      return row(
        "amber",
        "Action needed",
        YOU,
        "This GitHub account already belongs to another hire. Ask the employee for their own GitHub username and record it.",
        0,
      );
    case "GITHUB_INVITATION_PENDING":
      return row(
        "blue",
        "Being set up",
        { label: "The employee", you: false },
        "Invitation sent: the employee has to accept it on GitHub.",
        2,
      );
    case "SERVICENOW_FULFILLMENT_PENDING":
    case "SERVICENOW_FULFILLMENT_IN_PROGRESS":
      return row(
        "blue",
        "Being set up",
        { label: "IT in ServiceNow", you: false },
        r.blocker.endsWith("IN_PROGRESS")
          ? "IT is working on the ServiceNow request."
          : "Waiting for IT to pick up the ServiceNow request.",
        2,
        fulfillment?.ticketNumber ?? null,
      );
    case "DEPENDENCIES_NOT_READY": {
      const deps = r.dependsOn
        .filter((d) => d.status !== "PROVISIONED")
        .map((d) => view.resources.find((x) => x.resourceId === d.resourceId))
        .filter((d): d is ResourceView => !!d);
      // A dependency that is itself stuck: say so, and hand the next step to its owner.
      const stuck = deps.map((d) => toolRow(d, view)).find((d) => d.owner && d.owner !== SWIFT);
      // No owner of its own: the next step belongs to the stuck tool, counted once there.
      if (stuck)
        return row(
          "gray",
          "Waiting",
          null,
          `Waiting on ${stuck.name} (${stuck.status.toLowerCase()}, next step by ${stuck.owner!.you ? "you" : stuck.owner!.label.toLowerCase()}).`,
          3,
        );
      const waitingFor = deps.map((d) => resourceName(d.resourceId, d.displayName));
      return row(
        "blue",
        "Being set up",
        SWIFT,
        waitingFor.length ? `Starts after ${waitingFor.join(", ")}.` : "Starts after another tool.",
        3,
      );
    }
    case "MISSING_AUTHORIZED_DEPENDENCY":
    case "DEPENDENCY_NOT_AUTHORIZED":
      return row("red", "Blocked", ADMIN, "Needs another tool that wasn't granted.", 1);
    case "TRANSIENT_PROVIDER_FAILURE":
      return row("blue", "Being set up", SWIFT, "A provider was briefly unavailable; retrying.", 3);
  }
  if (isConfigBlocker(r.blocker))
    return row(
      "amber",
      "Blocked",
      ADMIN,
      "This tool isn't connected yet. It continues once it's configured.",
      1,
    );
  if (r.blockerClass === "DETERMINISTIC_FAILURE")
    return row("red", "Blocked", ADMIN, humanize(r.blocker ?? "Blocked") + ".", 1);
  return row("blue", "Being set up", SWIFT, null, 3);
}

/** Every resource as a row, the ones needing the operator first. */
export function toolRows(view: DetailView): ToolRow[] {
  return view.resources
    .map((r) => toolRow(r, view))
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
}

/** The one-line status under the hire's name. */
export function statusSentence(view: DetailView, rows: ToolRow[] = toolRows(view)): string {
  const state = view.workflow.state;
  if (state === "FAILED") return "This onboarding stopped.";
  if (state === "RECEIVED" || state === "ACCESS_PLANNING" || state === "POLICY_REVIEW")
    return "Working out which tools this person needs.";
  const grantable = rows.filter((r) => r.rank !== 5);
  const ready = grantable.filter((r) => r.status === "Ready").length;
  const parts = [
    grantable.length === 0
      ? "No tools to set up"
      : `${ready} of ${grantable.length} ${grantable.length === 1 ? "tool" : "tools"} ready`,
  ];
  if (state === "COMPLETED") {
    parts.unshift("Onboarding complete");
    if (view.onboardingPlan)
      parts.push(`first-month plan with ${view.onboardingPlan.taskCount} tasks`);
    return parts.join(" · ");
  }
  const you = rows.filter((r) => r.owner?.you).length;
  const others = rows.filter((r) => r.owner && !r.owner.you && r.owner !== SWIFT).length;
  if (you) parts.push(`${you} ${you === 1 ? "needs" : "need"} you`);
  if (others) parts.push(`waiting on ${others === 1 ? "1 person" : `${others} people`}`);
  if (state === "ONBOARDING_GENERATION") parts.push("writing the first-month plan");
  if (startDatePassed(view.employee.startDate)) parts.push("start date has passed");
  return parts.join(" · ");
}

/** Events a person cares about (the full record stays under Audit & technical). */
const KEY_EVENTS = new Set([
  "workflow.created",
  "workflow.transitioned",
  "offer_letter.submitted",
  "access.policy_evaluated",
  "access.approval_verified",
  "access.approval_rejected",
  "github.identity_claim_recorded",
  "github.identity_claim_changed",
  "github.org_invitation_created",
  "provisioning.manual_resource_completed",
  "resource.provisioned",
  "resource.provisioning_failed",
  "resource.retry_requested",
  "access.approval_rerequested",
  "access.approval_rerequest_refused",
  "onboarding_plan.generated",
  "onboarding_plan.generation_failed",
]);

export const isKeyEvent = (e: Pick<TimelineEntry, "type">) =>
  e.type.startsWith("hris.") || KEY_EVENTS.has(e.type);

export const DETAIL_TABS = [
  { id: "overview", label: "Overview" },
  { id: "plan", label: "Plan" },
  { id: "activity", label: "Activity" },
  { id: "technical", label: "Audit & technical" },
] as const;
export type DetailTab = (typeof DETAIL_TABS)[number]["id"];

export const detailTab = (value: unknown): DetailTab =>
  DETAIL_TABS.some((t) => t.id === value) ? (value as DetailTab) : "overview";

/** Outcome messages for "Mark as done" (fixed codes in the query string; nothing echoed). */
export const MANUAL_RESULT_MESSAGES: Record<string, { tone: Tone; text: string }> = {
  done: { tone: "green", text: "Marked as done. Swift continues automatically." },
  unchanged: { tone: "green", text: "Already marked as done." },
  INVALID_EVIDENCE: {
    tone: "red",
    text: "Describe how it was set up in 8–500 characters, without passwords or keys.",
  },
  INVALID_PAYLOAD: {
    tone: "red",
    text: "Describe how it was set up in 8–500 characters, without passwords or keys.",
  },
  NOT_AWAITING_MANUAL_ACTION: { tone: "gray", text: "This tool no longer needs manual setup." },
  MANUAL_ALREADY_COMPLETED: { tone: "gray", text: "Another operator already marked this as done." },
  ACCESS_REQUEST_NOT_FOUND: { tone: "red", text: "That tool couldn't be found." },
  // M13: Retry / Request approval again.
  retried: { tone: "green", text: "Retrying. Swift starts the setup again with fresh requests." },
  approval_requested: {
    tone: "green",
    text: "Requested. Swift checks ServiceNow and opens a new approval ticket only if the old one no longer exists.",
  },
  NOT_FAILED: { tone: "gray", text: "This tool isn't failed any more." },
  NOT_AWAITING_APPROVAL: { tone: "gray", text: "This tool isn't waiting on an approval ticket." },
  NOT_IN_ACTIVE_PLAN: {
    tone: "gray",
    text: "This tool isn't part of the current onboarding plan.",
  },
  WORKFLOW_NOT_ACTIVE: { tone: "gray", text: "This onboarding has already finished." },
  INTERNAL_ERROR: { tone: "red", text: "Couldn't save. Try again." },
  NO_SERVICENOW_RECORD: {
    tone: "gray",
    text: "There's no ServiceNow record for this tool yet. Swift opens one shortly.",
  },
  SERVICENOW_LINKS_UNAVAILABLE: {
    tone: "gray",
    text: "Links to ServiceNow aren't available: no ServiceNow instance is configured.",
  },
};

// ---- (M14) Start date and timing -----------------------------------------------------------

const DAY_MS = 86_400_000;

/** A short duration: "45 s", "4 min", "2 h 14 min", "3 days 2 h". */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const min = Math.floor(s / 60);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
  const d = Math.floor(h / 24);
  const unit = d === 1 ? "day" : "days";
  return h % 24 ? `${d} ${unit} ${h % 24} h` : `${d} ${unit}`;
}

/** "Mon, Oct 27, 2026" for a YYYY-MM-DD date (calendar date, no time zone shift). */
export function formatDate(date: string | null | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "—";
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whole calendar days from `from` (an instant) to the start date (UTC dates). */
function daysUntil(startDate: string, from: Date): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const day = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  return Math.round((start - day) / DAY_MS);
}

const dayCount = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export interface OnboardingTiming {
  startDate: string | null;
  /** "Starts in 9 days", "Starts today", "Started 2 days ago". */
  startRelative: string | null;
  /** When every tool was settled (provisioning finished), if it has. */
  accessReadyAt: string | null;
  /** Onboarding start → every tool settled. */
  accessDuration: string | null;
  /** Onboarding start → now, while tools are still being set up. */
  elapsed: string | null;
  /** Onboarding start → completed (plan written). */
  totalDuration: string | null;
  /** "Ready 9 days before the start date" / "Ready 1 day after the start date". */
  readiness: { tone: Tone; text: string } | null;
}

/** Start date and how long setting everything up took, from durable timestamps only. */
export function onboardingTiming(view: DetailView, now = new Date()): OnboardingTiming {
  const { workflow, employee } = view;
  const created = Date.parse(workflow.createdAt);
  const settled = view.timeline.find(
    (e) => e.type === "workflow.transitioned" && e.toState === "ONBOARDING_GENERATION",
  )?.occurredAt;
  const accessReadyAt = settled ?? null;
  const startDate = employee.startDate ?? null;
  let startRelative: string | null = null;
  let readiness: OnboardingTiming["readiness"] = null;
  if (startDate) {
    const n = daysUntil(startDate, now);
    startRelative =
      n > 0 ? `Starts in ${dayCount(n)}` : n === 0 ? "Starts today" : `Started ${dayCount(-n)} ago`;
    if (accessReadyAt) {
      const ahead = daysUntil(startDate, new Date(accessReadyAt));
      readiness =
        ahead > 0
          ? { tone: "green", text: `Access ready ${dayCount(ahead)} before the start date` }
          : ahead === 0
            ? { tone: "amber", text: "Access ready on the start date" }
            : { tone: "red", text: `Access ready ${dayCount(-ahead)} after the start date` };
    } else if (workflow.state !== "FAILED") {
      readiness =
        n > 0
          ? { tone: "blue", text: `${dayCount(n)} left to finish setting up access` }
          : { tone: "red", text: "The start date has passed and access isn't ready yet" };
    }
  }
  const finished = workflow.state === "COMPLETED" || workflow.state === "FAILED";
  return {
    startDate,
    startRelative,
    accessReadyAt,
    accessDuration: accessReadyAt ? formatDuration(Date.parse(accessReadyAt) - created) : null,
    elapsed: !accessReadyAt && !finished ? formatDuration(now.getTime() - created) : null,
    totalDuration: workflow.completedAt
      ? formatDuration(Date.parse(workflow.completedAt) - created)
      : null,
    readiness,
  };
}

/** How long one tool took to be ready, measured from the onboarding start. */
export function toolDuration(r: ResourceView, view: DetailView): string | null {
  return r.provisionedAt
    ? formatDuration(Date.parse(r.provisionedAt) - Date.parse(view.workflow.createdAt))
    : null;
}

/**
 * (M14) The employee's Okta account, for Okta tool rows: the login (the work email; not secret)
 * and whether Swift created it (staged: no password until it's activated) or reused one.
 */
export function oktaAccount(view: DetailView): { login: string; note: string } | null {
  const identity = view.identities.find((i) => i.provider.toLowerCase() === "okta");
  if (!identity) return null;
  const created = view.timeline.some((e) => e.type === "okta.identity_created");
  return {
    login: identity.login ?? view.employee.workEmail,
    note: created
      ? "Created by Swift. Status: STAGED. Swift does not activate the account and does not set a password; activating it in Okta emails the employee to set one."
      : "An existing Okta account with this login was found and reused.",
  };
}
