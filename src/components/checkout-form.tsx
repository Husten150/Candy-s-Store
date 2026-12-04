"use client";
import { useState } from "react";
type Address = {id:string;recipient:string;phone:string;line1:string;line2:string|null;city:string;state:string};
export function CheckoutForm({addresses}:{addresses:Address[]}) {
 const [selected,setSelected]=useState(addresses[0]?.id??""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
 const [showNew,setShowNew]=useState(addresses.length===0);
 async function addAddress(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const body=Object.fromEntries(f.entries());const r=await fetch("/api/addresses",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){setMessage(d.error||"Could not save address");return;}window.location.reload();}
 async function pay(){if(!selected){setMessage("Choose or add a delivery address.");return;}setBusy(true);setMessage("");try{
   const key=crypto.randomUUID();
   const orderRes=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({addressId:selected,idempotencyKey:key})});
   const orderData=await orderRes.json();if(!orderRes.ok)throw new Error(orderData.error||"Could not create order");
   const payRes=await fetch("/api/payments/initialize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:orderData.order.id})});
   const payData=await payRes.json();if(!payRes.ok)throw new Error(payData.error||"Could not start payment");
   window.location.href=payData.authorizationUrl;
 }catch(e){setMessage(e instanceof Error?e.message:"Checkout failed");setBusy(false);}}
 return <div className="form">{addresses.length>0&&!showNew&&<><label>Saved addresses<select value={selected} onChange={e=>setSelected(e.target.value)}>{addresses.map(a=><option key={a.id} value={a.id}>{a.recipient} — {a.line1}, {a.city}</option>)}</select></label><button type="button" className="btn" style={{background:"#34323b"}} onClick={()=>setShowNew(true)}>＋ Add another address</button><button className="btn" onClick={pay} disabled={busy}>{busy?"Preparing secure payment...":"Pay securely with Paystack →"}</button></>}
 {showNew&&<form className="form" onSubmit={addAddress}><label>Recipient name<input name="recipient" required/></label><label>Phone number<input name="phone" required/></label><label>Street address<input name="line1" required/></label><label>Apartment / landmark<input name="line2"/></label><label>City<input name="city" required/></label><label>State<input name="state" required/></label><button className="btn">Save delivery address</button>{addresses.length>0&&<button type="button" onClick={()=>setShowNew(false)}>Use saved address</button>}</form>}
 {message&&<p className="notice">{message}</p>}</div>;
}
