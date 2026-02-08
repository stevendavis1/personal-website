import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { SignupPage } from "@/pages/SignupPage";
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

const mockSignup = vi.fn();

function renderSignupPage() {
  return render(
    <AuthContext.Provider
      value={{
        user: null,
        isAuthenticated: false,
        isLoading: false,
        idToken: null,
        login: vi.fn(),
        signup: mockSignup,
        confirmSignup: vi.fn(),
        logout: vi.fn(),
      }}
    >
      <BrowserRouter>
        <SignupPage />
      </BrowserRouter>
    </AuthContext.Provider>,
  );
}

describe("SignupPage", () => {
  it("renders the registration form", () => {
    renderSignupPage();
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm Password")).toBeInTheDocument();
  });

  it("shows validation error for password mismatch", async () => {
    const user = userEvent.setup();
    renderSignupPage();

    const emailInput = screen.getByLabelText("Email");
    const passwordInput = screen.getByLabelText("Password");
    const confirmPasswordInput = screen.getByLabelText("Confirm Password");

    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "password123");
    await user.type(confirmPasswordInput, "differentpassword");

    const submitButton = screen.getByRole("button", { name: /sign up/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    });
  });

  it("renders the login link", () => {
    renderSignupPage();
    expect(screen.getByText("Login")).toBeInTheDocument();
  });

  it("renders the Google sign-in button", () => {
    renderSignupPage();
    expect(
      screen.getByRole("button", { name: /continue with google/i }),
    ).toBeInTheDocument();
  });

  it("calls signInWithRedirect when Google button is clicked", async () => {
    const user = userEvent.setup();
    renderSignupPage();

    const googleButton = screen.getByRole("button", {
      name: /continue with google/i,
    });
    await user.click(googleButton);

    expect(mockSignInWithRedirect).toHaveBeenCalledWith({
      provider: "Google",
    });
  });
});
