import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { formatNaira } from "@/lib/utils";

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  let products: Prisma.ProductGetPayload<{ include: { category: true; vendor: true } }>[] = [];
  let catalogUnavailable = false;

  try {
    products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(params.q ? { name: { contains: params.q, mode: "insensitive" } } : {}),
        ...(params.category ? { category: { slug: params.category } } : {})
      },
      include: { category: true, vendor: true },
      orderBy: { createdAt: "desc" },
      take: 60
    });
  } catch (error) {
    catalogUnavailable = true;
    console.error("Shop catalogue could not be loaded:", error);
  }

  return (
    <main className="container page">
      <div className="section-head">
        <div><span className="eyebrow">THE CANDY COLLECTION</span><h2>Discover something lovely</h2></div>
        <span className="muted">{products.length} products</span>
      </div>
      {catalogUnavailable ? (
        <div className="notice">The product catalogue is temporarily unavailable. Please try again shortly.</div>
      ) : products.length ? (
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
      ) : (
        <div className="notice">No products found. Try another category or search.</div>
      )}
    </main>
  );
}
