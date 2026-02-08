import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { RoleRoute } from "@/components/RoleRoute";

vi.mock("aws-amplify/auth", () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  confirmSignUp: vi.fn(),
  signOut: vi.fn(),
  fetchAuthSession: vi.fn().mockResolvedValue({ tokens: undefined }),
  getCurrentUser: vi.fn(),
}));
vi.mock("aws-amplify", () => ({
  Amplify: { configure: vi.fn() },
}));

describe("RoleRoute", () => {
  it('shows "Access Denied" when user lacks required group', async () => {
    // With default AuthProvider (unauthenticated), user has no groups
    render(
      <BrowserRouter>
        <AuthProvider>
          <RoleRoute group="feedback-viewer">
            <div>Feedback List</div>
          </RoleRoute>
        </AuthProvider>
      </BrowserRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Access Denied")).toBeInTheDocument();
    });
    expect(screen.queryByText("Feedback List")).not.toBeInTheDocument();
  });
});
