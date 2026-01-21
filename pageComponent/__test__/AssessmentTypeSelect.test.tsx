import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import "@testing-library/jest-dom";

import AssessmentTypeSelect from "../AssessmentTypeSelect";

// Mock Next.js navigation
const mockPush = jest.fn();
const mockParams = { id: "test-assessment-id" };

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useParams: () => mockParams,
}));

// Define types for mock props
interface MockIconProps {
  className?: string;
  "aria-hidden"?: boolean;
  [key: string]: unknown;
}

// Mock all the imported icons
jest.mock("@/icons", () => ({
  Account: function MockAccount(props: MockIconProps) {
    return <svg data-testid="account-icon" aria-label="Account" {...props} />;
  },
  Logo: function MockLogo(props: MockIconProps) {
    return <svg data-testid="logo-icon" aria-label="Logo" {...props} />;
  },
  SimpleLogo: function MockSimpleLogo(props: MockIconProps) {
    return (
      <svg data-testid="simple-logo-icon" aria-label="Simple Logo" {...props} />
    );
  },
}));

// Mock the SkeletonAssessmentTypeLoader component
jest.mock("@/components/shared/Loader/SkeletonContentLoader", () => ({
  SkeletonAssessmentTypeLoader: function MockSkeletonLoader() {
    return <div data-testid="skeleton-loader">Loading...</div>;
  },
}));

// Mock Image loading to prevent warnings
Object.defineProperty(global.Image.prototype, "onload", {
  get() {
    return this._onload;
  },
  set(onload) {
    this._onload = onload;
    if (onload && typeof onload === "function") {
      setTimeout(() => onload(), 50);
    }
  },
});

describe("AssessmentTypeSelect Component", () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up after each test to prevent warnings
    cleanup();
  });

  describe("Component Rendering", () => {
    it("renders the component without crashing", async () => {
      render(<AssessmentTypeSelect />);

      // Wait for loading to complete
      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      expect(screen.getByText("Select an assessment type")).toBeInTheDocument();
    });

    it("displays the header with logo and account icon", async () => {
      render(<AssessmentTypeSelect />);

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();
    });
  });

  describe("Loading State", () => {
    it("shows skeleton loader initially", () => {
      render(<AssessmentTypeSelect />);

      expect(screen.getByTestId("skeleton-loader")).toBeInTheDocument();
      expect(
        screen.queryByText("Select an assessment type")
      ).not.toBeInTheDocument();
    });

    it("hides skeleton loader after loading completes", async () => {
      render(<AssessmentTypeSelect />);

      expect(screen.getByTestId("skeleton-loader")).toBeInTheDocument();

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      expect(screen.getByText("Select an assessment type")).toBeInTheDocument();
    });
  });

  describe("Assessment Type Cards", () => {
    beforeEach(async () => {
      render(<AssessmentTypeSelect />);

      // Wait for loading to complete
      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });

    it("displays both assessment type cards", () => {
      expect(screen.getByText("Online assessment")).toBeInTheDocument();
      expect(screen.getByText("Video consultation")).toBeInTheDocument();
    });

    it("displays descriptions for assessment cards", () => {
      expect(screen.getByText("Something goes here")).toBeInTheDocument();
      // Use partial text match to avoid apostrophe encoding issues
      expect(
        screen.getByText((content) =>
          content.includes("taken to a site to book a consultation")
        )
      ).toBeInTheDocument();
    });

    it("displays correct pricing for each card", () => {
      expect(screen.getByText("FREE")).toBeInTheDocument();
      expect(screen.getByText("£5.00")).toBeInTheDocument();
    });

    it("displays images with correct alt text", () => {
      const images = screen.getAllByRole("img");
      expect(images.length).toBeGreaterThanOrEqual(2);

      expect(screen.getByAltText("Assessment 1")).toBeInTheDocument();
      expect(screen.getByAltText("Assessment 2")).toBeInTheDocument();
    });
  });

  describe("Click Interactions", () => {
    beforeEach(async () => {
      render(<AssessmentTypeSelect />);

      // Wait for loading to complete
      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });

    it("navigates to assessment page when clicking online assessment", () => {
      const onlineAssessmentCard = screen
        .getByText("Online assessment")
        .closest("div");

      expect(onlineAssessmentCard).toBeInTheDocument();
      fireEvent.click(onlineAssessmentCard!);

      expect(mockPush).toHaveBeenCalledWith("/assessment/test-assessment-id");
    });

    it("does not navigate when clicking video consultation", () => {
      const videoConsultationCard = screen
        .getByText("Video consultation")
        .closest("div");

      expect(videoConsultationCard).toBeInTheDocument();
      fireEvent.click(videoConsultationCard!);

      expect(mockPush).not.toHaveBeenCalled();
    });

    it("video consultation card has disabled styling", () => {
      const videoText = screen.getByText("Video consultation");
      expect(videoText).toBeInTheDocument();

      // Find the card container which has the styling classes
      const videoCard = videoText.closest("div[class*='opacity-50']");
      expect(videoCard).toHaveClass("opacity-50", "cursor-not-allowed");
    });

    it("online assessment card is interactive", () => {
      const onlineText = screen.getByText("Online assessment");
      expect(onlineText).toBeInTheDocument();

      // Find the card container which has the styling classes
      const onlineCard = onlineText.closest("div[class*='cursor-pointer']");
      expect(onlineCard).toHaveClass("cursor-pointer");
      expect(onlineCard).not.toHaveClass("opacity-50", "cursor-not-allowed");
    });
  });

  describe("Accessibility", () => {
    beforeEach(async () => {
      render(<AssessmentTypeSelect />);

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });

    it("has proper heading structure", () => {
      const heading = screen.getByRole("heading", { level: 4 });
      expect(heading).toHaveTextContent("Select an assessment type");
    });

    it("provides alternative text for images", () => {
      const assessmentImages = screen
        .getAllByRole("img")
        .filter((img) => img.getAttribute("alt")?.includes("Assessment"));

      expect(assessmentImages.length).toBeGreaterThanOrEqual(2);
      assessmentImages.forEach((img) => {
        expect(img).toHaveAttribute("alt");
        expect(img.getAttribute("alt")).toMatch(/Assessment \d+/);
      });
    });

    it("has proper aria labels for interactive elements", () => {
      const loginButton = screen.getByLabelText("Log in");
      expect(loginButton).toBeInTheDocument();
    });
  });

  describe("Responsive Design", () => {
    beforeEach(async () => {
      render(<AssessmentTypeSelect />);

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    });

    it("has responsive design elements", () => {
      const heading = screen.getByText("Select an assessment type");
      expect(heading).toBeInTheDocument();

      const onlineCard = screen.getByText("Online assessment");
      const videoCard = screen.getByText("Video consultation");
      expect(onlineCard).toBeInTheDocument();
      expect(videoCard).toBeInTheDocument();
    });

    it("applies responsive text sizing", () => {
      const heading = screen.getByText("Select an assessment type");
      expect(heading).toHaveClass(
        "md:text-font-size-4xl",
        "text-font-size-xxl"
      );
    });
  });

  describe("Component State Management", () => {
    it("manages loading state correctly", async () => {
      render(<AssessmentTypeSelect />);

      // Initially loading
      expect(screen.getByTestId("skeleton-loader")).toBeInTheDocument();

      // After timeout, loading should be false
      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      expect(screen.getByText("Select an assessment type")).toBeInTheDocument();
    });
  });
});
