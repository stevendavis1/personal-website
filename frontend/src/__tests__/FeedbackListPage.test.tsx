import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { FeedbackListPage } from "@/pages/FeedbackListPage";
import { AuthContext } from "@/context/AuthContext";

vi.mock("@/services/auth", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  signOut: vi.fn(),
  fetchAuthSession: vi.fn().mockResolvedValue({ tokens: undefined }),
  getCurrentUser: vi.fn(),
}));

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

function renderFeedbackList(idToken: string | null = "mock-token") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: idToken
            ? { sub: "123", email: "viewer@test.com", groups: ["feedback-viewer"] }
            : null,
          isAuthenticated: !!idToken,
          isLoading: false,
          idToken,
          login: vi.fn(),
          signup: vi.fn(),
          confirmSignup: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <BrowserRouter>
          <FeedbackListPage />
        </BrowserRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe("FeedbackListPage", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("shows loading state", () => {
    mockFetch.mockReturnValue(new Promise(() => {}));
    renderFeedbackList();
    expect(screen.getByText("Loading feedback...")).toBeInTheDocument();
  });

  it("renders feedback items", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        items: [
          {
            id: "1",
            message: "Great site!",
            email: "user@test.com",
            createdAt: "2025-01-15T10:00:00Z",
          },
          {
            id: "2",
            message: "Nice work",
            email: null,
            createdAt: "2025-01-14T09:00:00Z",
          },
        ],
        count: 2,
      }),
    });

    renderFeedbackList();

    await waitFor(() => {
      expect(screen.getByText("Great site!")).toBeInTheDocument();
    });
    expect(screen.getByText("Nice work")).toBeInTheDocument();
    expect(screen.getByText("user@test.com")).toBeInTheDocument();
    expect(screen.getByText("Anonymous")).toBeInTheDocument();
  });

  it("shows empty state", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [], count: 0 }),
    });

    renderFeedbackList();

    await waitFor(() => {
      expect(screen.getByText("No feedback yet.")).toBeInTheDocument();
    });
  });

  it("shows error state", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
      json: async () => ({ detail: "Server error" }),
    });

    renderFeedbackList();

    await waitFor(() => {
      expect(
        screen.getByText("Failed to load feedback. Please try again later."),
      ).toBeInTheDocument();
    });
  });
});
