import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import AssessmentCannotProceed from "../AssessmentCannotProceed";

// Mock the Button component
jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    disabled,
    isLoading,
    className,
    size,
    variant,
    type,
    name,
    ...props
  }: {
    children?: React.ReactNode;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    disabled?: boolean;
    isLoading?: boolean;
    className?: string;
    size?: string;
    variant?: string;
    type?: string;
    name?: string;
    [key: string]: unknown;
  }) {
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={className}
        data-testid="mock-button"
        data-size={size}
        data-variant={variant}
        data-type={type}
        data-name={name}
        data-loading={isLoading}
        {...props}
      >
        {isLoading ? "Loading..." : children}
      </button>
    );
  };
});

describe("AssessmentCannotProceed Component", () => {
  const defaultProps = {
    onGoBack: jest.fn(),
    submitLoading: false,
    disableAssessmentNext: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders the component with default props", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      // Check if main heading is rendered
      expect(
        screen.getByText("You can't proceed at this time")
      ).toBeInTheDocument();

      // Check if explanation paragraphs are rendered
      expect(
        screen.getByText(
          "Based on your response, we're unable to continue with this assessment."
        )
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          /For your safety and in line with Australian telehealth guidelines/
        )
      ).toBeInTheDocument();

      // Check if Go back button is rendered
      expect(screen.getByText("Go back")).toBeInTheDocument();
    });

    it("renders with proper component structure", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      // Check if the main container has correct classes
      const mainContainer = screen
        .getByText("You can't proceed at this time")
        .closest("div");
      expect(mainContainer).toHaveClass(
        "flex",
        "flex-col",
        "justify-center",
        "h-[70vh]"
      );
    });

    it("renders the heading with correct styling classes", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const heading = screen.getByText("You can't proceed at this time");
      expect(heading).toHaveClass(
        "md:text-font-size-4xl",
        "text-font-size-xl",
        "font-normal",
        "text-forge-dark-grey-900",
        "md:leading-[35px]",
        "leading-[25px]",
        "relative",
        "md:mb-8",
        "mb-6"
      );
    });

    it("renders explanation paragraphs with correct styling", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const paragraphs = screen.getAllByText(
        /Based on your response|For your safety/
      );

      paragraphs.forEach((paragraph) => {
        expect(paragraph).toHaveClass(
          "text-forge-dark-grey-900",
          "text-font-size-xxl",
          "font-normal",
          "leading-[30px]"
        );
      });

      // Check if first paragraph has mb-6 class
      const firstParagraph = screen.getByText(
        "Based on your response, we're unable to continue with this assessment."
      );
      expect(firstParagraph).toHaveClass("mb-6");
    });
  });

  describe("Button Configuration", () => {
    it("renders button with correct props when not loading and not disabled", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const button = screen.getByTestId("mock-button");
      expect(button).toHaveAttribute("data-size", "large");
      expect(button).toHaveAttribute("data-variant", "secondaryInfo");
      expect(button).toHaveAttribute("data-type", "button");
      expect(button).toHaveAttribute("data-name", "continue");
      expect(button).toHaveAttribute("data-loading", "false");
      expect(button).not.toBeDisabled();
    });

    it("renders button with correct className", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const button = screen.getByTestId("mock-button");
      expect(button).toHaveClass(
        "w-full",
        "!rounded-full",
        "text-shadow-md",
        "font-medium",
        "text-font-size-base",
        "px-10",
        "py-2",
        "ease-out",
        "duration-150",
        "md:h-14",
        "h-12",
        "mt-[72px]"
      );
    });

    it("disables button when submitLoading is true", () => {
      render(
        <AssessmentCannotProceed {...defaultProps} submitLoading={true} />
      );

      const button = screen.getByTestId("mock-button");
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("data-loading", "true");
      expect(screen.getByText("Loading...")).toBeInTheDocument();
    });

    it("disables button when disableAssessmentNext is true", () => {
      render(
        <AssessmentCannotProceed
          {...defaultProps}
          disableAssessmentNext={true}
        />
      );

      const button = screen.getByTestId("mock-button");
      expect(button).toBeDisabled();
    });

    it("disables button when both submitLoading and disableAssessmentNext are true", () => {
      render(
        <AssessmentCannotProceed
          {...defaultProps}
          submitLoading={true}
          disableAssessmentNext={true}
        />
      );

      const button = screen.getByTestId("mock-button");
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("data-loading", "true");
    });
  });

  describe("User Interactions", () => {
    it("calls onGoBack when button is clicked", () => {
      const mockOnGoBack = jest.fn();
      render(
        <AssessmentCannotProceed {...defaultProps} onGoBack={mockOnGoBack} />
      );

      const button = screen.getByTestId("mock-button");
      fireEvent.click(button);

      expect(mockOnGoBack).toHaveBeenCalledTimes(1);
    });

    it("does not call onGoBack when button is disabled due to submitLoading", () => {
      const mockOnGoBack = jest.fn();
      render(
        <AssessmentCannotProceed
          {...defaultProps}
          onGoBack={mockOnGoBack}
          submitLoading={true}
        />
      );

      const button = screen.getByTestId("mock-button");
      fireEvent.click(button);

      expect(mockOnGoBack).not.toHaveBeenCalled();
    });

    it("does not call onGoBack when button is disabled due to disableAssessmentNext", () => {
      const mockOnGoBack = jest.fn();
      render(
        <AssessmentCannotProceed
          {...defaultProps}
          onGoBack={mockOnGoBack}
          disableAssessmentNext={true}
        />
      );

      const button = screen.getByTestId("mock-button");
      fireEvent.click(button);

      expect(mockOnGoBack).not.toHaveBeenCalled();
    });

    it("handles multiple clicks correctly when enabled", () => {
      const mockOnGoBack = jest.fn();
      render(
        <AssessmentCannotProceed {...defaultProps} onGoBack={mockOnGoBack} />
      );

      const button = screen.getByTestId("mock-button");

      // Click multiple times
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      expect(mockOnGoBack).toHaveBeenCalledTimes(3);
    });
  });

  describe("Loading States", () => {
    it("shows loading state when submitLoading is true", () => {
      render(
        <AssessmentCannotProceed {...defaultProps} submitLoading={true} />
      );

      expect(screen.getByText("Loading...")).toBeInTheDocument();
      expect(screen.queryByText("Go back")).not.toBeInTheDocument();
    });

    it("shows normal state when submitLoading is false", () => {
      render(
        <AssessmentCannotProceed {...defaultProps} submitLoading={false} />
      );

      expect(screen.getByText("Go back")).toBeInTheDocument();
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has proper button accessibility", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const button = screen.getByRole("button");
      expect(button).toBeInTheDocument();
      expect(button).toHaveAccessibleName("Go back");
    });

    it("button is focusable when enabled", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const button = screen.getByRole("button");
      button.focus();
      expect(button).toHaveFocus();
    });

    it("has proper heading structure", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      const heading = screen.getByRole("heading", { level: 4 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent("You can't proceed at this time");
    });
  });

  describe("Edge Cases", () => {
    it("handles undefined onGoBack function gracefully", () => {
      expect(() => {
        render(
          <AssessmentCannotProceed
            onGoBack={undefined as unknown as () => void}
            submitLoading={false}
            disableAssessmentNext={false}
          />
        );
      }).not.toThrow();
    });

    it("handles null onGoBack function gracefully", () => {
      expect(() => {
        render(
          <AssessmentCannotProceed
            onGoBack={null as unknown as () => void}
            submitLoading={false}
            disableAssessmentNext={false}
          />
        );
      }).not.toThrow();
    });

    it("renders correctly with boolean prop edge cases", () => {
      // Test with proper boolean values
      render(
        <AssessmentCannotProceed
          {...defaultProps}
          submitLoading={true}
          disableAssessmentNext={false}
        />
      );

      // Component should still render without crashing
      expect(
        screen.getByText("You can't proceed at this time")
      ).toBeInTheDocument();
    });
  });

  describe("Content Verification", () => {
    it("displays the correct heading text", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      expect(
        screen.getByText("You can't proceed at this time")
      ).toBeInTheDocument();
    });

    it("displays the correct explanation text", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      expect(
        screen.getByText(
          "Based on your response, we're unable to continue with this assessment."
        )
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "For your safety and in line with Australian telehealth guidelines, a follow-up consultation with one of our doctors is required via a video or phone call."
        )
      ).toBeInTheDocument();
    });

    it("displays the correct button text", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      expect(screen.getByText("Go back")).toBeInTheDocument();
    });
  });

  describe("Component Structure", () => {
    it("has the correct button icon structure", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      // Check if the button contains the flex structure for icon and text
      const button = screen.getByTestId("mock-button");
      const buttonContent = button.querySelector(
        "div.flex.items-center.space-x-2"
      );
      expect(buttonContent).toBeInTheDocument();

      const span = buttonContent?.querySelector("span");
      expect(span).toBeInTheDocument();
      expect(span).toHaveTextContent("Go back");
    });

    it("maintains proper container hierarchy", () => {
      render(<AssessmentCannotProceed {...defaultProps} />);

      // Check the main container structure
      const heading = screen.getByText("You can't proceed at this time");
      const mainContainer = heading.closest("div");

      expect(mainContainer).toHaveClass(
        "flex",
        "flex-col",
        "justify-center",
        "h-[70vh]"
      );

      // Check the content container
      const contentContainer = screen
        .getByText(
          "Based on your response, we're unable to continue with this assessment."
        )
        .closest("div");
      expect(contentContainer).toBeInTheDocument();
    });
  });
});
