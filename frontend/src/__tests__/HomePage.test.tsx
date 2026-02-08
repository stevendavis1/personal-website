import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import { HomePage } from "@/pages/HomePage";

function renderHomePage() {
  return render(
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>,
  );
}

describe("HomePage", () => {
  it("renders the name", () => {
    renderHomePage();
    expect(screen.getByText("Steven Davis")).toBeInTheDocument();
  });

  it("renders the headshot image", () => {
    renderHomePage();
    const img = screen.getByAltText("Steven Davis");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "/headshot.jpeg");
  });

  it("renders the about section", () => {
    renderHomePage();
    expect(screen.getByText("About")).toBeInTheDocument();
    expect(
      screen.getByText(/I like to build things/),
    ).toBeInTheDocument();
  });

  it("renders the contact links", () => {
    renderHomePage();
    expect(screen.getByText("Contact")).toBeInTheDocument();
    const githubLink = screen.getByText("GitHub");
    expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/stevendavis1",
    );
    const linkedinLink = screen.getByText("LinkedIn");
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/steven-davis-47ba10b8/",
    );
  });
});
