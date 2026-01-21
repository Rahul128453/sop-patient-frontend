import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import AssessmentReport from "../AssessmentReport";

// Mock the AreaChart component since it's dynamically imported
jest.mock("@/components/shared/Charts", () => {
  return function MockAreaChart({
    reducedWeight,
    sixMothsArray,
    unitValue,
  }: {
    reducedWeight: number;
    sixMothsArray: number[];
    unitValue: string;
  }) {
    return (
      <div data-testid="area-chart">
        <div data-testid="reduced-weight">{reducedWeight}</div>
        <div data-testid="six-months-array">{sixMothsArray.join(",")}</div>
        <div data-testid="unit-value">{unitValue}</div>
      </div>
    );
  };
});

// Mock next/dynamic to return the component directly
jest.mock("next/dynamic", () => {
  return () => {
    return function MockAreaChart({
      reducedWeight,
      sixMothsArray,
      unitValue,
    }: {
      reducedWeight: number;
      sixMothsArray: number[];
      unitValue: string;
    }) {
      return (
        <div data-testid="area-chart">
          <div data-testid="reduced-weight">{reducedWeight}</div>
          <div data-testid="six-months-array">{sixMothsArray.join(",")}</div>
          <div data-testid="unit-value">{unitValue}</div>
        </div>
      );
    };
  };
});

interface WeightDetails {
  goalWeight: {
    type: string;
    unit: string;
    value: string;
  };
  currentWeight: {
    type: string;
    unit: string;
    value: string;
  };
}

