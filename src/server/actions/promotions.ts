"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePlatformStaff } from "@/lib/auth/session";
import { requirePartnerContext, requirePartnerPermission } from "@/lib/auth/session";

export type ActionState = { ok?: boolean; error?: string; success?: string } | null;

function cleanCode(v: unknown) {
  return String(v ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
}

export async function validatePromotionCode(input: {
  code: string;
  propertyId: string;
  subtotal: number;
}): Promise<{ ok: true; code: string; label: string; amount: number } | { ok: false; error: string }> {
  const code = cleanCode(input.code);
  if (!code) return { ok: false, error: "Enter a promo code." };
  const promo = await prisma.promotion.findUnique({ where: { code } as any });
  if (!promo || !(promo as any).isActive) return { ok: false, error: "This promo code is not valid." };
  const now = new Date();
  if (new Date((promo as any).startsAt) > now || new Date((promo as any).endsAt) < now) return { ok: false, error: "This promo code is outside its active window." };
  if ((promo as any).usageLimit != null && (promo as any).usedCount >= (promo as any).usageLimit) return { ok: false, error: "This promo code has reached its usage limit." };
  const minAmount = (promo as any).minAmount;
  if (minAmount != null && input.subtotal > 0 && input.subtotal < minAmount) return { ok: false, error: "This booking does not meet the minimum amount for this code." };
  const property = await prisma.property.findUnique({ where: { id: input.propertyId } as any });
  if (!property) return { ok: false, error: "Property not found." };
  if ((promo as any).scope === "PARTNER" && (promo as any).partnerId !== (property as any).partnerId) return { ok: false, error: "This code does not apply to this property." };
  if ((promo as any).scope === "CATEGORY" && (promo as any).categoryId !== (property as any).categoryId) return { ok: false, error: "This code does not apply to this category." };
  if ((promo as any).scope === "PROPERTY" && (promo as any).propertyId !== (property as any).id) return { ok: false, error: "This code does not apply to this property." };
  const raw = (promo as any).type === "PERCENTAGE" ? Math.round((input.subtotal * Number((promo as any).value)) / 100) : Number((promo as any).value);
  const amount = Math.max(0, (promo as any).maxDiscount != null ? Math.min(raw, Number((promo as any).maxDiscount)) : raw);
  const label = (promo as any).type === "PERCENTAGE" ? `${(promo as any).value}% off` : `Fixed discount`;
  return { ok: true, code, label: (promo as any).description || label, amount };
}

function parsePromoData(formData: FormData, allowedScopes: string[]) {
  const code = cleanCode(formData.get("code"));
  if (!code) return { error: "Code is required." as const };
  const type = String(formData.get("type") ?? "PERCENTAGE");
  const valueRaw = Number(formData.get("value") ?? 0);
  if (!Number.isFinite(valueRaw) || valueRaw <= 0) return { error: "Value must be greater than 0." as const };
  const scope = String(formData.get("scope") ?? "ALL");
  if (!allowedScopes.includes(scope)) return { error: "Invalid scope." as const };
  const startsAt = new Date(String(formData.get("startsAt") ?? ""));
  const endsAt = new Date(String(formData.get("endsAt") ?? ""));
  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime()) || endsAt <= startsAt) return { error: "Provide a valid start/end window." as const };
  const data: any = {
    code,
    description: String(formData.get("description") ?? "").trim() || null,
    type,
    value: type === "FIXED_AMOUNT" ? Math.round(valueRaw * 100) : valueRaw, // fixed entered as naira
    scope,
    minAmount: formData.get("minAmount") ? Math.round(Number(formData.get("minAmount")) * 100) : null,
    maxDiscount: formData.get("maxDiscount") ? Math.round(Number(formData.get("maxDiscount")) * 100) : null,
    usageLimit: formData.get("usageLimit") ? Math.max(1, Number(formData.get("usageLimit"))) : null,
    startsAt,
    endsAt,
    isActive: String(formData.get("isActive") ?? "true") !== "false",
    partnerId: String(formData.get("partnerId") ?? "").trim() || null,
    propertyId: String(formData.get("propertyId") ?? "").trim() || null,
    categoryId: String(formData.get("categoryId") ?? "").trim() || null,
  };
  return { data };
}

export async function upsertPromotionAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requirePlatformStaff("promotion.manage");
  const parsed = parsePromoData(formData, ["ALL","PARTNER","PROPERTY","CATEGORY"]);
  if ("error" in parsed) return { error: parsed.error };
  const id = String(formData.get("id") ?? "").trim() || null;
  if (id) await prisma.promotion.update({ where: { id } as any, data: parsed.data } as any);
  else await prisma.promotion.create({ data: { ...parsed.data, usedCount: 0 } } as any);
  revalidatePath("/admin/promotions");
  revalidatePath("/partner/promotions");
  return { ok: true, success: id ? "Promotion updated." : "Promotion created." };
}

export async function upsertPartnerPromotionAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const parsed = parsePromoData(formData, ["PARTNER","PROPERTY"]);
  if ("error" in parsed) return { error: parsed.error };
  // force ownership
  parsed.data.partnerId = ctx.partner.id;
  if (parsed.data.propertyId) {
    const prop = await prisma.property.findUnique({ where: { id: parsed.data.propertyId } as any });
    if (!prop || (prop as any).partnerId !== ctx.partner.id) return { error: "Property not found." };
  } else {
    parsed.data.scope = "PARTNER";
  }
  const id = String(formData.get("id") ?? "").trim() || null;
  if (id) {
    const existing = await prisma.promotion.findUnique({ where: { id } as any });
    if (!existing || (existing as any).partnerId !== ctx.partner.id) return { error: "Promotion not found." };
    await prisma.promotion.update({ where: { id } as any, data: parsed.data } as any);
  } else {
    await prisma.promotion.create({ data: { ...parsed.data, usedCount: 0 } } as any);
  }
  revalidatePath("/partner/promotions");
  revalidatePath("/admin/promotions");
  return { ok: true, success: id ? "Promotion updated." : "Promotion created." };
}

export async function togglePromotionAction(formData: FormData): Promise<void> {
  await requirePlatformStaff("promotion.manage");
  const id = String(formData.get("id") ?? "");
  const promo = await prisma.promotion.findUnique({ where: { id } as any });
  if (!promo) return;
  await prisma.promotion.update({ where: { id } as any, data: { isActive: !(promo as any).isActive } } as any);
  revalidatePath("/admin/promotions");
  revalidatePath("/partner/promotions");
}

export async function togglePartnerPromotionAction(formData: FormData): Promise<void> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const id = String(formData.get("id") ?? "");
  const promo = await prisma.promotion.findUnique({ where: { id } as any });
  if (!promo || (promo as any).partnerId !== ctx.partner.id) return;
  await prisma.promotion.update({ where: { id } as any, data: { isActive: !(promo as any).isActive } } as any);
  revalidatePath("/partner/promotions");
}
