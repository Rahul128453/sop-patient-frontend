import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

import AssessmentPreview from "../AssessmentPreview";

import { useAssessmentStore, useUserStore } from "@/store/useStore";
import {
  getAllFormSections,
  getAlertMessage,
  resumeAssessmentForm,
} from "@/services/assessments/assessmentService";
import { handleGetCookie } from "@/utils/helper";

// Mock window.scrollTo to prevent JSDOM errors
Object.defineProperty(window, "scrollTo", {
  value: jest.fn(),
  writable: true,
});

// Mock Next.js router
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock react-hot-toast
jest.mock("react-hot-toast", () => {
  const mockToast = {
    error: jest.fn(),
    success: jest.fn(),
  };
  return {
    default: mockToast,
    ...mockToast,
  };
});

// Mock stores
jest.mock("@/store/useStore", () => ({
  useAssessmentStore: jest.fn(),
  useUserStore: jest.fn(),
}));

// Mock services
jest.mock("@/services/assessments/assessmentService", () => ({
  getAllFormSections: jest.fn(),
  submitAssessmentForm: jest.fn(),
  getAlertMessage: jest.fn(),
  resumeAssessmentForm: jest.fn(),
  createManualGP: jest.fn(),
  updateGP: jest.fn(),
}));

// Mock utility functions
jest.mock("@/utils/helper", () => ({
  getFlattenedMembers: jest.fn((questions) => questions),
  handleGetCookie: jest.fn(),
  handleSetCookie: jest.fn(),
  isValidJSON: jest.fn(),
  transformAssessmentData: jest.fn(),
}));

// Mock components with simpler implementations
jest.mock("../AssessmentCannotProceed", () => {
  return function MockAssessmentCannotProceed() {
    return <div data-testid="assessment-cannot-proceed" />;
  };
});

jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    disabled,
    isLoading,
  }: {
    children?: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    isLoading?: boolean;
  }) {
    return (
      <button onClick={onClick} disabled={disabled} data-testid="mock-button">
        {isLoading ? "Loading..." : children}
      </button>
    );
  };
});

jest.mock("@/components/shared/Stepper", () => ({
  HeaderStepper: function MockHeaderStepper() {
    return <div data-testid="header-stepper" />;
  },
}));

jest.mock("@/controllers/QuestionWrapper/Question", () => {
  return function MockQuestion() {
    return <div data-testid="question-wrapper" />;
  };
});

jest.mock("@/components/shared/SectionAlert", () => {
  return function MockSectionAlert() {
    return <div data-testid="section-alert" />;
  };
});

jest.mock("@/components/shared/Loader", () => ({
  SkeletonContentLoader: function MockSkeletonContentLoader() {
    return <div data-testid="skeleton-content-loader" />;
  },
}));

jest.mock("@/components/shared/Loader/SkeletonContentLoader", () => ({
  SkeletonQuestionLoader: function MockSkeletonQuestionLoader() {
    return <div data-testid="skeleton-question-loader" />;
  },
}));

jest.mock("@/components/shared/Loader/SkeletonAssessmentPageLoader", () => {
  return function MockSkeletonAssessmentPageLoader() {
    return <div data-testid="skeleton-assessment-page-loader" />;
  };
});

jest.mock("@/components/shared/Modal/EditModal", () => {
  return function MockEditModal() {
    return <div data-testid="edit-modal" />;
  };
});

// Mock icons
jest.mock("@/icons", () => ({
  Help: function MockHelp() {
    return <div data-testid="help-icon" />;
  },
  Logo: function MockLogo() {
    return <div data-testid="logo-icon" />;
  },
}));

jest.mock("@/icons/angleRight", () => ({
  AngleRight: function MockAngleRight() {
    return <div data-testid="angle-right-icon" />;
  },
}));

jest.mock("@/icons/account", () => ({
  Account: function MockAccount() {
    return <div data-testid="account-icon" />;
  },
}));

// Mock Next.js Image
jest.mock("next/image", () => {
  return function MockImage() {
    return <img data-testid="next-image" alt="mock" />;
  };
});

