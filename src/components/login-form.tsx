"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
export function LoginForm(){const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");const f=new FormData(e.currentTarget);const result=await signIn("credentials",{email:f.get("email"),password:f.get("password"),redirect:false,callbackUrl:"/account"});setBusy(false);if(result?.error)setError("Email or password is incorrect.");else window.location.href=result?.url||"/account";}
 return <form className="form" onSubmit={submit}><label>Email<input name="email" type="email" required autoComplete="email"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label>{error&&<p className="notice">{error}</p>}<button className="btn" disabled={busy}>{busy?"Signing in...":"Sign in"}</button></form>}