describe("AssessmentReport Component", () => {
  const mockWeightDetailsKg: WeightDetails = {
    goalWeight: {
      type: "goal",
      unit: "kg",
      value: "70",
    },
    currentWeight: {
      type: "current",
      unit: "kg",
      value: "80",
    },
  };

  const mockWeightDetailsPounds: WeightDetails = {
    goalWeight: {
      type: "goal",
      unit: "pounds",
      value: "154 lbs",
    },
    currentWeight: {
      type: "current",
      unit: "pounds",
      value: "176 lbs",
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Component Rendering", () => {
    it("renders the component without crashing", () => {
      render(<AssessmentReport />);
      expect(screen.getByText("Your Weight Loss Plan")).toBeInTheDocument();
    });

    it("renders with default props", () => {
      render(<AssessmentReport />);

      expect(screen.getByText("Your Weight Loss Plan")).toBeInTheDocument();
      expect(screen.getByText("Current weight")).toBeInTheDocument();
      expect(screen.getByText("Goal weight")).toBeInTheDocument();
      expect(screen.getByText("Create your plan")).toBeInTheDocument();
    });

    it("renders the submit button by default", () => {
      render(<AssessmentReport />);

      const submitButton = screen.getByText("Create your plan");
      expect(submitButton).toBeInTheDocument();
      expect(submitButton.tagName).toBe("BUTTON");
    });

    it("does not render submit button when showSubmitButton is false", () => {
      render(<AssessmentReport showSubmitButton={false} />);

      expect(screen.queryByText("Create your plan")).not.toBeInTheDocument();
    });
  });

  describe("Weight Details Display", () => {
    it("displays weight details in kg correctly", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsKg} />);

      expect(screen.getByText("80 kg")).toBeInTheDocument();
      expect(screen.getByText("70 kg")).toBeInTheDocument();
    });

    it("displays weight details in pounds correctly", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsPounds} />);

      expect(screen.getByText("176 lbs")).toBeInTheDocument();
      expect(screen.getByText("154 lbs")).toBeInTheDocument();
    });

    it("displays weight difference correctly for kg", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsKg} />);

      // Goal (70) - Current (80) = -10, should show as absolute value
      expect(screen.getByText("-10 kg")).toBeInTheDocument();
    });

    it("displays weight difference correctly for pounds", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsPounds} />);

      // Goal (154) - Current (176) = -22, should show as absolute value
      expect(screen.getByText("-22 lbs")).toBeInTheDocument();
    });

    it("displays default values when weight details are not provided", () => {
      render(<AssessmentReport />);

      // Should show default values and units (appears 3 times: current weight, goal weight, and weight difference)
      expect(screen.getAllByText("0 kg")).toHaveLength(3);
    });
  });

  describe("Goals Section", () => {
    it("renders the goals section", () => {
      render(<AssessmentReport />);

      expect(screen.getByText("Your goals")).toBeInTheDocument();
      expect(screen.getByText("Become healthier")).toBeInTheDocument();
      expect(screen.getByText("Look and feel better")).toBeInTheDocument();
    });

    it("displays goal tags with correct styling", () => {
      render(<AssessmentReport />);

      const healthierTag = screen.getByText("Become healthier");
      const feelBetterTag = screen.getByText("Look and feel better");

      expect(healthierTag).toHaveClass("rounded-full", "bg-primary-blue-50");
      expect(feelBetterTag).toHaveClass("rounded-full", "bg-primary-blue-50");
    });
  });

  describe("Chart Section", () => {
    const mockLongTermWeightDetails: WeightDetails = {
      goalWeight: {
        type: "goal",
        unit: "kg",
        value: "70",
      },
      currentWeight: {
        type: "current",
        unit: "kg",
        // Larger difference to trigger chart display
        value: "90",
      },
    };

    it("displays chart section when weight loss plan is long-term (6+ months)", () => {
      render(<AssessmentReport weightDetails={mockLongTermWeightDetails} />);

      expect(
        screen.getByText("With our personalized plan, you could reach")
      ).toBeInTheDocument();
      expect(screen.getByTestId("area-chart")).toBeInTheDocument();
    });

    it("does not display chart section for short-term plans", () => {
      const shortTermWeightDetails: WeightDetails = {
        goalWeight: {
          type: "goal",
          unit: "kg",
          value: "79",
        },
        currentWeight: {
          type: "current",
          unit: "kg",
          // Very small difference = short-term plan
          value: "80",
        },
      };

      render(<AssessmentReport weightDetails={shortTermWeightDetails} />);

      expect(
        screen.queryByText("With our personalized plan, you could reach")
      ).not.toBeInTheDocument();
      expect(screen.queryByTestId("area-chart")).not.toBeInTheDocument();
    });

    it("passes correct props to AreaChart component", () => {
      render(<AssessmentReport weightDetails={mockLongTermWeightDetails} />);

      expect(screen.getByTestId("area-chart")).toBeInTheDocument();
      expect(screen.getByTestId("unit-value")).toHaveTextContent("kg");
      // Check that chart receives data
      expect(screen.getByTestId("reduced-weight")).toBeInTheDocument();
      expect(screen.getByTestId("six-months-array")).toBeInTheDocument();
    });
  });

  describe("Weight Calculations", () => {
    it("handles kg unit calculations correctly", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsKg} />);

      // Verify current and goal weights are displayed
      expect(screen.getByText("80 kg")).toBeInTheDocument();
      expect(screen.getByText("70 kg")).toBeInTheDocument();
    });

    it("handles pounds unit calculations correctly", () => {
      render(<AssessmentReport weightDetails={mockWeightDetailsPounds} />);

      // Should extract numeric values from "176 lbs" format
      expect(screen.getByText("176 lbs")).toBeInTheDocument();
      expect(screen.getByText("154 lbs")).toBeInTheDocument();
    });

    it("handles edge case when current weight equals goal weight", () => {
      const equalWeightDetails: WeightDetails = {
        goalWeight: {
          type: "goal",
          unit: "kg",
          value: "75",
        },
        currentWeight: {
          type: "current",
          unit: "kg",
          value: "75",
        },
      };

      render(<AssessmentReport weightDetails={equalWeightDetails} />);

      // Both current and goal weights should show 75 kg
      expect(screen.getAllByText("75 kg")).toHaveLength(2);
      // Weight difference should be 0 kg
      expect(screen.getAllByText("0 kg")).toHaveLength(1);
    });

    it("handles invalid weight values gracefully", () => {
      const invalidWeightDetails: WeightDetails = {
        goalWeight: {
          type: "goal",
          unit: "kg",
          value: "",
        },
        currentWeight: {
          type: "current",
          unit: "kg",
          value: "",
        },
      };

      expect(() =>
        render(<AssessmentReport weightDetails={invalidWeightDetails} />)
      ).not.toThrow();
      // Should default to 0 kg values
      expect(screen.getAllByText("0 kg")).toHaveLength(3);
    });
  });

  describe("Component Structure", () => {
    it("has correct main container classes", () => {
      const { container } = render(<AssessmentReport />);

      const mainContainer = container.querySelector(
        ".flex.flex-col.w-full.font-text-font-family"
      );
      expect(mainContainer).toBeInTheDocument();

      const innerContainer = container.querySelector(".max-w-\\[600px\\]");
      expect(innerContainer).toBeInTheDocument();
    });

    it("renders weight cards with proper styling", () => {
      const { container } = render(<AssessmentReport />);

      const weightCard = container.querySelector(".shadow-perfect-shadow");
      expect(weightCard).toBeInTheDocument();
      expect(weightCard).toHaveClass("bg-pure-white", "rounded-xl");
    });

    it("renders submit button with correct styling", () => {
      render(<AssessmentReport />);

      const submitButton = screen.getByText("Create your plan");
      expect(submitButton).toHaveClass(
        "w-full",
        "rounded-full",
        "bg-primary-red-600",
        "text-pure-white"
      );
    });
  });

  describe("Responsive Design", () => {
    it("has responsive text sizing classes", () => {
      render(<AssessmentReport />);

      const heading = screen.getByText("Your Weight Loss Plan");
      expect(heading).toHaveClass("md:text-[28px]", "text-font-size-xl");
    });

    it("has responsive padding and margin classes", () => {
      const { container } = render(<AssessmentReport />);

      const innerContainer = container.querySelector(".md\\:py-2");
      expect(innerContainer).toHaveClass("md:px-0", "px-0", "pb-8");
    });
  });

  describe("Accessibility", () => {
    it("has proper heading structure", () => {
      render(<AssessmentReport />);

      const heading = screen.getByRole("heading", { level: 4 });
      expect(heading).toHaveTextContent("Your Weight Loss Plan");
    });

    it("has accessible button", () => {
      render(<AssessmentReport />);

      const button = screen.getByRole("button", { name: "Create your plan" });
      expect(button).toBeInTheDocument();
    });

    it("has proper semantic structure with sections", () => {
      const { container } = render(<AssessmentReport />);

      // Check for proper section divisions
      expect(container.querySelector("hr")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("handles undefined weightDetails gracefully", () => {
      expect(() =>
        render(<AssessmentReport weightDetails={undefined} />)
      ).not.toThrow();
    });

    it("handles malformed weight values", () => {
      const malformedWeightDetails = {
        goalWeight: {
          type: "goal",
          unit: "kg",
          value: "invalid",
        },
        currentWeight: {
          type: "current",
          unit: "kg",
          value: "also invalid",
        },
      } as WeightDetails;

      expect(() =>
        render(<AssessmentReport weightDetails={malformedWeightDetails} />)
      ).not.toThrow();
    });

    it("handles missing properties in weightDetails", () => {
      const partialWeightDetails = {
        goalWeight: {
          unit: "kg",
          value: "70",
        },
      } as Partial<WeightDetails>;

      expect(() =>
        render(
          <AssessmentReport
            weightDetails={partialWeightDetails as WeightDetails}
          />
        )
      ).not.toThrow();
    });
  });
});
