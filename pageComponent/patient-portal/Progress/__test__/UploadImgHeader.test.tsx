import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import UploadImgHeader from "../UploadImgHeader";

// Mock the icons
jest.mock("@/icons/simpleLogo", () => ({
  SimpleLogo: ({ className }: { className?: string }) => (
    <div data-testid="simple-logo" className={className}>
      SimpleLogo
    </div>
  ),
}));

jest.mock("@/icons/Logo", () => ({
  Logo: ({ className }: { className?: string }) => (
    <div data-testid="logo" className={className}>
      Logo
    </div>
  ),
}));

jest.mock("@/icons", () => ({
  ArrowRight: ({ className }: { className?: string }) => (
    <div data-testid="arrow-right" className={className}>
      ArrowRight
    </div>
  ),
  CircleCross: ({
    className,
    "aria-hidden": ariaHidden,
  }: {
    className?: string;
    "aria-hidden"?: boolean;
  }) => (
    <div
      data-testid="circle-cross"
      className={className}
      aria-hidden={ariaHidden}
    >
      CircleCross
    </div>
  ),
  Help: ({ "aria-hidden": ariaHidden }: { "aria-hidden"?: boolean }) => (
    <div data-testid="help" aria-hidden={ariaHidden}>
      Help
    </div>
  ),
}));

// Mock HeaderStepper
jest.mock("@/components/shared/Stepper", () => ({
  HeaderStepper: ({
    activeStep,
    _steps,
    _sections,
    _isSecondLastQuestionInLastSection,
    _currentQuestionIndex,
    _showQuestion,
    _isPreviewLastQuestion,
  }: {
    activeStep: number;
    _steps: { id: number; name: string; progress: number }[];
    _sections: {
      id: string;
      title: string;
      assessment_questions: {
        id: string;
        question: string;
        question_type: string;
      }[];
    }[];
    _isSecondLastQuestionInLastSection: boolean;
    _currentQuestionIndex: number;
    _showQuestion: boolean;
    _isPreviewLastQuestion: boolean;
  }) => (
    <div data-testid="header-stepper">HeaderStepper - Active: {activeStep}</div>
  ),
}));

// Mock window.location.href assignment
const mockLocationAssign = jest.fn();
Object.defineProperty(window, "location", {
  value: {
    href: "",
    assign: mockLocationAssign,
  },
  writable: true,
});

