import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { callLeadGateway, GatewayError } from "@/lib/lead-gateway";
import { rateLimitKey, validOrigin } from "@/lib/auth";

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();

export async function POST(request: Request) {
  if (!validOrigin(request)) return NextResponse.json({error:'Origem não permitida.'}, {status:403});
  if (Number(request.headers.get('content-length') || 0) > 8192) return NextResponse.json({error:'Conteúdo muito grande.'}, {status:413});
  try {
    await callLeadGateway("checkLoginRateLimit", {rateLimitKey: rateLimitKey(request)});
    const data = await request.json().catch(() => null);
    if (!data || typeof data.password !== "string" || !data.password || data.password.length > 2048) return NextResponse.json({error:"Conteúdo inválido."}, {status:400});
    if (!process.env.ADMIN_PASSWORD || !timingSafeEqual(digest(data.password), digest(process.env.ADMIN_PASSWORD))) return NextResponse.json({error:"Senha inválida."}, {status:401});
    await createSession();
    return NextResponse.json({ok:true}, {headers:{"Cache-Control":"no-store"}});
  } catch (error) {
    return NextResponse.json({error:"Acesso temporariamente indisponível."}, {status:error instanceof GatewayError && error.status === 429 ? 429 : 503});
  }
}
