import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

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

describe("ProtectedRoute", () => {
  it("redirects to /login when unauthenticated", async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/welcome"]}>
          <Routes>
            <Route
              path="/welcome"
              element={
                <ProtectedRoute>
                  <div>Welcome Page</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Login Page")).toBeInTheDocument();
    });
    expect(screen.queryByText("Welcome Page")).not.toBeInTheDocument();
  });
});
