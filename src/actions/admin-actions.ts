"use server";

import { adminApi } from "@/lib/admin-api";
import { setAdminToken, clearAdminToken, getAdminToken } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function adminLoginAction(formData: { email: string; password: string }) {
  try {
    const response = await adminApi.login(formData);
    if (response.status === "success" && response.data.token) {
      await setAdminToken(response.data.token);
      return { success: true, user: response.data.user };
    }
    return { success: false, message: response.message || "Login failed" };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Login failed" };
  }
}

export async function adminLogoutAction() {
  await clearAdminToken();
  redirect("/auth/login");
}

async function requireToken() {
  const token = await getAdminToken();
  if (!token) throw new Error("Unauthorized");
  return token;
}

export async function getAdminOverviewAction() {
  try {
    const token = await requireToken();
    const response = await adminApi.getOverview(token);
    return response.data.overview;
  } catch (error: unknown) {
    console.error("Failed to fetch admin overview:", error);
    return null;
  }
}

export async function getPendingVerificationsAction() {
  try {
    const token = await requireToken();
    const response = await adminApi.getPendingVerifications(token);
    return response.data.brands;
  } catch (error: unknown) {
    console.error("Failed to fetch pending verifications:", error);
    return [];
  }
}

export async function updateBrandVerificationAction(brandId: string, status: "VERIFIED" | "REJECTED") {
  try {
    const token = await requireToken();
    await adminApi.updateVerificationStatus(token, brandId, status);
    revalidatePath("/verifications");
    revalidatePath("/brands");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Users
export async function getUsersAction(page = 1, limit = 20, q?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getUsers(token, page, limit, q);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getUserAction(userId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getUser(token, userId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function updateUserStatusAction(userId: string, status: "ACTIVE" | "SUSPENDED" | "DELETED") {
  try {
    const token = await requireToken();
    await adminApi.updateUserStatus(token, userId, status);
    revalidatePath("/users");
    revalidatePath(`/users/${userId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Influencers
export async function getInfluencersAction(page = 1, limit = 20, q?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getInfluencers(token, page, limit, q);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getInfluencerAction(id: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getInfluencer(token, id);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Brands
export async function getBrandsAction(page = 1, limit = 20, q?: string, verificationStatus?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getBrands(token, page, limit, q, verificationStatus);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getBrandAction(brandId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getBrand(token, brandId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function updateBrandMemberStatusAction(brandId: string, memberId: string, status: "ACTIVE" | "SUSPENDED" | "DELETED") {
  try {
    const token = await requireToken();
    await adminApi.updateBrandMemberStatus(token, brandId, memberId, status);
    revalidatePath("/brands");
    revalidatePath(`/brands/${brandId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Campaigns
export async function getCampaignsAction(page = 1, limit = 20, q?: string, status?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getCampaigns(token, page, limit, q, status);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getCampaignAction(campaignId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getCampaign(token, campaignId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function updateCampaignStatusAction(campaignId: string, status: "DRAFT" | "PUBLISHED" | "PAUSED" | "CLOSED") {
  try {
    const token = await requireToken();
    await adminApi.updateCampaignStatus(token, campaignId, status);
    revalidatePath("/campaigns");
    revalidatePath(`/campaigns/${campaignId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Deals
export async function getDealsAction(page = 1, limit = 20, status?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getDeals(token, page, limit, status);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getDealAction(dealId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getDeal(token, dealId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function forceCancelDealAction(dealId: string, reason: string) {
  try {
    const token = await requireToken();
    await adminApi.forceCancelDeal(token, dealId, reason);
    revalidatePath("/deals");
    revalidatePath(`/deals/${dealId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Disputes
export async function getDisputesAction(page = 1, limit = 20, status?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getDisputes(token, page, limit, status);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getDisputeAction(disputeId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getDispute(token, disputeId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function updateDisputeStatusAction(
  disputeId: string,
  status: "UNDER_REVIEW",
) {
  try {
    const token = await requireToken();
    await adminApi.updateDisputeStatus(token, disputeId, status);
    revalidatePath("/disputes");
    revalidatePath(`/disputes/${disputeId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function resolveDisputeAction(disputeId: string, payload: Record<string, unknown>) {
  try {
    const token = await requireToken();
    await adminApi.resolveDispute(token, disputeId, payload);
    revalidatePath("/disputes");
    revalidatePath(`/disputes/${disputeId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function getDisputeMessagesAction(disputeId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getDisputeMessages(token, disputeId);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function addDisputeMessageAction(
  disputeId: string,
  payload: {
    content: string;
    audience: "BRAND" | "INFLUENCER" | "BOTH";
    kind: "MESSAGE" | "EVIDENCE_REQUEST";
  },
) {
  try {
    const token = await requireToken();
    await adminApi.addDisputeMessage(token, disputeId, payload);
    revalidatePath(`/disputes/${disputeId}`);
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Notifications
export async function getAdminNotificationsAction(page = 1, limit = 20) {
  try {
    const token = await requireToken();
    const response = await adminApi.getNotifications(token, page, limit);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function markAdminNotificationReadAction(notificationId: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.markNotificationRead(token, notificationId);
    revalidatePath("/notifications");
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

export async function markAllAdminNotificationsReadAction() {
  try {
    const token = await requireToken();
    const response = await adminApi.markAllNotificationsRead(token);
    revalidatePath("/notifications");
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}

// Logs
export async function getActionLogsAction(page = 1, limit = 20, adminUserId?: string, entityType?: string) {
  try {
    const token = await requireToken();
    const response = await adminApi.getActionLogs(token, page, limit, adminUserId, entityType);
    return { success: true, data: response.data };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed" };
  }
}
