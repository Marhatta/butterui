import type { ReactNode } from "react";

export type ChangelogMonthProps = {
  name: string;
  headingLevel: 2 | 3;
  children: ReactNode;
};

/** A month on the full page. Beside its entries, the name stays in view. */
export function ChangelogMonth({
  name,
  headingLevel,
  children,
}: ChangelogMonthProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <section className="@3xl:grid @3xl:grid-cols-[10rem_minmax(0,1fr)]">
      {name ? (
        // `top-24` leaves room for a header that stays on top.
        <Heading
          // The server may write it in another language than the browser.
          suppressHydrationWarning
          className="@3xl:sticky @3xl:top-24 @3xl:self-start @3xl:pt-6 pb-4 font-semibold text-base"
        >
          {name}
        </Heading>
      ) : (
        <span />
      )}
      <ol className="flex flex-col gap-4 @3xl:gap-8 border-butterui-border @3xl:border-s pb-10 @3xl:ps-10 @3xl:pb-16">
        {children}
      </ol>
    </section>
  );
}
