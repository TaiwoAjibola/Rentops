"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";

export type ActionState = { ok?: boolean; error?: string; success?: string } | null;

function slugify(v: string) {
  return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export async function upsertAgentPartnerAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const id = String(formData.get("id") ?? "").trim() || null;
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Agent name is required." };
  const markupPercent = Math.min(10, Math.max(0, Number(formData.get("markupPercent") ?? 0)));
  const commissionType = String(formData.get("commissionType") ?? "PERCENTAGE");
  const commissionValueRaw = Number(formData.get("commissionValue") ?? 0);
  const commissionValue = commissionType === 'PERCENTAGE' ? Math.min(100, Math.max(0, commissionValueRaw)) : Math.max(0, Math.round(commissionValueRaw * 100));
  const leadFee = Math.max(0, Math.round(Number(formData.get("leadFee") ?? 0) * 100));
  const payoutTrigger = String(formData.get("payoutTrigger") ?? "ON_CHECKIN");
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const data: any = {
    name,
    slug: slugify(name) || `agent-${Date.now()}`,
    email: String(formData.get("email") ?? "").trim() || null,
    phone: String(formData.get("phone") ?? "").trim() || null,
    status: String(formData.get("status") ?? "ACTIVE"),
    markupPercent,
    commissionType,
    commissionValue,
    leadFee,
    payoutTrigger,
    notes,
    partnerId: ctx.partner.id,
    portfolioCode: String(formData.get("portfolioCode") ?? "").trim() || `AG-${name.slice(0,4).toUpperCase()}-${Math.floor(Math.random()*900+100)}`,
  };
  if (id) {
    const existing = await (prisma as any).agentPartner.findUnique({ where: { id } as any });
    if (!existing || existing.partnerId !== ctx.partner.id) return { error: "Agent not found." };
    await (prisma as any).agentPartner.update({ where: { id } as any, data });
  } else {
    await (prisma as any).agentPartner.create({ data });
  }
  revalidatePath("/partner/agents");
  revalidatePath(`/p/${ctx.partner.slug}`);
  return { ok: true, success: id ? "Agent updated." : "Agent added." };
}

export async function toggleAgentListingAction(formData: FormData): Promise<void> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const agentPartnerId = String(formData.get("agentPartnerId") ?? "");
  const propertyId = String(formData.get("propertyId") ?? "");
  const agent = await (prisma as any).agentPartner.findUnique({ where: { id: agentPartnerId } as any });
  const property = await prisma.property.findUnique({ where: { id: propertyId } as any });
  if (!agent || agent.partnerId !== ctx.partner.id) return;
  if (!property || property.partnerId !== ctx.partner.id) return;
  const existing = await (prisma as any).agentListing.findFirst({ where: { agentPartnerId, propertyId } as any });
  if (existing) {
    await (prisma as any).agentListing.update({ where: { id: existing.id } as any, data: { isActive: !existing.isActive } });
  } else {
    await (prisma as any).agentListing.create({ data: { agentPartnerId, propertyId, isActive: true } as any });
  }
  revalidatePath("/partner/agents");
}

export async function saveChannelConnectionAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const propertyId = String(formData.get("propertyId") ?? "");
  const provider = String(formData.get("provider") ?? "AIRBNB");
  const property = await prisma.property.findUnique({ where: { id: propertyId } as any });
  if (!property || property.partnerId !== ctx.partner.id) return { error: "Property not found." };
  const existing = await (prisma as any).channelConnection.findFirst({ where: { propertyId, provider } as any });
  const data: any = {
    partnerId: ctx.partner.id,
    propertyId,
    provider,
    status: String(formData.get("status") ?? "PENDING"),
    externalListingId: String(formData.get("externalListingId") ?? "").trim() || null,
    lastError: String(formData.get("lastError") ?? "").trim() || null,
    syncRates: formData.get("syncRates") === "on",
    syncAvailability: formData.get("syncAvailability") === "on",
    lastSyncAt: formData.get("status") === "CONNECTED" ? new Date() : null,
  };
  if (existing) await (prisma as any).channelConnection.update({ where: { id: existing.id } as any, data });
  else await (prisma as any).channelConnection.create({ data } as any);
  revalidatePath("/partner/channels");
  return { ok: true, success: "Channel connection saved (demo)." };
}
