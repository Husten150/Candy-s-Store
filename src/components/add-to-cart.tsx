"use client";
import { useState } from "react";
export function AddToCart({productId,disabled}:{productId:string;disabled?:boolean}) {
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 async function add(){setBusy(true);setMessage("");try{const r=await fetch("/api/cart",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({productId,quantity:1})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not add item");setMessage("Added to your cart.");}catch(e){setMessage(e instanceof Error?e.message:"Please sign in first.");}finally{setBusy(false)}}
 return <div><button className="btn" disabled={disabled||busy} onClick={add}>{busy?"Adding...":"Add to cart"}</button>{message&&<p className="muted">{message}</p>}</div>;
}
