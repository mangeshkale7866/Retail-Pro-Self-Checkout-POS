from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import engine, get_session
from app.models import Product
from app.schemas import ErrorMessage, PosMessage
from app.services.cart import CartService
from app.services.checkout import complete_checkout
from app.services.products import item_code_candidates
from app.startup import init_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_database(engine)
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def healthcheck() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}


@app.get("/products")
async def list_products(session: AsyncSession = Depends(get_session)) -> list[dict[str, str]]:
    try:
        result = await session.execute(select(Product).order_by(Product.item_code))
        products = result.scalars().all()
        return [
            {
                "item_code": product.item_code,
                "product_name": product.product_name,
                "price": f"{product.price:.2f}",
                "tax_category": product.tax_category,
            }
            for product in products
        ]
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Database unavailable: {exc}",
        ) from exc


@app.websocket("/ws/pos")
async def pos_websocket(websocket: WebSocket, session: AsyncSession = Depends(get_session)) -> None:
    await websocket.accept()
    cart = CartService()
    await websocket.send_json(
        cart.current_state(message="Connected to Retail Pro POS. Scan an item to begin.").model_dump(mode="json")
    )

    try:
        while True:
            payload = await websocket.receive_json()

            try:
                message = PosMessage.model_validate(payload)
            except ValidationError:
                error = ErrorMessage(error="Invalid payload. Use scan, clear_cart, or checkout actions.").model_dump()
                await websocket.send_json(error)
                continue

            if message.action == "clear_cart":
                cleared_cart = cart.clear()
                await websocket.send_json(cleared_cart.model_dump(mode="json"))
                continue

            if message.action == "checkout":
                try:
                    invoice = await complete_checkout(
                        session=session,
                        cart=cart,
                        payment_method=message.payment_method,
                        amount_tendered=message.amount_tendered,
                    )
                    await websocket.send_json(invoice.model_dump(mode="json"))
                except ValueError as exc:
                    error = ErrorMessage(error=str(exc)).model_dump()
                    await websocket.send_json(error)
                continue

            lookup_codes = item_code_candidates(message.item_code or "")
            result = await session.execute(select(Product).where(Product.item_code.in_(lookup_codes)))
            product = result.scalar_one_or_none()

            if product is None:
                error = ErrorMessage(error="Item code not found.", item_code=message.item_code).model_dump()
                await websocket.send_json(error)
                continue

            updated_cart = cart.add_product(product)
            await websocket.send_json(updated_cart.model_dump(mode="json"))
    except WebSocketDisconnect:
        return
