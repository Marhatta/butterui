import { cn } from "@/lib/utils";

/** An email link whose text turns gold, rose and blue when pointed at. */
export function MailLink({
  email,
  className,
}: {
  email: string;
  className?: string;
}) {
  return (
    <a
      href={`mailto:${email}`}
      className={cn(
        "mail-link rounded-sm underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-butterui-ring focus-visible:outline-offset-4",
        className,
      )}
    >
      {email}
    </a>
  );
}