describe("UploadImgHeader", () => {
  beforeEach(() => {
    mockLocationAssign.mockClear();
    // Reset window.location.href
    window.location.href = "";
  });

  const mockSteps = [
    { id: 1, name: "Step 1", progress: 50 },
    { id: 2, name: "Step 2", progress: 75 },
  ];

  const mockSections = [
    {
      id: "section1",
      title: "Section 1",
      assessment_questions: [
        {
          id: "q1",
          question: "Question 1",
          question_type: "text",
        },
      ],
    },
  ];

  it("renders with default props", () => {
    render(<UploadImgHeader />);

    // Should show stepper by default
    expect(screen.getByTestId("header-stepper")).toBeInTheDocument();
    expect(screen.getByTestId("simple-logo")).toBeInTheDocument();
    expect(screen.getByTestId("arrow-right")).toBeInTheDocument();
    expect(screen.getByTestId("help")).toBeInTheDocument();

    // Should not show the main logo when stepper is shown
    expect(screen.queryByTestId("logo")).not.toBeInTheDocument();
    expect(screen.queryByTestId("circle-cross")).not.toBeInTheDocument();
  });

  it("renders correctly when showStepper is true", () => {
    render(
      <UploadImgHeader
        showStepper={true}
        steps={mockSteps}
        sections={mockSections}
        activeStep={1}
      />
    );

    // Should show stepper elements
    expect(screen.getByTestId("header-stepper")).toBeInTheDocument();
    expect(screen.getByTestId("simple-logo")).toBeInTheDocument();
    expect(screen.getByTestId("arrow-right")).toBeInTheDocument();
    expect(screen.getByTestId("help")).toBeInTheDocument();
    // Icon and text span both have "Help" text
    expect(screen.getAllByText("Help")).toHaveLength(2);

    // Should not show non-stepper elements
    expect(screen.queryByTestId("logo")).not.toBeInTheDocument();
    expect(screen.queryByTestId("circle-cross")).not.toBeInTheDocument();
  });

  it("renders correctly when showStepper is false", () => {
    render(<UploadImgHeader showStepper={false} />);

    // Should show non-stepper elements
    expect(screen.getByTestId("logo")).toBeInTheDocument();
    expect(screen.getByTestId("circle-cross")).toBeInTheDocument();

    // Should not show stepper elements
    expect(screen.queryByTestId("header-stepper")).not.toBeInTheDocument();
    expect(screen.queryByTestId("simple-logo")).not.toBeInTheDocument();
    expect(screen.queryByTestId("arrow-right")).not.toBeInTheDocument();
    expect(screen.queryByTestId("help")).not.toBeInTheDocument();
  });

  it("handles back button click correctly", () => {
    render(<UploadImgHeader showStepper={true} />);

    const backButton = screen.getByRole("button");
    fireEvent.click(backButton);

    expect(window.location.href).toBe("/progress");
  });

  it("passes correct props to HeaderStepper", () => {
    render(
      <UploadImgHeader
        showStepper={true}
        steps={mockSteps}
        sections={mockSections}
        activeStep={1}
      />
    );

    const headerStepper = screen.getByTestId("header-stepper");
    expect(headerStepper).toBeInTheDocument();
    expect(headerStepper).toHaveTextContent("HeaderStepper - Active: 1");
  });

  it("applies correct CSS classes", () => {
    render(<UploadImgHeader showStepper={true} />);

    const backButton = screen.getByRole("button");
    expect(backButton).toHaveClass("text-forge-dark-grey-600", "p-3");

    const arrowRight = screen.getByTestId("arrow-right");
    expect(arrowRight).toHaveClass(
      "rotate-180",
      "stroke-forge-dark-grey-700",
      "mr-3"
    );
  });

  it("renders help button with correct attributes when showStepper is true", () => {
    render(<UploadImgHeader showStepper={true} />);

    const helpContainer = screen.getByLabelText("Help");
    expect(helpContainer).toBeInTheDocument();
    expect(helpContainer).toHaveClass(
      "inline-flex",
      "items-center",
      "cursor-pointer",
      "bg-forge-dark-grey-50",
      "py-1",
      "px-3",
      "gap-1",
      "duration-150",
      "ease-out",
      "hover:bg-forge-dark-grey-100",
      "focus:bg-forge-dark-grey-50",
      "rounded-full"
    );

    const helpIcon = screen.getByTestId("help");
    expect(helpIcon).toHaveAttribute("aria-hidden", "true");
  });

  it("renders close button with correct attributes when showStepper is false", () => {
    render(<UploadImgHeader showStepper={false} />);

    const closeContainer = screen.getByLabelText("Close");
    expect(closeContainer).toBeInTheDocument();
    expect(closeContainer).toHaveClass(
      "inline-flex",
      "items-center",
      "cursor-pointer"
    );

    const closeIcon = screen.getByTestId("circle-cross");
    expect(closeIcon).toHaveClass("w-6", "h-6", "stroke-forge-grey-900");
    expect(closeIcon).toHaveAttribute("aria-hidden", "true");
  });

  it("renders with empty steps and sections arrays", () => {
    render(
      <UploadImgHeader
        showStepper={true}
        steps={[]}
        sections={[]}
        activeStep={0}
      />
    );

    expect(screen.getByTestId("header-stepper")).toBeInTheDocument();
    expect(screen.getByTestId("simple-logo")).toBeInTheDocument();
  });

  it("renders SimpleLogo with correct width class", () => {
    render(<UploadImgHeader showStepper={true} />);

    const simpleLogo = screen.getByTestId("simple-logo");
    expect(simpleLogo).toHaveClass("w-[130px]");
  });

  it("renders main Logo with correct width classes when showStepper is false", () => {
    render(<UploadImgHeader showStepper={false} />);

    const logo = screen.getByTestId("logo");
    expect(logo).toHaveClass("md:w-[130px]", "w-fit", "cursor-pointer");
  });
});
