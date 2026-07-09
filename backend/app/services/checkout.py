from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Invoice, InvoiceItem as InvoiceItemModel
from app.schemas import CartTotals, InvoiceItem, InvoiceReceipt, PaymentMethod
from app.services.cart import CartService, money


def generate_invoice_number(sequence: int) -> str:
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    return f"RP-{timestamp}-{sequence:05d}"


async def next_invoice_number(session: AsyncSession) -> str:
    result = await session.execute(select(func.count()).select_from(Invoice))
    count = result.scalar_one()
    return generate_invoice_number(count + 1)


def validate_payment(grand_total: Decimal, payment_method: PaymentMethod, amount_tendered: Decimal | None) -> Decimal:
    if payment_method in {"upi", "card"}:
        return grand_total

    if amount_tendered is None:
        raise ValueError("amount_tendered is required for cash payments.")

    tendered = money(amount_tendered)
    if tendered < grand_total:
        raise ValueError("Cash tendered is less than the amount due.")

    return tendered


async def complete_checkout(
    session: AsyncSession,
    cart: CartService,
    payment_method: PaymentMethod,
    amount_tendered: Decimal | None,
) -> InvoiceReceipt:
    if not cart.items:
        raise ValueError("Cannot checkout an empty cart.")

    totals = cart.current_state().totals
    tendered = validate_payment(totals.grand_total, payment_method, amount_tendered)
    change_due = money(tendered - totals.grand_total) if payment_method == "cash" else money(Decimal("0.00"))
    invoice_number = await next_invoice_number(session)
    cart_items = cart.snapshot_items()

    invoice = Invoice(
        invoice_number=invoice_number,
        subtotal=totals.subtotal,
        tax_total=totals.tax_total,
        grand_total=totals.grand_total,
        payment_method=payment_method,
        amount_tendered=tendered,
        change_due=change_due,
    )
    invoice.items = [
        InvoiceItemModel(
            item_code=item.item_code,
            product_name=item.product_name,
            price=item.price,
            tax_category=item.tax_category,
            tax_rate=item.tax_rate,
            tax_amount=item.tax_amount,
            line_total=item.line_total,
        )
        for item in cart_items
    ]

    session.add(invoice)
    await session.commit()

    cleared_cart = cart.clear()
    payment_label = payment_method.upper()

    return InvoiceReceipt(
        invoice_number=invoice_number,
        items=[InvoiceItem.model_validate(item.model_dump()) for item in cart_items],
        totals=CartTotals(
            subtotal=totals.subtotal,
            tax_total=totals.tax_total,
            grand_total=totals.grand_total,
        ),
        payment_method=payment_method,
        amount_tendered=tendered,
        change_due=change_due,
        item_count=len(cart_items),
        message=f"Payment received via {payment_label}. Invoice {invoice_number} generated.",
        cart=cleared_cart,
    )
