import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import WeightLossProgress from "../WeightLossProgress";

// Mock the child components
jest.mock("../ProgressHeader", () => {
  return function ProgressHeader({
    title,
    description,
    onAddProgress,
  }: {
    title: string;
    description?: string;
    onAddProgress: () => void;
  }) {
    return (
      <div data-testid="progress-header">
        <h4 data-testid="progress-title">{title}</h4>
        {description && (
          <div data-testid="progress-description-section">
            <h4>Your progress</h4>
            <p data-testid="progress-description">{description}</p>
          </div>
        )}
        <button onClick={onAddProgress} data-testid="add-progress-button">
          Add progress
        </button>
      </div>
    );
  };
});

jest.mock("@/components/shared/ProgressCard/ProgressCardWeightLoss", () => {
  return function ProgressCardWeightLoss({
    date,
    items,
    canAddPhoto,
    imageUrl,
    imageStyle,
  }: {
    date: string;
    items: number[];
    canAddPhoto: boolean;
    imageUrl?: string;
    imageStyle?: string;
  }) {
    return (
      <div
        data-testid="progress-card-weight-loss"
        data-date={date}
        data-can-add-photo={canAddPhoto}
        data-image-url={imageUrl}
        data-image-style={imageStyle}
        data-items-length={items.length}
      >
        <h4>{date}</h4>
        {canAddPhoto ? (
          <div data-testid="add-photo-section">Add Photo Section</div>
        ) : (
          <div data-testid="progress-items-section">
            {items.map((item, index) => (
              <div key={index} data-testid={`progress-item-${index}`}>
                Item {item}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };
});

describe("WeightLossProgress Component", () => {
  const mockSetIsModalOpen = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initial Render", () => {
    it("renders the component without errors", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("progress-header")).toBeInTheDocument();
    });

    it("renders the correct title", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("progress-title")).toHaveTextContent(
        "Weight Loss"
      );
    });

    it("renders the correct description", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("progress-description")).toHaveTextContent(
        /You can update your progress any time by clicking the.*Add progress.*button\./
      );
    });

    it("renders the Add progress button", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("add-progress-button")).toBeInTheDocument();
      expect(screen.getByTestId("add-progress-button")).toHaveTextContent(
        "Add progress"
      );
    });

    it("applies correct CSS classes to the main container", () => {
      const { container } = render(
        <WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />
      );

      const progressCardsContainer = container.querySelector(
        ".border.border-forge-dark-grey-200"
      );
      expect(progressCardsContainer).toHaveClass(
        "border",
        "border-forge-dark-grey-200",
        "md:p-6",
        "p-4",
        "rounded-xl",
        "bg-pure-white",
        "mb-10"
      );
    });
  });

  describe("Progress Data Rendering", () => {
    it("renders the correct number of progress cards", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const progressCards = screen.getAllByTestId("progress-card-weight-loss");
      expect(progressCards).toHaveLength(3);
    });

    it("renders progress cards with correct data", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const progressCards = screen.getAllByTestId("progress-card-weight-loss");

      // First card - empty date, can add photo
      expect(progressCards[0]).toHaveAttribute("data-date", "");
      expect(progressCards[0]).toHaveAttribute("data-can-add-photo", "true");
      expect(progressCards[0]).toHaveAttribute("data-items-length", "0");

      // Second card - empty date, has graph image
      expect(progressCards[1]).toHaveAttribute("data-date", "");
      expect(progressCards[1]).toHaveAttribute("data-can-add-photo", "false");
      expect(progressCards[1]).toHaveAttribute(
        "data-image-url",
        "/weightLossGraph.png"
      );
      expect(progressCards[1]).toHaveAttribute("data-image-style", "w-full");
      expect(progressCards[1]).toHaveAttribute("data-items-length", "1");

      // Third card - October 2024 date, has weight loss image
      expect(progressCards[2]).toHaveAttribute("data-date", "October, 2024");
      expect(progressCards[2]).toHaveAttribute("data-can-add-photo", "false");
      expect(progressCards[2]).toHaveAttribute(
        "data-image-url",
        "/weightLoss.png"
      );
      expect(progressCards[2]).toHaveAttribute("data-image-style", "");
      expect(progressCards[2]).toHaveAttribute("data-items-length", "1");
    });

    it("renders add photo section for cards that can add photos", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      // Only the first card should have the add photo section
      expect(screen.getByTestId("add-photo-section")).toBeInTheDocument();
    });

    it("renders progress items section for cards with items", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      // Should have 2 progress items sections (for cards with items)
      const progressItemsSections = screen.getAllByTestId(
        "progress-items-section"
      );
      expect(progressItemsSections).toHaveLength(2);
    });
  });

  describe("User Interactions", () => {
    it("calls setIsModalOpen when Add progress button is clicked", async () => {
      const user = userEvent.setup();
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const addProgressButton = screen.getByTestId("add-progress-button");
      await user.click(addProgressButton);

      expect(mockSetIsModalOpen).toHaveBeenCalledTimes(1);
      expect(mockSetIsModalOpen).toHaveBeenCalledWith(true);
    });

    it("maintains the modal state callback functionality", async () => {
      const user = userEvent.setup();
      const customMockSetIsModalOpen = jest.fn();

      render(<WeightLossProgress setIsModalOpen={customMockSetIsModalOpen} />);

      const addProgressButton = screen.getByTestId("add-progress-button");

      // Click multiple times to ensure the callback works consistently
      await user.click(addProgressButton);
      await user.click(addProgressButton);

      expect(customMockSetIsModalOpen).toHaveBeenCalledTimes(2);
      expect(customMockSetIsModalOpen).toHaveBeenNthCalledWith(1, true);
      expect(customMockSetIsModalOpen).toHaveBeenNthCalledWith(2, true);
    });
  });

  describe("Props Validation", () => {
    it("passes correct props to ProgressHeader", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("progress-title")).toHaveTextContent(
        "Weight Loss"
      );
      expect(screen.getByTestId("progress-description")).toHaveTextContent(
        /You can update your progress any time by clicking the.*Add progress.*button\./
      );
    });

    it("passes correct props to ProgressCardWeightLoss components", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const progressCards = screen.getAllByTestId("progress-card-weight-loss");

      // Verify props for first card
      expect(progressCards[0]).toHaveAttribute("data-date", "");
      expect(progressCards[0]).toHaveAttribute("data-can-add-photo", "true");

      // Verify props for second card
      expect(progressCards[1]).toHaveAttribute("data-date", "");
      expect(progressCards[1]).toHaveAttribute("data-can-add-photo", "false");
      expect(progressCards[1]).toHaveAttribute(
        "data-image-url",
        "/weightLossGraph.png"
      );

      // Verify props for third card
      expect(progressCards[2]).toHaveAttribute("data-date", "October, 2024");
      expect(progressCards[2]).toHaveAttribute("data-can-add-photo", "false");
      expect(progressCards[2]).toHaveAttribute(
        "data-image-url",
        "/weightLoss.png"
      );
    });
  });

  describe("Component Structure", () => {
    it("renders with correct DOM structure", () => {
      const { container } = render(
        <WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />
      );

      // Main container
      const mainDiv = container.firstChild as HTMLElement;
      expect(mainDiv.tagName).toBe("DIV");

      // Progress header should be first child
      expect(screen.getByTestId("progress-header")).toBeInTheDocument();

      // Progress cards container should be second child
      const progressCardsContainer = container.querySelector(
        ".border.border-forge-dark-grey-200"
      );
      expect(progressCardsContainer).toBeInTheDocument();
    });

    it("maintains proper nesting of progress cards", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const progressCards = screen.getAllByTestId("progress-card-weight-loss");

      // All progress cards should be present
      expect(progressCards).toHaveLength(3);

      // Each card should be properly rendered
      progressCards.forEach((card) => {
        expect(card).toBeInTheDocument();
        expect(card).toHaveAttribute(
          "data-testid",
          "progress-card-weight-loss"
        );
      });
    });
  });

  describe("Accessibility", () => {
    it("has proper semantic structure", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      // Title should be accessible
      const title = screen.getByTestId("progress-title");
      expect(title).toBeInTheDocument();

      // Button should be accessible
      const button = screen.getByTestId("add-progress-button");
      expect(button).toBeInTheDocument();
      expect(button.tagName).toBe("BUTTON");
    });

    it("provides meaningful content for screen readers", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      expect(screen.getByTestId("progress-title")).toHaveTextContent(
        "Weight Loss"
      );
      expect(screen.getByTestId("add-progress-button")).toHaveTextContent(
        "Add progress"
      );
    });
  });

  describe("Error Handling", () => {
    it("handles missing setIsModalOpen prop gracefully", () => {
      // This test verifies TypeScript would catch this, but we can test runtime behavior
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // @ts-expect-error - Intentionally testing missing required prop
      expect(() => render(<WeightLossProgress />)).not.toThrow();

      consoleSpy.mockRestore();
    });
  });

  describe("Conditional Rendering", () => {
    it("renders different content based on progressData configuration", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      // First card should show add photo section
      expect(screen.getByTestId("add-photo-section")).toBeInTheDocument();

      // Other cards should show progress items
      const progressItemsSections = screen.getAllByTestId(
        "progress-items-section"
      );
      expect(progressItemsSections).toHaveLength(2);
    });

    it("handles empty and populated progress items correctly", () => {
      render(<WeightLossProgress setIsModalOpen={mockSetIsModalOpen} />);

      const progressCards = screen.getAllByTestId("progress-card-weight-loss");

      // First card has empty items array
      expect(progressCards[0]).toHaveAttribute("data-items-length", "0");

      // Second and third cards have items
      expect(progressCards[1]).toHaveAttribute("data-items-length", "1");
      expect(progressCards[2]).toHaveAttribute("data-items-length", "1");
    });
  });
});
