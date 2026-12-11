const API_BASE_URL =
  process.env.API_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
  "http://localhost:8000";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL.replace(/\/$/, "")}/api/admin${endpoint}`;
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  let response: Response;
  try {
    response = await fetch(url, { ...options, headers, cache: "no-store" });
  } catch {
    throw new Error(
      `Could not connect to the API at ${url}. Check API_BASE_URL and confirm the backend is reachable from the admin server.`,
    );
  }
  const payload = await response.json();
  if (!response.ok) {
    const debugMessage =
      process.env.NODE_ENV !== "production" &&
      typeof payload.debugMessage === "string"
        ? payload.debugMessage
        : undefined;
    throw new Error(
      debugMessage || payload.message || "An error occurred with the admin API.",
    );
  }
  return payload;
}

function qs(params: Record<string, string | number | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const adminApi = {
  login: (body: { email: string; password: string }) =>
    request<any>("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  getOverview: (token: string) =>
    request<any>("/overview", { headers: { Authorization: `Bearer ${token}` } }),

  getPendingVerifications: (token: string) =>
    request<any>("/brands/pending-verification", { headers: { Authorization: `Bearer ${token}` } }),

  updateVerificationStatus: (token: string, brandId: string, status: "VERIFIED" | "REJECTED") =>
    request<any>(`/brands/${brandId}/verify`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  // Users
  getUsers: (token: string, page = 1, limit = 20, q?: string) =>
    request<any>(`/users${qs({ page, limit, q })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getUser: (token: string, userId: string) =>
    request<any>(`/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } }),

  updateUserStatus: (token: string, userId: string, status: "ACTIVE" | "SUSPENDED" | "DELETED") =>
    request<any>(`/users/${userId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  // Influencers
  getInfluencers: (token: string, page = 1, limit = 20, q?: string) =>
    request<any>(`/influencers${qs({ page, limit, q })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getInfluencer: (token: string, id: string) =>
    request<any>(`/influencers/${id}`, { headers: { Authorization: `Bearer ${token}` } }),

  // Brands
  getBrands: (token: string, page = 1, limit = 20, q?: string, verificationStatus?: string) =>
    request<any>(`/brands${qs({ page, limit, q, verificationStatus })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getBrand: (token: string, brandId: string) =>
    request<any>(`/brands/${brandId}`, { headers: { Authorization: `Bearer ${token}` } }),

  updateBrandMemberStatus: (token: string, brandId: string, memberId: string, status: "ACTIVE" | "SUSPENDED" | "DELETED") =>
    request<any>(`/brands/${brandId}/members/${memberId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  // Campaigns
  getCampaigns: (token: string, page = 1, limit = 20, q?: string, status?: string) =>
    request<any>(`/campaigns${qs({ page, limit, q, status })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getCampaign: (token: string, campaignId: string) =>
    request<any>(`/campaigns/${campaignId}`, { headers: { Authorization: `Bearer ${token}` } }),

  updateCampaignStatus: (token: string, campaignId: string, status: "DRAFT" | "PUBLISHED" | "PAUSED" | "CLOSED") =>
    request<any>(`/campaigns/${campaignId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  // Deals
  getDeals: (token: string, page = 1, limit = 20, status?: string) =>
    request<any>(`/deals${qs({ page, limit, status })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getDeal: (token: string, dealId: string) =>
    request<any>(`/deals/${dealId}`, { headers: { Authorization: `Bearer ${token}` } }),

  forceCancelDeal: (token: string, dealId: string, reason: string) =>
    request<any>(`/deals/${dealId}/force-cancel`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ reason }),
    }),

  // Disputes
  getDisputes: (token: string, page = 1, limit = 20, status?: string) =>
    request<any>(`/disputes${qs({ page, limit, status })}`, { headers: { Authorization: `Bearer ${token}` } }),

  getDispute: (token: string, disputeId: string) =>
    request<any>(`/disputes/${disputeId}`, { headers: { Authorization: `Bearer ${token}` } }),

  updateDisputeStatus: (token: string, disputeId: string, status: "UNDER_REVIEW") =>
    request<any>(`/disputes/${disputeId}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),

  resolveDispute: (token: string, disputeId: string, payload: Record<string, unknown>) =>
    request<any>(`/disputes/${disputeId}/resolve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  getDisputeMessages: (token: string, disputeId: string) =>
    request<any>(`/disputes/${disputeId}/messages`, { headers: { Authorization: `Bearer ${token}` } }),

  addDisputeMessage: (
    token: string,
    disputeId: string,
    payload: {
      content: string;
      audience: "BRAND" | "INFLUENCER" | "BOTH";
      kind: "MESSAGE" | "EVIDENCE_REQUEST";
    },
  ) =>
    request<any>(`/disputes/${disputeId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  // Notifications
  getNotifications: (token: string, page = 1, limit = 20) =>
    request<any>(`/notifications${qs({ page, limit })}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),

  markNotificationRead: (token: string, notificationId: string) =>
    request<any>(`/notifications/${notificationId}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    }),

  markAllNotificationsRead: (token: string) =>
    request<any>("/notifications/read-all", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }),

  // Logs
  getActionLogs: (token: string, page = 1, limit = 20, adminUserId?: string, entityType?: string) =>
    request<any>(`/logs${qs({ page, limit, adminUserId, entityType })}`, { headers: { Authorization: `Bearer ${token}` } }),
};
