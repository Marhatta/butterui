"use client";

import {
  FileTextIcon,
  PlusIcon,
  SendIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
import { useState } from "react";
import {
  ProductTour,
  type TourStep,
} from "@/components/product-tour/product-tour";
import { ExampleApp } from "./parts/example-app";
import { ExampleButton, FIELD, TourStart } from "./parts/example-button";
import { type Invoice, InvoiceList } from "./parts/invoice-list";
import { InvoicePaper } from "./parts/invoice-paper";
import { wait } from "./parts/wait";

const INVOICES: Invoice[] = [
  { number: 1042, client: "Alder & Sons", amount: "$1,200", status: "Paid" },
  { number: 1041, client: "Fern Coffee", amount: "$640", status: "Sent" },
  { number: 1040, client: "North Bakery", amount: "$310", status: "Late" },
  { number: 1039, client: "Harbor Yoga", amount: "$3,620", status: "Paid" },
];

const NAV = [
  { label: "Invoices", icon: <FileTextIcon /> },
  { label: "Clients", icon: <UsersIcon /> },
  { label: "Payments", icon: <WalletIcon /> },
];

/** Someone's first day in an invoice app. At the end, they have sent one. */
export default function ProductTourFirstInvoice() {
  const [isTouring, setTouring] = useState(false);
  const [isWriting, setWriting] = useState(false);
  const [client, setClient] = useState("");
  const [status, setStatus] = useState<"draft" | "sending" | "sent">("draft");

  const steps: TourStep[] = [
    {
      id: "welcome",
      title: "Get paid for your work",
      content: "Let's send your first invoice. It takes about a minute.",
      nextLabel: "Let's go",
      prepare: () => setWriting(false),
    },
    {
      id: "new",
      target: "#invoice-new",
      title: "Everything starts here",
      content: "You find this button on every page.",
      prepare: () => setWriting(false),
      waitFor: "click",
    },
    {
      id: "client",
      target: "#invoice-client",
      title: "Who is it for?",
      content: "Watch the invoice while you type.",
      hint: "Type any name to go on.",
      prepare: () => setWriting(true),
      waitFor: "value",
    },
    {
      id: "paper",
      target: "#invoice-paper",
      side: "left",
      title: "This is what they get",
      content: "Your logo and bank details go on it by themselves.",
      prepare: () => setWriting(true),
    },
    {
      id: "send",
      target: "#invoice-send",
      title: "Ready? Send it",
      content: "Only for practice. Nobody gets a mail.",
      hint: "Press Send. The tour goes on once it's sent.",
      prepare: () => setWriting(true),
      waitFor: () => (status === "sending" ? "pending" : status === "sent"),
    },
    {
      id: "newest",
      target: "#invoice-newest",
      title: "Your first invoice is on its way",
      content: "We tell you when they open it, and when they pay.",
      prepare: () => setWriting(false),
    },
  ];

  function start() {
    setClient("");
    setStatus("draft");
    setTouring(true);
  }

  // Your app would send the invoice here.
  async function send() {
    if (status !== "draft") return;
    setStatus("sending");
    await wait(1100);
    setStatus("sent");
    setWriting(false);
  }

  const sent = {
    number: 1043,
    client: client || "New client",
    amount: "$1,440",
  };
  const invoices =
    status === "sent" ? [{ ...sent, status: "Sent" }, ...INVOICES] : INVOICES;

  return (
    <ExampleApp
      name="Tally"
      logo={<WalletIcon />}
      nav={NAV}
      title={isWriting ? "New invoice" : "Invoices"}
      actions={
        <>
          <TourStart onClick={start} />
          <ExampleButton
            id="invoice-new"
            primary
            onClick={() => {
              setClient("");
              setStatus("draft");
              setWriting(true);
            }}
          >
            <PlusIcon aria-hidden="true" />
            New
          </ExampleButton>
        </>
      }
    >
      {isWriting ? (
        <div className="grid gap-4 @md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <label id="invoice-client" className="grid gap-1.5 rounded-md">
              <span className="font-medium">Client</span>
              <input
                value={client}
                onChange={(event) => setClient(event.target.value)}
                autoComplete="off"
                placeholder="Fern Coffee"
                className={FIELD}
              />
            </label>
            <p className="text-butterui-muted">
              Due in 14 days. We remind them, so you don't have to.
            </p>
            <ExampleButton
              id="invoice-send"
              primary
              aria-disabled={status !== "draft"}
              onClick={send}
              className="@md:mt-auto"
            >
              <SendIcon aria-hidden="true" />
              {status === "sending" ? "Sending…" : "Send invoice"}
            </ExampleButton>
          </div>
          <InvoicePaper client={client} />
        </div>
      ) : (
        <InvoiceList invoices={invoices} />
      )}
      <ProductTour steps={steps} open={isTouring} onOpenChange={setTouring} />
    </ExampleApp>
  );
}
