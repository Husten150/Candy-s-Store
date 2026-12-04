import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/utils";
import { AddToCart } from "@/components/add-to-cart";
export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const p=await prisma.product.findUnique({where:{slug},include:{vendor:true,category:true,reviews:{include:{user:{select:{name:true}}},take:10}}});
 if(!p||p.status!=="ACTIVE")notFound();
 return <main className="container page"><div className="panel" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:30}}><div><Image src={p.images[0]} alt={p.name} width={700} height={600} style={{width:"100%",height:"auto",borderRadius:12}}/></div><div><span className="eyebrow">{p.category.name}</span><h1 style={{fontSize:32,letterSpacing:-1}}>{p.name}</h1><p className="muted">Sold by {p.vendor.storeName}</p><h2>{formatNaira(p.priceKobo)}</h2><p className="muted">{p.description}</p><p className="muted">{p.stock>0?`${p.stock} available`:"Out of stock"}</p><AddToCart productId={p.id} disabled={p.stock<1}/></div></div></main>;
}
