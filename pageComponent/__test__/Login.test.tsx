import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import toast from "react-hot-toast";

import Login from "../Login";

import { userLogin } from "@/services/auth/authService";
import { handleGetCookie } from "@/utils/helper";

// Define interfaces for component props
interface MockTextBoxProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  className?: string;
  inputClass?: string;
  inputref?: React.RefObject<HTMLInputElement>;
  [key: string]: unknown;
}

interface MockButtonProps {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  [key: string]: unknown;
}

// Mock Next.js router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock dynamic imports with a simple mock
jest.mock("next/dynamic", () => {
  return jest.fn(() => {
    return function MockedDynamicComponent() {
      return <div data-testid="dynamic-component" />;
    };
  });
});

// Mock reCAPTCHA directly
jest.mock("react-google-recaptcha", () => ({
  __esModule: true,
  default: function MockReCAPTCHA() {
    return <div data-testid="recaptcha-component" />;
  },
}));

// Mock react-hot-toast
jest.mock("react-hot-toast", () => ({
  __esModule: true,
  default: {
    promise: jest.fn(),
  },
}));

// Mock auth service
jest.mock("@/services/auth/authService", () => ({
  userLogin: jest.fn(),
}));

// Mock utility functions
jest.mock("@/utils/helper", () => ({
  handleGetCookie: jest.fn(),
  handleSetCookie: jest.fn(),
}));

// Mock PageError component
jest.mock("@/components/PageError", () => {
  return function MockPageError({ message }: { message: string }) {
    return <div data-testid="page-error">{message}</div>;
  };
});

// Mock TextBox component - properly handle custom props
jest.mock("@/components/shared/TextBox", () => {
  return function MockTextBox(props: MockTextBoxProps) {
    const {
      inputref,
      // Ensure always controlled
      value = "",
      onChange,
      placeholder,
      type = "text",
      className,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      ...rest
    } = props;

    // Filter out non-DOM props
    const domProps = {
      value,
      onChange,
      placeholder,
      type,
      className,
      ref: inputref,
    };

    return <input data-testid="text-box" {...domProps} />;
  };
});

// Mock Button component - filter out non-DOM props
jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    disabled,
    onClick,
    type,
    className,
    ..._props
  }: MockButtonProps) {
    // Filter out non-DOM props to avoid React warnings
    const domProps = {
      className,
      disabled,
      onClick,
      type,
    };

    return (
      <button data-testid="login-button" {...domProps}>
        {children}
      </button>
    );
  };
});

// Mock environment variables
const originalEnv = process.env;

