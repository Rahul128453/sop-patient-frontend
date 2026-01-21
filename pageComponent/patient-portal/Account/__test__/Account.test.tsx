import React from "react";
import { render, screen } from "@testing-library/react";

import Account from "@/components/pageComponent/patient-portal/Account/Account";
import { TabProps } from "@/components/shared/CustomTab/types";

// Mock CustomTab to avoid dynamic import complexity and heavy children
jest.mock("@/components/shared/CustomTab", () => {
  return {
    __esModule: true,
    default: ({ tabs }: { tabs: { tab_name: string }[] }) => (
      <div data-testid="mock-custom-tab">
        {tabs?.map((t) => <div key={t.tab_name}>{t.tab_name}</div>)}
      </div>
    ),
  };
});

// Ensure next/dynamic returns our mocked module synchronously
jest.mock("next/dynamic", () => {
  return () => {
    return (props: TabProps) => {
      const MockedCustomTab = ({ tabs }: { tabs: { tab_name: string }[] }) => (
        <div data-testid="mock-custom-tab">
          {tabs?.map((t) => <div key={t.tab_name}>{t.tab_name}</div>)}
        </div>
      );
      return React.createElement(MockedCustomTab, props);
    };
  };
});

describe("Account", () => {
  it("renders skeleton when userId is missing", () => {
    render(<Account userId={""} />);
    // Should not render heading when skeleton is shown
    expect(screen.queryByText(/Your details/i)).not.toBeInTheDocument();
  });

  it("renders heading and tabs when userId is provided", () => {
    render(<Account userId="user-123" />);

    expect(screen.getByText("My details")).toBeInTheDocument();
    // Tab labels rendered by mocked CustomTab
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Login and security")).toBeInTheDocument();
  });
});
