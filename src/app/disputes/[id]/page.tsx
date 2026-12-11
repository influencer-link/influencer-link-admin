import AdminShell from "@/components/layout/AdminShell";
import { getDisputeAction, getDisputeMessagesAction } from "@/actions/admin-actions";
import Link from "next/link";
import DisputeDetailClient from "./DisputeDetailClient";

interface DisputeDetailPageProps {
  params: Promise<{ id: string }>;
}

function DisputeLoadError({ message }: { message: string }) {
  return (
    <AdminShell>
      <div
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6"
      >
        <h1 className="text-xl font-black uppercase text-foreground">
          Unable to load dispute
        </h1>
        <p className="mt-2 text-sm text-destructive">{message}</p>
        <Link
          href="/disputes"
          className="mt-4 inline-flex text-sm font-bold text-primary hover:underline"
        >
          Back to disputes
        </Link>
      </div>
    </AdminShell>
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default async function DisputeDetailPage({ params }: DisputeDetailPageProps) {
  const { id } = await params;

  const [disputeResult, messagesResult] = await Promise.all([
    getDisputeAction(id),
    getDisputeMessagesAction(id),
  ]);

  if (!disputeResult.success || !disputeResult.data) {
    return (
      <DisputeLoadError
        message={
          disputeResult.message || "The dispute was not found or is unavailable."
        }
      />
    );
  }

  const resultData = disputeResult.data as { dispute?: unknown } | undefined;
  const dispute = resultData?.dispute ?? disputeResult.data;
  if (!isRecord(dispute) || typeof dispute.id !== "string") {
    return (
      <DisputeLoadError message="The API returned an invalid dispute response." />
    );
  }

  const messagesPayload =
    messagesResult.success && isRecord(messagesResult.data)
      ? messagesResult.data.messages
      : null;
  const messages = Array.isArray(messagesPayload) ? messagesPayload : [];
  const messagesError = messagesResult.success
    ? Array.isArray(messagesPayload)
      ? undefined
      : "The API returned an invalid dispute messages response."
    : messagesResult.message || "Could not load dispute messages.";
  const latestMessage = messages.at(-1);
  const latestMessageId =
    isRecord(latestMessage) && typeof latestMessage.id === "string"
      ? latestMessage.id
      : "empty";

  return (
    <AdminShell>
      <DisputeDetailClient
        key={`${id}:${messages.length}:${latestMessageId}`}
        disputeId={id}
        dispute={dispute}
        initialMessages={messages}
        initialMessagesError={messagesError}
      />
    </AdminShell>
  );
}
