import { createClient } from "@/lib/supabase/server";
import { MOCK_DONATIONS, MOCK_INSTITUTIONS, MOCK_PENDING } from "./mock";
import type { Donation, Institution } from "./types";
import type { Category } from "./labels";

export const IS_MOCK = process.env.MOCK_MODE === "1";

/* eslint-disable @typescript-eslint/no-explicit-any */
const one = (v: any) => (Array.isArray(v) ? v[0] : v);

function toInstitution(r: any, handed = 0): Institution {
  return {
    id: r.id, name: r.name, type: r.type, area: r.area, address: r.address, hours: r.hours,
    accepting: r.accepting, status: r.status, contactName: r.contact_name,
    needs: (r.needs ?? []).map((n: any) => n.category as Category), handedOver: handed,
  };
}

function toDonation(r: any): Donation {
  const i = one(r.institutions);
  return {
    id: r.id, ref: r.ref, title: r.title, category: r.category, qty: r.qty, condition: r.condition,
    notes: r.notes, status: r.status, pledgedAt: r.pledged_at, droppedAt: r.dropped_at, handedAt: r.handed_at,
    declineReason: r.decline_reason,
    institution: { id: i?.id, name: i?.name ?? "", area: i?.area ?? "", address: i?.address ?? "", hours: i?.hours ?? "" },
    giverPhone: one(r.profiles)?.phone,
  };
}

const DONATION_COLS =
  "id, ref, title, category, qty, condition, notes, status, pledged_at, dropped_at, handed_at, decline_reason, institutions(id, name, area, address, hours)";
const INST_COLS = "id, name, type, area, address, hours, accepting, status, contact_name, needs(category)";

export async function getInstitutions(): Promise<Institution[]> {
  if (IS_MOCK) return MOCK_INSTITUTIONS;
  const sb = await createClient();
  const [{ data: rows }, { data: stats }] = await Promise.all([
    sb.from("institutions").select(INST_COLS).eq("status", "approved").order("name"),
    sb.from("institution_stats").select("institution_id, handed_over_count"),
  ]);
  const handed = new Map((stats ?? []).map((s: any) => [s.institution_id, Number(s.handed_over_count)]));
  return (rows ?? []).map((r) => toInstitution(r, handed.get(r.id) ?? 0));
}

export async function getInstitution(id: string) {
  return (await getInstitutions()).find((i) => i.id === id) ?? null;
}

export async function getMyDonations(): Promise<Donation[]> {
  if (IS_MOCK) return MOCK_DONATIONS.filter((d) => ["1", "2", "3", "4"].includes(d.id));
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return [];
  const { data } = await sb.from("donations").select(DONATION_COLS).eq("giver_id", user.id).order("pledged_at", { ascending: false });
  return (data ?? []).map(toDonation);
}

export async function getMyDonation(id: string) {
  return (await getMyDonations()).find((d) => d.id === id) ?? null;
}

export async function getProfile() {
  if (IS_MOCK) return { phone: "+254 712 345 678", role: "admin" as const };
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("profiles").select("phone, role").eq("id", user.id).single();
  return data ? { phone: data.phone as string | null, role: data.role as "giver" | "staff" | "admin" } : null;
}

/** The institution the signed-in staff member works for, with its queue. */
export async function getStaffView(): Promise<{ institution: Institution; donations: Donation[] } | null> {
  if (IS_MOCK) {
    return { institution: MOCK_INSTITUTIONS[0], donations: MOCK_DONATIONS.filter((d) => d.institution.id === "i1" || d.id === "5") };
  }
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: link } = await sb.from("institution_staff").select(`institutions(${INST_COLS})`).eq("profile_id", user.id).limit(1).maybeSingle();
  const row = one(link?.institutions);
  if (!row) return null;
  const { data } = await sb.from("donations").select(`${DONATION_COLS}, profiles(phone)`).eq("institution_id", row.id).order("pledged_at", { ascending: false });
  return { institution: toInstitution(row), donations: (data ?? []).map(toDonation) };
}

export async function getAdminView() {
  if (IS_MOCK) return { pending: MOCK_PENDING, institutions: MOCK_INSTITUTIONS, donations: MOCK_DONATIONS };
  const profile = await getProfile();
  if (profile?.role !== "admin") return null;
  const sb = await createClient();
  const [{ data: inst }, { data: don }] = await Promise.all([
    sb.from("institutions").select(INST_COLS).order("created_at", { ascending: false }),
    sb.from("donations").select(DONATION_COLS),
  ]);
  const all = (inst ?? []).map((r) => toInstitution(r));
  return { pending: all.filter((i) => i.status === "pending"), institutions: all.filter((i) => i.status !== "pending"), donations: (don ?? []).map(toDonation) };
}
