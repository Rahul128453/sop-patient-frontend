import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

jest.mock("@/components/shared/Modal/healthAdd", () => ({
  __esModule: true,
  default: ({ isOpen, onClose }: never) =>
    isOpen ? (
      <div role="dialog">
        <button onClick={onClose}>close</button>
      </div>
    ) : null,
}));

import HealthProfile from "@/components/pageComponent/patient-portal/HealthProfile";

describe("HealthProfile", () => {
  it("renders tables and opens/closes modal", () => {
    render(<HealthProfile />);

    expect(screen.getByText(/Health profile/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole("heading", { name: /Medications/i }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("heading", { name: /Medical conditions/i }).length
    ).toBeGreaterThan(0);

    // Click the Allergies Add button
    fireEvent.click(screen.getByRole("button", { name: /Add$/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.click(screen.getByText(/close/i));
  });
});
