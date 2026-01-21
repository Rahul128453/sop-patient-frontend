import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

import ChooseTreatmentPlan from "../ChoosePlan";

// Mock the icons
jest.mock("@/icons", () => ({
  Account: ({
    className,
    ...props
  }: {
    className?: string;
    [key: string]: unknown;
  }) => (
    <div data-testid="account-icon" className={className} {...props}>
      Account
    </div>
  ),
  Logo: ({
    className,
    ...props
  }: {
    className?: string;
    [key: string]: unknown;
  }) => (
    <div data-testid="logo-icon" className={className} {...props}>
      Logo
    </div>
  ),
  SimpleLogo: ({
    className,
    ...props
  }: {
    className?: string;
    [key: string]: unknown;
  }) => (
    <div data-testid="simple-logo-icon" className={className} {...props}>
      SimpleLogo
    </div>
  ),
}));

// Mock the shared components
jest.mock("@/components/shared/Button", () => {
  interface MockButtonProps {
    children: React.ReactNode;
    className?: string;
    variant?: string;
    size?: string;
    hoverClass?: string;
    onClick?: () => void;
    [key: string]: unknown;
  }

  return function MockButton({
    children,
    className,
    variant,
    size,
    hoverClass,
    onClick,
    ...props
  }: MockButtonProps) {
    return (
      <button
        data-testid="mock-button"
        className={`${className} ${hoverClass || ""}`}
        data-variant={variant}
        data-size={size}
        onClick={onClick}
        {...props}
      >
        {children}
      </button>
    );
  };
});

jest.mock("@/components/shared/AnnouncementBar/AnnouncementBar", () => {
  return function MockAnnouncementBar() {
    return <div data-testid="announcement-bar">Announcement Bar</div>;
  };
});

jest.mock("@/components/shared/Stepper", () => {
  interface MockHeaderStepperProps {
    activeStep: number;
    steps: { id: number; name: string; progress: number }[];
    sections: unknown[];
    currentQuestionIndex: number;
    showQuestion: boolean;
    isSecondLastQuestionInLastSection: boolean;
    isPreviewLastQuestion: boolean;
  }

  return {
    HeaderStepper: function MockHeaderStepper({
      activeStep,
      steps,
      currentQuestionIndex,
      showQuestion,
    }: MockHeaderStepperProps) {
      return (
        <div
          data-testid="header-stepper"
          data-active-step={activeStep}
          data-current-question={currentQuestionIndex}
          data-show-question={showQuestion}
        >
          {steps.map((step) => (
            <div key={step.id} data-testid={`step-${step.id}`}>
              {step.name} - {step.progress}%
            </div>
          ))}
        </div>
      );
    },
  };
});

jest.mock("@/components/featured/treatments/choosePlanOption", () => {
  interface MockChoosePlanOptionProps {
    ChooseOptions: {
      title: string;
      price: string;
      discountedPrice: string;
    }[];
  }

  return function MockChoosePlanOption({
    ChooseOptions,
  }: MockChoosePlanOptionProps) {
    return (
      <div data-testid="choose-plan-option">
        {ChooseOptions.map((option, index) => (
          <div key={index} data-testid={`plan-option-${index}`}>
            <span data-testid={`plan-title-${index}`}>{option.title}</span>
            <span data-testid={`plan-price-${index}`}>{option.price}</span>
            <span data-testid={`plan-discounted-price-${index}`}>
              {option.discountedPrice}
            </span>
          </div>
        ))}
      </div>
    );
  };
});

// Mock the types
jest.mock("@/types/type", () => ({
  Sections: {},
}));

