"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  addDisputeMessageAction,
  resolveDisputeAction,
  updateDisputeStatusAction,
} from "@/actions/admin-actions";
import {
  ChevronLeft, MessageSquare, Send, AlertTriangle,
  Calendar, CheckCircle2, Loader2, Paperclip, ExternalLink,
  Building2, Users, IndianRupee, ClipboardList, Clock, Eye,
} from "lucide-react";

interface DisputeMessage {
  id: string;
  body?: string;
  content?: string;
  createdAt: string;
  senderRole?: string;
  metadata?: unknown;
  adminUser?: { email?: string };
  brandMember?: { email?: string };
  influencerUser?: {
    email?: string;
    influencerProfile?: { displayName?: string | null };
  };
}

interface DealMessage {
  id: string;
  body: string;
  senderRole: string;
  createdAt: string;
  attachmentUrl?: string | null;
  attachmentMimeType?: string | null;
  attachmentBytes?: number | null;
  adminUser?: { email?: string };
  brandMember?: { email?: string };
  influencerUser?: {
    email?: string;
    influencerProfile?: { displayName?: string | null };
  };
}

interface DisputeResolution {
  decision?: string;
  notes?: string | null;
  settlementAmountBrand?: number | null;
  settlementAmountInfluencer?: number | null;
  platformFeeAmount?: number | null;
  createdAt?: string;
  adminUser?: { email?: string };
}

interface DisputeDetail {
  id: string;
  status: string;
  reason: string;
  openedAt: string;
  raisedByRole: string;
  dealId?: string;
  deal?: {
    id?: string;
    status?: string;
    agreedAmount?: number | null;
    currency?: string;
    platformFeePercent?: number;
    agreedTerms?: unknown;
    brand?: { id?: string; name?: string };
    influencerUser?: {
      id?: string;
      email?: string;
      influencerProfile?: { displayName?: string | null };
    };
    campaign?: { title?: string; startDate?: string | null; endDate?: string | null };
    messages?: DealMessage[];
    payout?: { platformFeeAmount?: number | null };
  };
  evidence?: unknown;
  resolutions?: DisputeResolution[];
}

interface DisputeEvidenceAttachment {
  url: string;
  fileName?: string;
  mimeType?: string;
  bytes?: number;
}

interface Props {
  disputeId: string;
  dispute: unknown;
  initialMessages: unknown[];
  initialMessagesError?: string;
}

const inputCls = "w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHttpUrl(value: string) {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

function getEvidenceAttachments(evidence: unknown): DisputeEvidenceAttachment[] {
  if (!isRecord(evidence) || !Array.isArray(evidence.attachments)) return [];

  return evidence.attachments.flatMap((attachment) => {
    if (!isRecord(attachment) || typeof attachment.url !== "string" || !isHttpUrl(attachment.url)) {
      return [];
    }

    return [{
      url: attachment.url,
      ...(typeof attachment.fileName === "string" ? { fileName: attachment.fileName } : {}),
      ...(typeof attachment.mimeType === "string" ? { mimeType: attachment.mimeType } : {}),
      ...(typeof attachment.bytes === "number" ? { bytes: attachment.bytes } : {}),
    }];
  });
}

