import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({error:"Origem não permitida."}, {status:403});
  }
  await clearSession();
  return NextResponse.json({ok:true}, {headers:{"Cache-Control":"no-store"}});
}
