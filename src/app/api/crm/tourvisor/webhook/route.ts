import { timingSafeEqual } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  readTourvisorIntegrationConfig,
  syncTourvisorOrders,
} from "@/lib/crm/tourvisor";

function safeTokenEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

async function handleWebhook(request: NextRequest) {
  const { config } = await readTourvisorIntegrationConfig();
  const expectedSecret = config.webhook_secret?.trim();
  const providedToken = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (!expectedSecret || !providedToken || !safeTokenEquals(providedToken, expectedSecret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const orderId = request.nextUrl.searchParams.get("id")?.trim() || undefined;
  const result = await syncTourvisorOrders({ orderId });

  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}

export async function GET(request: NextRequest) {
  return handleWebhook(request);
}

export async function POST(request: NextRequest) {
  return handleWebhook(request);
}
