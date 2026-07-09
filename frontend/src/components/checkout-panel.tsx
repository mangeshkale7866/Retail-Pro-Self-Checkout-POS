import { Banknote, CreditCard, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentMethod } from "@/types/pos";
import { cn, formatCurrency } from "@/lib/utils";

type CheckoutPanelProps = {
  grandTotal: number;
  itemCount: number;
  disabled?: boolean;
  onClearCart: () => void;
  onCheckout: (paymentMethod: PaymentMethod, amountTendered?: string) => void;
};

const paymentOptions: Array<{
  id: PaymentMethod;
  label: string;
  description: string;
  icon: typeof Banknote;
}> = [
  {
    id: "cash",
    label: "Cash",
    description: "Enter tendered amount and collect change.",
    icon: Banknote,
  },
  {
    id: "upi",
    label: "UPI",
    description: "Confirm once the customer payment succeeds.",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Card",
    description: "Complete card payment on the terminal.",
    icon: CreditCard,
  },
];

export function CheckoutPanel({ grandTotal, itemCount, disabled = false, onClearCart, onCheckout }: CheckoutPanelProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [amountTendered, setAmountTendered] = useState("");

  const tenderedValue = useMemo(() => Number.parseFloat(amountTendered || "0"), [amountTendered]);
  const changeDue = useMemo(() => Math.max(tenderedValue - grandTotal, 0), [grandTotal, tenderedValue]);
  const canCheckout = itemCount > 0 && !disabled;
  const canPayCash = canCheckout && tenderedValue >= grandTotal;
  const canPayDigital = canCheckout;

  const handleCheckout = () => {
    if (!canCheckout) {
      return;
    }

    if (paymentMethod === "cash") {
      if (!canPayCash) {
        return;
      }
      onCheckout("cash", amountTendered);
      setAmountTendered("");
      return;
    }

    onCheckout(paymentMethod);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Checkout</CardTitle>
        <CardDescription>Clear the cart or complete payment to generate an invoice.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          {paymentOptions.map((option) => {
            const Icon = option.icon;
            const isActive = paymentMethod === option.id;

            return (
              <button
                key={option.id}
                type="button"
                disabled={!canCheckout}
                onClick={() => setPaymentMethod(option.id)}
                className={cn(
                  "rounded-2xl border px-4 py-4 text-left transition",
                  isActive
                    ? "border-sky-400 bg-sky-500/10"
                    : "border-slate-800 bg-slate-950/70 hover:border-slate-700",
                  !canCheckout && "cursor-not-allowed opacity-50",
                )}
              >
                <div className="flex items-start gap-3">
                  <Icon className={cn("mt-0.5 h-5 w-5", isActive ? "text-sky-300" : "text-slate-400")} />
                  <div>
                    <p className="font-medium text-white">{option.label}</p>
                    <p className="mt-1 text-sm text-slate-400">{option.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {paymentMethod === "cash" ? (
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <label className="block text-sm font-medium text-slate-300" htmlFor="amountTendered">
              Cash Tendered
            </label>
            <input
              id="amountTendered"
              type="number"
              min="0"
              step="0.01"
              value={amountTendered}
              onChange={(event) => setAmountTendered(event.target.value)}
              placeholder={grandTotal.toFixed(2)}
              disabled={!canCheckout}
              className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-lg text-white outline-none transition focus:border-sky-400"
            />
            <div className="flex items-center justify-between text-sm text-slate-300">
              <span>Change Due</span>
              <span className={cn("font-semibold", changeDue > 0 ? "text-emerald-300" : "text-slate-400")}>
                {formatCurrency(changeDue)}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-400">
            Amount due: <span className="font-semibold text-white">{formatCurrency(grandTotal)}</span>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" disabled={!canCheckout} onClick={onClearCart}>
            Clear Cart
          </Button>
          <Button
            disabled={paymentMethod === "cash" ? !canPayCash : !canPayDigital}
            onClick={handleCheckout}
          >
            Complete Payment
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