describe("ChooseTreatmentPlan Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Component Rendering", () => {
    it("should render without crashing", () => {
      render(<ChooseTreatmentPlan />);
      expect(screen.getByText("Choose frequency")).toBeInTheDocument();
    });

    it("should render the header with logos and account section", () => {
      render(<ChooseTreatmentPlan />);

      // Check for logo components
      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("simple-logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();

      // Check for Log in text
      expect(screen.getByText("Log in")).toBeInTheDocument();
    });

    it("should render the header stepper with correct props", () => {
      render(<ChooseTreatmentPlan />);

      const stepper = screen.getByTestId("header-stepper");
      expect(stepper).toBeInTheDocument();
      expect(stepper).toHaveAttribute("data-active-step", "0");
      expect(stepper).toHaveAttribute("data-current-question", "1");
      expect(stepper).toHaveAttribute("data-show-question", "true");

      // Check that stepper steps are rendered
      expect(screen.getByTestId("step-1")).toHaveTextContent(
        "Getting started - 100%"
      );
      expect(screen.getByTestId("step-2")).toHaveTextContent(
        "Consultation - 100%"
      );
      expect(screen.getByTestId("step-3")).toHaveTextContent("Treatment - 0%");
    });

    it("should render the announcement bar", () => {
      render(<ChooseTreatmentPlan />);
      expect(screen.getByTestId("announcement-bar")).toBeInTheDocument();
    });

    it("should render the main title", () => {
      render(<ChooseTreatmentPlan />);
      expect(screen.getByText("Choose frequency")).toBeInTheDocument();
    });

    it("should render the preferred treatment section", () => {
      render(<ChooseTreatmentPlan />);

      expect(screen.getByText("Preferred treatment")).toBeInTheDocument();
      expect(screen.getByText("Mounjaro 0.5mg")).toBeInTheDocument();
      expect(screen.getByText("Change")).toBeInTheDocument();
    });

    it("should render the Kana payment info", () => {
      render(<ChooseTreatmentPlan />);
      expect(
        screen.getByText("Buy now pay later available with Kana.")
      ).toBeInTheDocument();
    });

    it("should render the ChoosePlanOption component with correct props", () => {
      render(<ChooseTreatmentPlan />);

      const choosePlanOption = screen.getByTestId("choose-plan-option");
      expect(choosePlanOption).toBeInTheDocument();

      // Check that plan options are passed correctly
      expect(screen.getByTestId("plan-option-0")).toBeInTheDocument();
      expect(screen.getByTestId("plan-option-1")).toBeInTheDocument();

      expect(screen.getByTestId("plan-title-0")).toHaveTextContent("Subscribe");
      expect(screen.getByTestId("plan-title-1")).toHaveTextContent("One-time");

      expect(screen.getByTestId("plan-price-0")).toHaveTextContent("£139");
      expect(screen.getByTestId("plan-price-1")).toHaveTextContent("£139");

      expect(screen.getByTestId("plan-discounted-price-0")).toHaveTextContent(
        "£199"
      );
      expect(screen.getByTestId("plan-discounted-price-1")).toHaveTextContent(
        "£199"
      );
    });

    it("should render the continue button with correct styling", () => {
      render(<ChooseTreatmentPlan />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).toBeInTheDocument();
      expect(continueButton).toHaveAttribute("data-variant", "primary");
      expect(continueButton).toHaveAttribute("data-size", "large");
      expect(continueButton).toHaveClass("w-full");
      expect(continueButton).toHaveClass("!rounded-full");
      expect(continueButton).toHaveClass("bg-primary-red-600");
      expect(continueButton).toHaveClass("text-pure-white");
    });
  });

  describe("Interactive Elements", () => {
    it("should handle change button click", () => {
      render(<ChooseTreatmentPlan />);

      const changeButton = screen.getByText("Change");
      expect(changeButton).toBeInTheDocument();

      // Test that button can be clicked without errors
      fireEvent.click(changeButton);
      expect(changeButton).toBeInTheDocument();
    });

    it("should handle continue button click", () => {
      render(<ChooseTreatmentPlan />);

      const continueButton = screen.getByText("Continue");
      expect(continueButton).toBeInTheDocument();

      // Test that button can be clicked without errors
      fireEvent.click(continueButton);
      expect(continueButton).toBeInTheDocument();
    });

    it("should handle account section click", () => {
      render(<ChooseTreatmentPlan />);

      const accountSection = screen.getByLabelText("Log in");
      expect(accountSection).toBeInTheDocument();

      // Test that account section can be clicked without errors
      fireEvent.click(accountSection);
      expect(accountSection).toBeInTheDocument();
    });
  });

  describe("Component Structure and Styling", () => {
    it("should apply correct CSS classes to main container", () => {
      render(<ChooseTreatmentPlan />);

      const mainContainer = screen
        .getByText("Choose frequency")
        .closest("main");
      expect(mainContainer).toHaveClass(
        "w-full",
        "overflow-auto",
        "no-scrollbar",
        "h-full"
      );
    });

    it("should apply responsive classes correctly", () => {
      render(<ChooseTreatmentPlan />);

      // Check responsive classes on title
      const title = screen.getByText("Choose frequency");
      expect(title).toHaveClass("md:text-font-size-5xl", "text-font-size-3xl");

      // Check responsive classes on logo container
      const logoContainer = screen.getByTestId("logo-icon").parentElement;
      expect(logoContainer).toHaveClass("md:hidden");

      const simpleLogoContainer = screen.getByTestId("simple-logo-icon");
      expect(simpleLogoContainer).toHaveClass("hidden", "md:block");
    });

    it("should have proper layout structure", () => {
      render(<ChooseTreatmentPlan />);

      // Check header structure - find the element with border-b class
      const headerContainer = screen.getByTestId("account-icon").closest("div")
        ?.parentElement?.parentElement?.parentElement;
      expect(headerContainer).toHaveClass(
        "border-b",
        "border-b-[rgba(0,0,0,0.08)]"
      );

      // Check main content structure
      const mainContent = screen
        .getByText("Choose frequency")
        .closest("div")?.parentElement;
      expect(mainContent).toHaveClass("max-w-[680px]", "m-auto");
    });
  });

  describe("Data and Props", () => {
    it("should have correct progress bar items data", () => {
      render(<ChooseTreatmentPlan />);

      // Check progress items are rendered with correct data
      const step1 = screen.getByTestId("step-1");
      const step2 = screen.getByTestId("step-2");
      const step3 = screen.getByTestId("step-3");

      expect(step1).toHaveTextContent("Getting started - 100%");
      expect(step2).toHaveTextContent("Consultation - 100%");
      expect(step3).toHaveTextContent("Treatment - 0%");
    });

    it("should pass correct choose options to ChoosePlanOption component", () => {
      render(<ChooseTreatmentPlan />);

      // Verify that both Subscribe and One-time options are rendered
      expect(screen.getByTestId("plan-title-0")).toHaveTextContent("Subscribe");
      expect(screen.getByTestId("plan-title-1")).toHaveTextContent("One-time");

      // Verify pricing
      expect(screen.getByTestId("plan-price-0")).toHaveTextContent("£139");
      expect(screen.getByTestId("plan-price-1")).toHaveTextContent("£139");

      expect(screen.getByTestId("plan-discounted-price-0")).toHaveTextContent(
        "£199"
      );
      expect(screen.getByTestId("plan-discounted-price-1")).toHaveTextContent(
        "£199"
      );
    });
  });

  describe("Accessibility", () => {
    it("should have proper ARIA labels", () => {
      render(<ChooseTreatmentPlan />);

      const loginButton = screen.getByLabelText("Log in");
      expect(loginButton).toBeInTheDocument();
    });

    it("should have proper semantic structure", () => {
      render(<ChooseTreatmentPlan />);

      // Check for main landmark
      const main = screen.getByRole("main", { hidden: true });
      expect(main).toBeInTheDocument();

      // Check for button elements
      const buttons = screen.getAllByRole("button");
      expect(buttons.length).toBeGreaterThan(0);
    });

    it("should handle SVG elements properly", () => {
      render(<ChooseTreatmentPlan />);

      // Check that SVG element exists in the Kana payment section
      const kanaText = screen.getByText(
        "Buy now pay later available with Kana."
      );
      const svgElement = kanaText.previousElementSibling;
      expect(svgElement).toBeInTheDocument();
      expect(svgElement?.tagName).toBe("svg");
    });
  });

  describe("Edge Cases", () => {
    it("should render correctly even with complex nested structure", () => {
      render(<ChooseTreatmentPlan />);

      // Test that all major sections are still present
      expect(screen.getByText("Choose frequency")).toBeInTheDocument();
      expect(screen.getByTestId("choose-plan-option")).toBeInTheDocument();
      expect(screen.getByText("Continue")).toBeInTheDocument();
      expect(screen.getByTestId("header-stepper")).toBeInTheDocument();
    });

    it("should maintain component state properly", () => {
      const { rerender } = render(<ChooseTreatmentPlan />);

      // Rerender the component
      rerender(<ChooseTreatmentPlan />);

      // Check that component still renders correctly
      expect(screen.getByText("Choose frequency")).toBeInTheDocument();
      expect(screen.getByTestId("choose-plan-option")).toBeInTheDocument();
    });
  });
});
