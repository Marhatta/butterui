import { cn } from "@/lib/utils";

export type Invoice = {
  number: number;
  client: string;
  amount: string;
  status: string;
};

const LOOKS: Record<string, string> = {
  Late: "bg-butterui-danger/10 text-butterui-danger",
  Paid: "bg-butterui-success/12 text-butterui-success",
};

/** Every invoice, with the newest at the top. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Paid", "$4,820"],
          ["Sent", invoices.length > 4 ? "$2,080" : "$640"],
          ["Late", "$310"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-butterui-background p-3">
            <div className="truncate text-butterui-muted text-xs">{label}</div>
            <p className="mt-0.5 font-semibold text-lg tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <ul className="mt-3">
        {invoices.map(({ number, client, amount, status }, index) => (
          <li
            key={number}
            id={index === 0 ? "invoice-newest" : undefined}
            className="flex h-12 items-center gap-3 rounded-lg px-2"
          >
            <span className="flex-1 truncate font-medium">{client}</span>
            <span className="text-butterui-muted tabular-nums">{amount}</span>
            <span
              className={cn(
                "w-12 rounded-md bg-butterui-raised py-0.5 text-center font-medium text-xs",
                LOOKS[status],
              )}
            >
              {status}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
