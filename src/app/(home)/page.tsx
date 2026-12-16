import { Details } from "@/landing/details";
import { Faq } from "@/landing/faq";
import { GetStarted } from "@/landing/get-started";
import { Hero } from "@/landing/hero";
import { JsonLd } from "@/landing/json-ld";
import { Offer } from "@/landing/offer";
import { WorksWithAi } from "@/landing/works-with-ai";
import { PageShell } from "@/site/page-shell";

/** The home page. Each section lives in its own file in src/landing. */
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