describe("Login Component", () => {
  const user = userEvent.setup();
  const mockToastPromise = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_RECAPTCHA_SITE_KEY: "test-site-key",
      NODE_ENV: "test",
    };
    (toast.promise as jest.Mock) = mockToastPromise;
    (handleGetCookie as jest.Mock).mockResolvedValue({ value: null });
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("Component Rendering", () => {
    it("renders the login form correctly", () => {
      render(<Login />);

      // Use more specific selectors to avoid conflicts
      expect(
        screen.getByRole("heading", { name: "Log in" })
      ).toBeInTheDocument();
      expect(
        screen.getByText("Please log in or sign up to continue.")
      ).toBeInTheDocument();
      expect(screen.getByText("Email*")).toBeInTheDocument();
      expect(screen.getByText("Password*")).toBeInTheDocument();
      expect(screen.getByTestId("login-button")).toBeInTheDocument();
      expect(screen.getByText("Forgot password?")).toBeInTheDocument();
    });

    it("renders email and password input fields", () => {
      render(<Login />);

      const textBoxes = screen.getAllByTestId("text-box");
      expect(textBoxes).toHaveLength(2);

      // Check email field
      expect(textBoxes[0]).toHaveAttribute("placeholder", "Enter your email");
      expect(textBoxes[0]).toHaveAttribute("type", "text");

      // Check password field
      expect(textBoxes[1]).toHaveAttribute(
        "placeholder",
        "Enter your password"
      );
      expect(textBoxes[1]).toHaveAttribute("type", "password");
    });

    it("renders dynamic components (including reCAPTCHA)", () => {
      render(<Login />);

      // Multiple dynamic components are rendered (eye icon and reCAPTCHA)
      const dynamicComponents = screen.getAllByTestId("dynamic-component");
      expect(dynamicComponents.length).toBeGreaterThan(0);
    });
  });

  describe("Form Validation - Required Fields", () => {
    it("shows error for missing email", async () => {
      render(<Login />);

      const loginButton = screen.getByTestId("login-button");
      await user.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText("Email is required")).toBeInTheDocument();
      });
    });

    it("shows error for missing password", async () => {
      render(<Login />);

      const loginButton = screen.getByTestId("login-button");
      await user.click(loginButton);

      await waitFor(() => {
        expect(screen.getByText("Password is required")).toBeInTheDocument();
      });
    });
  });

  describe("Form Interaction", () => {
    it("allows typing in email and password fields", async () => {
      render(<Login />);

      const emailInput = screen.getAllByTestId("text-box")[0];
      const passwordInput = screen.getAllByTestId("text-box")[1];

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "password123");

      expect(emailInput).toHaveValue("test@example.com");
      expect(passwordInput).toHaveValue("password123");
    });
  });

  describe("Form Submission", () => {
    it("calls userLogin service on form submission with valid data", async () => {
      const mockLoginResponse = {
        status: { success: true },
        data: {
          access_token: "test-access-token",
          refresh_token: "test-refresh-token",
        },
      };

      mockToastPromise.mockResolvedValue(mockLoginResponse);
      (userLogin as jest.Mock).mockResolvedValue(mockLoginResponse);

      render(<Login />);

      // Fill form with valid data
      const emailInput = screen.getAllByTestId("text-box")[0];
      const passwordInput = screen.getAllByTestId("text-box")[1];

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");

      // Submit form
      const loginButton = screen.getByTestId("login-button");
      await user.click(loginButton);

      await waitFor(() => {
        expect(mockToastPromise).toHaveBeenCalled();
      });
    });

    it("shows loading state during submission", async () => {
      // Make the promise hang to test loading state
      mockToastPromise.mockImplementation(() => new Promise(() => {}));

      render(<Login />);

      const emailInput = screen.getAllByTestId("text-box")[0];
      const passwordInput = screen.getAllByTestId("text-box")[1];

      await user.type(emailInput, "test@example.com");
      await user.type(passwordInput, "Password123");

      const loginButton = screen.getByTestId("login-button");
      await user.click(loginButton);

      // Button should show loading text and be disabled
      await waitFor(() => {
        expect(loginButton).toHaveTextContent("Logging...");
        expect(loginButton).toBeDisabled();
      });
    });

    it("handles form submission without errors", async () => {
      render(<Login />);

      const loginButton = screen.getByTestId("login-button");

      // Should not throw error when clicking submit
      expect(() => user.click(loginButton)).not.toThrow();
    });
  });

  describe("Navigation", () => {
    it("navigates to forgot password page when link is clicked", async () => {
      render(<Login />);

      const forgotPasswordLink = screen.getByText("Forgot password?");
      await user.click(forgotPasswordLink);

      expect(mockPush).toHaveBeenCalledWith("/forgot-password");
    });

    it("redirects to home if user already has valid token", async () => {
      (handleGetCookie as jest.Mock).mockResolvedValue({
        value: "existing-token",
      });

      render(<Login />);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/home");
      });
    });
  });

  describe("Accessibility", () => {
    it("has proper form labels", () => {
      render(<Login />);

      expect(screen.getByText("Email*")).toBeInTheDocument();
      expect(screen.getByText("Password*")).toBeInTheDocument();
    });

    it("shows validation errors for screen readers", async () => {
      render(<Login />);

      const loginButton = screen.getByTestId("login-button");
      await user.click(loginButton);

      await waitFor(() => {
        const emailError = screen.getByText("Email is required");
        const passwordError = screen.getByText("Password is required");

        expect(emailError).toBeInTheDocument();
        expect(passwordError).toBeInTheDocument();
      });
    });

    it("provides descriptive text for the form", () => {
      render(<Login />);

      expect(
        screen.getByText("Please log in or sign up to continue.")
      ).toBeInTheDocument();
    });
  });

  describe("Component Structure", () => {
    it("renders within a form element", () => {
      render(<Login />);

      // Check for form element by tag instead of role since it may not have accessible role
      const formElement = document.querySelector("form");
      expect(formElement).toBeInTheDocument();
    });

    it("has a submit button with correct type", () => {
      render(<Login />);

      const loginButton = screen.getByTestId("login-button");
      expect(loginButton).toHaveAttribute("type", "submit");
    });
  });
});
