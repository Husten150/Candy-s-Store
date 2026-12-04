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
    { name: "Electronics", slug: "electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85", alt: "Wireless headphones" },
    { name: "Fashion", slug: "fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=85", alt: "Fashion shopping" },
    { name: "Home & Living", slug: "home", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&q=85", alt: "Modern home interior" },
    { name: "Beauty", slug: "beauty", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700&q=85", alt: "Beauty products" },
    { name: "Kids & Baby", slug: "kids", image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=700&q=85", alt: "Soft teddy bear" }
  ];

  const edits = [
    { title: "Tech that clicks", subtitle: "Little upgrades, big difference", href: "/shop?category=electronics", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1000&q=85", alt: "Laptop and desk setup", tone: "peach" },
    { title: "Everyday style", subtitle: "Looks good. Feels even better.", href: "/shop?category=fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85", alt: "Clothing and accessories", tone: "lavender" },
    { title: "Make room for cosy", subtitle: "Refresh your favourite spaces", href: "/shop?category=home", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&q=85", alt: "Warm, stylish living room", tone: "green" }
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
              <Image src={category.image} alt={category.alt} width={500} height={330} />
              <span className="category-overlay" />
              <b>{category.name}</b>
              <span className="category-arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container edit-section">
        <div className="section-head">
          <div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Find your next favourite</h2></div>
          <Link href="/shop">Explore everything →</Link>
        </div>
        <div className="edit-grid">
          {edits.map(edit => (
            <Link className={`edit-card edit-${edit.tone}`} href={edit.href} key={edit.title}>
              <Image src={edit.image} alt={edit.alt} width={900} height={600} />
              <span className="edit-shade" />
              <span className="edit-copy"><small>{edit.subtitle}</small><strong>{edit.title}</strong><em>Shop the edit ↗</em></span>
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
