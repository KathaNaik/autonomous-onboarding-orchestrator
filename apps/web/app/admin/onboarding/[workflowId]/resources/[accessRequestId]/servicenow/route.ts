import { cookies } from "next/headers";
import { MANUAL_RESULT_MESSAGES } from "@/lib/console-model";
import { loadWebConfig } from "@/lib/config";
import { LOGIN_PATH } from "@/lib/dashboard-auth";
import { openServiceNowRecord, type ServiceNowRecordKind } from "@/lib/operator-actions-api";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/operator-session";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ workflowId: string; accessRequestId: string }> };

const redirectTo = (location: string) =>
  new Response(null, { status: 303, headers: { location, "cache-control": "no-store" } });

/**
 * "Open in ServiceNow" on the workflow page: a plain link (no client code). With a valid
 * operator session, the API records who opened which record (audit
 * `operator.servicenow_record_opened`), then the browser is sent to the record. Without one,
 * nothing is recorded: the session cookie is SameSite=Strict, so a link from another site arrives
 * signed out and lands on the sign-in page.
 */
export async function GET(request: Request, { params }: Context): Promise<Response> {
  const { workflowId, accessRequestId } = await params;
  const kind = new URL(request.url).searchParams.get("kind");
  const page = `/admin/onboarding/${encodeURIComponent(workflowId)}`;
  if (kind !== "approval" && kind !== "fulfillment") return redirectTo(page);
  const { ONBOARDING_ADMIN_TOKEN } = loadWebConfig();
  if (!ONBOARDING_ADMIN_TOKEN) return redirectTo(`${LOGIN_PATH}?error=unavailable`);
  const session = verifySessionValue(
    (await cookies()).get(SESSION_COOKIE)?.value,
    ONBOARDING_ADMIN_TOKEN,
  );
  if (!session) return redirectTo(LOGIN_PATH);
  const result = await openServiceNowRecord(accessRequestId, kind as ServiceNowRecordKind, {
    adminToken: ONBOARDING_ADMIN_TOKEN,
    operatorId: session.operatorId,
    sessionNonce: session.nonce,
  });
  if (result.ok) return redirectTo(result.url);
  if (result.status === 401) return redirectTo(`${LOGIN_PATH}?error=expired`);
  const code = result.body.error in MANUAL_RESULT_MESSAGES ? result.body.error : "INTERNAL_ERROR";
  return redirectTo(`${page}?result=${encodeURIComponent(code)}`);
}
