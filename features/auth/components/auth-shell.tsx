import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/config/site";

export function AuthShell({ title, subtitle, switchHref, switchLabel, children }: {
  title: string;
  subtitle: string;
  switchHref: string;
  switchLabel: string;
  children: ReactNode;
}) {
  return (
    <SiteShell>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-form">
            <h1>{title}</h1>
            <p>{subtitle}</p>
            <Suspense>{children}</Suspense>
            <Link href={switchHref}>{switchLabel}</Link>
          </div>
          <div className="auth-side">
            <strong>{siteConfig.name}</strong>
            <span>{siteConfig.description}</span>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
