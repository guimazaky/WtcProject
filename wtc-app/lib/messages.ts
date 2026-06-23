import type { ApiConversationSummary, ApiMessage, ApiUser } from "@/lib/api";

export type ChatMessage = {
  id: string;
  text?: string;
  time: string;
  senderId: string;
  attachment?: {
    type: "image" | "banner" | "file";
    uri?: string;
    title: string;
    description?: string;
    category?: string;
    details?: string;
    url?: string;
  };
};

export type Conversation = {
  id: string;
  name: string;
  phone: string;
  lastMessage: string;
  time: string;
  initials: string;
  avatar: string;
  unread: number;
  messages: ChatMessage[];
};

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) {
    return "WT";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function formatMessageTime(dateValue: string) {
  const date = new Date(dateValue);
  const now = new Date();

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function mapApiMessage(message: ApiMessage): ChatMessage {
  return {
    id: message.id,
    senderId: message.senderId,
    text: message.text,
    time: formatMessageTime(message.createdAt),
    attachment:
      message.messageType === "campaign"
        ? {
            category: message.campaignCategory,
            description: message.campaignDescription,
            details: message.campaignDetails,
            title: message.campaignTitle ?? "Campanha",
            type: "banner",
            uri: message.campaignImageUrl,
            url: message.campaignUrl,
          }
        : undefined,
  };
}

export function mapApiConversation(summary: ApiConversationSummary): Conversation {
  const lastMessage = summary.lastMessage;

  return {
    id: summary.id,
    name: summary.participant.name,
    phone: summary.participant.phone,
    lastMessage: lastMessage?.text ?? "Conversa adicionada",
    time: lastMessage
      ? formatMessageTime(lastMessage.createdAt)
      : formatMessageTime(summary.updatedAt),
    initials: getInitials(summary.participant.name),
    avatar: "",
    unread: summary.unreadCount,
    messages: lastMessage ? [mapApiMessage(lastMessage)] : [],
  };
}

export function mapUserToConversationDraft(user: ApiUser): Conversation {
  return {
    id: "",
    name: user.name,
    phone: user.phone,
    lastMessage: "",
    time: "",
    initials: getInitials(user.name),
    avatar: "",
    unread: 0,
    messages: [],
  };
}
