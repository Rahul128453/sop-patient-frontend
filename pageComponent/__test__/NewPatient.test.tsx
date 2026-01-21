import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import NewPatient from "../NewPatient";

// Define types for mock props
interface MockImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  [key: string]: unknown;
}

interface MockIconProps {
  [key: string]: unknown;
}

// Mock next/image component
jest.mock("next/image", () => {
  return function MockImage({
    src,
    alt,
    width,
    height,
    className,
    ...props
  }: MockImageProps) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        data-testid={`image-${alt}`}
        {...props}
      />
    );
  };
});

// Mock the icons
jest.mock("@/icons", () => ({
  Account: function MockAccount(props: MockIconProps) {
    return <svg data-testid="account-icon" {...props} />;
  },
  Logo: function MockLogo(props: MockIconProps) {
    return <svg data-testid="logo-icon" {...props} />;
  },
  SimpleLogo: function MockSimpleLogo(props: MockIconProps) {
    return <svg data-testid="simple-logo-icon" {...props} />;
  },
}));

// Mock next/navigation
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
}));

describe("NewPatient Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Component Rendering", () => {
    it("renders the component without crashing", () => {
      render(<NewPatient />);
      expect(screen.getByText("Are you new here?")).toBeInTheDocument();
    });

    it("renders the main heading", () => {
      render(<NewPatient />);

      const heading = screen.getByText("Are you new here?");
      expect(heading).toBeInTheDocument();
      expect(heading.tagName).toBe("H4");
    });

    it("renders the doctor's welcome message", () => {
      render(<NewPatient />);

      expect(
        screen.getByText(/Welcome. I'm Ab-dal, Medical Director/)
      ).toBeInTheDocument();
      expect(screen.getByText(/no longer than 5 minutes/)).toBeInTheDocument();
    });

    it("renders the doctor's profile image", () => {
      render(<NewPatient />);

      const doctorImage = screen.getByTestId("image-avatar");
      expect(doctorImage).toBeInTheDocument();
      expect(doctorImage).toHaveAttribute("src", "/pro_pic.jpg");
      expect(doctorImage).toHaveAttribute("width", "32");
      expect(doctorImage).toHaveAttribute("height", "32");
    });

    it("renders all footer logo images", () => {
      render(<NewPatient />);

      const footerImages = screen.getAllByTestId("image-footer_logo");
      expect(footerImages).toHaveLength(4);

      // Check that each logo has correct src
      const expectedLogos = [
        "f-logo-1.jpg",
        "f-logo-2.jpg",
        "f-logo-3.jpg",
        "f-logo-4.jpg",
      ];
      footerImages.forEach((image, index) => {
        expect(image).toHaveAttribute("src", `/${expectedLogos[index]}`);
      });
    });
  });

  describe("Header Section", () => {
    it("renders the exit button with correct text and icon", () => {
      render(<NewPatient />);

      const exitButton = screen.getByText("Exit").closest("div");
      expect(exitButton).toBeInTheDocument();
      expect(exitButton).toHaveClass("cursor-pointer");

      // Check for the arrow icon SVG
      const arrowSvg = exitButton?.querySelector("svg");
      expect(arrowSvg).toBeInTheDocument();
    });

    it("renders the logo icons", () => {
      render(<NewPatient />);

      // Mobile logo
      const mobileLogo = screen.getByTestId("logo-icon");
      expect(mobileLogo).toBeInTheDocument();

      // Desktop logo
      const desktopLogo = screen.getByTestId("simple-logo-icon");
      expect(desktopLogo).toBeInTheDocument();
    });

    it("renders the account/login section", () => {
      render(<NewPatient />);

      const accountIcon = screen.getByTestId("account-icon");
      expect(accountIcon).toBeInTheDocument();

      const loginText = screen.getByText("Log in");
      expect(loginText).toBeInTheDocument();
    });
  });

  describe("Action Buttons", () => {
    it("renders the continue as new patient button", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      expect(continueButton).toBeInTheDocument();
      expect(continueButton.tagName).toBe("BUTTON");
      expect(continueButton).toHaveClass("bg-primary-red-600");
    });

    it("renders the existing patient login button", () => {
      render(<NewPatient />);

      const loginButton = screen.getByText("Existing patient log in");
      expect(loginButton).toBeInTheDocument();
      expect(loginButton.tagName).toBe("BUTTON");
      expect(loginButton).toHaveClass("bg-pure-white");
    });

    it("renders the exit assessment link", () => {
      render(<NewPatient />);

      const exitLink = screen.getByText("Exit assessment");
      expect(exitLink).toBeInTheDocument();
      expect(exitLink).toHaveClass("underline");
    });

    it("handles continue button click and navigates correctly", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      fireEvent.click(continueButton);

      expect(mockPush).toHaveBeenCalledWith(
        "/patient-assessment/4bd493a6-7734-41e6-a447-591e4cfe5a38/assessment-type"
      );
    });
  });

  describe("Responsive Design", () => {
    it("has correct responsive classes for mobile logo", () => {
      render(<NewPatient />);

      const mobileLogoContainer = screen
        .getByTestId("logo-icon")
        .closest("div");
      expect(mobileLogoContainer).toHaveClass("md:hidden");
    });

    it("has correct responsive classes for desktop logo", () => {
      render(<NewPatient />);

      const desktopLogo = screen.getByTestId("simple-logo-icon");
      expect(desktopLogo).toHaveClass("hidden", "md:block");
    });

    it("has responsive padding and text classes", () => {
      const { container } = render(<NewPatient />);

      // Check main content container
      const mainContainer = container.querySelector(".max-w-\\[600px\\]");
      expect(mainContainer).toHaveClass("md:pt-16", "pt-10");
      expect(mainContainer).toHaveClass("md:px-10", "px-4");
    });

    it("has responsive text sizes for heading", () => {
      render(<NewPatient />);

      const heading = screen.getByText("Are you new here?");
      expect(heading).toHaveClass(
        "text-font-size-3xl",
        "md:text-font-size-5xl"
      );
    });

    it("has responsive layout for doctor message", () => {
      const { container } = render(<NewPatient />);

      const messageContainer = container.querySelector(".md\\:flex-row");
      expect(messageContainer).toHaveClass("flex-col", "md:flex-row");
    });
  });

  describe("Accessibility", () => {
    it("has proper aria-label for login section", () => {
      render(<NewPatient />);

      const loginSection = screen.getByLabelText("Log in");
      expect(loginSection).toBeInTheDocument();
    });

    it("has proper aria-hidden for decorative account icon", () => {
      render(<NewPatient />);

      const accountIcon = screen.getByTestId("account-icon");
      expect(accountIcon).toHaveAttribute("aria-hidden", "true");
    });

    it("has proper alt text for images", () => {
      render(<NewPatient />);

      const doctorImage = screen.getByTestId("image-avatar");
      expect(doctorImage).toHaveAttribute("alt", "avatar");

      const footerImages = screen.getAllByTestId("image-footer_logo");
      footerImages.forEach((image) => {
        expect(image).toHaveAttribute("alt", "footer_logo");
      });
    });

    it("has focusable interactive elements", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      const loginButton = screen.getByText("Existing patient log in");

      expect(continueButton.tagName).toBe("BUTTON");
      expect(loginButton.tagName).toBe("BUTTON");
    });
  });

  describe("Layout Structure", () => {
    it("has correct main container structure", () => {
      const { container } = render(<NewPatient />);

      const mainContainer = container.querySelector(".min-h-screen");
      expect(mainContainer).toBeInTheDocument();
      expect(mainContainer).toHaveClass("flex", "flex-col");
    });

    it("has correct header layout", () => {
      const { container } = render(<NewPatient />);

      const header = container.querySelector(".border-b");
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass("flex", "justify-between", "items-center");
    });

    it("has correct content layout", () => {
      const { container } = render(<NewPatient />);

      const contentContainer = container.querySelector(".flex-grow");
      expect(contentContainer).toBeInTheDocument();
      expect(contentContainer).toHaveClass("flex", "flex-col", "items-center");
    });

    it("has proper button layout", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      const loginButton = screen.getByText("Existing patient log in");

      expect(continueButton).toHaveClass("w-full", "rounded-full");
      expect(loginButton).toHaveClass("w-full", "rounded-full");
    });
  });

  describe("Styling and Appearance", () => {
    it("has correct background and shadow classes", () => {
      const { container } = render(<NewPatient />);

      const cardContainer = container.querySelector(".bg-pure-white");
      expect(cardContainer).toHaveClass("rounded-xl", "shadow-shadow-dropdown");
    });

    it("has correct button styling", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      expect(continueButton).toHaveClass(
        "bg-primary-red-600",
        "text-pure-white",
        "font-medium"
      );

      const loginButton = screen.getByText("Existing patient log in");
      expect(loginButton).toHaveClass(
        "bg-pure-white",
        "border",
        "border-forge-grey-300"
      );
    });

    it("has correct text styling for different elements", () => {
      render(<NewPatient />);

      const heading = screen.getByText("Are you new here?");
      expect(heading).toHaveClass("font-medium", "text-forge-grey-900");

      const exitLink = screen.getByText("Exit assessment");
      expect(exitLink).toHaveClass("text-forge-grey-600", "underline");
    });
  });

  describe("Error Handling", () => {
    it("renders without crashing when images fail to load", () => {
      render(<NewPatient />);

      // Simulate image load error
      const images = screen.getAllByRole("img");
      images.forEach((img) => {
        fireEvent.error(img);
      });

      // Component should still be rendered
      expect(screen.getByText("Are you new here?")).toBeInTheDocument();
    });

    it("handles component rendering gracefully", () => {
      // Test that the component renders without throwing any errors
      expect(() => render(<NewPatient />)).not.toThrow();

      // Verify essential elements are still rendered
      expect(screen.getByText("Are you new here?")).toBeInTheDocument();
      expect(screen.getByText("Continue as new patient")).toBeInTheDocument();
    });
  });

  describe("Content Validation", () => {
    it("displays correct number of footer logos", () => {
      render(<NewPatient />);

      const footerImages = screen.getAllByTestId("image-footer_logo");
      expect(footerImages).toHaveLength(4);
    });

    it("has correct doctor message content", () => {
      render(<NewPatient />);

      expect(screen.getByText(/Welcome. I'm Ab-dal/)).toBeInTheDocument();
      expect(
        screen.getByText(/Medical Director and Superintendent Pharmacist/)
      ).toBeInTheDocument();
      expect(screen.getByText(/no longer than 5 minutes/)).toBeInTheDocument();
    });

    it("has correct navigation URL in handleAssessmentType", () => {
      render(<NewPatient />);

      const continueButton = screen.getByText("Continue as new patient");
      fireEvent.click(continueButton);

      expect(mockPush).toHaveBeenCalledWith(
        "/patient-assessment/4bd493a6-7734-41e6-a447-591e4cfe5a38/assessment-type"
      );
    });
  });
});
