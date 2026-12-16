import { Details } from "@/app/(home)/_components/details";
import { Faq } from "@/app/(home)/_components/faq";
import { GetStarted } from "@/app/(home)/_components/get-started";
import { Hero } from "@/app/(home)/_components/hero";
import { JsonLd } from "@/app/(home)/_components/json-ld";
import { Offer } from "@/app/(home)/_components/offer";
import { WorksWithAi } from "@/app/(home)/_components/works-with-ai";
import { PageShell } from "@/shell/page-shell";

/** The home page. Each section lives in its own file in ./_components. */
export default function HomePage() {
  return (
    <PageShell overHero>
      <JsonLd />
      <Hero />
      <Offer />
      <Details />
      <WorksWithAi />
      <Faq />
      <GetStarted />
    </PageShell>
  );
}
