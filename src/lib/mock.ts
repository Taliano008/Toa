import type { Donation, Institution } from "./types";

export const MOCK_INSTITUTIONS: Institution[] = [
  { id: "i1", name: "St. Peter's Church", type: "church", area: "Kilimani", address: "Argwings Kodhek Rd, Kilimani",
    hours: "Mon–Sat, 9am–5pm", accepting: true, status: "approved", needs: ["clothes", "bedding"], handedOver: 128, contactName: "Grace W." },
  { id: "i2", name: "UoN Student Welfare Office", type: "campus", area: "CBD", address: "Main Campus, Harry Thuku Rd",
    hours: "Mon–Fri, 8am–4:30pm", accepting: true, status: "approved", needs: ["food", "toiletries", "books"], handedOver: 96, contactName: "Dean's office" },
  { id: "i3", name: "Mathare Community Church", type: "church", area: "Mathare", address: "Mathare North, near the market",
    hours: "Tue, Thu, Sat, 10am–4pm", accepting: true, status: "approved", needs: ["food", "clothes"], handedOver: 74, contactName: "Pastor Joel" },
  { id: "i4", name: "Rongai Chama Hub", type: "chama", area: "Rongai", address: "Magadi Rd, Rongai",
    hours: "Daily, 10am–6pm", accepting: false, status: "approved", needs: ["books"], handedOver: 12, contactName: "Mary N." },
];

export const MOCK_PENDING: Institution[] = [
  { id: "p1", name: "Al-Noor Mosque Welfare", type: "mosque", area: "Eastleigh", address: "1st Avenue, Eastleigh",
    hours: "Daily, 9am–6pm", accepting: true, status: "pending", needs: [], handedOver: 0, contactName: "Hassan A." },
  { id: "p2", name: "KU Dean of Students", type: "campus", area: "Kasarani", address: "Kenyatta University Main Gate",
    hours: "Mon–Fri, 8am–5pm", accepting: true, status: "pending", needs: [], handedOver: 0, contactName: "Ms. Achieng" },
];

const inst = (i: Institution) => ({ id: i.id, name: i.name, area: i.area, address: i.address, hours: i.hours });
const [I1, I2, I3] = MOCK_INSTITUTIONS;

export const MOCK_DONATIONS: Donation[] = [
  { id: "1", ref: "TOA-3F9A21", title: "Winter jackets (3)", category: "clothes", qty: 3, condition: "gently_used",
    notes: "Adult sizes, M and L.", status: "pledged", pledgedAt: "2026-12-22T09:10:00Z", institution: inst(I1), giverPhone: "+254 7•• ••• 678" },
  { id: "2", ref: "TOA-81C4D0", title: "Primary school textbooks", category: "books", qty: 12, condition: "gently_used",
    status: "dropped_off", pledgedAt: "2026-12-18T11:00:00Z", droppedAt: "2026-12-19T14:30:00Z", institution: inst(I2), giverPhone: "+254 7•• ••• 441" },
  { id: "3", ref: "TOA-A02B77", title: "Bag of maize flour", category: "food", qty: 1, condition: "new_sealed",
    status: "handed_over", pledgedAt: "2026-12-10T08:00:00Z", droppedAt: "2026-12-11T10:00:00Z", handedAt: "2026-12-14T15:00:00Z", institution: inst(I3) },
  { id: "4", ref: "TOA-C9D312", title: "Double blanket", category: "bedding", qty: 1, condition: "clean_wearable",
    status: "declined", pledgedAt: "2026-12-05T16:20:00Z", declineReason: "We have enough blankets for now. Please try again in January.", institution: inst(I1) },
  { id: "5", ref: "TOA-D41E08", title: "Toiletry pack", category: "toiletries", qty: 6, condition: "new_sealed",
    status: "pledged", pledgedAt: "2026-12-23T07:45:00Z", institution: inst(I2), giverPhone: "+254 7•• ••• 903" },
  { id: "6", ref: "TOA-E7710B", title: "School shirts (5)", category: "clothes", qty: 5, condition: "gently_used",
    status: "dropped_off", pledgedAt: "2026-12-20T12:00:00Z", droppedAt: "2026-12-21T09:30:00Z", institution: inst(I1), giverPhone: "+254 7•• ••• 215" },
];
