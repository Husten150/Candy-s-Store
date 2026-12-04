import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/utils";
export default async function Shop({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}) {
 const params=await searchParams; const products=await prisma.product.findMany({where:{status:"ACTIVE",...(params.q?{name:{contains:params.q,mode:"insensitive"}}:{}),...(params.category?{category:{slug:params.category}}:{})},include:{category:true,vendor:true},orderBy:{createdAt:"desc"},take:60});
 return <main className="container page"><div className="section-head"><div><span className="eyebrow">THE CANDY COLLECTION</span><h2>Discover something lovely</h2></div><span className="muted">{products.length} products</span></div>{products.length?<div className="product-grid">{products.map(p=><Link className="product" href={`/product/${p.slug}`} key={p.id}><Image src={p.images[0]||"/placeholder.png"} alt={p.name} width={500} height={350}/><div className="product-info"><small>{p.category.name} · {p.vendor.storeName}</small><h3>{p.name}</h3><span className="price">{formatNaira(p.priceKobo)}</span></div></Link>)}</div>:<div className="notice">No products found. Try another category or search.</div>}</main>;
}
