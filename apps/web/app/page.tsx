import Image from "next/image";
import Link from "next/link";
import { uiMono, uiSans } from "@/components/console/fonts";
import { ThemeMenu } from "@/components/console/theme-menu";
import * as I from "@/components/console/icons";
import { StatusBadge, cx, styles as c } from "@/components/console/ui";
import { stateLabel, toneOf } from "@/lib/console-model";
import { DEMO_SCENARIOS } from "@/lib/demo-data";
import { OnboardingSimulator } from "./onboarding-simulator";
import styles from "./page.module.css";

export const dynamic = "force-static";

const YOU = [
  "Upload the signed offer letter and confirm the details",
  "Record the new hire's GitHub username",
  "Approve sensitive access in ServiceNow, if you're the approver",
  "Confirm tools that can't be set up automatically",
];

const TECH_STACK: { label: string; items: string[] }[] = [
  { label: "Frontend", items: ["Next.js 16", "React 19", "TypeScript"] },
  { label: "Backend", items: ["Node.js 24", "Fastify 5", "Zod 4 contracts"] },
  {
    label: "Data and workflow",
    items: ["PostgreSQL (Neon)", "Drizzle ORM", "Transactional outbox"],
  },
  {
    label: "AI",
    items: ["OpenAI: two agents", "One offer-letter extractor", "Structured outputs, no tools"],
  },
  { label: "Integrations", items: ["ServiceNow", "Okta", "GitHub"] },
  { label: "Infrastructure", items: ["Vercel", "Upstash QStash", "Docker Compose"] },
  { label: "Quality", items: ["855 unit tests", "384 integration tests", "OpenTelemetry"] },
  {
    label: "Security",
    items: ["Signed webhooks", "Idempotent provider writes", "Append-only audit"],
  },
];

