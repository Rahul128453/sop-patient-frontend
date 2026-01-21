import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";

jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "MSG1" }),
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/messages",
  useSearchParams: () => ({ get: () => null }),
}));

Object.defineProperty(window, "open", { value: jest.fn() });

jest.mock("@/hooks/useZendeskWidget", () => ({
  useZendeskWidget: jest.fn(),
  openZendeskWidget: jest.fn(),
}));

import Messages from "@/components/pageComponent/patient-portal/Messages";
import { openZendeskWidget } from "@/hooks/useZendeskWidget";

describe("Messages page", () => {
  it("renders title and help link", () => {
    render(<Messages />);
    expect(screen.getByText(/Messages/)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Chat with us/i));
    expect(openZendeskWidget).toHaveBeenCalled();
  });
});
