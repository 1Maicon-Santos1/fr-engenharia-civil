import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "fr_admin";
function mac(text: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.trim().length < 32) throw new Error("Sessão indisponível");
  return createHmac("sha256",secret).update(text).digest("hex");
}
export function validOrigin(request:Request) {
  const origin = request.headers.get("origin");
  return request.headers.get("sec-fetch-site") !== "cross-site" &&
    (!origin || origin === new URL(request.url).origin) &&
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}
export function rateLimitKey(request: Request) {
  const source = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() : null;
  return mac("rate:"+(source||"shared"));
}
export function ticket(scope:string,ttl:number) {
  const value = (Date.now()+ttl).toString()+"."+randomBytes(16).toString("hex");
  return value+"."+mac(scope+"|"+value);
}
export function accepts(scope:string,raw:unknown,ttl:number) {
  if (typeof raw!=="string" || !/^[0-9]{13}[.][0-9a-f]{32}[.][0-9a-f]{64}$/.test(raw)) return false;
  const [date,nonce,signature]=raw.split(".");
  const remaining=Number(date)-Date.now();
  if (remaining<=0 || remaining>ttl) return false;
  try { return timingSafeEqual(Buffer.from(signature,"hex"),Buffer.from(mac(scope+"|"+date+"."+nonce),"hex")); }
  catch { return false; }
}
const lifetime=4*60*60*1000;
export async function createSession() {
  (await cookies()).set(cookieName,ticket("admin",lifetime),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",maxAge:lifetime/1000,path:"/"});
}
export async function clearSession() { (await cookies()).delete(cookieName); }
export async function isAdmin() {
  const list=(await cookies()).getAll(cookieName);
  return list.length===1 && accepts("admin",list[0].value,lifetime);
}
