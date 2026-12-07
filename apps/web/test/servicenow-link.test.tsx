import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { WorkflowView } from "@/app/admin/onboarding/[workflowId]/workflow-view";
import { openServiceNowRecord } from "@/lib/operator-actions-api";
import { base, WF } from "./dashboard-fixture";

vi.stubEnv("API_BASE_URL", "http://api.test");

const REQ = "a2d8a2b0-0c3e-4f5a-8b6c-9d0e1f2a3b4c";
const SYS = "c1386f7ec36bcf10317dfb2ed40131e7";
const caller = { adminToken: "t".repeat(40), operatorId: "hr.alice", sessionNonce: "n" };

const awaiting = (status: string) => ({
  ...base,
  workflow: { ...base.workflow, state: "AWAITING_APPROVAL", completedAt: null },
  resources: [
    {
      ...base.resources[0]!,
      accessRequestId: REQ,
      status: "AWAITING_APPROVAL",
      settled: false,
      authorization: { decision: "REQUIRES_APPROVAL", outcome: "PENDING_APPROVAL", via: null },
      blocker: "AWAITING_APPROVAL",
      blockerClass: "WAITING",
    },
  ],
  approvals: [
    {
      approvalId: "b2d8a2b0-0c3e-4f5a-8b6c-9d0e1f2a3b4c",
      resourceId: "aws-prod",
      accessRequestId: REQ,
      externalOperationId: "c2d8a2b0-0c3e-4f5a-8b6c-9d0e1f2a3b4c",
      ticketNumber: "OAR0001002",
      sysId: SYS,
      status,
      providerState: "pending",
      requestedAt: "2026-09-30T00:00:03.000Z",
      verifiedAt: null,
      decidedAt: null,
      callbacks: { received: 0, processed: 0, rejected: 0, lastOutcome: null },
    },
  ],
});

describe("Open in ServiceNow", () => {
  it("links the current ticket through Swift (which records who opened it)", () => {
    const html = renderToStaticMarkup(<WorkflowView view={awaiting("PENDING") as never} />);
    expect(html).toContain(
      `href="/admin/onboarding/${WF}/resources/${REQ}/servicenow?kind=approval"`,
    );
    expect(html).toContain("Open OAR0001002 in ServiceNow");
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain("service-now.com");
  });

  it("never links a superseded ticket", () => {
    const html = renderToStaticMarkup(
      <WorkflowView view={awaiting("SUPERSEDED") as never} tab="technical" />,
    );
    expect(html).not.toContain("/servicenow?kind=");
  });

  it("follows only https links to a ServiceNow instance", async () => {
    const reply = (url: string) =>
      vi.fn(async () =>
        Response.json({
          accessRequestId: REQ,
          workflowId: WF,
          kind: "approval",
          ticketNumber: null,
          url,
        }),
      );
    const good = `https://dev206340.service-now.com/nav_to.do?uri=x.do%3Fsys_id%3D${SYS}`;
    expect(await openServiceNowRecord(REQ, "approval", caller, reply(good) as never)).toEqual({
      ok: true,
      url: good,
    });
    for (const bad of ["https://evil.example/x", "http://dev206340.service-now.com/x"]) {
      const res = await openServiceNowRecord(REQ, "approval", caller, reply(bad) as never);
      expect(res.ok).toBe(false);
    }
  });
});
