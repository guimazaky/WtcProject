import { Platform } from "react-native";

const defaultApiUrl = Platform.select({
  android: "http://10.0.2.2:5030",
  default: "http://localhost:5030",
});

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? defaultApiUrl;
const REQUEST_TIMEOUT_MS = 30000;

export type ApiRole = "operador" | "cliente";

export type ApiUser = {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: ApiRole;
};

export type ApiMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  messageType: "text" | "campaign";
  campaignTitle?: string;
  campaignDescription?: string;
  campaignCategory?: string;
  campaignDetails?: string;
  campaignUrl?: string;
  campaignImageUrl?: string;
  createdAt: string;
};

export type ApiCampaignMessage = {
  id: string;
  conversationId: string;
  sender: ApiUser;
  title: string;
  description: string;
  category: string;
  details: string;
  url?: string;
  imageUrl?: string;
  createdAt: string;
};

export type ApiConversationSummary = {
  id: string;
  participant: ApiUser;
  lastMessage: ApiMessage | null;
  updatedAt: string;
  unreadCount: number;
};

export type ApiConversationDetail = {
  id: string;
  participant: ApiUser;
  messages: ApiMessage[];
};

export type AuthResponse = {
  token: string;
  expiresAt: string;
  user: ApiUser;
};

type RegisterPayload = {
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type UpdateProfilePayload = {
  name: string;
};

type StartConversationPayload = {
  recipientId: string;
};

type SendMessagePayload = {
  text: string;
};

type SendCampaignPayload = {
  campaignId?: string;
  title?: string;
  description?: string;
  category?: string;
  details?: string;
  url?: string;
  imageUrl?: string;
};

export type CreateCampaignPayload = {
  title: string;
  description: string;
  category?: string;
  details?: string;
  url?: string;
  imageUrl?: string;
};

type GenerateCampaignDraftPayload = {
  prompt: string;
};

type ApiError = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function register(payload: RegisterPayload) {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export async function login(payload: LoginPayload) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function updateProfile(payload: UpdateProfilePayload, token: string) {
  return request<ApiUser>("/api/auth/me", {
    method: "PUT",
    body: payload,
    token,
  });
}

export async function listMessageUsers(token: string) {
  return request<ApiUser[]>("/api/messages/users", {
    method: "GET",
    token,
  });
}

export async function listConversations(token: string) {
  return request<ApiConversationSummary[]>("/api/messages/conversations", {
    method: "GET",
    token,
  });
}

export async function getConversation(id: string, token: string) {
  return request<ApiConversationDetail>(`/api/messages/conversations/${id}`, {
    method: "GET",
    token,
  });
}

export async function listCampaigns(token: string) {
  return request<ApiCampaignMessage[]>("/api/messages/campaigns", {
    method: "GET",
    token,
  });
}

export async function createCampaign(
  payload: CreateCampaignPayload,
  token: string,
) {
  return request<ApiCampaignMessage>("/api/messages/campaigns", {
    method: "POST",
    body: payload,
    token,
  });
}

export async function generateCampaignDraft(
  payload: GenerateCampaignDraftPayload,
  token: string,
) {
  return request<CreateCampaignPayload>("/api/ai/campaign-draft", {
    method: "POST",
    body: payload,
    token,
  });
}

export async function deleteCampaign(id: string, token: string) {
  return request<void>(`/api/messages/campaigns/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function startConversation(
  payload: StartConversationPayload,
  token: string,
) {
  return request<ApiConversationDetail>("/api/messages/conversations", {
    method: "POST",
    body: payload,
    token,
  });
}

export async function sendMessage(
  conversationId: string,
  payload: SendMessagePayload,
  token: string,
) {
  return request<ApiMessage>(
    `/api/messages/conversations/${conversationId}/messages`,
    {
      method: "POST",
      body: payload,
      token,
    },
  );
}

export async function deleteMessage(
  conversationId: string,
  messageId: string,
  token: string,
) {
  return request<void>(
    `/api/messages/conversations/${conversationId}/messages/${messageId}`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function sendCampaignMessage(
  conversationId: string,
  payload: SendCampaignPayload,
  token: string,
) {
  return request<ApiMessage>(
    `/api/messages/conversations/${conversationId}/campaigns`,
    {
      method: "POST",
      body: payload,
      token,
    },
  );
}

async function request<T>(
  path: string,
  options: {
    method: "DELETE" | "GET" | "POST" | "PUT";
    body?: unknown;
    token?: string;
  },
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method,
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const data = await readResponse(response);

    if (!response.ok) {
      throw new Error(getErrorMessage(data, response.status, path));
    }

    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error("Tempo de conexao esgotado. Tente novamente.");
      }

      throw error;
    }

    throw new Error("Nao foi possivel conectar ao servidor.");
  } finally {
    clearTimeout(timeout);
  }
}

async function readResponse(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as ApiError;
  } catch {
    return { message: text };
  }
}

function getErrorMessage(error: ApiError | null, status: number, path: string) {
  if (error?.message) {
    return error.message;
  }

  const firstFieldError = error?.errors
    ? Object.values(error.errors).flat()[0]
    : null;

  if (status === 401) {
    return "Senha incorreta.";
  }

  if (status === 404) {
    if (path === "/api/auth/login") {
      return "Nao existe uma conta com este email.";
    }

    return "Recurso nao encontrado. Reinicie a API e tente novamente.";
  }

  if (status === 400) {
    return "Confira os dados informados e tente novamente.";
  }

  return firstFieldError ?? "Nao foi possivel completar a solicitacao.";
}
