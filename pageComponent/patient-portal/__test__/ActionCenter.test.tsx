import React from "react";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from "@testing-library/react";

// Mock QRCodeCanvas to prevent canvas-related errors
jest.mock("qrcode.react", () => ({
  QRCodeCanvas: ({
    value,
    className,
  }: {
    value: string;
    className?: string;
  }) => (
    <div data-testid="qr-code" data-value={value} className={className}>
      QR Code Mock
    </div>
  ),
}));

jest.mock("@/graphql/services/orderService", () => ({
  fetchOrderListData: jest.fn().mockResolvedValue({
    forgeOrders: { edges: [{ node: { id: "o1", number: "1" } }] },
  }),
  forgeOrderStatusUpdate: jest.fn().mockResolvedValue({}),
}));

jest.mock("@/services/assessments/assessmentService", () => ({
  getAllPendingActions: jest.fn().mockResolvedValue({
    data: [
      {
        submission_id: "sub1",
        order_id: "o1",
        order_number: "1",
        actions: {
          real_time_photos: { status: true, url: "https://u" },
        },
      },
    ],
  }),
  updateTakePhotoLater: jest.fn().mockResolvedValue({}),
}));

jest.mock("pusher-js", () => {
  return function MockPusher() {
    return {
      subscribe: () => ({
        bind: jest.fn(),
        unbind_all: jest.fn(),
        unsubscribe: jest.fn(),
      }),
    } as never;
  };
});

jest.mock("@/store/useStore", () => ({
  useUserStore: () => ({ user: { id_status: null } }),
}));

// Prevent window.open navigation in tests
const openSpy = jest.fn();
window.open = openSpy;

// Mock console methods to prevent noise in tests
const mockConsoleLog = jest.spyOn(console, "log").mockImplementation();
const mockConsoleError = jest.spyOn(console, "error").mockImplementation();

import ActionCenter from "../ActionCenter";

describe("ActionCenter", () => {
  beforeEach(() => {
    // Set required environment variables
    process.env.NEXT_PUBLIC_PUSHER_KEY = "key";
    process.env.NEXT_PUBLIC_PUSHER_CLUSTER = "eu";
    process.env.NEXT_PUBLIC_VERIFY_KEY = "test-verify-key";

    // Clear mock calls
    mockConsoleLog.mockClear();
    mockConsoleError.mockClear();
    openSpy.mockClear();
  });

  afterAll(() => {
    // Restore console methods
    mockConsoleLog.mockRestore();
    mockConsoleError.mockRestore();
  });

  it("displays Actions needed and opens QR modal on Upload Now", async () => {
    render(<ActionCenter pageType="SUBSCRIPTION" suppressLoader />);

    await waitFor(() => {
      expect(screen.getByText(/Actions needed/i)).toBeInTheDocument();
    });

    const toastTitle = screen.getByText(/Real-Time Photo Upload Required/i);
    const toastContainer = toastTitle.closest('[role="alert"]') as HTMLElement;
    expect(toastContainer).toBeTruthy();

    const buttons = within(toastContainer).getAllByRole("button");
    const uploadBtn = buttons.find((btn) =>
      /Upload Now/i.test(btn.textContent || "")
    ) as HTMLElement;
    expect(uploadBtn).toBeTruthy();
    fireEvent.click(uploadBtn);

    await waitFor(() => {
      expect(screen.getByText(/Scan QR code/i)).toBeInTheDocument();
    });

    // Verify QR code is rendered
    expect(screen.getByTestId("qr-code")).toBeInTheDocument();
  });
});
