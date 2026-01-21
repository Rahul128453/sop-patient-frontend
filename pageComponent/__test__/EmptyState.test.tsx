import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import EmptyState from "../EmptyState";

// Define types for mock props
interface MockButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  size?: string;
  variant?: string;
  className?: string;
  [key: string]: unknown;
}

interface MockOrderCardProps {
  id: string;
  icon: React.ReactNode;
  status: string;
  estimate: string;
  showDeliveryEstimateTime: boolean;
  patientOrderStatusValue: string;
  operationalStatusValue: string;
  product_image: string;
  name: string;
  price: number;
  quantity: string;
  [key: string]: unknown;
}

interface MockIconProps {
  [key: string]: unknown;
}

// Mock all the imported components
jest.mock("@/components/shared/Button", () => {
  return function MockButton({
    children,
    onClick,
    size,
    variant,
    className,
    ...restProps
  }: MockButtonProps) {
    return (
      <button
        onClick={onClick}
        data-testid="mock-button"
        data-size={size}
        data-variant={variant}
        className={className}
        {...restProps}
      >
        {children}
      </button>
    );
  };
});

jest.mock("@/components/shared/Sidebar/PatientSidebar/PatientSidebar", () => {
  return function MockPatientSidebar() {
    return <div data-testid="patient-sidebar">Patient Sidebar</div>;
  };
});

jest.mock("@/components/shared/OrderCard/OrderCard", () => {
  return function MockOrderCard(props: MockOrderCardProps) {
    return (
      <div data-testid="order-card" data-order-id={props.id}>
        <div data-testid="order-status">{props.status}</div>
        <div data-testid="order-name">{props.name}</div>
        <div data-testid="order-price">£{props.price}</div>
        <div data-testid="order-quantity">{props.quantity}</div>
        <div data-testid="order-estimate">{props.estimate}</div>
        {props.icon && <div data-testid="order-icon">{props.icon}</div>}
      </div>
    );
  };
});

jest.mock("@/icons", () => ({
  BadgeTick: function MockBadgeTick(props: MockIconProps) {
    return (
      <div data-testid="badge-tick-icon" {...props}>
        BadgeTick
      </div>
    );
  },
  Ban: function MockBan(props: MockIconProps) {
    return (
      <div data-testid="ban-icon" {...props}>
        Ban
      </div>
    );
  },
}));

// Mock environment variable
const originalEnv = process.env.NODE_ENV;

beforeAll(() => {
  // Set up default environment for tests
  Object.defineProperty(process.env, "NODE_ENV", {
    value: "development",
    configurable: true,
    writable: true,
  });
});

afterAll(() => {
  // Restore original environment
  Object.defineProperty(process.env, "NODE_ENV", {
    value: originalEnv,
    configurable: true,
    writable: true,
  });
});

