import { requireUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/utils";
import { CheckoutForm } from "@/components/checkout-form";
export default async function CheckoutPage() {
  const user = await requireUser();
  const [cart, addresses] = await Promise.all([
    prisma.cart.findUnique({ where: { userId: user.id }, include: { items: { include: { product: true } } } }),
    prisma.address.findMany({ where: { userId: user.id }, orderBy: { isDefault: "desc" } })
  ]);
  const items = cart?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.product.priceKobo * item.quantity, 0);
  return <main className="container page"><span className="eyebrow">ALMOST YOURS</span><h1 style={{fontSize:34}}>Checkout</h1>
    {!items.length ? <div className="notice">Your cart is empty. <a href="/shop">Browse the store →</a></div> :
      <div style={{display:"grid",gridTemplateColumns:"1.1fr .9fr",gap:22}}>
        <div className="panel"><h2>Delivery address</h2><CheckoutForm addresses={addresses.map(a=>({id:a.id,recipient:a.recipient,phone:a.phone,line1:a.line1,line2:a.line2,city:a.city,state:a.state}))} />
        </div>
        <div className="panel"><h2>Order summary</h2>{items.map(i=><div key={i.id} style={{display:"flex",justifyContent:"space-between",gap:12,padding:"10px 0",borderBottom:"1px solid var(--line)"}}><span className="muted">{i.product.name} × {i.quantity}</span><b>{formatNaira(i.product.priceKobo*i.quantity)}</b></div>)}<h2>Total: {formatNaira(total)}</h2><p className="muted">Delivery charges, if applicable, will be confirmed before launch. This demo currently uses ₦0 shipping.</p></div>
      </div>}
  </main>;
}
