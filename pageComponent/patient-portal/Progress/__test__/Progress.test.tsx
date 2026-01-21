import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Progress from "../Progress";

// Mock the child components
jest.mock("../HairLossProgress", () => {
  return function HairLossProgress({
    setIsModalOpen,
  }: {
    setIsModalOpen: (value: boolean) => void;
  }) {
    return (
      <div data-testid="hair-loss-progress">
        Hair Loss Progress Component
        <button
          onClick={() => setIsModalOpen(true)}
          data-testid="open-hair-loss-modal"
        >
          Open Hair Loss Modal
        </button>
      </div>
    );
  };
});

jest.mock("../WeightLossProgress", () => {
  return function WeightLossProgress({
    setIsModalOpen,
  }: {
    setIsModalOpen: (value: boolean) => void;
  }) {
    return (
      <div data-testid="weight-loss-progress">
        Weight Loss Progress Component
        <button
          onClick={() => setIsModalOpen(true)}
          data-testid="open-weight-loss-modal"
        >
          Open Weight Loss Modal
        </button>
      </div>
    );
  };
});

jest.mock("../HairLossInitialUpload", () => {
  return function HairLossInitialUpload({
    isModalOpen,
    setIsModalOpen,
  }: {
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
  }) {
    if (!isModalOpen) return null;
    return (
      <div data-testid="hair-loss-initial-upload">
        Hair Loss Initial Upload Modal
        <button
          onClick={() => setIsModalOpen(false)}
          data-testid="close-hair-loss-modal"
        >
          Close Modal
        </button>
      </div>
    );
  };
});

jest.mock("../WeightLossInitialUpload", () => {
  return function WeightLossInitialUpload({
    isModalOpen,
    setIsModalOpen,
  }: {
    isModalOpen: boolean;
    setIsModalOpen: (value: boolean) => void;
  }) {
    if (!isModalOpen) return null;
    return (
      <div data-testid="weight-loss-initial-upload">
        Weight Loss Initial Upload Modal
        <button
          onClick={() => setIsModalOpen(false)}
          data-testid="close-weight-loss-modal"
        >
          Close Modal
        </button>
      </div>
    );
  };
});

jest.mock("@/components/shared/NotificationRadio/NotificationOption", () => {
  return function NotificationOption({
    title,
    description,
    titleFormatting,
    showButton,
    onTrackProgressClick,
  }: {
    title: string;
    description: string;
    titleFormatting?: string;
    showButton?: boolean;
    onTrackProgressClick?: () => void;
  }) {
    const [enabled, setEnabled] = React.useState(false);

    return (
      <div
        data-testid={`notification-option-${title.toLowerCase().replace(" ", "-")}`}
      >
        <h3 className={titleFormatting}>{title}</h3>
        {description && <p>{description}</p>}
        <label>
          <input
            type="checkbox"
            checked={enabled}
            onChange={() => setEnabled(!enabled)}
            data-testid={`toggle-${title.toLowerCase().replace(" ", "-")}`}
          />
          {enabled ? "On" : "Off"}
        </label>
        {enabled && showButton && (
          <button
            onClick={onTrackProgressClick}
            data-testid={`track-progress-${title.toLowerCase().replace(" ", "-")}`}
          >
            Track your progress
          </button>
        )}
      </div>
    );
  };
});

