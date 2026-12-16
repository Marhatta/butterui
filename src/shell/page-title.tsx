import type { ReactNode } from "react";

/** The heading at the top of a page, with a short line under it. */
export function PageTitle({
  title,
  children,
}: {
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <h1 className="font-heading text-title">{title}</h1>
      {children && (
        <p className="mt-2 max-w-lg text-butterui-muted leading-relaxed">
          {children}
        </p>
      )}
    </header>
  );
}
