import type { Inquiry, PortfolioData } from '../types';

export interface CreateInquiryPayload {
  senderName: string;
  senderEmail: string;
  company?: string;
  message: string;
  type: 'hire' | 'collab' | 'general';
}

export async function fetchPortfolioData(): Promise<PortfolioData> {
  const res = await fetch('/api/portfolio');
  if (!res.ok) {
    throw new Error(`Failed to fetch portfolio data (${res.status})`);
  }
  return res.json() as Promise<PortfolioData>;
}

export async function fetchInquiries(): Promise<Inquiry[]> {
  const res = await fetch('/api/inquiries');
  if (!res.ok) {
    throw new Error(`Failed to fetch inquiries (${res.status})`);
  }
  return res.json() as Promise<Inquiry[]>;
}

export async function createInquiryApi(payload: CreateInquiryPayload): Promise<Inquiry> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(typeof errBody.error === 'string' ? errBody.error : 'Failed to send inquiry');
  }
  return res.json() as Promise<Inquiry>;
}

export async function clearInquiriesApi(): Promise<void> {
  const res = await fetch('/api/inquiries', {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(`Failed to clear inquiries (${res.status})`);
  }
}
