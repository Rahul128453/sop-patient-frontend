import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SearchGP from "../SearchGP";

// Mock dependencies
jest.mock("react-hot-toast", () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock stores
const mockSetAnswers = jest.fn();
const mockSetBulkAnswers = jest.fn();
const mockSetDisableAssessmentNext = jest.fn();
const mockSetIsManualGP = jest.fn();
const mockSetUserGpLookupActivityId = jest.fn();
const mockSetManuallyAddedGP = jest.fn();
const mockSetIsEditGP = jest.fn();

jest.mock("@/store/useStore", () => ({
  useAssessmentStore: () => ({
    answers: {},
    setBulkAnswers: mockSetBulkAnswers,
    setAnswers: mockSetAnswers,
    setDisableAssessmentNext: mockSetDisableAssessmentNext,
    isManualGP: false,
    setIsManualGP: mockSetIsManualGP,
    setUserGpLookupActivityId: mockSetUserGpLookupActivityId,
    manuallyAddedGP: false,
    setManuallyAddedGP: mockSetManuallyAddedGP,
    setIsEditGP: mockSetIsEditGP,
    isEditGP: false,
  }),
  useCountriesStore: () => ({
    myCountry: {
      id: "1",
      name: "Australia",
      iso_code: "AU",
    },
  }),
}));

// Mock services with simple jest.fn()
jest.mock("@/services/assessments/assessmentService", () => ({
  getGP: jest.fn(() =>
    Promise.resolve({ data: [], meta: { next_page: false } })
  ),
  getGPById: jest.fn(() => Promise.resolve({ data: null })),
  deleteGPFromLibrary: jest.fn(() => Promise.resolve()),
}));

// Mock utility functions
jest.mock("@/utils/helper", () => ({
  formatPhoneNumberReadonly: jest.fn((phone) => phone),
  handleGetCookie: jest.fn(() => Promise.resolve({ value: "mock-token" })),
}));

// Mock child components
jest.mock("../../shared/GPSearch", () => {
  return function MockGPSearch({ placeholder }: { placeholder: string }) {
    return <div data-testid="gp-search">{placeholder}</div>;
  };
});

jest.mock("../../shared/Toast", () => {
  return function MockToast({ title }: { title: string }) {
    return <div data-testid="selected-gp-toast">{title}</div>;
  };
});

jest.mock("../ManualGP", () => {
  return function MockManualGP() {
    return <div data-testid="manual-gp">Manual GP Form</div>;
  };
});

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn();
mockIntersectionObserver.mockReturnValue({
  observe: () => null,
  unobserve: () => null,
  disconnect: () => null,
});
window.IntersectionObserver = mockIntersectionObserver;

describe("SearchGP Component", () => {
  const defaultProps = {
    questionId: "test-question-id",
    question_text: "Find your GP",
    description: "Search for your general practitioner",
    show_description: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Component Rendering", () => {
    it("renders with default props", () => {
      render(<SearchGP {...defaultProps} />);

      expect(screen.getByText("Find your GP")).toBeInTheDocument();
      expect(
        screen.getByText("Search for your general practitioner")
      ).toBeInTheDocument();
      expect(screen.getByTestId("gp-search")).toBeInTheDocument();
    });

    it("renders without description when show_description is false", () => {
      render(<SearchGP {...defaultProps} show_description={false} />);

      expect(screen.getByText("Find your GP")).toBeInTheDocument();
      expect(
        screen.queryByText("Search for your general practitioner")
      ).not.toBeInTheDocument();
    });

    it("renders manual GP add option when no GP is selected", () => {
      render(<SearchGP {...defaultProps} />);

      expect(screen.getByText("Can't find your GP?")).toBeInTheDocument();
      expect(screen.getByText("Add manually")).toBeInTheDocument();
    });

    it("calls setIsManualGP when 'Add manually' is clicked", async () => {
      const user = userEvent.setup();
      render(<SearchGP {...defaultProps} />);

      const addManuallyButton = screen.getByText("Add manually");
      await user.click(addManuallyButton);

      expect(mockSetIsManualGP).toHaveBeenCalledWith(true);
    });
  });

  describe("Assessment Navigation", () => {
    it("disables next button when no GP is selected", () => {
      render(<SearchGP {...defaultProps} />);

      expect(mockSetDisableAssessmentNext).toHaveBeenCalledWith(true);
    });
  });

  describe("Props Handling", () => {
    it("passes questionId correctly", () => {
      const customProps = {
        ...defaultProps,
        questionId: "custom-question-id",
      };

      render(<SearchGP {...customProps} />);

      // Component should render without errors with custom questionId
      expect(screen.getByText("Find your GP")).toBeInTheDocument();
    });

    it("handles optional description prop", () => {
      const propsWithoutDescription = {
        questionId: "test-question-id",
        question_text: "Find your GP",
        show_description: false,
      };

      render(<SearchGP {...propsWithoutDescription} />);

      expect(screen.getByText("Find your GP")).toBeInTheDocument();
    });
  });

  describe("Component Integration", () => {
    it("initializes with correct state", async () => {
      render(<SearchGP {...defaultProps} />);

      // Wait for component to initialize
      await waitFor(() => {
        expect(screen.getByTestId("gp-search")).toBeInTheDocument();
      });

      // Should show search interface initially
      expect(screen.getByTestId("gp-search")).toBeInTheDocument();
      expect(screen.getByText("Add manually")).toBeInTheDocument();
    });

    it("handles component lifecycle correctly", () => {
      const { unmount } = render(<SearchGP {...defaultProps} />);

      expect(screen.getByText("Find your GP")).toBeInTheDocument();

      // Should unmount without errors
      expect(() => unmount()).not.toThrow();
    });
  });

  describe("Error Boundaries", () => {
    it("renders without crashing with minimal props", () => {
      const minimalProps = {
        questionId: "test",
      };

      expect(() => render(<SearchGP {...minimalProps} />)).not.toThrow();
    });

    it("handles missing optional props gracefully", () => {
      const propsWithoutOptional = {
        questionId: "test-question-id",
        question_text: undefined,
        description: undefined,
        show_description: undefined,
      };

      expect(() =>
        render(<SearchGP {...propsWithoutOptional} />)
      ).not.toThrow();
    });
  });
});
