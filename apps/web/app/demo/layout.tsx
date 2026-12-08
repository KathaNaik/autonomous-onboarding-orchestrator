import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import type { ReactNode } from "react";
import { uiMono, uiSans } from "@/components/console/fonts";
import { ThemeMenu } from "@/components/console/theme-menu";
import * as I from "@/components/console/icons";
import { ButtonLink, cx, styles as c } from "@/components/console/ui";
import styles from "./demo.module.css";

/** (M10) Public synthetic demo: read-only, no sign-in, no backend calls. Console look. */
export default function DemoLayout({ children }: { children: ReactNode }) {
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
            <Link href="/demo" className={cx(c.navLink, c.navLinkActive)}>
              Demo
            </Link>
            <ButtonLink href="/admin/onboarding/login" variant="secondary">
              Operator login
            </ButtonLink>
            <ThemeMenu />
          </nav>
        </div>
      </header>
      <p className={styles.notice}>
        <span className={cx(styles.container, styles.noticeInner)} style={{ display: "block" }}>
          Example onboardings with made-up people. Nothing here touches real accounts.
        </span>
      </p>
      <div className={cx(styles.container, styles.main)}>{children}</div>
      <footer className={styles.footer}>
        <div className={styles.container}>
          Swift. Demo data is bundled with the site; the real console uses sandbox accounts.
        </div>
      </footer>
      {/* Vercel Web Analytics (cookieless page views), public pages only. */}
      <Analytics />
    </div>
  );
}
