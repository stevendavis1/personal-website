import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { FeedbackFormPage } from "@/pages/FeedbackFormPage";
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

function renderFeedbackForm() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: null,
          isAuthenticated: false,
          isLoading: false,
          idToken: null,
          login: vi.fn(),
          signup: vi.fn(),
          confirmSignup: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <BrowserRouter>
          <FeedbackFormPage />
        </BrowserRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe("FeedbackFormPage", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("renders the feedback form", () => {
    renderFeedbackForm();
    expect(screen.getByLabelText("Message")).toBeInTheDocument();
    expect(screen.getByLabelText("Email (optional)")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /submit feedback/i }),
    ).toBeInTheDocument();
  });

  it("shows validation error for empty message", async () => {
    const user = userEvent.setup();
    renderFeedbackForm();

    const submitButton = screen.getByRole("button", {
      name: /submit feedback/i,
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Message is required")).toBeInTheDocument();
    });
  });

  it("submits feedback successfully", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "123",
        message: "Great site!",
        email: null,
        createdAt: new Date().toISOString(),
      }),
    });

    const user = userEvent.setup();
    renderFeedbackForm();

    const messageInput = screen.getByLabelText("Message");
    await user.type(messageInput, "Great site!");

    const submitButton = screen.getByRole("button", {
      name: /submit feedback/i,
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/feedback"),
        expect.objectContaining({
          method: "POST",
        }),
      );
    });
  });

  it("submits feedback with optional email", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "456",
        message: "Hello!",
        email: "test@example.com",
        createdAt: new Date().toISOString(),
      }),
    });

    const user = userEvent.setup();
    renderFeedbackForm();

    const messageInput = screen.getByLabelText("Message");
    const emailInput = screen.getByLabelText("Email (optional)");

    await user.type(messageInput, "Hello!");
    await user.type(emailInput, "test@example.com");

    const submitButton = screen.getByRole("button", {
      name: /submit feedback/i,
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/feedback"),
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            message: "Hello!",
            email: "test@example.com",
          }),
        }),
      );
    });
  });
});
