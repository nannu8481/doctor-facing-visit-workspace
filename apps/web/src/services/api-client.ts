import type {
  SoapDraft,
  SoapNote,
  UserRole,
  WorkspaceResponse
} from "../types/workspace";

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

const request = async <T>(
  path: string,
  role: UserRole,
  init?: RequestInit
): Promise<T> => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-user-role": role,
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    let message = "Request failed.";

    try {
      const payload = (await response.json()) as { message?: string };
      message = payload.message ?? message;
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
};

const getWorkspace = (role: UserRole) => {
  return request<WorkspaceResponse>("/workspace", role);
};

const generateDraft = (role: UserRole, transcript: string, visitId?: string) => {
  return request<SoapDraft>("/drafts/generate", role, {
    method: "POST",
    body: JSON.stringify({ transcript, visitId })
  });
};

const discardDraft = (role: UserRole, draftId: string, visitId: string) => {
  return request<{ discarded: boolean }>("/drafts/discard", role, {
    method: "POST",
    body: JSON.stringify({ draftId, visitId })
  });
};

const saveFinalNote = (
  role: UserRole,
  input: {
    draftId?: string;
    visitId: string;
    transcript: string;
    soap: SoapNote;
  }
) => {
  return request("/notes", role, {
    method: "POST",
    body: JSON.stringify(input)
  });
};

export const apiClient = {
  baseUrl: apiBaseUrl,
  getWorkspace,
  generateDraft,
  discardDraft,
  saveFinalNote
};

