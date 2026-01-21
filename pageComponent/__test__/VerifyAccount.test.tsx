import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

import VerifyAccount from "../VerifyAccount";

import { validateEmailToken } from "@/services/users/usersService";

// Mock Next.js navigation
const mockSearchParams = new URLSearchParams();
jest.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

// Mock Link component
jest.mock("next/link", () => {
  return function MockLink({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return (
      <a href={href} data-testid="home-link">
        {children}
      </a>
    );
  };
});

// Mock the validateEmailToken service
jest.mock("@/services/users/usersService", () => ({
  validateEmailToken: jest.fn(),
}));

const mockValidateEmailToken = validateEmailToken as jest.MockedFunction<
  typeof validateEmailToken
>;

describe("VerifyAccount Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParams.delete("token");
  });

  describe("Component Rendering", () => {
    it("renders the main VerifyAccount component", () => {
      render(<VerifyAccount />);

      // The component should render without crashing
      expect(document.body).toBeInTheDocument();
    });

    it("renders verifying message when component loads with token", async () => {
      mockSearchParams.set("token", "valid-token");
      // Never resolves
      mockValidateEmailToken.mockImplementation(() => new Promise(() => {}));

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(screen.getByText("Verifying...")).toBeInTheDocument();
      });
    });
  });

  describe("Token Validation Scenarios", () => {
    it("shows invalid token message when no token is provided", async () => {
      render(<VerifyAccount />);

      await waitFor(() => {
        expect(screen.getByText("Invalid token!")).toBeInTheDocument();
      });

      // Should have gray color for pending status
      const messageElement = screen.getByText("Invalid token!");
      expect(messageElement).toHaveClass("text-gray-600");
    });

    it("shows success message when token validation succeeds", async () => {
      mockSearchParams.set("token", "valid-token");
      mockValidateEmailToken.mockResolvedValue({
        status_code: 201,
        data: { message: "Email verified successfully" },
      });

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(
          screen.getByText("Verification successful!")
        ).toBeInTheDocument();
      });

      // Should have green color for success status
      const messageElement = screen.getByText("Verification successful!");
      expect(messageElement).toHaveClass("text-green-600");

      // Should show home link
      expect(screen.getByTestId("home-link")).toBeInTheDocument();
      expect(screen.getByText("Go to Home")).toBeInTheDocument();
    });

    it("shows already verified message when account is already verified (409 error)", async () => {
      mockSearchParams.set("token", "valid-token");
      const error = new Error("409: Account already verified");
      mockValidateEmailToken.mockRejectedValue(error);

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(
          screen.getByText("Account already verified")
        ).toBeInTheDocument();
      });

      // Should have green color for success status (already verified counts as success)
      const messageElement = screen.getByText("Account already verified");
      expect(messageElement).toHaveClass("text-green-600");

      // Should show home link
      expect(screen.getByTestId("home-link")).toBeInTheDocument();
      expect(screen.getByText("Go to Home")).toBeInTheDocument();
    });

    it("shows error message when validation fails with non-201 status", async () => {
      mockSearchParams.set("token", "invalid-token");
      mockValidateEmailToken.mockResolvedValue({
        status_code: 400,
        data: { error: "Invalid token" },
      });

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(screen.getByText("Verification failed")).toBeInTheDocument();
      });

      // Should have red color for failed status
      const messageElement = screen.getByText("Verification failed");
      expect(messageElement).toHaveClass("text-red-600");

      // Should not show home link
      expect(screen.queryByTestId("home-link")).not.toBeInTheDocument();
    });

    it("shows custom error message when validation throws an error", async () => {
      mockSearchParams.set("token", "invalid-token");
      const error = new Error("Network error occurred");
      mockValidateEmailToken.mockRejectedValue(error);

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(screen.getByText("Network error occurred")).toBeInTheDocument();
      });

      // Should have gray color for pending status (error case defaults to pending styling)
      const messageElement = screen.getByText("Network error occurred");
      expect(messageElement).toHaveClass("text-gray-600");
    });

    it("shows generic error message for unexpected errors", async () => {
      mockSearchParams.set("token", "invalid-token");
      mockValidateEmailToken.mockRejectedValue("Unexpected error");

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(
          screen.getByText("An unexpected error occurred.")
        ).toBeInTheDocument();
      });
    });
  });

  describe("Service Integration", () => {
    it("calls validateEmailToken with correct token", async () => {
      const testToken = "test-token-123";
      mockSearchParams.set("token", testToken);
      mockValidateEmailToken.mockResolvedValue({
        status_code: 201,
        data: { message: "Success" },
      });

      render(<VerifyAccount />);

      await waitFor(() => {
        expect(mockValidateEmailToken).toHaveBeenCalledWith(testToken);
      });
    });

    it("does not call validateEmailToken when no token is present", async () => {
      render(<VerifyAccount />);

      await waitFor(() => {
        expect(screen.getByText("Invalid token!")).toBeInTheDocument();
      });

      expect(mockValidateEmailToken).not.toHaveBeenCalled();
    });
  });

  describe("UI States and Styling", () => {
    it("applies correct CSS classes for different states", async () => {
      // Test pending state
      render(<VerifyAccount />);

      await waitFor(() => {
        const messageElement = screen.getByText("Invalid token!");
        expect(messageElement).toHaveClass(
          "text-2xl",
          "font-bold",
          "text-gray-600"
        );
      });
    });

    it("renders home link with correct attributes when verification succeeds", async () => {
      mockSearchParams.set("token", "valid-token");
      mockValidateEmailToken.mockResolvedValue({
        status_code: 201,
        data: { message: "Success" },
      });

      render(<VerifyAccount />);

      await waitFor(() => {
        const homeLink = screen.getByTestId("home-link");
        expect(homeLink).toHaveAttribute("href", "/home");

        const linkText = screen.getByText("Go to Home");
        expect(linkText).toHaveClass("text-1xl", "font-bold", "text-blue-600");
      });
    });
  });

  describe("Component Structure", () => {
    it("renders main container with correct styling", async () => {
      render(<VerifyAccount />);

      await waitFor(() => {
        const container = screen.getByText("Invalid token!").closest("div");
        expect(container).toHaveClass(
          "flex",
          "flex-col",
          "items-center",
          "justify-center",
          "h-screen"
        );
      });
    });
  });
});