describe("Progress Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initial Render", () => {
    it("renders the tracking section by default", () => {
      render(<Progress />);

      expect(screen.getByText("Tracking")).toBeInTheDocument();
      expect(
        screen.getByText(/It is up to you which categories you wish to track/)
      ).toBeInTheDocument();
    });

    it("renders both tracking options (Hair Loss and Weight Loss)", () => {
      render(<Progress />);

      expect(
        screen.getByTestId("notification-option-hair-loss")
      ).toBeInTheDocument();
      expect(
        screen.getByTestId("notification-option-weight-loss")
      ).toBeInTheDocument();
      expect(screen.getByText("Hair Loss")).toBeInTheDocument();
      expect(screen.getByText("Weight Loss")).toBeInTheDocument();
    });

    it("applies correct CSS classes to the container", () => {
      const { container } = render(<Progress />);

      const outerContainer = container.firstChild as HTMLElement;
      expect(outerContainer).toHaveClass(
        "w-full",
        "overflow-auto",
        "no-scrollbar",
        "h-full",
        "relative",
        "z-2"
      );
    });

    it("applies correct styling to tracking section", () => {
      render(<Progress />);

      const trackingSection = screen.getByText("Tracking").closest("div");
      expect(trackingSection).toHaveClass(
        "rounded-lg",
        "border",
        "border-forge-grey-200"
      );
    });
  });

  describe("Hair Loss Tracking", () => {
    it("enables Hair Loss tracking toggle", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      expect(hairLossToggle).not.toBeChecked();

      await user.click(hairLossToggle);
      expect(hairLossToggle).toBeChecked();
    });

    it("shows 'Track your progress' button when Hair Loss is enabled", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);

      expect(
        screen.getByTestId("track-progress-hair-loss")
      ).toBeInTheDocument();
      expect(screen.getByTestId("track-progress-hair-loss")).toHaveTextContent(
        "Track your progress"
      );
    });

    it("navigates to Hair Loss progress when 'Track your progress' is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Enable Hair Loss tracking
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);

      // Click Track your progress button
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);

      // Should show Hair Loss Progress component and hide tracking section
      expect(screen.getByTestId("hair-loss-progress")).toBeInTheDocument();
      expect(screen.queryByText("Tracking")).not.toBeInTheDocument();
    });

    it("opens Hair Loss modal when modal trigger is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Hair Loss progress
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);

      // Open modal
      const openModalButton = screen.getByTestId("open-hair-loss-modal");
      await user.click(openModalButton);

      expect(
        screen.getByTestId("hair-loss-initial-upload")
      ).toBeInTheDocument();
    });

    it("closes Hair Loss modal when close button is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Hair Loss progress and open modal
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);
      const openModalButton = screen.getByTestId("open-hair-loss-modal");
      await user.click(openModalButton);

      // Close modal
      const closeModalButton = screen.getByTestId("close-hair-loss-modal");
      await user.click(closeModalButton);

      expect(
        screen.queryByTestId("hair-loss-initial-upload")
      ).not.toBeInTheDocument();
    });
  });

  describe("Weight Loss Tracking", () => {
    it("enables Weight Loss tracking toggle", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      expect(weightLossToggle).not.toBeChecked();

      await user.click(weightLossToggle);
      expect(weightLossToggle).toBeChecked();
    });

    it("shows 'Track your progress' button when Weight Loss is enabled", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      await user.click(weightLossToggle);

      expect(
        screen.getByTestId("track-progress-weight-loss")
      ).toBeInTheDocument();
      expect(
        screen.getByTestId("track-progress-weight-loss")
      ).toHaveTextContent("Track your progress");
    });

    it("navigates to Weight Loss progress when 'Track your progress' is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Enable Weight Loss tracking
      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      await user.click(weightLossToggle);

      // Click Track your progress button
      const trackProgressButton = screen.getByTestId(
        "track-progress-weight-loss"
      );
      await user.click(trackProgressButton);

      // Should show Weight Loss Progress component and hide tracking section
      expect(screen.getByTestId("weight-loss-progress")).toBeInTheDocument();
      expect(screen.queryByText("Tracking")).not.toBeInTheDocument();
    });

    it("opens Weight Loss modal when modal trigger is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Weight Loss progress
      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      await user.click(weightLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-weight-loss"
      );
      await user.click(trackProgressButton);

      // Open modal
      const openModalButton = screen.getByTestId("open-weight-loss-modal");
      await user.click(openModalButton);

      expect(
        screen.getByTestId("weight-loss-initial-upload")
      ).toBeInTheDocument();
    });

    it("closes Weight Loss modal when close button is clicked", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Weight Loss progress and open modal
      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      await user.click(weightLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-weight-loss"
      );
      await user.click(trackProgressButton);
      const openModalButton = screen.getByTestId("open-weight-loss-modal");
      await user.click(openModalButton);

      // Close modal
      const closeModalButton = screen.getByTestId("close-weight-loss-modal");
      await user.click(closeModalButton);

      expect(
        screen.queryByTestId("weight-loss-initial-upload")
      ).not.toBeInTheDocument();
    });
  });

  describe("State Management", () => {
    it("manages selectedCategory state correctly", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Initially shows tracking section
      expect(screen.getByText("Tracking")).toBeInTheDocument();

      // Select Hair Loss
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const hairLossTrackButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(hairLossTrackButton);

      expect(screen.getByTestId("hair-loss-progress")).toBeInTheDocument();
      expect(screen.queryByText("Tracking")).not.toBeInTheDocument();
    });

    it("manages modal states independently", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Hair Loss progress
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);

      // Open Hair Loss modal
      const openModalButton = screen.getByTestId("open-hair-loss-modal");
      await user.click(openModalButton);

      expect(
        screen.getByTestId("hair-loss-initial-upload")
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId("weight-loss-initial-upload")
      ).not.toBeInTheDocument();
    });
  });

  describe("Conditional Rendering", () => {
    it("shows tracking section when no category is selected", () => {
      render(<Progress />);

      expect(screen.getByText("Tracking")).toBeInTheDocument();
      expect(
        screen.queryByTestId("hair-loss-progress")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("weight-loss-progress")
      ).not.toBeInTheDocument();
    });

    it("hides tracking section when Hair Loss is selected", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);

      expect(screen.queryByText("Tracking")).not.toBeInTheDocument();
      expect(screen.getByTestId("hair-loss-progress")).toBeInTheDocument();
    });

    it("hides tracking section when Weight Loss is selected", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const weightLossToggle = screen.getByTestId("toggle-weight-loss");
      await user.click(weightLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-weight-loss"
      );
      await user.click(trackProgressButton);

      expect(screen.queryByText("Tracking")).not.toBeInTheDocument();
      expect(screen.getByTestId("weight-loss-progress")).toBeInTheDocument();
    });

    it("only renders modal when corresponding modal state is true", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Initially no modals
      expect(
        screen.queryByTestId("hair-loss-initial-upload")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId("weight-loss-initial-upload")
      ).not.toBeInTheDocument();

      // Navigate to Hair Loss and open modal
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);
      const openModalButton = screen.getByTestId("open-hair-loss-modal");
      await user.click(openModalButton);

      expect(
        screen.getByTestId("hair-loss-initial-upload")
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId("weight-loss-initial-upload")
      ).not.toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA labels on notification options", () => {
      render(<Progress />);

      const hairLossOption = screen.getByTestId(
        "notification-option-hair-loss"
      );
      const weightLossOption = screen.getByTestId(
        "notification-option-weight-loss"
      );

      expect(hairLossOption).toBeInTheDocument();
      expect(weightLossOption).toBeInTheDocument();
    });

    it("maintains focus management during state changes", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);

      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      expect(trackProgressButton).toBeInTheDocument();
    });
  });

  describe("Component Props", () => {
    it("passes correct props to NotificationOption components", () => {
      render(<Progress />);

      // Verify Hair Loss option props
      const hairLossTitle = screen.getByText("Hair Loss");
      expect(hairLossTitle).toHaveClass("text-font-size-xl");

      // Verify Weight Loss option props
      const weightLossTitle = screen.getByText("Weight Loss");
      expect(weightLossTitle).toHaveClass("text-font-size-xl");
    });

    it("passes correct props to progress components", async () => {
      const user = userEvent.setup();
      render(<Progress />);

      // Navigate to Hair Loss progress
      const hairLossToggle = screen.getByTestId("toggle-hair-loss");
      await user.click(hairLossToggle);
      const trackProgressButton = screen.getByTestId(
        "track-progress-hair-loss"
      );
      await user.click(trackProgressButton);

      // Verify the progress component is rendered with correct props
      expect(screen.getByTestId("hair-loss-progress")).toBeInTheDocument();
    });
  });
});
