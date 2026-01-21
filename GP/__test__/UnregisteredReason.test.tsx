import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import UnregisteredReason from "../UnregisteredReason";

import { QuestionOption } from "@/types/type";

// Mock dependencies
const mockSetAnswers = jest.fn();
const mockHandleDebouncedChange = jest.fn();

jest.mock("@/store/useStore", () => ({
  useAssessmentStore: () => ({
    answers: {},
    setAnswers: mockSetAnswers,
  }),
}));

jest.mock("@/hooks/useDebouncedInputChange", () => {
  return jest.fn(() => mockHandleDebouncedChange);
});

// Mock child components
jest.mock("@/components/inputs/PreviewRadioButton", () => ({
  FilledStateRadioBox: ({
    option,
    onChange,
    checked,
    index,
  }: {
    option: QuestionOption;
    onChange: (option: QuestionOption, index: number) => void;
    checked: boolean;
    index: number;
  }) => (
    <input
      type="radio"
      data-testid={`radio-option-${index}`}
      checked={checked}
      onChange={() => onChange(option, index)}
      aria-label={option.label}
    />
  ),
}));

jest.mock("@/components/shared/FormInputGroup", () => {
  return function MockFormInputGroup({
    children,
    label,
  }: {
    children: React.ReactNode;
    label: string;
  }) {
    return (
      <div data-testid="form-input-group">
        <label>{label}</label>
        {children}
      </div>
    );
  };
});

jest.mock("@/components/shared/CustomTextArea", () => {
  return function MockCustomTextArea({
    value,
    onChange,
    placeholder,
    row,
  }: {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    placeholder: string;
    row: number;
  }) {
    return (
      <textarea
        data-testid="custom-textarea"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={row}
      />
    );
  };
});

describe("UnregisteredReason Component", () => {
  const mockQuestionOptions: QuestionOption[] = [
    { label: "Option 1", value: "option1" },
    { label: "Option 2", value: "option2" },
    { label: "Other", value: "other" },
  ];

  const defaultProps = {
    questionId: "test-question-id",
    question_options: mockQuestionOptions,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders radio options correctly", () => {
    render(<UnregisteredReason {...defaultProps} />);

    expect(screen.getByTestId("radio-option-0")).toBeInTheDocument();
    expect(screen.getByTestId("radio-option-1")).toBeInTheDocument();
    expect(screen.getByTestId("radio-option-2")).toBeInTheDocument();

    expect(screen.getByLabelText("Option 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Option 2")).toBeInTheDocument();
    expect(screen.getByLabelText("Other")).toBeInTheDocument();
  });

  it("handles radio button selection for non-other options", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    const firstOption = screen.getByTestId("radio-option-0");
    await user.click(firstOption);

    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[0]
    );
  });

  it("shows textarea when 'Other' option is selected", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    const otherOption = screen.getByTestId("radio-option-2");
    await user.click(otherOption);

    expect(screen.getByTestId("form-input-group")).toBeInTheDocument();
    expect(screen.getByText("Please provide more details")).toBeInTheDocument();
    expect(screen.getByTestId("custom-textarea")).toBeInTheDocument();
  });

  it("handles textarea input with debouncing when 'Other' is selected", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    // Select 'Other' option first
    const otherOption = screen.getByTestId("radio-option-2");
    await user.click(otherOption);

    // Type in textarea
    const textarea = screen.getByTestId("custom-textarea");
    await user.type(textarea, "Additional details");

    expect(mockHandleDebouncedChange).toHaveBeenCalledWith(
      "Additional details"
    );
  });

  it("does not show textarea for non-other options", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    const firstOption = screen.getByTestId("radio-option-0");
    await user.click(firstOption);

    expect(screen.queryByTestId("form-input-group")).not.toBeInTheDocument();
    expect(screen.queryByTestId("custom-textarea")).not.toBeInTheDocument();
  });

  it("submits data with note when 'Other' option is selected and textarea has content", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    // Select 'Other' option
    const otherOption = screen.getByTestId("radio-option-2");
    await user.click(otherOption);

    // Verify initial submission without note
    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[2]
    );

    // Type in textarea
    const textarea = screen.getByTestId("custom-textarea");
    await user.type(textarea, "Custom reason");

    // Verify debounced handler is called
    expect(mockHandleDebouncedChange).toHaveBeenCalledWith("Custom reason");
  });

  it("handles undefined question_options gracefully", () => {
    const propsWithUndefinedOptions = {
      questionId: "test-question-id",
      question_options: undefined,
    };

    render(<UnregisteredReason {...propsWithUndefinedOptions} />);

    // Should not render any radio options
    expect(screen.queryByTestId("radio-option-0")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radio-option-1")).not.toBeInTheDocument();
    expect(screen.queryByTestId("radio-option-2")).not.toBeInTheDocument();
  });

  it("handles empty question_options array", () => {
    const propsWithEmptyOptions = {
      questionId: "test-question-id",
      question_options: [],
    };

    render(<UnregisteredReason {...propsWithEmptyOptions} />);

    // Should not render any radio options
    expect(screen.queryByTestId("radio-option-0")).not.toBeInTheDocument();
  });

  it("applies correct CSS classes for selected option", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    // Get the first option container by its data-testid
    const firstOption = screen.getByTestId("radio-option-0");
    const optionContainer = firstOption.closest("div");

    expect(optionContainer).toHaveClass("bg-pure-white");

    await user.click(firstOption);

    await waitFor(() => {
      expect(optionContainer).toHaveClass(
        "!bg-primary-blue-50",
        "!shadow-shadow-red-border"
      );
    });
  });

  it("handles multiple clicks on the same option", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    const firstOption = screen.getByTestId("radio-option-0");

    await user.click(firstOption);
    await user.click(firstOption);

    // Since each click triggers both onChange handlers, we expect 4 total calls
    expect(mockSetAnswers).toHaveBeenCalledTimes(4);
    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[0]
    );
  });

  it("switches between options correctly", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<UnregisteredReason {...defaultProps} />);

    // Select first option
    const firstOption = screen.getByTestId("radio-option-0");
    await user.click(firstOption);

    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[0]
    );

    // Select second option
    const secondOption = screen.getByTestId("radio-option-1");
    await user.click(secondOption);

    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[1]
    );

    // Select 'Other' option
    const otherOption = screen.getByTestId("radio-option-2");
    await user.click(otherOption);

    expect(mockSetAnswers).toHaveBeenCalledWith(
      "test-question-id",
      mockQuestionOptions[2]
    );
    expect(screen.getByTestId("custom-textarea")).toBeInTheDocument();
  });
});
