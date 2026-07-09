from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker

from app.models import Base, Product
from app.seed_data import SEED_PRODUCTS


async def init_database(engine: AsyncEngine) -> None:
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(bind=engine, expire_on_commit=False)
    async with session_factory() as session:
        result = await session.execute(select(func.count()).select_from(Product))
        product_count = result.scalar_one()

        if product_count == 0:
            session.add_all(
                [
                    Product(
                        item_code=item_code,
                        product_name=product_name,
                        price=price,
                        tax_category=tax_category,
                    )
                    for item_code, product_name, price, tax_category in SEED_PRODUCTS
                ]
            )
            await session.commit()
