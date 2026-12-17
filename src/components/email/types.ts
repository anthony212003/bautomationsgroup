export type MailFolder = "inbox" | "sent" | "drafts" | "starred" | "archive" | "trash";

export interface EmailMessage {
  id: number;
  title: string;
  status: string;
  created_at: string;
  data: {
    folder?: MailFolder;
    from?: string;
    to?: string;
    cc?: string;
    bcc?: string;
    body?: string;
    label?: string;
    read?: boolean;
    starred?: boolean;
    threadId?: string;
    sentAt?: string;
    receivedAt?: string;
  };
}

export const MAIL_LABELS = ["Leads", "Clients", "Billing", "System"];
