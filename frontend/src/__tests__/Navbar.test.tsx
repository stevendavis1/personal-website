import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";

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

function renderNavbar() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </BrowserRouter>,
  );
}

describe("Navbar", () => {
  it("renders the SD logo link", async () => {
    renderNavbar();
    await waitFor(() => {
      expect(screen.getByText("SD")).toBeInTheDocument();
    });
  });

  it("renders navigation links", async () => {
    renderNavbar();
    await waitFor(() => {
      expect(screen.getByText("About")).toBeInTheDocument();
    });
    expect(screen.getByText("Contact")).toBeInTheDocument();
    expect(screen.getByText("Feedback")).toBeInTheDocument();
  });

  it("shows Login button when unauthenticated", async () => {
    renderNavbar();
    await waitFor(() => {
      expect(screen.getByText("Login")).toBeInTheDocument();
    });
  });

  it("does not show Welcome link when unauthenticated", async () => {
    renderNavbar();
    await waitFor(() => {
      expect(screen.queryByText("Welcome")).not.toBeInTheDocument();
    });
  });
});
