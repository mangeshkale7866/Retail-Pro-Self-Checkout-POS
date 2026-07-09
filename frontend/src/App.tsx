import { Barcode, Receipt, ShoppingCart, Store, Wifi } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

import { CheckoutPanel } from "@/components/checkout-panel";
import { InvoiceReceipt } from "@/components/invoice-receipt";
import { ProductCatalog } from "@/components/product-catalog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePosWebSocket } from "@/hooks/use-pos-websocket";
import { formatCurrency, titleCaseCategory } from "@/lib/utils";

function toNumber(value: string) {
  return Number.parseFloat(value ?? "0");
}

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    connected: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
    connecting: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
    disconnected: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30",
    error: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30",
  };

  return styles[status] ?? styles.disconnected;
}

export default function App() {
  const [itemCode, setItemCode] = useState("");
  const { cart, clearCart, completeCheckout, dismissInvoice, error, invoice, sendScan, status } = usePosWebSocket();

  const subtotal = useMemo(() => formatCurrency(toNumber(cart.totals.subtotal)), [cart.totals.subtotal]);
  const taxTotal = useMemo(() => formatCurrency(toNumber(cart.totals.tax_total)), [cart.totals.tax_total]);
  const grandTotal = useMemo(() => formatCurrency(toNumber(cart.totals.grand_total)), [cart.totals.grand_total]);
  const grandTotalValue = useMemo(() => toNumber(cart.totals.grand_total), [cart.totals.grand_total]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = itemCode.trim();
    if (!trimmed) {
      return;
    }

    sendScan(trimmed);
    setItemCode("");
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#12325d_0%,#07111f_42%,#020617_100%)] px-4 py-6 text-foreground lg:px-8">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-glow backdrop-blur lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-sky-500/15 p-3 ring-1 ring-sky-400/30">
              <Store className="h-7 w-7 text-sky-300" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-sky-300">Retail Pro</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">Self-Checkout Billing System</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Enter item numbers like 001 or 002. Each scan adds a line, calculates tax instantly, and updates the running total in real time.
              </p>
            </div>
          </div>
          <div className={`inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-medium ${statusBadge(status)}`}>
            <Wifi className="h-4 w-4" />
            {status.toUpperCase()}
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[320px_1fr_360px]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Barcode className="h-5 w-5 text-sky-300" />
                  Scan Item
                </CardTitle>
                <CardDescription>Type an item number and press Enter or Add.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <label className="block text-sm font-medium text-slate-300" htmlFor="itemCode">
                    Item Number
                  </label>
                  <input
                    id="itemCode"
                    autoFocus
                    value={itemCode}
                    onChange={(event) => setItemCode(event.target.value)}
                    placeholder="001"
                    className="h-16 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-5 text-2xl font-semibold tracking-[0.35em] text-white outline-none transition focus:border-sky-400"
                  />
                  <Button className="h-12 w-full text-base" type="submit">
                    Add to Bill
                  </Button>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Last Scanned</p>
                  {cart.last_scanned ? (
                    <div className="mt-3 space-y-1">
                      <p className="text-lg font-semibold text-white">{cart.last_scanned.product_name}</p>
                      <div className="flex items-center justify-between text-sm text-slate-300">
                        <span className="font-mono">#{cart.last_scanned.item_code}</span>
                        <span>{formatCurrency(toNumber(cart.last_scanned.line_total))}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">Waiting for first scan...</p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-300">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">POS Status</p>
                  <p className="mt-2">{error ?? cart.message ?? "Ready to scan."}</p>
                </div>
              </CardContent>
            </Card>

            <ProductCatalog />
          </div>

          <Card className="min-h-[640px]">
            <CardHeader className="border-b border-slate-800/80">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-sky-300" />
                Live Billing Screen
              </CardTitle>
              <CardDescription>Items appear line by line as they are scanned.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-[110px_1fr_130px] gap-3 border-b border-slate-800 bg-slate-900/80 px-5 py-4 text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
                <span>Item Number</span>
                <span>Product Name</span>
                <span className="text-right">Amount</span>
              </div>
              <ScrollArea className="h-[560px]">
                <div className="divide-y divide-slate-800/80">
                  {cart.items.length === 0 ? (
                    <div className="flex h-56 items-center justify-center px-6 text-center text-slate-500">
                      Scan item numbers 001 to 025 to start building the bill.
                    </div>
                  ) : (
                    cart.items.map((item, index) => (
                      <div
                        key={`${item.item_code}-${index}`}
                        className="grid grid-cols-[110px_1fr_130px] gap-3 px-5 py-4 transition hover:bg-slate-900/40"
                      >
                        <div>
                          <p className="font-mono text-lg font-semibold text-sky-200">{item.item_code}</p>
                          <p className="text-xs text-slate-500">Line {index + 1}</p>
                        </div>
                        <div>
                          <p className="text-base font-medium text-white">{item.product_name}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            Base {formatCurrency(toNumber(item.price))} + Tax {formatCurrency(toNumber(item.tax_amount))} ({titleCaseCategory(item.tax_category)})
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-emerald-300">
                            {formatCurrency(toNumber(item.line_total))}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-sky-300" />
                  Running Total
                </CardTitle>
                <CardDescription>Updates instantly after every scan.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
                  <div className="flex items-center justify-between py-2 text-sm text-slate-300">
                    <span>Items Scanned</span>
                    <span>{cart.item_count}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 text-sm text-slate-300">
                    <span>Subtotal</span>
                    <span>{subtotal}</span>
                  </div>
                  <div className="flex items-center justify-between py-2 text-sm text-slate-300">
                    <span>Tax Amount</span>
                    <span>{taxTotal}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-4">
                    <span className="text-lg font-semibold text-white">Final Total</span>
                    <span className="text-2xl font-bold text-emerald-300">{grandTotal}</span>
                  </div>
                </div>

                <div className="grid gap-2 text-xs text-slate-400">
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                    <span>Non-taxable</span>
                    <span className="text-emerald-300">0%</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                    <span>Standard taxable</span>
                    <span className="text-sky-300">12%</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
                    <span>Highly taxable</span>
                    <span className="text-amber-300">28%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <CheckoutPanel
              grandTotal={grandTotalValue}
              itemCount={cart.item_count}
              disabled={status !== "connected"}
              onClearCart={clearCart}
              onCheckout={completeCheckout}
            />
          </div>
        </section>
      </div>

      {invoice ? <InvoiceReceipt invoice={invoice} onClose={dismissInvoice} /> : null}
    </main>
  );
}