/** Public landing page: what Swift does, a hands-on example, real evidence, and the story. */
export default function HomePage() {
  return (
    <div className={cx(c.root, uiSans.variable, uiMono.variable, styles.page)}>
      <header className={styles.topbar}>
        <div className={cx(styles.container, styles.topbarInner)}>
          <Link href="/" className={c.brand}>
            <span className={c.brandMark}>
              <I.Logo />
            </span>
            Swift
          </Link>
          <nav aria-label="Site" className={styles.topLinks}>
            <Link href="/demo" className={c.navLink}>
              Demo
            </Link>
            <Link href="/admin/onboarding/login" className={cx(c.button, c.secondary)}>
              Operator login
            </Link>
            <ThemeMenu />
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.heroBand}>
          <div className={cx(styles.container, styles.hero)}>
            <div className={styles.heroIntro}>
              <h1 className={styles.title}>Onboarding without the four weeks of tickets.</h1>
              <p className={styles.lead}>
                Swift is for HR and IT teams. Upload a signed offer letter; Swift works out the
                access the role needs, sends anything sensitive to an approver in ServiceNow, sets
                up Okta and GitHub, and writes the new hire&apos;s first-month plan. You only step
                in where a person has to decide.
              </p>
              <p className={styles.ctas}>
                <Link href="/demo" className={cx(c.button, c.primary, styles.bigButton)}>
                  Try the demo
                </Link>
                <span className={styles.ctaNote}>
                  Synthetic hires; nothing touches real accounts.
                </span>
              </p>
            </div>
            <div className={styles.heroExample}>
              <OnboardingSimulator />
              <p className={styles.simCaption}>
                Click through it, or switch to the contractor to watch a rule refuse access.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.storyBand} aria-labelledby="story">
          <div className={cx(styles.container, styles.story)}>
            <h2 id="story" className={styles.srOnly}>
              Why Swift exists
            </h2>
            <blockquote className={styles.quote}>
              It took me four weeks to finish onboarding at my current role.
            </blockquote>
            <p className={styles.body}>
              Swift is my attempt to get that down to minutes, with every step on the record.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="run">
          <div className={cx(styles.container, styles.evidence)}>
            <div>
              <h2 id="run" className={styles.sectionTitle}>
                One real onboarding, minute by minute
              </h2>
              <p className={styles.body}>
                A synthetic engineer, onboarded on the production deployment against real Okta,
                ServiceNow and GitHub sandbox accounts.
              </p>
              <ol className={styles.timeline}>
                <li>
                  <span className={styles.when}>0 s</span>
                  <span>Offer letter confirmed; the onboarding starts.</span>
                </li>
                <li>
                  <span className={styles.when}>29–33 s</span>
                  <span>
                    Okta account created (staged). The engineering group, Jira, Slack and AWS
                    development are ready, with no person involved.
                  </span>
                </li>
                <li>
                  <span className={styles.state}>waiting</span>
                  <span>AWS production goes to an approver in ServiceNow.</span>
                </li>
                <li>
                  <span className={styles.when}>11 min</span>
                  <span>
                    Approved, then set up by IT. Swift read both tickets back before marking it
                    ready.
                  </span>
                </li>
                <li>
                  <span className={styles.state}>stopped</span>
                  <span>
                    GitHub: the only sandbox test account already belongs to another hire, so Swift
                    asked the operator instead of guessing.
                  </span>
                </li>
                <li>
                  <span className={styles.state}>re-run</span>
                  <span>
                    Nothing changed: still one Okta account, one approval, one fulfillment request.
                  </span>
                </li>
              </ol>
            </div>
            <figure className={styles.shot}>
              <Image
                src="/console-workflow.png"
                width={1200}
                height={627}
                alt="Morgan Vale's operator page after the run: GitHub organization needs the operator (the account belongs to another hire), the GitHub team waits on it, AWS development, Jira, Okta engineering group and Slack were ready 29 to 33 seconds after the start, and AWS production 11 minutes after."
                sizes="(max-width: 1080px) 100vw, 680px"
              />
              <figcaption>Morgan&apos;s page after the run.</figcaption>
            </figure>
          </div>
        </section>

        <section className={cx(styles.section, styles.sectionAlt)} aria-labelledby="split">
          <div className={styles.container}>
            <h2 id="split" className={styles.sectionTitle}>
              What you do (HR or IT)
            </h2>
            <ul className={cx(styles.checklist, styles.yourPart)}>
              {YOU.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="scenarios">
          <div className={styles.container}>
            <h2 id="scenarios" className={styles.sectionTitle}>
              Three onboardings, as HR sees them
            </h2>
            <ul className={styles.scenarios}>
              {DEMO_SCENARIOS.map((s) => (
                <li key={s.slug} className={styles.scenario}>
                  <StatusBadge tone={toneOf(s.state)} label={stateLabel(s.state)} code={s.state} />
                  <div>
                    <Link href={`/demo/${s.slug}`} className={styles.scenarioTitle}>
                      {s.title}
                    </Link>
                    <p className={styles.scenarioText}>{s.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className={styles.more}>
              <Link href="/demo" className={cx(c.button, c.secondary)}>
                Open the demo
              </Link>
            </p>
          </div>
        </section>

        <section className={cx(styles.section, styles.sectionAlt)} aria-labelledby="stack">
          <div className={styles.container}>
            <h2 id="stack" className={styles.sectionTitle}>
              Tech stack
            </h2>
            <dl className={styles.stack}>
              {TECH_STACK.map((group) => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd>{group.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section className={styles.close} aria-labelledby="close">
          <div className={cx(styles.container, styles.closeInner)}>
            <h2 id="close" className={styles.sectionTitle}>
              See a hire go from offer letter to first-month plan.
            </h2>
            <p className={styles.ctas}>
              <Link href="/demo" className={cx(c.button, c.primary, styles.bigButton)}>
                Try the demo
              </Link>
              <Link
                href="/admin/onboarding/signup"
                className={cx(c.button, c.secondary, styles.bigButton)}
              >
                Create an operator account
              </Link>
            </p>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={cx(styles.container, styles.footerInner)}>
          <span>
            Swift, the Autonomous Onboarding Orchestrator. A portfolio project; demo data is
            synthetic.
          </span>
          <span className={styles.footerLinks}>
            <Link href="/demo">Demo</Link>
            <Link href="/admin/onboarding/login">Operator login</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
