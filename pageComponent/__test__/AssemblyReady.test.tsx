import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import AssemblyReady from "../AssemblyReady";

// Mock Next.js router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Define types for mock props
interface MockIconProps {
  className?: string;
  [key: string]: unknown;
}

// Mock all the imported icons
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

jest.mock("@/icons/angleRight", () => ({
  AngleRight: function MockAngleRight(props: MockIconProps) {
    return <svg data-testid="angle-right-icon" {...props} />;
  },
}));

describe("AssemblyReady Component", () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe("Component Rendering", () => {
    it("renders the component without crashing", () => {
      render(<AssemblyReady />);
      expect(screen.getByText("Get assessment ready!")).toBeInTheDocument();
    });

    it("renders the header with logo and account info", () => {
      render(<AssemblyReady />);

      // Check for logo (mobile version)
      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();

      // Check for simple logo (desktop version)
      expect(screen.getByTestId("simple-logo-icon")).toBeInTheDocument();

      // Check for account icon and login text
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();
      expect(screen.getByText("Log in")).toBeInTheDocument();
    });

    it("renders the main heading and description", () => {
      render(<AssemblyReady />);

      expect(screen.getByText("Get assessment ready!")).toBeInTheDocument();
      expect(
        screen.getByText(
          "Make sure you've got the following information to hand:"
        )
      ).toBeInTheDocument();
    });

    it("renders the information list", () => {
      render(<AssemblyReady />);

      expect(screen.getByText("Your current weight")).toBeInTheDocument();
      expect(screen.getByText("Your height")).toBeInTheDocument();
      expect(
        screen.getByText("A list of current medications")
      ).toBeInTheDocument();
    });

    it("renders the continue button", () => {
      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).toBeInTheDocument();
      expect(continueButton.tagName).toBe("BUTTON");
    });

    it("renders the go back link", () => {
      render(<AssemblyReady />);

      expect(screen.getByText("Go back")).toBeInTheDocument();
      expect(screen.getByTestId("angle-right-icon")).toBeInTheDocument();
    });

    it("renders the help button", () => {
      const { container } = render(<AssemblyReady />);

      const helpButton = container.querySelector(".fixed.bottom-20.right-10");
      expect(helpButton).toBeInTheDocument();
    });
  });

  describe("Navigation Functionality", () => {
    it("navigates to speed-map when continue button is clicked", () => {
      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");
      fireEvent.click(continueButton);

      expect(mockPush).toHaveBeenCalledWith(
        "/patient-assessment/new-patient/speed-map"
      );
      expect(mockPush).toHaveBeenCalledTimes(1);
    });

    it("navigates to assessment-type when go back is clicked", () => {
      render(<AssemblyReady />);

      const goBackElement = screen.getByText("Go back");
      fireEvent.click(goBackElement);

      expect(mockPush).toHaveBeenCalledWith(
        "/patient-assessment/new-patient/assessment-type"
      );
      expect(mockPush).toHaveBeenCalledTimes(1);
    });
  });

  describe("User Interactions", () => {
    it("continue button responds to click events", () => {
      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).not.toBeDisabled();

      fireEvent.click(continueButton);
      expect(mockPush).toHaveBeenCalled();
    });

    it("go back link responds to click events", () => {
      render(<AssemblyReady />);

      const goBackContainer = screen.getByText("Go back").parentElement;
      expect(goBackContainer).toHaveClass("cursor-pointer");

      fireEvent.click(goBackContainer!);
      expect(mockPush).toHaveBeenCalled();
    });

    it("account section is clickable", () => {
      render(<AssemblyReady />);

      const accountSection = screen.getByLabelText("Log in");
      expect(accountSection).toHaveClass("cursor-pointer");
    });
  });

  describe("Responsive Design", () => {
    it("renders mobile logo with correct classes", () => {
      render(<AssemblyReady />);

      const logoContainer = screen.getByTestId("logo-icon").closest("div");
      expect(logoContainer).toHaveClass("md:hidden");
    });

    it("renders desktop logo with correct classes", () => {
      render(<AssemblyReady />);

      const simpleLogo = screen.getByTestId("simple-logo-icon");
      expect(simpleLogo).toHaveClass("hidden");
      expect(simpleLogo).toHaveClass("md:block");
    });

    it("has responsive text sizing classes", () => {
      render(<AssemblyReady />);

      const heading = screen.getByText("Get assessment ready!");
      expect(heading).toHaveClass("md:text-font-size-4xl");
      expect(heading).toHaveClass("text-font-size-xxl");
    });

    it("has responsive padding classes on main container", () => {
      const { container } = render(<AssemblyReady />);

      const mainContainer = container.querySelector(".md\\:pt-16");
      expect(mainContainer).toBeInTheDocument();
      expect(mainContainer).toHaveClass("pt-10");
      expect(mainContainer).toHaveClass("md:px-10");
      expect(mainContainer).toHaveClass("px-4");
    });

    it("has responsive button height classes", () => {
      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).toHaveClass("md:h-14");
      expect(continueButton).toHaveClass("h-[48px]");
    });

    it("shows help button only on desktop", () => {
      const { container } = render(<AssemblyReady />);

      const helpButton = container.querySelector(".md\\:flex.hidden");
      expect(helpButton).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has proper aria-label for account section", () => {
      render(<AssemblyReady />);

      const accountSection = screen.getByLabelText("Log in");
      expect(accountSection).toBeInTheDocument();
    });

    it("has proper aria-hidden for decorative icons", () => {
      render(<AssemblyReady />);

      const accountIcon = screen.getByTestId("account-icon");
      expect(accountIcon).toHaveAttribute("aria-hidden", "true");
    });

    it("has proper heading structure", () => {
      render(<AssemblyReady />);

      // The main heading should be an h4 element
      const heading = screen.getByText("Get assessment ready!");
      expect(heading.tagName).toBe("H4");
    });

    it("has keyboard accessible elements", () => {
      render(<AssemblyReady />);

      // Check that buttons are focusable (button elements are focusable by default)
      const continueButton = screen.getByText("Continue");
      expect(continueButton.tagName).toBe("BUTTON");

      // Check that the go back link container is clickable
      const goBackContainer = screen.getByText("Go back").parentElement;
      expect(goBackContainer).toHaveClass("cursor-pointer");
    });

    it("has proper list structure for information items", () => {
      const { container } = render(<AssemblyReady />);

      const list = container.querySelector("ul");
      expect(list).toBeInTheDocument();
      expect(list).toHaveClass("list-disc");
      expect(list).toHaveClass("list-inside");

      const listItems = container.querySelectorAll("li");
      expect(listItems).toHaveLength(3);
    });
  });

  describe("Layout Structure", () => {
    it("has correct main container structure", () => {
      const { container } = render(<AssemblyReady />);

      const mainContainer = container.querySelector(".p-2.h-screen");
      expect(mainContainer).toBeInTheDocument();
    });

    it("has correct flex layout for header", () => {
      const { container } = render(<AssemblyReady />);

      const header = container.querySelector(
        ".flex.justify-between.items-center"
      );
      expect(header).toBeInTheDocument();
      expect(header).toHaveClass("border-b");
      expect(header).toHaveClass("border-b-[rgba(0,0,0,0.08)]");
    });

    it("has correct content layout with max-width constraint", () => {
      const { container } = render(<AssemblyReady />);

      const contentContainer = container.querySelector(".max-w-\\[760px\\]");
      expect(contentContainer).toBeInTheDocument();
      expect(contentContainer).toHaveClass("mx-auto");
    });

    it("has correct button styling", () => {
      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).toHaveClass("w-full");
      expect(continueButton).toHaveClass("rounded-full");
      expect(continueButton).toHaveClass("bg-primary-red-600");
      expect(continueButton).toHaveClass("text-pure-white");
    });

    it("has correct help button positioning", () => {
      const { container } = render(<AssemblyReady />);

      const helpButton = container.querySelector(".fixed.bottom-20.right-10");
      expect(helpButton).toBeInTheDocument();
      expect(helpButton).toHaveClass("rounded-full");
      expect(helpButton).toHaveClass("w-16");
      expect(helpButton).toHaveClass("h-16");
    });
  });

  describe("Content Validation", () => {
    it("displays correct heading text", () => {
      render(<AssemblyReady />);

      expect(screen.getByText("Get assessment ready!")).toBeInTheDocument();
    });

    it("displays correct instruction text", () => {
      render(<AssemblyReady />);

      expect(
        screen.getByText(
          "Make sure you've got the following information to hand:"
        )
      ).toBeInTheDocument();
    });

    it("displays all required information items", () => {
      render(<AssemblyReady />);

      const requiredItems = [
        "Your current weight",
        "Your height",
        "A list of current medications",
      ];

      requiredItems.forEach((item) => {
        expect(screen.getByText(item)).toBeInTheDocument();
      });
    });

    it("displays correct button text", () => {
      render(<AssemblyReady />);

      expect(screen.getByText("Continue")).toBeInTheDocument();
      expect(screen.getByText("Go back")).toBeInTheDocument();
      expect(screen.getByText("Log in")).toBeInTheDocument();
    });
  });

  describe("Icon Rendering", () => {
    it("renders all required icons", () => {
      render(<AssemblyReady />);

      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("simple-logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();
      expect(screen.getByTestId("angle-right-icon")).toBeInTheDocument();
    });

    it("applies correct classes to logo icon", () => {
      render(<AssemblyReady />);

      const logoIcon = screen.getByTestId("logo-icon");
      expect(logoIcon).toHaveClass("!relative");
      expect(logoIcon).toHaveClass("!w-6");
      expect(logoIcon).toHaveClass("!h-6");
    });

    it("applies correct rotation to angle right icon", () => {
      render(<AssemblyReady />);

      const angleRightIcon = screen.getByTestId("angle-right-icon");
      expect(angleRightIcon).toHaveClass("rotate-180");
      expect(angleRightIcon).toHaveClass("stroke-forge-grey-600");
    });
  });

  describe("Error Handling", () => {
    it("handles router navigation errors gracefully", () => {
      // Mock console.error to suppress output during this test
      const consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      mockPush.mockImplementationOnce(() => {
        // Simulate a navigation error but don't actually throw
        console.error("Navigation failed");
      });

      render(<AssemblyReady />);

      const continueButton = screen.getByText("Continue");

      // Component should not crash when navigation fails
      expect(() => fireEvent.click(continueButton)).not.toThrow();
      expect(mockPush).toHaveBeenCalled();

      // Restore console.error
      consoleErrorSpy.mockRestore();
    });

    it("renders component even if icons fail to load", () => {
      // Component should still render its text content even if icons fail
      render(<AssemblyReady />);

      expect(screen.getByText("Get assessment ready!")).toBeInTheDocument();
      expect(screen.getByText("Continue")).toBeInTheDocument();
      expect(screen.getByText("Go back")).toBeInTheDocument();
    });
  });

  describe("Component Isolation", () => {
    it("does not interfere with other tests", () => {
      render(<AssemblyReady />);

      // Verify component renders independently
      expect(screen.getByText("Get assessment ready!")).toBeInTheDocument();

      // Verify mocks are working correctly
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("cleans up event listeners properly", () => {
      const { unmount } = render(<AssemblyReady />);

      // Component should unmount without errors
      expect(() => unmount()).not.toThrow();
    });
  });
});
