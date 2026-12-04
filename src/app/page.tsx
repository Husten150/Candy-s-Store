import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { formatNaira } from "@/lib/utils";

export default async function Home() {
  let products: Prisma.ProductGetPayload<{ include: { category: true; vendor: true } }>[] = [];
  let catalogUnavailable = false;

  try {
    products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: { category: true, vendor: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 8
    });
  } catch (error) {
    catalogUnavailable = true;
    console.error("Homepage product catalog could not be loaded:", error);
  }

  const cats = [
    { name: "Electronics", icon: "🎧", slug: "electronics" },
    { name: "Fashion", icon: "👟", slug: "fashion" },
    { name: "Home & Living", icon: "🛋️", slug: "home" },
    { name: "Beauty", icon: "🧴", slug: "beauty" },
    { name: "Kids & Baby", icon: "🧸", slug: "kids" }
  ];

  return (
    <main>
      <section className="container hero">
        <div className="hero-copy">
          <span className="eyebrow">THE GOOD STUFF IS HERE</span>
          <h1>Little things.<br /><em>Big happiness.</em></h1>
          <p>Discover your next favourite thing. Shop delightful finds across tech, fashion, home and everything in between.</p>
          <Link className="btn" href="/shop">Explore the store →</Link>
        </div>
        <div className="hero-art">
          <Image src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85" alt="Red sneakers" width={500} height={500} priority />
        </div>
      </section>
      <section className="container section">
        <div className="section-head">
          <div><span className="eyebrow">FIND YOUR THING</span><h2>Shop by category</h2></div>
          <Link href="/shop">View all →</Link>
        </div>
        <div className="categories">
          {cats.map(category => (
            <Link className="category" href={`/shop?category=${category.slug}`} key={category.slug}>
              <span>{category.icon}</span><b>{category.name}</b>
            </Link>
          ))}
        </div>
      </section>
      <section className="container section">
        <div className="section-head">
          <div><span className="eyebrow">A FEW GOOD FINDS</span><h2>Popular right now</h2></div>
          <Link href="/shop">Shop all →</Link>
        </div>
        {catalogUnavailable ? (
          <div className="notice">Our product catalogue is temporarily unavailable. Please try again shortly.</div>
        ) : products.length === 0 ? (
          <div className="notice">Our shelves are being stocked. Check back soon, or sign up as a vendor to list products.</div>
        ) : (
          <div className="product-grid">
            {products.map(product => (
              <Link className="product" href={`/product/${product.slug}`} key={product.id}>
                <Image src={product.images[0] || "/placeholder.png"} alt={product.name} width={500} height={350} />
                <div className="product-info">
                  <small>{product.category.name} · {product.vendor.storeName}</small>
                  <h3>{product.name}</h3>
                  <span className="price">{formatNaira(product.priceKobo)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