describe("AssessmentPreview Component", () => {
  const mockPush = jest.fn();
  const mockRouter = {
    push: mockPush,
    replace: jest.fn(),
    back: jest.fn(),
  };

  const mockSearchParams = {
    get: jest.fn(),
    has: jest.fn(),
  };

  let consoleSpy: jest.SpyInstance;

  const mockAssessmentStore = {
    answers: {},
    setAnswers: jest.fn(),
    setBulkAnswers: jest.fn(),
    disableAssessmentNext: false,
    setDisableAssessmentNext: jest.fn(),
    isManualGP: false,
    validationErrors: {},
    resetValidationError: jest.fn(),
    setIsManualGP: jest.fn(),
    setManuallyAddedGP: jest.fn(),
    activeWeightLossStep: 0,
    setActiveWeightLossStep: jest.fn(),
    isValidatePhoneNo: false,
    bulkAnswersForPreview: {},
    setBulkAnswersForPreview: jest.fn(),
    country_id: "1",
    isEditGP: false,
    setIsEditGP: jest.fn(),
  };

  const mockUserStore = {
    user: {
      id: "user1",
      first_name: "John",
      email: "john@example.com",
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock console.error to suppress intentional error messages during testing
    consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams);
    (useAssessmentStore as unknown as jest.Mock).mockReturnValue(
      mockAssessmentStore
    );
    (useUserStore as unknown as jest.Mock).mockReturnValue(mockUserStore);

    // Mock successful API responses
    (getAllFormSections as jest.Mock).mockResolvedValue({
      data: [
        {
          assessment_form_status: "Live",
          id: "2",
          name: "Medical History",
          description: "Tell us about your health",
          assessment_questions: [
            {
              id: "q1",
              question_text: "How are you feeling?",
              question_type: "text",
              required: true,
              options: [],
            },
          ],
        },
      ],
    });

    (getAlertMessage as jest.Mock).mockResolvedValue({
      data: [],
    });

    (handleGetCookie as jest.Mock).mockResolvedValue({ value: "test-token" });

    // Add missing resumeAssessmentForm mock
    (resumeAssessmentForm as jest.Mock).mockResolvedValue({
      data: {
        partial_submission: false,
        assessment_patient_answers: [],
      },
    });
  });

  afterEach(() => {
    consoleSpy.mockRestore();
  });

  describe("Initial Rendering", () => {
    it("renders loading skeleton initially", () => {
      render(<AssessmentPreview assessmentId="test-id" />);

      expect(
        screen.getByTestId("skeleton-assessment-page-loader")
      ).toBeInTheDocument();
    });

    it("renders component with proper structure after loading", async () => {
      render(<AssessmentPreview assessmentId="test-id" />);

      await waitFor(
        () => {
          expect(
            screen.queryByTestId("skeleton-assessment-page-loader")
          ).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
      expect(screen.getByTestId("help-icon")).toBeInTheDocument();
      expect(screen.getByTestId("account-icon")).toBeInTheDocument();
    });
  });

  describe("Data Fetching", () => {
    it("calls getAllFormSections with correct parameters", async () => {
      render(<AssessmentPreview assessmentId="test-assessment" />);

      await waitFor(() => {
        expect(getAllFormSections).toHaveBeenCalledWith(
          "test-token",
          "test-assessment",
          "1",
          undefined
        );
      });
    });

    it("calls getAlertMessage to fetch section alerts", async () => {
      render(<AssessmentPreview assessmentId="test-id" />);

      await waitFor(() => {
        expect(getAlertMessage).toHaveBeenCalledWith("Prescriber", undefined);
      });
    });

    it("handles API error responses", async () => {
      const errorMessage = "API Error occurred";
      (getAllFormSections as jest.Mock).mockRejectedValue({
        response: {
          data: {
            message: errorMessage,
          },
        },
      });

      render(<AssessmentPreview assessmentId="test-id" />);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(errorMessage);
      });
    });

    it("shows loading skeleton when country_id is missing", async () => {
      // When country_id is null, fetchData is never called and component stays in loading state
      const mockStoreWithoutCountry = {
        ...mockAssessmentStore,
        country_id: null,
      };

      (useAssessmentStore as unknown as jest.Mock).mockReturnValue(
        mockStoreWithoutCountry
      );

      render(<AssessmentPreview assessmentId="test-id" />);

      // Since the useEffect checks for country_id before calling fetchData,
      // the component should remain in loading state
      expect(
        screen.getByTestId("skeleton-assessment-page-loader")
      ).toBeInTheDocument();

      // Verify that getAllFormSections was not called when country_id is missing
      expect(getAllFormSections).not.toHaveBeenCalled();
    });
  });
  describe("Component Props", () => {
    it("accepts and uses assessmentId prop", async () => {
      const testId = "custom-assessment-id";
      render(<AssessmentPreview assessmentId={testId} />);

      await waitFor(() => {
        expect(getAllFormSections).toHaveBeenCalledWith(
          "test-token",
          testId,
          "1",
          undefined
        );
      });
    });
  });

  describe("Store Integration", () => {
    it("uses assessment store correctly", () => {
      render(<AssessmentPreview assessmentId="test-id" />);

      expect(useAssessmentStore).toHaveBeenCalled();
    });

    it("uses user store correctly", () => {
      render(<AssessmentPreview assessmentId="test-id" />);

      expect(useUserStore).toHaveBeenCalled();
    });
  });

  describe("Cleanup", () => {
    it("handles component unmount gracefully", () => {
      const { unmount } = render(<AssessmentPreview assessmentId="test-id" />);

      expect(() => unmount()).not.toThrow();
    });
  });
});
