/** The invoice as the client gets it. It changes while you type. */
export function InvoicePaper({ client }: { client: string }) {
  return (
    <div
      id="invoice-paper"
      className="flex flex-col rounded-lg border border-butterui-border bg-butterui-background p-4 text-xs shadow-sm"
    >
      <div className="flex justify-between">
        <span className="font-semibold text-sm">Studio Lind</span>
        <span className="text-butterui-muted">No. 1043</span>
      </div>
      <p className="mt-4 text-butterui-muted">For</p>
      <p className="min-h-5 truncate font-medium text-sm">
        {client || <span className="text-butterui-muted">Your client</span>}
      </p>
      <div className="mt-4 flex justify-between border-butterui-border border-t py-2">
        <span>Logo design</span>
        <span className="tabular-nums">$1,200</span>
      </div>
      <div className="flex justify-between border-butterui-border border-y py-2">
        <span>Business cards</span>
        <span className="tabular-nums">$240</span>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-butterui-muted">Total</span>
        <span className="font-semibold text-lg tabular-nums">$1,440</span>
      </div>
    </div>
  );
}
