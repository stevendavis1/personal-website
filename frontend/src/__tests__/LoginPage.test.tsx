import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { LoginPage } from "@/pages/LoginPage";
import { AuthContext } from "@/context/AuthContext";

const mockSignInWithRedirect = vi.fn();

vi.mock("@/services/auth", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  signOut: vi.fn(),
  signInWithRedirect: (...args: unknown[]) => mockSignInWithRedirect(...args),
  fetchAuthSession: vi.fn().mockResolvedValue({ tokens: undefined }),
  getCurrentUser: vi.fn(),
}));

const mockLogin = vi.fn();

function renderLoginPage() {
  return render(
    <AuthContext.Provider
      value={{
        user: null,
        isAuthenticated: false,
        isLoading: false,
        idToken: null,
        login: mockLogin,
        signup: vi.fn(),
        confirmSignup: vi.fn(),
        logout: vi.fn(),
      }}
    >
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    </AuthContext.Provider>,
  );
}

describe("LoginPage", () => {
  it("renders the login form with email and password fields", () => {
    renderLoginPage();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  it("shows validation errors for empty fields", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const submitButton = screen.getByRole("button", { name: /login/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("Email is required"),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByText("Password must be at least 8 characters"),
    ).toBeInTheDocument();
  });

  it("shows validation error for invalid email", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const emailInput = screen.getByLabelText("Email");
    const passwordInput = screen.getByLabelText("Password");
    await user.type(emailInput, "notanemail");
    await user.type(passwordInput, "password123");

    const submitButton = screen.getByRole("button", { name: /login/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("Please enter a valid email address"),
      ).toBeInTheDocument();
    });
  });

  it("renders the sign up link", () => {
    renderLoginPage();
    expect(screen.getByText("Sign up")).toBeInTheDocument();
  });

  it("renders the Google sign-in button", () => {
    renderLoginPage();
    expect(
      screen.getByRole("button", { name: /continue with google/i }),
    ).toBeInTheDocument();
  });

  it("calls signInWithRedirect when Google button is clicked", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const googleButton = screen.getByRole("button", {
      name: /continue with google/i,
    });
    await user.click(googleButton);

    expect(mockSignInWithRedirect).toHaveBeenCalledWith({
      provider: "Google",
    });
  });
});
