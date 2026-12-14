import { Accessibility } from "@/landing/accessibility";
import { AiTools } from "@/landing/ai-tools";
import { Closing } from "@/landing/closing";
import { CopyBand } from "@/landing/copy-band";
import { DetailsGrid } from "@/landing/details-grid";
import { Faq } from "@/landing/faq";
import { Hero } from "@/landing/hero";
import { JsonLd } from "@/landing/json-ld";
import { MomentGallery } from "@/landing/moment-gallery";
import { ProjectCards } from "@/landing/project-cards";
import { Reveal } from "@/landing/reveal";
import { Sentence } from "@/landing/sentence";
import { SiteFooter } from "@/landing/site-footer";
import { SiteHeader } from "@/landing/site-header";
import { Spreads } from "@/landing/spreads";
import { Theming } from "@/landing/theming";

/**
 * The home page. Each section lives in its own file in src/landing, and fades
 * up the first time it scrolls into view.
 */
export default function HomePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-14">
      {/* Without JavaScript the entrance animations never run, so show everything. */}
      <noscript>
        <style>{`[style*="opacity: 0"]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <JsonLd />
      <SiteHeader />
      <main>
        <Hero />
        <Reveal>
          <Sentence />
        </Reveal>
        <Reveal>
          <MomentGallery />
        </Reveal>
        <Reveal>
          <Spreads />
        </Reveal>
        <Reveal>
          <DetailsGrid />
        </Reveal>
        <Reveal>
          <Accessibility />
        </Reveal>
        <Reveal>
          <Theming />
        </Reveal>
        <Reveal>
          <CopyBand />
        </Reveal>
        <Reveal>
          <AiTools />
        </Reveal>
        <Reveal>
          <ProjectCards />
        </Reveal>
        <Reveal>
          <Faq />
        </Reveal>
        <Reveal>
          <Closing />
        </Reveal>
      </main>
      <SiteFooter />
    </div>
  );
}
