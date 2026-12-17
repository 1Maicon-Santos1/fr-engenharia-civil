type Method =
  | "checkLoginRateLimit"
  | "createLead"
  | "enrichLead"
  | "adminListLeads"
  | "adminGetSettings"
  | "adminSaveSettings"
  | "adminTestWhatsApp"
  | "adminDeleteLead";

export class GatewayError extends Error {
  status: number;
  constructor(status: number, message = "Lead gateway request failed.") { super(message); this.status = status; }
}

export async function callLeadGateway(action: Method, payload: Record<string, unknown> = {}) {
  const url = process.env.FR_LEAD_GATEWAY_URL;
  const token = process.env.FR_FUNCTION_TOKEN;
  if (!url || !token) throw new Error("A integração de leads ainda não está configurada.");
  const destination = new URL(url);
  if (destination.protocol !== "https:" || destination.username || destination.password) {
    throw new GatewayError(503, "Integração indisponível.");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {"content-type": "application/json", "x-fr-function-token": token},
      body: JSON.stringify({...payload, action}),
      signal: controller.signal,
      redirect: "error",
      cache: "no-store"
    });
    if (!response.ok) throw new GatewayError(response.status, "Solicitação não concluída.");
    const body = await response.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new GatewayError(502);
    return body;
  } catch (error) {
    if (error instanceof GatewayError) throw error;
    throw new GatewayError(503, "Serviço temporariamente indisponível.");
  } finally {
    clearTimeout(timeout);
  }
}