function formatFileSize(bytes?: number) {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTerms(terms: unknown) {
  if (terms == null) return null;
  if (typeof terms === "string") return terms;
  try {
    return JSON.stringify(terms, null, 2);
  } catch {
    return String(terms);
  }
}

function getMessageAttachments(messages: DealMessage[], senderRole: string) {
  return messages.flatMap((message) => {
    if (
      message.senderRole !== senderRole ||
      typeof message.attachmentUrl !== "string" ||
      !isHttpUrl(message.attachmentUrl)
    ) {
      return [];
    }

    return [{
      id: message.id,
      url: message.attachmentUrl,
      body: message.body,
      createdAt: message.createdAt,
      mimeType: message.attachmentMimeType ?? undefined,
      bytes: message.attachmentBytes ?? undefined,
    }];
  });
}

export default function DisputeDetailClient({
  disputeId,
  dispute: rawDispute,
  initialMessages,
  initialMessagesError,
}: Props) {
  const dispute = rawDispute as DisputeDetail;
  const messages = initialMessages as DisputeMessage[];
  const router = useRouter();
  const evidenceAttachments = getEvidenceAttachments(dispute.evidence);
  const deal = dispute.deal;
  const dealMessages = deal?.messages ?? [];
  const brandAttachments = getMessageAttachments(dealMessages, "BRAND");
  const influencerAttachments = getMessageAttachments(dealMessages, "INFLUENCER");
  const resolution = dispute.resolutions?.[0];
  const agreedTerms = formatTerms(deal?.agreedTerms);
  const platformFeeAmount =
    deal?.payout?.platformFeeAmount ??
    (deal?.agreedAmount != null && deal.platformFeePercent != null
      ? Math.round((deal.agreedAmount * deal.platformFeePercent) / 100)
      : null);

  const [messageInput, setMessageInput] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  const [outcome, setOutcome] = useState("");
  const [decision, setDecision] = useState("");
  const [correctiveAction, setCorrectiveAction] = useState("");
  const [settlementBrand, setSettlementBrand] = useState("");
  const [settlementInfluencer, setSettlementInfluencer] = useState("");
  const [platformFee, setPlatformFee] = useState("");
  const [resolveNotes, setResolveNotes] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [evidenceTarget, setEvidenceTarget] = useState<"BOTH" | "BRAND" | "INFLUENCER">("BOTH");
  const [evidenceRequest, setEvidenceRequest] = useState("");
  const [requestingEvidence, setRequestingEvidence] = useState(false);
  const [evidenceRequestError, setEvidenceRequestError] = useState<string | null>(null);
  const [messageTarget, setMessageTarget] = useState<"BOTH" | "BRAND" | "INFLUENCER">("BOTH");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const isResolved = dispute.status === "RESOLVED" || dispute.status === "CLOSED";
  const dealId = dispute.dealId || dispute.deal?.id;

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setSendingMessage(true);
    setMessageError(null);
    try {
      const result = await addDisputeMessageAction(disputeId, {
        content: messageInput.trim(),
        audience: messageTarget,
        kind: "MESSAGE",
      });
      if (result.success) {
        setMessageInput("");
        router.refresh();
      } else {
        setMessageError(result.message || "Failed to send message");
      }
    } catch (error) {
      setMessageError(error instanceof Error ? error.message : "Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  }

  async function handleStartReview() {
    setReviewing(true);
    setReviewError(null);
    try {
      const result = await updateDisputeStatusAction(disputeId, "UNDER_REVIEW");
      if (result.success) router.refresh();
      else setReviewError(result.message || "Could not move dispute to review.");
    } catch (error) {
      setReviewError(
        error instanceof Error ? error.message : "Could not move dispute to review.",
      );
    } finally {
      setReviewing(false);
    }
  }

  async function handleRequestEvidence(e: React.FormEvent) {
    e.preventDefault();
    const request = evidenceRequest.trim();
    if (request.length < 5) {
      setEvidenceRequestError("Describe the requested evidence (at least 5 characters).");
      return;
    }

    setRequestingEvidence(true);
    setEvidenceRequestError(null);
    const movedToReview = dispute.status === "OPEN";
    try {
      if (movedToReview) {
        const statusResult = await updateDisputeStatusAction(
          disputeId,
          "UNDER_REVIEW",
        );
        if (!statusResult.success) {
          setEvidenceRequestError(
            statusResult.message || "Could not move dispute to review.",
          );
          return;
        }
      }

      const targetLabel =
        evidenceTarget === "BOTH"
          ? "both parties"
          : evidenceTarget === "BRAND"
            ? "the brand"
            : "the influencer";
      const result = await addDisputeMessageAction(
        disputeId,
        {
          content: `Evidence request for ${targetLabel}: ${request}`,
          audience: evidenceTarget,
          kind: "EVIDENCE_REQUEST",
        },
      );
      if (!result.success) {
        setEvidenceRequestError(
          movedToReview
            ? `Dispute moved to under review, but the request could not be sent: ${result.message || "Unknown error."}`
            : result.message || "Could not send the evidence request.",
        );
        if (movedToReview) router.refresh();
        return;
      }
      setEvidenceRequest("");
      router.refresh();
    } catch (error) {
      setEvidenceRequestError(
        error instanceof Error ? error.message : "Could not send the evidence request.",
      );
      if (movedToReview) router.refresh();
    } finally {
      setRequestingEvidence(false);
    }
  }

  async function handleResolve(e: React.FormEvent) {
    e.preventDefault();
    if (!decision.trim() || decision.trim().length < 10) {
      setResolveError("Findings must be at least 10 characters.");
      return;
    }
    if (!outcome) {
      setResolveError("Select an outcome before resolving the dispute.");
      return;
    }
    if (correctiveAction.trim().length < 3) {
      setResolveError("Describe the corrective action (at least 3 characters).");
      return;
    }
    setResolving(true);
    setResolveError(null);
    try {
      const result = await resolveDisputeAction(disputeId, {
        outcome,
        decision: decision.trim(),
        correctiveAction: correctiveAction.trim(),
        settlementAmountBrand: settlementBrand ? Number(settlementBrand) : undefined,
        settlementAmountInfluencer: settlementInfluencer ? Number(settlementInfluencer) : undefined,
        platformFeeAmount: platformFee ? Number(platformFee) : undefined,
        notes: resolveNotes.trim() || undefined,
      });
      if (result.success) router.refresh();
      else setResolveError(result.message || "Failed to resolve dispute");
    } catch (error) {
      setResolveError(
        error instanceof Error ? error.message : "Failed to resolve dispute",
      );
    } finally {
      setResolving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div className="flex items-center gap-4">
        <Link href="/disputes" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Dispute Detail</h1>
          <p className="text-xs text-muted-foreground font-mono">#{dispute.id}</p>
        </div>
      </div>

      {/* Dispute info */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-5">
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-lg font-black text-foreground">Dispute #{dispute.id.slice(-6)}</h2>
              <StatusBadge status={dispute.status} />
            </div>
            <p className="mt-3 text-sm text-foreground/80">{dispute.reason}</p>
            <div className="mt-4 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 shrink-0" />
                Opened {new Date(dispute.openedAt).toLocaleDateString()}
              </div>
              {dealId && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  Deal: <Link href={`/deals/${dealId}`} className="text-primary hover:underline font-black font-mono">#{dealId.slice(-8)}</Link>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4 shrink-0" />
                Raised by {dispute.raisedByRole === "INFLUENCER" ? "Influencer" : "Brand"}
              </div>
            </div>
          </div>
        </div>

        {isResolved && resolution && (
          <div className="mt-5 border-t border-border pt-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5" /> Resolution
            </p>
            {resolution.decision && (
              <p className="whitespace-pre-line text-sm text-foreground/80 mb-3">{resolution.decision}</p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {resolution.settlementAmountBrand != null && (
                <div>
                  <p className="text-[10px] text-muted-foreground">Brand Settlement</p>
                  <p className="text-sm font-bold text-foreground">₹{resolution.settlementAmountBrand.toLocaleString()}</p>
                </div>
              )}
              {resolution.settlementAmountInfluencer != null && (
                <div>
                  <p className="text-[10px] text-muted-foreground">Influencer Settlement</p>
                  <p className="text-sm font-bold text-foreground">₹{resolution.settlementAmountInfluencer.toLocaleString()}</p>
                </div>
              )}
              {resolution.platformFeeAmount != null && (
                <div>
                  <p className="text-[10px] text-muted-foreground">Platform Fee</p>
                  <p className="text-sm font-bold text-foreground">₹{resolution.platformFeeAmount.toLocaleString()}</p>
                </div>
              )}
            </div>
            {resolution.notes && (
              <p className="mt-3 text-xs text-muted-foreground">Internal notes: {resolution.notes}</p>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-foreground">
              Investigation status
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Move open cases into review before requesting or evaluating more evidence.
            </p>
          </div>
          {dispute.status === "OPEN" && (
            <button
              type="button"
              onClick={() => void handleStartReview()}
              disabled={reviewing}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-muted disabled:opacity-50"
            >
              {reviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
              Start review
            </button>
          )}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {(["OPEN", "UNDER_REVIEW", dispute.status === "CLOSED" ? "CLOSED" : "RESOLVED"] as const).map((status, index) => {
            const activeIndex =
              dispute.status === "OPEN" ? 0 :
                dispute.status === "UNDER_REVIEW" ? 1 : 2;
            return (
              <div
                key={status}
                className={`rounded-xl border px-3 py-2 text-center text-[10px] font-black uppercase tracking-wide ${
                  index <= activeIndex
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground"
                }`}
              >
                {status.replaceAll("_", " ")}
              </div>
            );
          })}
        </div>
        {reviewError && <p role="alert" className="mt-3 text-xs font-bold text-destructive">{reviewError}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="mb-5 text-sm font-black uppercase tracking-widest text-muted-foreground">
          Deal investigation
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/20 p-4">
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Building2 className="h-3.5 w-3.5" /> Brand
            </p>
            <p className="mt-2 text-sm font-bold text-foreground">{deal?.brand?.name || "Brand details unavailable"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dispute.raisedByRole === "BRAND" ? "Dispute raised by brand" : "Respondent"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-4">
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Users className="h-3.5 w-3.5" /> Influencer
            </p>
            <p className="mt-2 text-sm font-bold text-foreground">
              {deal?.influencerUser?.influencerProfile?.displayName ||
                deal?.influencerUser?.email ||
                "Influencer details unavailable"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {dispute.raisedByRole === "INFLUENCER" ? "Dispute raised by influencer" : "Respondent"}
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deal status</p>
            <div className="mt-2"><StatusBadge status={deal?.status || "UNKNOWN"} /></div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <IndianRupee className="h-3 w-3" /> Agreed amount
            </p>
            <p className="mt-2 text-sm font-black text-foreground">
              {deal?.agreedAmount == null ? "Not set" : `₹${deal.agreedAmount.toLocaleString("en-IN")}`}
            </p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Platform fee</p>
            <p className="mt-2 text-sm font-black text-foreground">
              {platformFeeAmount == null ? "Not set" : `₹${platformFeeAmount.toLocaleString("en-IN")}`}
              {deal?.platformFeePercent != null && (
                <span className="ml-1 text-xs font-medium text-muted-foreground">
                  ({deal.platformFeePercent}%)
                </span>
              )}
            </p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <Clock className="h-3 w-3" /> Deadline
            </p>
            <p className="mt-2 text-sm font-bold text-foreground">
              {deal?.campaign?.endDate
                ? new Date(deal.campaign.endDate).toLocaleDateString()
                : "See agreed terms"}
            </p>
          </div>
        </div>
        {deal?.campaign?.title && (
          <p className="mt-4 text-sm text-muted-foreground">
            Campaign: <span className="font-semibold text-foreground">{deal.campaign.title}</span>
          </p>
        )}
        {agreedTerms && (
          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              <ClipboardList className="h-3.5 w-3.5" /> Agreed terms and deliverables
            </p>
            <pre className="whitespace-pre-wrap break-words rounded-xl bg-muted/30 p-4 text-xs text-foreground">
              {agreedTerms}
            </pre>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="mb-4 text-sm font-black uppercase tracking-widest text-muted-foreground">
          Evidence review
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Uploaded files from the dispute submission and deal chat are grouped by participant.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          {[
            {
              role: "BRAND",
              label: "Brand evidence",
              files: [
                ...(dispute.raisedByRole === "BRAND"
                  ? evidenceAttachments.map((attachment, index) => ({
                      id: `dispute-${index}`,
                      url: attachment.url,
                      name: attachment.fileName || `Dispute evidence ${index + 1}`,
                      detail: [attachment.mimeType, formatFileSize(attachment.bytes)].filter(Boolean).join(" · "),
                    }))
                  : []),
                ...brandAttachments.map((attachment, index) => ({
                  id: attachment.id,
                  url: attachment.url,
                  name: `Deal attachment ${index + 1}`,
                  detail: [attachment.mimeType, formatFileSize(attachment.bytes), attachment.body]
                    .filter(Boolean)
                    .join(" · "),
                })),
              ],
            },
            {
              role: "INFLUENCER",
              label: "Influencer evidence",
              files: [
                ...(dispute.raisedByRole === "INFLUENCER"
                  ? evidenceAttachments.map((attachment, index) => ({
                      id: `dispute-${index}`,
                      url: attachment.url,
                      name: attachment.fileName || `Dispute evidence ${index + 1}`,
                      detail: [attachment.mimeType, formatFileSize(attachment.bytes)].filter(Boolean).join(" · "),
                    }))
                  : []),
                ...influencerAttachments.map((attachment, index) => ({
                  id: attachment.id,
                  url: attachment.url,
                  name: `Deal attachment ${index + 1}`,
                  detail: [attachment.mimeType, formatFileSize(attachment.bytes), attachment.body]
                    .filter(Boolean)
                    .join(" · "),
                })),
              ],
            },
          ].map((group) => (
            <div key={group.role} className="rounded-xl border border-border p-4">
              <h4 className="mb-3 text-xs font-black uppercase tracking-widest text-foreground">
                {group.label}
              </h4>
              {group.files.length > 0 ? (
                <div className="space-y-2">
                  {group.files.map((file) => (
                    <a
                      key={file.id}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3 hover:bg-muted"
                    >
                      <Paperclip className="h-4 w-4 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">{file.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{file.detail || "Open evidence"}</span>
                      </span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No submitted evidence is available.</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="mb-4 text-sm font-black uppercase tracking-widest text-muted-foreground">
          Original deal messages and submitted work
        </h3>
        {dealMessages.length > 0 ? (
          <div className="max-h-[420px] space-y-3 overflow-y-auto">
            {dealMessages.map((message) => {
              const sender =
                message.adminUser?.email ||
                message.brandMember?.email ||
                message.influencerUser?.influencerProfile?.displayName ||
                message.influencerUser?.email ||
                message.senderRole;
              return (
                <article key={message.id} className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-black uppercase tracking-wider text-foreground">{sender}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(message.createdAt).toLocaleString()}</p>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/80">{message.body}</p>
                  {message.attachmentUrl && isHttpUrl(message.attachmentUrl) && (
                    <a
                      href={message.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      Open attachment
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No original deal messages were found.</p>
        )}
      </div>

      {!isResolved && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 dark:border-amber-500/20 dark:bg-amber-500/5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-amber-700 dark:text-amber-400">
            <MessageSquare className="h-4 w-4" /> Request additional evidence
          </h3>
          <p className="mb-4 text-xs text-muted-foreground">
            Send a private request to one party or share it with both. Participants can reply and
            upload evidence directly in their dispute section.
          </p>
          <form onSubmit={handleRequestEvidence} className="space-y-3">
            <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Request from
            </label>
            <select
              value={evidenceTarget}
              onChange={(event) => setEvidenceTarget(event.target.value as typeof evidenceTarget)}
              className={inputCls}
            >
              <option value="BOTH">Both parties</option>
              <option value="BRAND">Brand</option>
              <option value="INFLUENCER">Influencer</option>
            </select>
            <textarea
              value={evidenceRequest}
              onChange={(event) => setEvidenceRequest(event.target.value)}
              rows={3}
              minLength={5}
              required
              placeholder="Explain what information or files are still needed..."
              className={`${inputCls} resize-none`}
            />
            {evidenceRequestError && (
              <p role="alert" className="text-xs font-bold text-destructive">{evidenceRequestError}</p>
            )}
            <button
              type="submit"
              disabled={requestingEvidence || !evidenceRequest.trim()}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-background px-5 py-2.5 text-sm font-black text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/30 dark:text-amber-300 dark:hover:bg-amber-500/10"
            >
              {requestingEvidence ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {dispute.status === "OPEN"
                ? "Send request and move to review"
                : "Send evidence request"}
            </button>
          </form>
        </div>
      )}

      {/* Message thread */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="border-b border-border px-6 py-4 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground">
            Message Thread ({messages.length})
          </h3>
        </div>

        <div className="h-[360px] overflow-y-auto p-5 space-y-4">
          {initialMessagesError && (
            <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
              {initialMessagesError}
            </p>
          )}
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground font-bold uppercase tracking-widest">
              No messages yet
            </div>
          ) : (
            messages.map((msg) => {
              const isAdmin = msg.senderRole === "ADMIN";
              const metadata = isRecord(msg.metadata) ? msg.metadata : {};
              const attachments = getEvidenceAttachments(msg.metadata);
              const audience =
                metadata.audience === "BRAND" || metadata.audience === "INFLUENCER"
                  ? metadata.audience
                  : "BOTH";
              const audienceLabel =
                audience === "BOTH"
                  ? "both parties and admin"
                  : `${audience.toLowerCase()} and admin`;
              const sender =
                msg.adminUser?.email ||
                msg.brandMember?.email ||
                msg.influencerUser?.influencerProfile?.displayName ||
                msg.influencerUser?.email ||
                (isAdmin ? "Admin" : msg.senderRole || "Participant");
              return (
                <div key={msg.id} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                    isAdmin ? "gradient-brand text-white" : "border border-border bg-muted text-foreground"
                  }`}>
                    <p className={`text-[10px] font-black uppercase tracking-widest mb-1.5 ${
                      isAdmin ? "text-white/60" : "text-muted-foreground"
                    }`}>
                      {sender}
                      {isAdmin && metadata.kind === "EVIDENCE_REQUEST" && " · Evidence request"}
                      {` · Visible to ${audienceLabel}`}
                    </p>
                    <p className="whitespace-pre-wrap text-sm">{msg.body || msg.content}</p>
                    {attachments.map((attachment, index) => (
                      <a
                        key={`${msg.id}-${index}`}
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-2 inline-flex items-center gap-2 text-xs font-bold hover:underline ${
                          isAdmin ? "text-white" : "text-primary"
                        }`}
                      >
                        <Paperclip className="h-3.5 w-3.5" />
                        {attachment.fileName || "Open evidence"}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ))}
                    <p className={`text-[10px] mt-1.5 ${isAdmin ? "text-white/50" : "text-muted-foreground"}`}>
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {!isResolved && (
          <div className="border-t border-border p-4">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Send to
                <select
                  value={messageTarget}
                  onChange={(event) => setMessageTarget(event.target.value as typeof messageTarget)}
                  className={`${inputCls} max-w-56`}
                  disabled={sendingMessage}
                >
                  <option value="BOTH">Both parties</option>
                  <option value="BRAND">Brand only</option>
                  <option value="INFLUENCER">Influencer only</option>
                </select>
              </label>
              <div className="flex items-center gap-3">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={`Message ${messageTarget === "BOTH" ? "both parties" : `the ${messageTarget.toLowerCase()}`}...`}
                className="flex-1 h-10 rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none"
                disabled={sendingMessage}
              />
              <button
                type="submit"
                disabled={sendingMessage || !messageInput.trim()}
                className="flex h-10 w-10 items-center justify-center rounded-xl gradient-brand text-white shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                aria-label="Send message"
              >
                {sendingMessage ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
              </div>
            </form>
            {messageError && <p role="alert" className="mt-2 text-xs font-bold text-red-600 dark:text-red-400">{messageError}</p>}
          </div>
        )}
      </div>

      {/* Resolution form */}
      {!isResolved && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-500/20 dark:bg-emerald-500/5">
          <h3 className="text-sm font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-5 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> Resolve Dispute
          </h3>
          <form onSubmit={handleResolve} className="space-y-4">
            <div>
              <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Outcome <span className="text-red-500">*</span>
              </label>
              <select
                value={outcome}
                onChange={(event) => setOutcome(event.target.value)}
                required
                className={inputCls}
              >
                <option value="">Select an outcome</option>
                <option value="INFLUENCER_FAVOURED">Influencer favoured</option>
                <option value="BRAND_FAVOURED">Brand favoured</option>
                <option value="PARTIAL_SETTLEMENT">Partial settlement</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                Findings and explanation <span className="text-red-500">*</span>
              </label>
              <textarea
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                required
                minLength={10}
                rows={3}
                placeholder="Explain what the investigation found and why this outcome was selected..."
                className={`${inputCls} resize-none`}
              />
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Corrective action <span className="text-red-500">*</span>
              </label>
              <textarea
                value={correctiveAction}
                onChange={(event) => setCorrectiveAction(event.target.value)}
                required
                minLength={3}
                rows={2}
                placeholder="Record the required payment, cancellation, partial settlement, or other next step..."
                className={`${inputCls} resize-none`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Brand Settlement (INR)</label>
                <input type="number" value={settlementBrand} onChange={(e) => setSettlementBrand(e.target.value)} min="0" step="1" placeholder="0" className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Influencer Settlement (INR)</label>
                <input type="number" value={settlementInfluencer} onChange={(e) => setSettlementInfluencer(e.target.value)} min="0" step="1" placeholder="0" className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Platform Fee (INR)</label>
                <input type="number" value={platformFee} onChange={(e) => setPlatformFee(e.target.value)} min="0" step="1" placeholder="0" className={inputCls} />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Internal Notes</label>
              <textarea value={resolveNotes} onChange={(e) => setResolveNotes(e.target.value)} rows={2} placeholder="Optional internal notes..." className={`${inputCls} resize-none`} />
            </div>

            {resolveError && <p className="text-xs font-bold text-red-600 dark:text-red-400">{resolveError}</p>}

            <button
              type="submit"
              disabled={resolving}
              className="flex items-center gap-2 rounded-xl gradient-brand px-6 py-2.5 text-sm font-black text-white shadow-md shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {resolving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Resolve Dispute
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
