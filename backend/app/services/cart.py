from decimal import Decimal, ROUND_HALF_UP

from app.models import Product
from app.schemas import CartItem, CartState, CartTotals


TAX_RATES = {
    "non_taxable": Decimal("0.00"),
    "standard": Decimal("0.12"),
    "high": Decimal("0.28"),
}

TWOPLACES = Decimal("0.01")


def money(value: Decimal) -> Decimal:
    return value.quantize(TWOPLACES, rounding=ROUND_HALF_UP)


def build_cart_item(product: Product) -> CartItem:
    tax_rate = TAX_RATES[product.tax_category]
    price = money(Decimal(product.price))
    tax_amount = money(price * tax_rate)
    line_total = money(price + tax_amount)

    return CartItem(
        item_code=product.item_code,
        product_name=product.product_name,
        price=price,
        tax_category=product.tax_category,
        tax_rate=tax_rate,
        tax_amount=tax_amount,
        line_total=line_total,
    )


class CartService:
    def __init__(self) -> None:
        self.items: list[CartItem] = []

    def add_product(self, product: Product) -> CartState:
        cart_item = build_cart_item(product)
        self.items.append(cart_item)
        return self.current_state(last_scanned=cart_item)

    def clear(self) -> CartState:
        self.items = []
        return self.current_state(message="Cart cleared. Ready for the next customer.")

    def current_state(self, last_scanned: CartItem | None = None, message: str | None = None) -> CartState:
        subtotal = money(sum((item.price for item in self.items), Decimal("0.00")))
        tax_total = money(sum((item.tax_amount for item in self.items), Decimal("0.00")))
        grand_total = money(subtotal + tax_total)

        return CartState(
            items=self.items,
            totals=CartTotals(
                subtotal=subtotal,
                tax_total=tax_total,
                grand_total=grand_total,
            ),
            item_count=len(self.items),
            last_scanned=last_scanned,
            message=message,
        )

    def snapshot_items(self) -> list[CartItem]:
        return list(self.items)
