import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";
import { CONTACT_EMAIL } from "@/lib/urls";
import { Dot } from "@/shell/dot";
import { TextLink } from "@/shell/links";
import { MailLink } from "@/shell/mail-link";
import { PageShell } from "@/shell/page-shell";
import { PageTitle } from "@/shell/page-title";

const description = "What ButterUI collects when you visit butterui.dev.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Privacy Policy",
    description,
    url: "/privacy",
    images: "/opengraph-image",
  },
};

const headingClass = "mt-10 font-heading text-xl";
const textClass = "mt-3 text-butterui-muted leading-relaxed";

export default function PrivacyPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <PageTitle
          title={
            <>
              Privacy Policy
              <Dot />
            </>
          }
        >
          Last updated December 17, 2026.
        </PageTitle>

        <p className={textClass}>
          This policy covers the ButterUI website, butterui.dev. It is short
          because we collect very little.
        </p>

        <h2 className={headingClass}>Analytics</h2>
        <p className={textClass}>
          We use Vercel Analytics to count visits. It records the page you view,
          the time, the site that sent you here, your country and rough
          location, and your browser, operating system and device type. When you
          copy from a docs page, we also count the copy and the name of that
          page. We never see what is on your clipboard.
        </p>
        <p className={textClass}>
          It does not use cookies, and it does not follow you across other
          sites. Visits are grouped by a short-lived code made from your
          request, which is thrown away after 24 hours. We cannot tell who you
          are from this data.
        </p>
        <p className={textClass}>
          See the{" "}
          <TextLink href="https://vercel.com/docs/analytics/privacy-policy">
            Vercel Analytics privacy notes
          </TextLink>{" "}
          for details.
        </p>

        <h2 className={headingClass}>Stored in your browser</h2>
        <p className={textClass}>
          If you switch between light and dark, your browser remembers the
          choice. It also remembers the newest update you saw under "What's
          new". Both stay on your device.
        </p>

        <h2 className={headingClass}>Search</h2>
        <p className={textClass}>
          When you search the docs, the words you type are sent to our server to
          find results. We do not use an outside search service.
        </p>

        <h2 className={headingClass}>Hosting</h2>
        <p className={textClass}>
          The site is hosted on Vercel. Like any host, it processes requests,
          including your IP address, to deliver the pages.
        </p>

        <h2 className={headingClass}>The code</h2>
        <p className={textClass}>
          The components you copy from ButterUI do not collect any data and do
          not contact our servers.
        </p>

        <h2 className={headingClass}>Email</h2>
        <p className={textClass}>
          If you email us, we use your address and message only to reply. We do
          not add you to a mailing list.
        </p>

        <h2 className={headingClass}>Selling data</h2>
        <p className={textClass}>
          We do not sell your data, and we never will.
        </p>

        <h2 className={headingClass}>Your choices</h2>
        <p className={textClass}>
          You can block analytics with a content blocker, and the site still
          works. You can ask us what we have about you, such as an email you
          sent, and ask us to delete it.
        </p>

        <h2 className={headingClass}>Changes</h2>
        <p className={textClass}>
          If this policy changes, we will update the date at the top of this
          page.
        </p>

        <h2 className={headingClass}>Contact</h2>
        <p className={textClass}>
          Questions? Email <MailLink email={CONTACT_EMAIL} />.
        </p>
      </div>
    </PageShell>
  );
}