describe("EmptyState Component", () => {
  beforeEach(() => {
    render(<EmptyState />);
  });

  describe("Component Structure", () => {
    it("renders the main container with correct layout", () => {
      const container = screen.getByRole("main");
      expect(container).toBeInTheDocument();
      expect(container).toHaveClass(
        "w-full",
        "overflow-auto",
        "no-scrollbar",
        "h-full"
      );
    });

    it("renders the patient sidebar", () => {
      const sidebar = screen.getByTestId("patient-sidebar");
      expect(sidebar).toBeInTheDocument();
    });

    it("has the correct responsive layout classes", () => {
      const mainContainer = document.querySelector(".md\\:max-w-\\[1200px\\]");
      expect(mainContainer).toBeInTheDocument();
    });
  });

  describe("Welcome Section", () => {
    it("displays the welcome message", () => {
      const welcomeText = screen.getByText("Welcome back");
      expect(welcomeText).toBeInTheDocument();
      expect(welcomeText).toHaveClass(
        "text-forge-grey-500",
        "text-font-size-base",
        "font-normal",
        "mb-2"
      );
    });

    it("displays the user name with badge", () => {
      const userName = screen.getByText("Ramona");
      expect(userName).toBeInTheDocument();

      const badgeIcon = screen.getByTestId("badge-tick-icon");
      expect(badgeIcon).toBeInTheDocument();
    });

    it("applies correct styling to the user name section", () => {
      const userName = screen.getByText("Ramona");

      // The text "Ramona" should be in a div with the correct classes
      expect(userName).toBeInTheDocument();

      // Check if there's a div with the expected classes that contains the username
      const userNameContainer = document.querySelector(
        ".flex.items-center.text-forge-grey-900.font-medium.text-font-size-4xl.gap-3.leading-normal"
      );
      expect(userNameContainer).toBeInTheDocument();
      expect(userNameContainer).toHaveTextContent("Ramona");
    });
  });

  describe("Recent Orders Section", () => {
    it("displays the recent orders heading", () => {
      const heading = screen.getByText("Recent orders");
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveClass(
        "text-forge-grey-900",
        "text-font-size-xxl",
        "font-medium",
        "mb-5"
      );
    });

    it("renders order cards with correct data", () => {
      const orderCard = screen.getByTestId("order-card");
      expect(orderCard).toBeInTheDocument();
      expect(orderCard).toHaveAttribute("data-order-id", "1");

      expect(screen.getByTestId("order-status")).toHaveTextContent("On hold!");
      expect(screen.getByTestId("order-name")).toHaveTextContent(
        "Finasteride 1mg"
      );
      expect(screen.getByTestId("order-price")).toHaveTextContent("£152.2");
      expect(screen.getByTestId("order-quantity")).toHaveTextContent(
        "28 tablets"
      );
      expect(screen.getByTestId("order-estimate")).toHaveTextContent(
        "Awaiting BMI verification"
      );
    });

    it("displays the ban icon in the order card", () => {
      const banIcon = screen.getByTestId("ban-icon");
      expect(banIcon).toBeInTheDocument();
    });
  });

  describe("Plans Section", () => {
    it("displays the plans heading", () => {
      const heading = screen.getByText("Plans");
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveClass(
        "text-forge-grey-900",
        "text-font-size-xxl",
        "font-medium",
        "mb-5"
      );
    });

    it("renders both weight loss and hair loss plans", () => {
      const weightLossPlan = screen.getByText("Weight Loss");
      const hairLossPlan = screen.getByText("Hair Loss");

      expect(weightLossPlan).toBeInTheDocument();
      expect(hairLossPlan).toBeInTheDocument();
    });

    it("displays correct status for active plan", () => {
      const weightLossStatus = screen.getByText("Week 6");
      expect(weightLossStatus).toBeInTheDocument();
      expect(weightLossStatus).toHaveClass("text-success-700");
    });

    it("displays correct status for inactive plan", () => {
      const hairLossStatus = screen.getByText("Deactivated DD/MM/YYYY");
      expect(hairLossStatus).toBeInTheDocument();
      expect(hairLossStatus).toHaveClass("text-forge-grey-500");
    });

    it("shows reactivate button only for inactive plans", () => {
      const reactivateButtons = screen.getAllByText("Reactivate");
      expect(reactivateButtons).toHaveLength(1);

      const reactivateButton = reactivateButtons[0];
      expect(reactivateButton).toHaveAttribute("data-testid", "mock-button");
      expect(reactivateButton).toHaveAttribute("data-size", "small");
      expect(reactivateButton).toHaveAttribute("data-variant", "secondaryInfo");
    });

    it("applies correct styling to plan cards", () => {
      const planCards = document.querySelectorAll(
        ".flex.items-center.justify-between"
      );
      expect(planCards.length).toBeGreaterThan(0);

      // Check that inactive plan has grey background
      const inactivePlanCard = document.querySelector(".bg-grey-100");
      expect(inactivePlanCard).toBeInTheDocument();
    });

    it("renders plan images with correct attributes", () => {
      const weightLossImage = document.querySelector('img[alt="Weight Loss"]');
      const hairLossImage = document.querySelector('img[alt="Hair Loss"]');

      expect(weightLossImage).toBeInTheDocument();
      expect(hairLossImage).toBeInTheDocument();

      expect(weightLossImage).toHaveAttribute("src", "./weight-loss.jpg");
      expect(hairLossImage).toHaveAttribute("src", "./hair-loss.jpg");
    });
  });

  describe("Start New Plan Section", () => {
    it("displays the start new plan section", () => {
      const startNewPlan = screen.getByText("Start a new plan");
      expect(startNewPlan).toBeInTheDocument();
    });

    it("renders the plus icon", () => {
      const plusIcon = document.querySelector("svg");
      expect(plusIcon).toBeInTheDocument();
      expect(plusIcon).toHaveAttribute("width", "24");
      expect(plusIcon).toHaveAttribute("height", "24");
    });

    it("applies correct styling to the start new plan container", () => {
      const startNewPlanContainer = document.querySelector(".border-dashed");
      expect(startNewPlanContainer).toBeInTheDocument();
      expect(startNewPlanContainer).toHaveClass(
        "flex-col",
        "gap-3",
        "rounded-xl",
        "border",
        "border-dashed",
        "divide-y",
        "border-forge-grey-200",
        "my-3"
      );
    });
  });
});

