from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, model_validator


TaxCategory = Literal["non_taxable", "standard", "high"]
PaymentMethod = Literal["cash", "upi", "card"]
PosAction = Literal["scan", "clear_cart", "checkout"]


class PosMessage(BaseModel):
    action: PosAction = "scan"
    item_code: str | None = Field(default=None, min_length=1, max_length=32)
    payment_method: PaymentMethod | None = None
    amount_tendered: Decimal | None = Field(default=None, ge=0)

    @model_validator(mode="before")
    @classmethod
    def normalize_legacy_scan_payload(cls, data: object) -> object:
        if isinstance(data, dict) and "action" not in data and data.get("item_code"):
            return {**data, "action": "scan"}
        return data

    @model_validator(mode="after")
    def validate_action_fields(self) -> "PosMessage":
        if self.action == "scan" and not self.item_code:
            raise ValueError("item_code is required for scan action.")
        if self.action == "checkout" and not self.payment_method:
            raise ValueError("payment_method is required for checkout action.")
        return self


class CartItem(BaseModel):
    item_code: str
    product_name: str
    price: Decimal
    tax_category: TaxCategory
    tax_rate: Decimal
    tax_amount: Decimal
    line_total: Decimal


class CartTotals(BaseModel):
    subtotal: Decimal
    tax_total: Decimal
    grand_total: Decimal


class CartState(BaseModel):
    event: Literal["cart"] = "cart"
    items: list[CartItem]
    totals: CartTotals
    item_count: int
    last_scanned: CartItem | None = None
    message: str | None = None


class InvoiceItem(BaseModel):
    item_code: str
    product_name: str
    price: Decimal
    tax_category: TaxCategory
    tax_rate: Decimal
    tax_amount: Decimal
    line_total: Decimal


class InvoiceReceipt(BaseModel):
    event: Literal["invoice"] = "invoice"
    invoice_number: str
    items: list[InvoiceItem]
    totals: CartTotals
    payment_method: PaymentMethod
    amount_tendered: Decimal
    change_due: Decimal
    item_count: int
    message: str
    cart: CartState


class ErrorMessage(BaseModel):
    event: Literal["error"] = "error"
    error: str
    item_code: str | None = None
