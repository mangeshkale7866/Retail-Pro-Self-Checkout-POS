import { useEffect, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatCurrency, titleCaseCategory } from "@/lib/utils";

type Product = {
  item_code: string;
  product_name: string;
  price: string;
  tax_category: string;
};

const categoryTone: Record<string, string> = {
  non_taxable: "text-emerald-300",
  standard: "text-sky-300",
  high: "text-amber-300",
};

export function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/products")
      .then((response) => response.json())
      .then((data: Product[]) => setProducts(data))
      .catch(() => setProducts([]));
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Catalog</CardTitle>
        <CardDescription>Quick reference for item numbers 001 to 025.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 rounded-2xl border border-slate-800 bg-slate-950/50">
          <div className="space-y-2 p-3">
            {products.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">Start the backend to load the product list.</p>
            ) : (
              products.map((product) => (
                <div
                  key={product.item_code}
                  className="grid grid-cols-[64px_1fr_auto] items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm"
                >
                  <span className="font-mono text-base font-semibold text-white">{product.item_code}</span>
                  <div>
                    <p className="text-slate-200">{product.product_name}</p>
                    <p className={`text-xs ${categoryTone[product.tax_category] ?? "text-slate-400"}`}>
                      {titleCaseCategory(product.tax_category)}
                    </p>
                  </div>
                  <span className="font-medium text-slate-300">{formatCurrency(Number(product.price))}</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