describe("EmptyState Component Interactions", () => {
  it("handles plan reactivation correctly", () => {
    render(<EmptyState />);

    // Initially, hair loss plan should be inactive
    expect(screen.getByText("Deactivated DD/MM/YYYY")).toBeInTheDocument();
    expect(screen.getByText("Reactivate")).toBeInTheDocument();

    // Click the reactivate button
    const reactivateButton = screen.getByText("Reactivate");
    fireEvent.click(reactivateButton);

    // After clicking, the plan should become active
    expect(
      screen.queryByText("Deactivated DD/MM/YYYY")
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Reactivate")).not.toBeInTheDocument();

    // Should now show Week 6 for both plans
    const weekSixElements = screen.getAllByText("Week 6");
    expect(weekSixElements).toHaveLength(2);
  });

  it("updates plan state correctly when reactivating", () => {
    render(<EmptyState />);

    // Verify initial state
    const initialStatus = screen.getByText("Deactivated DD/MM/YYYY");
    expect(initialStatus).toHaveClass("text-forge-grey-500");

    // Click reactivate
    const reactivateButton = screen.getByText("Reactivate");
    fireEvent.click(reactivateButton);

    // Verify the status changed to active styling
    const weekElements = screen.getAllByText("Week 6");
    weekElements.forEach((element) => {
      expect(element).toHaveClass("text-success-700");
    });
  });
});

describe("EmptyState Component Environment Handling", () => {
  // Test with current environment (development by default)
  it("handles development environment image paths correctly", () => {
    render(<EmptyState />);

    const weightLossImage = document.querySelector('img[alt="Weight Loss"]');
    const hairLossImage = document.querySelector('img[alt="Hair Loss"]');

    expect(weightLossImage).toHaveAttribute("src", "./weight-loss.jpg");
    expect(hairLossImage).toHaveAttribute("src", "./hair-loss.jpg");
  });

  it("displays correct image paths based on environment logic", () => {
    render(<EmptyState />);

    // Verify the images are rendered with some src attribute
    const weightLossImage = document.querySelector('img[alt="Weight Loss"]');
    const hairLossImage = document.querySelector('img[alt="Hair Loss"]');

    expect(weightLossImage).toHaveAttribute("src");
    expect(hairLossImage).toHaveAttribute("src");

    // In test environment (which is development by default), should not have users/ prefix
    expect(weightLossImage?.getAttribute("src")).not.toContain("users/");
    expect(hairLossImage?.getAttribute("src")).not.toContain("users/");
  });
});

describe("EmptyState Component Accessibility", () => {
  beforeEach(() => {
    render(<EmptyState />);
  });

  it("has proper semantic structure with main element", () => {
    const mainElement = screen.getByRole("main");
    expect(mainElement).toBeInTheDocument();
  });

  it("has proper heading hierarchy", () => {
    const headings = screen.getAllByRole("heading", { level: 4 });
    // Recent orders, Plans, Weight Loss, Hair Loss, Start a new plan
    expect(headings).toHaveLength(5);

    // Verify specific headings exist
    expect(
      screen.getByRole("heading", { name: "Recent orders" })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Plans" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Weight Loss" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Hair Loss" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Start a new plan" })
    ).toBeInTheDocument();
  });

  it("has accessible button elements", () => {
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);

    buttons.forEach((button) => {
      expect(button).toBeInTheDocument();
      expect(button).not.toHaveAttribute("aria-hidden", "true");
    });
  });

  it("has proper image alt attributes", () => {
    const images = document.querySelectorAll("img");
    images.forEach((image) => {
      expect(image).toHaveAttribute("alt");
      expect(image.getAttribute("alt")).toBeTruthy();
    });
  });
});
