import { cn } from "@/lib/utils";
import {
  MockButton,
  MockOtp,
  MockProgress,
  MockSpinner,
  MockToast,
} from "./mocks";

/* Still pictures for the moments that don't have a finished component yet. */

const uploads = [
  { name: "brand-kit.zip", value: 62, note: "62%", tone: "muted" },
  { name: "cover.jpg", value: 24, note: "Slow network", tone: "accent" },
  { name: "invoice.pdf", value: 100, note: "Failed · Retry", tone: "danger" },
] as const;

const noteColor = {
  muted: "text-butterui-muted",
  accent: "text-butterui-accent",
  danger: "text-butterui-danger",
};

const barColor = {
  muted: "",
  accent: "opacity-55",
  danger: "bg-butterui-danger/25",
};

export function UploadingVisual() {
  return (
    <div className="flex w-full flex-col gap-4.5">
      <div className="flex h-30 items-center gap-4.5 rounded-2xl border-[1.5px] border-butterui-accent/50 border-dashed bg-butterui-surface/70 px-6 text-[13px] text-butterui-muted">
        <span className="size-13 rounded-[14px] bg-butterui-raised" />
        <div>
          <div className="font-medium text-butterui-foreground">
            Drop files to upload
          </div>
          PNG, JPG or PDF, up to 10 MB
        </div>
      </div>
      <div className="rounded-xl bg-butterui-surface px-5 py-4.5 shadow-card">
        <div className="mb-2.5 flex justify-between font-medium text-sm">
          Uploading 3 files
          <span className="font-normal text-butterui-muted">2 left</span>
        </div>
        {uploads.map((file) => (
          <div
            key={file.name}
            className="flex items-center gap-3.5 border-butterui-border border-t py-2.5"
          >
            <span className="h-9 w-7.5 flex-none rounded-md bg-butterui-raised" />
            <div className="flex-1">
              <div className="mb-1.5 flex justify-between text-[13px]">
                {file.name}
                <span className={noteColor[file.tone]}>{file.note}</span>
              </div>
              <MockProgress
                value={file.value}
                barClassName={barColor[file.tone]}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const invoices = [
  "INV-2041 · Northwind",
  "INV-2040 · Globex",
  "INV-2038 · Initech",
];

export function UndoingVisual() {
  return (
    <div className="flex w-full flex-col items-start gap-5">
      <div className="w-full rounded-xl bg-butterui-surface shadow-card">
        {invoices.map((invoice, index) => (
          <div
            key={invoice}
            className={cn(
              "flex justify-between px-5 py-3.5 text-sm",
              index > 0 && "border-butterui-border border-t",
              index === 1 && "text-butterui-muted line-through opacity-50",
            )}
          >
            {invoice}
            <span className="text-butterui-muted">$1,200</span>
          </div>
        ))}
      </div>
      <MockToast>Invoice deleted</MockToast>
    </div>
  );
}

export function VerifyingVisual() {
  return (
    <div className="rounded-2xl bg-butterui-surface p-7 shadow-card">
      <div className="font-semibold">Check your email</div>
      <div className="mt-1 mb-5 text-[13px] text-butterui-muted">
        We sent a 6 digit code to ada@fieldwork.studio
      </div>
      <MockOtp digits={["4", "8", "1", "", "", ""]} />
      <div className="mt-5 text-[13px] text-butterui-muted">
        Didn't get it? Resend in 0:24
      </div>
    </div>
  );
}

const results = ["Billing settings", "Billing history", "Bill splitting"];

export function SearchingVisual() {
  return (
    <div className="w-full rounded-2xl bg-butterui-surface p-2 shadow-card">
      <div className="flex h-11 items-center justify-between rounded-xl bg-butterui-raised px-4 text-sm">
        bill
        <span className="text-butterui-muted">
          <MockSpinner />
        </span>
      </div>
      {results.map((result, index) => (
        <div
          key={result}
          className={cn(
            "mt-1 rounded-lg px-4 py-3 text-sm",
            index === 0 && "bg-butterui-raised/60",
          )}
        >
          {result}
        </div>
      ))}
    </div>
  );
}

export function NotifyingVisual() {
  return (
    <div className="flex flex-col items-end gap-3">
      <MockToast className="opacity-60">Draft saved</MockToast>
      <MockToast>3 files uploaded</MockToast>
      <span className="inline-flex items-center gap-4 rounded-xl bg-butterui-surface py-2.5 pr-2.5 pl-4 text-sm shadow-card">
        Couldn't send invite
        <MockButton error>Retry</MockButton>
      </span>
    </div>
  );
}
