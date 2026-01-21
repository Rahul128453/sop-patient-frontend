import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import ProgressHeader from "../ProgressHeader";

// Mock the Button component
jest.mock("@/components/shared/Button", () => {
  return jest.fn(
    ({
      children,
      onClick,
      size,
      variant,
      className,
      iconLeft,
      Icon,
      ...props
    }) => (
      <button
        onClick={onClick}
        className={className}
        data-testid="add-progress-button"
        data-size={size}
        data-variant={variant}
        data-icon-left={iconLeft}
        {...props}
      >
        {Icon}
        {children}
      </button>
    )
  );
});

// Mock the Add icon
jest.mock("@/icons", () => ({
  Add: jest.fn(({ className }) => (
    <span data-testid="add-icon" className={className}>
      Add Icon
    </span>
  )),
}));

describe("ProgressHeader Component", () => {
  const mockOnAddProgress = jest.fn();

  const defaultProps = {
    title: "Test Progress Title",
    onAddProgress: mockOnAddProgress,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders with required props", () => {
      render(<ProgressHeader {...defaultProps} />);

      expect(screen.getByText("Test Progress Title")).toBeInTheDocument();
      expect(screen.getByTestId("add-progress-button")).toBeInTheDocument();
      expect(screen.getByText("Add progress")).toBeInTheDocument();
      expect(screen.getByTestId("add-icon")).toBeInTheDocument();
    });

    it("renders title with correct styling", () => {
      render(<ProgressHeader {...defaultProps} />);

      const titleElement = screen.getByText("Test Progress Title");
      expect(titleElement).toHaveClass(
        "md:text-font-size-4xl",
        "text-font-size-xxl",
        "text-forge-dark-grey-900",
        "font-normal"
      );
    });

    it("renders add progress button with correct props", () => {
      render(<ProgressHeader {...defaultProps} />);

      const button = screen.getByTestId("add-progress-button");
      expect(button).toHaveAttribute("data-size", "small");
      expect(button).toHaveAttribute("data-variant", "secondaryInfo");
      expect(button).toHaveAttribute("data-icon-left", "true");
      expect(button).toHaveClass(
        "px-4",
        "py-2",
        "h-[40px]",
        "!rounded-full",
        "!text-font-size-sm-xs",
        "flex-shrink-0",
        "transition-opacity",
        "duration-300",
        "opacity-100",
        "border-0",
        "text-forge-dark-grey-600",
        "font-normal"
      );
    });

    it("renders Add icon with correct styling", () => {
      render(<ProgressHeader {...defaultProps} />);

      const addIcon = screen.getByTestId("add-icon");
      expect(addIcon).toHaveClass("stroke-forge-dark-grey-600");
    });
  });

  describe("Description handling", () => {
    it("does not render description section when description is not provided", () => {
      render(<ProgressHeader {...defaultProps} />);

      expect(screen.queryByText("Your progress")).not.toBeInTheDocument();
    });

    it("renders description section when description is provided", () => {
      const propsWithDescription = {
        ...defaultProps,
        description: "This is a test description for progress tracking.",
      };

      render(<ProgressHeader {...propsWithDescription} />);

      expect(screen.getByText("Your progress")).toBeInTheDocument();
      expect(
        screen.getByText("This is a test description for progress tracking.")
      ).toBeInTheDocument();
    });

    it("renders description with correct styling", () => {
      const propsWithDescription = {
        ...defaultProps,
        description: "Test description",
      };

      render(<ProgressHeader {...propsWithDescription} />);

      const progressLabel = screen.getByText("Your progress");
      expect(progressLabel).toHaveClass(
        "block",
        "text-forge-dark-grey-900",
        "md:text-font-size-xxl",
        "text-font-size-xl",
        "font-normal",
        "mb-2"
      );

      const descriptionText = screen.getByText("Test description");
      expect(descriptionText).toHaveClass(
        "md:text-font-size-base",
        "text-font-size-xs",
        "text-forge-dark-grey-600",
        "font-normal"
      );
    });

    it("renders empty description gracefully", () => {
      const propsWithEmptyDescription = {
        ...defaultProps,
        description: "",
      };

      render(<ProgressHeader {...propsWithEmptyDescription} />);

      expect(screen.queryByText("Your progress")).not.toBeInTheDocument();
    });
  });

  describe("Button functionality", () => {
    it("calls onAddProgress when add progress button is clicked", () => {
      render(<ProgressHeader {...defaultProps} />);

      const addButton = screen.getByTestId("add-progress-button");
      fireEvent.click(addButton);

      expect(mockOnAddProgress).toHaveBeenCalledTimes(1);
    });

    it("calls onAddProgress multiple times when button is clicked multiple times", () => {
      render(<ProgressHeader {...defaultProps} />);

      const addButton = screen.getByTestId("add-progress-button");
      fireEvent.click(addButton);
      fireEvent.click(addButton);
      fireEvent.click(addButton);

      expect(mockOnAddProgress).toHaveBeenCalledTimes(3);
    });
  });

  describe("Layout structure", () => {
    it("renders main container with correct layout classes", () => {
      const { container } = render(<ProgressHeader {...defaultProps} />);

      const mainDiv = container.firstChild;
      expect(mainDiv).toBeInTheDocument();
    });

    it("renders header section with correct flex layout", () => {
      render(<ProgressHeader {...defaultProps} />);

      const titleElement = screen.getByText("Test Progress Title");
      const headerContainer = titleElement.parentElement;

      expect(headerContainer).toHaveClass(
        "flex",
        "justify-between",
        "items-center",
        "md:mt-0",
        "mt-6",
        "md:mb-10",
        "mb-8"
      );
    });

    it("renders description container with correct classes when description exists", () => {
      const propsWithDescription = {
        ...defaultProps,
        description: "Test description",
      };

      render(<ProgressHeader {...propsWithDescription} />);

      const progressLabel = screen.getByText("Your progress");
      const descriptionContainer = progressLabel.parentElement;

      expect(descriptionContainer).toHaveClass("mb-5");
    });
  });

  describe("Accessibility", () => {
    it("renders button with proper role", () => {
      render(<ProgressHeader {...defaultProps} />);

      const button = screen.getByRole("button", { name: /add progress/i });
      expect(button).toBeInTheDocument();
    });

    it("renders title as heading", () => {
      render(<ProgressHeader {...defaultProps} />);

      const title = screen.getByRole("heading", { level: 4 });
      expect(title).toHaveTextContent("Test Progress Title");
    });

    it("renders progress label as heading when description exists", () => {
      const propsWithDescription = {
        ...defaultProps,
        description: "Test description",
      };

      render(<ProgressHeader {...propsWithDescription} />);

      const headings = screen.getAllByRole("heading", { level: 4 });
      expect(headings).toHaveLength(2);
      expect(headings[0]).toHaveTextContent("Test Progress Title");
      expect(headings[1]).toHaveTextContent("Your progress");
    });
  });

  describe("Edge cases", () => {
    it("handles long title text", () => {
      const longTitle =
        "This is a very long title that might wrap to multiple lines in the header section";
      const propsWithLongTitle = {
        ...defaultProps,
        title: longTitle,
      };

      render(<ProgressHeader {...propsWithLongTitle} />);

      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it("handles long description text", () => {
      const longDescription =
        "This is a very long description that spans multiple lines and contains detailed information about the progress tracking functionality and what users can expect.";
      const propsWithLongDescription = {
        ...defaultProps,
        description: longDescription,
      };

      render(<ProgressHeader {...propsWithLongDescription} />);

      expect(screen.getByText(longDescription)).toBeInTheDocument();
    });

    it("handles undefined description prop", () => {
      const propsWithUndefinedDescription = {
        ...defaultProps,
        description: undefined,
      };

      render(<ProgressHeader {...propsWithUndefinedDescription} />);

      expect(screen.queryByText("Your progress")).not.toBeInTheDocument();
    });
  });
});
