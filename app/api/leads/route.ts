import {NextResponse} from "next/server";
import {callLeadGateway} from "@/lib/lead-gateway";
import {validOrigin, accepts, ticket} from "@/lib/auth";
export const runtime="nodejs";
const ttl=30*60*1000;
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
const invalid=()=>reply({error:"Confira os dados e tente novamente."},400);
const unavailable=()=>reply({error:"Serviço temporariamente indisponível."},503);
const clean=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
async function read(request:Request){
  if(!validOrigin(request)||Number(request.headers.get("content-length"))>16384)return null;
  const raw=await request.text();
  if(raw.length>16384)return null;
  const data=JSON.parse(raw);
  return data && typeof data==="object" && !Array.isArray(data) ? data : null;
}
export async function POST(request:Request){
  const data=await read(request).catch(()=>null);
  if(data?.consent!==true)return invalid();
  const name=clean(data.name,120),phone=clean(data.phone,32),service=clean(data.service,180);
  if(name.length<2||service.length<2||!/^\d{10,13}$/.test(phone.replace(/\D/g,"")))return invalid();
  const attribution:Record<string,string>={};
  if(data.analytics===true){
    for(const key of ["utm_source","utm_medium","utm_campaign"]){
      const value=clean(data.attribution?.[key],80);
      if(/^[a-zA-Z0-9_ .-]+$/.test(value)&&!/[0-9]{8}/.test(value))attribution[key]=value;
    }
  }
  try {
    // Confirmar configuração antes de gravar o pedido.
    if((process.env.ADMIN_SESSION_SECRET?.trim().length??0)<32)return unavailable();
    const result=await callLeadGateway("createLead",{name,phone,service,city:clean(data.city,120),email:clean(data.email,254),attribution});
    const id=String(result?.lead?.id??"");
    if(!id||id.length>160)return unavailable();
    return reply({lead:{id},proof:ticket("lead:"+id,ttl)});
  }catch{return unavailable()}
}
export async function PATCH(request:Request){
  const data=await read(request).catch(()=>null);
  const id=clean(data?.id,160);
  if(!id||!accepts("lead:"+id,data?.proof,ttl))return reply({error:"Solicitação inválida ou expirada."},403);
  try{
    await callLeadGateway("enrichLead",{id,email:clean(data.email,254),city:clean(data.city,120),propertyType:clean(data.propertyType,120),urgency:clean(data.urgency,120),details:clean(data.details,2000)});
    return reply({ok:true});
  }catch{return unavailable()}
}
