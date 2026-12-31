import { Brands } from "@/app/(home)/_components/brands/brands";
import { Ending } from "@/app/(home)/_components/ending/ending";
import { Faq } from "@/app/(home)/_components/faq";
import { Install } from "@/app/(home)/_components/install/install";
import { JsonLd } from "@/app/(home)/_components/json-ld";
import { Opening } from "@/app/(home)/_components/opening/opening";
import { PageShell } from "@/shell/page-shell";
import site from "@/shell/site.module.css";

/** The home page. Each section lives in its own file in ./_components. */
export default function HomePage() {
  return (
    <PageShell overHero>
      <JsonLd />
      <Opening />
      <Brands />
      <div className={site.wrap}>
        <Install />
        <Faq />
      </div>
      <Ending />
    </PageShell>
  );
}
