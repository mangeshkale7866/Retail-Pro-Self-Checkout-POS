import { CheckCircle2, Printer, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InvoiceReceipt as InvoiceReceiptType } from "@/types/pos";
import { formatCurrency, titleCaseCategory } from "@/lib/utils";

type InvoiceReceiptProps = {
  invoice: InvoiceReceiptType;
  onClose: () => void;
};

function toNumber(value: string) {
  return Number.parseFloat(value ?? "0");
}

export function InvoiceReceipt({ invoice, onClose }: InvoiceReceiptProps) {
  const paymentLabel = invoice.payment_method.toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <Card className="max-h-[90vh] w-full max-w-2xl overflow-hidden">
        <CardHeader className="border-b border-slate-800">
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                Payment Complete
              </CardTitle>
              <CardDescription className="mt-2 text-base text-slate-300">
                Invoice {invoice.invoice_number} generated successfully.
              </CardDescription>
            </div>
            <Button variant="outline" className="h-10 w-10 p-0" onClick={onClose} aria-label="Close invoice">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 overflow-y-auto p-6">
          <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Payment Method</p>
              <p className="mt-1 font-medium text-white">{paymentLabel}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Items Sold</p>
              <p className="mt-1 font-medium text-white">{invoice.item_count}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Amount Tendered</p>
              <p className="mt-1 font-medium text-white">{formatCurrency(toNumber(invoice.amount_tendered))}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Change Due</p>
              <p className="mt-1 font-medium text-emerald-300">{formatCurrency(toNumber(invoice.change_due))}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/50">
            <div className="grid grid-cols-[1fr_1.5fr_0.8fr] gap-3 border-b border-slate-800 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              <span>Code</span>
              <span>Product</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto p-3">
              {invoice.items.map((item, index) => (
                <div
                  key={`${item.item_code}-${index}`}
                  className="grid grid-cols-[1fr_1.5fr_0.8fr] gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-sm"
                >
                  <span className="font-mono text-slate-300">{item.item_code}</span>
                  <div>
                    <p className="text-white">{item.product_name}</p>
                    <p className="mt-1 text-xs text-slate-500">{titleCaseCategory(item.tax_category)}</p>
                  </div>
                  <span className="text-right font-medium text-emerald-300">
                    {formatCurrency(toNumber(item.line_total))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center justify-between py-1 text-sm text-slate-300">
              <span>Subtotal</span>
              <span>{formatCurrency(toNumber(invoice.totals.subtotal))}</span>
            </div>
            <div className="flex items-center justify-between py-1 text-sm text-slate-300">
              <span>Total Tax</span>
              <span>{formatCurrency(toNumber(invoice.totals.tax_total))}</span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3 text-lg font-semibold text-white">
              <span>Grand Total</span>
              <span>{formatCurrency(toNumber(invoice.totals.grand_total))}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button className="flex-1" onClick={onClose}>
              Start Next Sale
            </Button>
            <Button className="flex-1" variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              Print Invoice
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
