import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

import SpeedMap from "../SpeedMap";

// Mock Next.js router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

// Mock the FilledStateRadioBox component
jest.mock("@/components/inputs/PreviewRadioButton", () => ({
  FilledStateRadioBox: jest.fn(({ option, onChange, checked, index }) => (
    <div data-testid={`radio-option-${index}`}>
      <input
        type="radio"
        data-testid={`radio-input-${option.value}`}
        checked={checked}
        onChange={() => onChange(option)}
        value={option.value}
      />
      <label data-testid={`radio-label-${option.value}`}>{option.label}</label>
    </div>
  )),
}));

// Mock the icons
jest.mock("@/icons/angleRight", () => ({
  AngleRight: jest.fn(() => <div data-testid="angle-right-icon" />),
}));

jest.mock("@/icons", () => ({
  Account: jest.fn(() => <div data-testid="account-icon" />),
}));

// Mock the OptionProps type (no actual mock needed as it's just a type)
jest.mock("@/types/type", () => ({
  OptionProps: {},
}));

describe("SpeedMap Component", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jest.clearAllMocks();
    // Set NODE_ENV for consistent image src testing
    Object.defineProperty(process.env, "NODE_ENV", {
      value: "development",
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    // Restore original NODE_ENV
    Object.defineProperty(process.env, "NODE_ENV", {
      value: originalNodeEnv,
      writable: true,
      configurable: true,
    });
  });

  it("renders without crashing", () => {
    render(<SpeedMap />);
    expect(screen.getByText("Log in")).toBeInTheDocument();
  });

  it("displays the correct logo based on environment", () => {
    render(<SpeedMap />);
    const logoImg = screen.getByAltText("");
    expect(logoImg).toHaveAttribute("src", "/simple-logo.png");
  });

  it("displays the correct logo for production environment", () => {
    Object.defineProperty(process.env, "NODE_ENV", {
      value: "production",
      writable: true,
      configurable: true,
    });
    render(<SpeedMap />);
    const logoImg = screen.getByAltText("");
    expect(logoImg).toHaveAttribute("src", "/users/simple-logo.png");
  });

  it("displays the initial health conditions question", () => {
    render(<SpeedMap />);
    expect(
      screen.getByText("Do you have any of the following health conditions?")
    ).toBeInTheDocument();
    expect(screen.getByText("Select all that apply")).toBeInTheDocument();
  });

  it("displays the account icon and login text", () => {
    render(<SpeedMap />);
    expect(screen.getByTestId("account-icon")).toBeInTheDocument();
    expect(screen.getByText("Log in")).toBeInTheDocument();
  });

  it("initially shows checkbox section and hides radio section", () => {
    render(<SpeedMap />);

    // Health conditions question should be visible
    expect(
      screen.getByText("Do you have any of the following health conditions?")
    ).toBeInTheDocument();

    // Radio section question should not be visible initially
    expect(
      screen.queryByText("Have you experienced option 1 in the past 6 months?")
    ).not.toBeInTheDocument();
  });

  it("displays continue button with correct styling", () => {
    render(<SpeedMap />);
    const continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton).toBeInTheDocument();
    expect(continueButton).toHaveClass(
      "w-full",
      "rounded-full",
      "bg-primary-red-600"
    );
  });

  it("displays go back button with correct elements", () => {
    render(<SpeedMap />);
    expect(screen.getByText("Go back")).toBeInTheDocument();
    expect(screen.getByTestId("angle-right-icon")).toBeInTheDocument();
  });

  it("calls router.push with correct path when continue button is clicked", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    expect(mockPush).toHaveBeenCalledWith(
      "/patient-assessment/new-patient/speed-bump"
    );
  });

  it("calls router.push with correct path when go back is clicked", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    const goBackButton = screen.getByText("Go back");
    await user.click(goBackButton);

    expect(mockPush).toHaveBeenCalledWith(
      "/patient-assessment/new-patient/assembly-ready"
    );
  });

  it("transitions to radio section after continue button is clicked", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Initially checkbox section should be visible
    expect(
      screen.getByText("Do you have any of the following health conditions?")
    ).toBeInTheDocument();

    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    // After clicking continue, radio section should appear
    await waitFor(() => {
      expect(
        screen.getByText("Have you experienced option 1 in the past 6 months?")
      ).toBeInTheDocument();
    });

    // Checkbox section should be hidden
    expect(
      screen.queryByText("Do you have any of the following health conditions?")
    ).not.toBeInTheDocument();
  });

  it("displays radio buttons when in radio section", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Click continue to show radio section
    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByTestId("radio-option-0")).toBeInTheDocument();
      expect(screen.getByTestId("radio-option-1")).toBeInTheDocument();
      expect(screen.getByTestId("radio-input-yes")).toBeInTheDocument();
      expect(screen.getByTestId("radio-input-no")).toBeInTheDocument();
      expect(screen.getByTestId("radio-label-yes")).toHaveTextContent("Yes");
      expect(screen.getByTestId("radio-label-no")).toHaveTextContent("No");
    });
  });

  it("handles radio button selection correctly", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Click continue to show radio section
    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByTestId("radio-input-yes")).toBeInTheDocument();
    });

    // Initially no radio should be checked
    expect(screen.getByTestId("radio-input-yes")).not.toBeChecked();
    expect(screen.getByTestId("radio-input-no")).not.toBeChecked();

    // Click "Yes" radio button
    const yesRadio = screen.getByTestId("radio-input-yes");
    await user.click(yesRadio);

    await waitFor(() => {
      expect(yesRadio).toBeChecked();
      expect(screen.getByTestId("radio-input-no")).not.toBeChecked();
    });
  });

  it("changes radio selection when different option is selected", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Click continue to show radio section
    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    await waitFor(() => {
      expect(screen.getByTestId("radio-input-yes")).toBeInTheDocument();
    });

    // Select "Yes" first
    const yesRadio = screen.getByTestId("radio-input-yes");
    const noRadio = screen.getByTestId("radio-input-no");

    await user.click(yesRadio);
    await waitFor(() => {
      expect(yesRadio).toBeChecked();
    });

    // Then select "No"
    await user.click(noRadio);
    await waitFor(() => {
      expect(noRadio).toBeChecked();
      expect(yesRadio).not.toBeChecked();
    });
  });

  it("applies correct styling classes to continue button in different sections", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Initially in checkbox section
    let continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton).toHaveClass("mb-8");
    expect(continueButton).not.toHaveClass("mb-16");

    // Click continue to show radio section
    await user.click(continueButton);

    await waitFor(() => {
      continueButton = screen.getByRole("button", { name: "Continue" });
      expect(continueButton).toHaveClass("mb-16");
      expect(continueButton).not.toHaveClass("mb-8");
    });
  });

  it("maintains component structure and layout", () => {
    render(<SpeedMap />);

    // Check main container structure
    const mainContainer = screen
      .getByText("Log in")
      .closest("div.p-2.h-screen");
    expect(mainContainer).toBeInTheDocument();

    // Check inner container with shadow
    const innerContainer = mainContainer?.querySelector(
      ".bg-pure-white.rounded-xl.shadow-shadow-dropdown"
    );
    expect(innerContainer).toBeInTheDocument();

    // Check header section
    const headerSection = screen
      .getByText("Log in")
      .closest(".py-5.pr-10.pl-10");
    expect(headerSection).toBeInTheDocument();
  });

  it("renders with correct accessibility attributes", () => {
    render(<SpeedMap />);

    const loginButton = screen.getByLabelText("Log in");
    expect(loginButton).toBeInTheDocument();
    expect(loginButton).toHaveAttribute("aria-label", "Log in");
  });

  it("handles multiple continue button clicks correctly", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    const continueButton = screen.getByRole("button", { name: "Continue" });

    // Click continue multiple times
    await user.click(continueButton);
    await user.click(continueButton);
    await user.click(continueButton);

    // Should only be called once per click, but router.push should be called each time
    expect(mockPush).toHaveBeenCalledTimes(3);
    expect(mockPush).toHaveBeenCalledWith(
      "/patient-assessment/new-patient/speed-bump"
    );
  });

  it("handles multiple go back button clicks correctly", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    const goBackButton = screen.getByText("Go back");

    // Click go back multiple times
    await user.click(goBackButton);
    await user.click(goBackButton);

    expect(mockPush).toHaveBeenCalledTimes(2);
    expect(mockPush).toHaveBeenCalledWith(
      "/patient-assessment/new-patient/assembly-ready"
    );
  });

  it("has proper component state management", async () => {
    const user = userEvent.setup();
    render(<SpeedMap />);

    // Verify initial state through UI
    expect(
      screen.getByText("Do you have any of the following health conditions?")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Have you experienced option 1 in the past 6 months?")
    ).not.toBeInTheDocument();

    // Trigger state change
    const continueButton = screen.getByRole("button", { name: "Continue" });
    await user.click(continueButton);

    // Verify state change through UI
    await waitFor(() => {
      expect(
        screen.queryByText(
          "Do you have any of the following health conditions?"
        )
      ).not.toBeInTheDocument();
      expect(
        screen.getByText("Have you experienced option 1 in the past 6 months?")
      ).toBeInTheDocument();
    });
  });
});
