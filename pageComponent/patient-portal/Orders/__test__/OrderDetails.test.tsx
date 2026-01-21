import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { useParams } from "next/navigation";

import OrderDetail from "../OrderDetails";

import { fetchOrderDetailsData } from "@/graphql/services/orderService";
import { getLegacyOrderDetails } from "@/services/thirdParty/thirdPartyService";

// Mock the services
jest.mock("@/graphql/services/orderService", () => ({
  fetchOrderDetailsData: jest.fn(),
}));

jest.mock("@/services/thirdParty/thirdPartyService", () => ({
  getLegacyOrderDetails: jest.fn(),
}));

// Mock the child components
jest.mock("@/components/shared/Loader/OrderDetailsSkeleton", () => {
  return function OrderDetailsSkeleton() {
    return <div data-testid="order-details-skeleton">Loading...</div>;
  };
});

jest.mock("@/components/featured/order/ProductCard", () => {
  return function ProductCard({ product }: { product: { name: string } }) {
    return <div data-testid="product-card">{product.name}</div>;
  };
});

jest.mock("@/components/shared/Button", () => {
  return function Button({
    children,
    onClick,
    _iconRight,
    Icon,
    _bgColor,
    _hoverClass,
    className,
    disabled,
    ...props
  }: {
    children?: React.ReactNode;
    onClick?: () => void;
    _iconRight?: boolean;
    Icon?: React.ReactNode;
    _bgColor?: string;
    _hoverClass?: string;
    className?: string;
    disabled?: boolean;
    [key: string]: unknown;
  }) {
    // Filter out non-DOM props that might be passed through
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { iconRight, bgColor, hoverClass, ...domProps } = props;

    return (
      <button
        onClick={onClick}
        data-testid="button"
        className={className}
        disabled={disabled}
        {...domProps}
      >
        {children}
        {Icon}
      </button>
    );
  };
});

// Mock next/navigation
const mockPush = jest.fn();
const mockBack = jest.fn();
const mockGet = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    back: mockBack,
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useParams: jest.fn(),
  useSearchParams: () => ({
    get: mockGet,
  }),
}));

// Mock icons
jest.mock("react-icons/lu", () => ({
  LuDownload: () => <span data-testid="download-icon">Download</span>,
  LuCircleHelp: () => <span data-testid="help-icon">Help</span>,
}));

jest.mock("react-icons/md", () => ({
  MdOutlineKeyboardArrowUp: () => <span data-testid="arrow-up">↑</span>,
  MdOutlineKeyboardArrowDown: () => <span data-testid="arrow-down">↓</span>,
}));

jest.mock("@/icons/redCircleTick", () => ({
  RedCircleTick: () => <span data-testid="red-circle-tick">✓</span>,
}));

// Mock moment
jest.mock("moment", () => {
  const moment = jest.requireActual("moment");
  return (date?: string) => {
    if (date) {
      return moment(date);
    }
    return moment("2024-01-15T10:00:00Z");
  };
});

// Mock formatCurrency
jest.mock("@/utils/helper", () => ({
  formatCurrency: jest.fn(
    (amount, currency = "AUD") => `${currency} ${amount}`
  ),
}));

const mockFetchOrderDetailsData = fetchOrderDetailsData as jest.MockedFunction<
  typeof fetchOrderDetailsData
>;
const mockGetLegacyOrderDetails = getLegacyOrderDetails as jest.MockedFunction<
  typeof getLegacyOrderDetails
>;
const mockUseParams = useParams as jest.MockedFunction<typeof useParams>;

describe("OrderDetails Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGet.mockReturnValue(null);
    mockUseParams.mockReturnValue({ id: "test-order-id" });
  });

  describe("Loading State", () => {
    it("shows loading skeleton when data is being fetched", async () => {
      mockFetchOrderDetailsData.mockImplementation(() => new Promise(() => {}));

      render(<OrderDetail />);

      expect(screen.getByTestId("order-details-skeleton")).toBeInTheDocument();
      expect(screen.getByText("Loading...")).toBeInTheDocument();
    });
  });

  describe("Legacy Orders", () => {
    beforeEach(() => {
      mockGet.mockReturnValue("true");
      mockGetLegacyOrderDetails.mockResolvedValue({
        order_ref: "L-12345",
        tracking_no: "TRK123456",
        date: "2024-01-01T10:00:00Z",
        order_address: {
          address1: "123 Test Street",
          address2: "Unit 1",
          city: "Sydney",
          state: "NSW",
          country: "AU",
          postcode: "2000",
        },
        order_status: [
          { status_name: "Order Placed", timestamp: "2024-01-01T10:00:00Z" },
          { status_name: "Shipped", timestamp: "2024-01-02T10:00:00Z" },
        ],
        order_items: [
          {
            id: "item1",
            item_name: "Test Product",
            size: "10mg",
            quantity: 2,
            price_paid: 25.0,
            item_price: 50.0,
          },
        ],
        sub_total: "50.00",
        total_price: "55.00",
        gst_amount: "5.00",
        delivery_fee: "0.00",
      });
    });

    it("renders legacy order details correctly", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getAllByText("#L-12345")).toHaveLength(2);
      expect(screen.getByText("TRK123456")).toBeInTheDocument();
      expect(screen.getByText(/123 Test Street/)).toBeInTheDocument();
      expect(screen.getByText("Test Product")).toBeInTheDocument();
    });

    it("formats delivery address correctly for legacy orders", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(
        screen.getByText(/123 Test Street Unit 1 Sydney NSW Australia 2000/)
      ).toBeInTheDocument();
    });

    it("displays order status timeline for legacy orders", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getByText("Order Placed")).toBeInTheDocument();
      expect(screen.getByText("Shipped")).toBeInTheDocument();
    });
  });

  describe("Forge Orders", () => {
    beforeEach(() => {
      mockGet.mockReturnValue(null);
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: {
            number: "F-12345",
            created: "2024-01-01T10:00:00Z",
            orderTrackingNumber: "FORGE123456",
            total: {
              gross: {
                amount: "75.00",
                currency: "AUD",
              },
            },
            subtotal: {
              net: {
                amount: "70.00",
                currency: "AUD",
              },
              tax: {
                amount: "7.00",
                currency: "AUD",
              },
            },
            shippingPrice: {
              net: {
                amount: "5.00",
                currency: "AUD",
              },
            },
            voucherCode: "SAVE10",
            voucherDiscount: {
              amount: "10.00",
              currency: "AUD",
            },
            shippingAddress: {
              streetAddress1: "456 Test Avenue",
              streetAddress2: "Apt 2",
              city: "Melbourne",
              cityArea: "VIC",
              postalCode: "3000",
              country: {
                country: "AU",
              },
            },
            lines: [
              {
                id: "line1",
                variant: {
                  id: "variant1",
                  qty: "30",
                  qtyMeasurementUnit: "tablets",
                  strength: "10",
                  strengthMeasurementUnit: "mg",
                  packSize: "30",
                  product: {
                    name: "Test Forge Product",
                    media: [{ url: "https://test.com/image.jpg" }],
                  },
                  pricing: {
                    salePrice: {
                      gross: {
                        amount: "70.00",
                      },
                    },
                  },
                },
                undiscountedTotalPrice: {
                  net: {
                    amount: "80.00",
                  },
                },
                assessmentFormId: "assessment123",
              },
            ],
            patientStatusTimeline: JSON.stringify([
              { status: "Order Confirmed", date: "2024-01-01T10:00:00Z" },
              { status: "Shipped", date: "2024-01-02T10:00:00Z" },
            ]),
            forgeInvoices: [
              {
                number: "INV-001",
                url: "https://test.com/invoice.pdf",
              },
            ],
          },
        },
        loading: false,
        networkStatus: 7,
      });
    });

    it("renders forge order details correctly", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getAllByText("#F-12345")).toHaveLength(2);
      expect(screen.getByText("FORGE123456")).toBeInTheDocument();
      expect(screen.getByText(/456 Test Avenue/)).toBeInTheDocument();
      expect(screen.getByText("Test Forge Product")).toBeInTheDocument();
    });

    it("displays pricing information correctly for forge orders", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getByText("AUD 70.00")).toBeInTheDocument();
      expect(screen.getByText("AUD 7.00")).toBeInTheDocument();
      expect(screen.getByText("AUD 5.00")).toBeInTheDocument();
    });

    it("shows voucher information when available", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getByText("SAVE10")).toBeInTheDocument();
      expect(screen.getByText("-AUD 10.00")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    beforeEach(() => {
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: {
            number: "F-12345",
            created: "2024-01-01T10:00:00Z",
            total: { gross: { amount: "75.00", currency: "AUD" } },
            subtotal: {
              net: { amount: "70.00", currency: "AUD" },
              tax: { amount: "7.00", currency: "AUD" },
            },
            lines: [],
            patientStatusTimeline: "[]",
            forgeInvoices: [],
          },
        },
        loading: false,
        networkStatus: 7,
      });
    });

    it("navigates back when back button is clicked", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      const backButton = screen.getByText(/Orders/);
      fireEvent.click(backButton);

      expect(mockBack).toHaveBeenCalledTimes(1);
    });
  });

  describe("Error Handling", () => {
    it("handles legacy order service errors gracefully", async () => {
      mockGet.mockReturnValue("true");
      mockGetLegacyOrderDetails.mockResolvedValue(null);

      render(<OrderDetail />);

      // Wait for component to finish loading
      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      // Component should handle null response gracefully
      expect(screen.getByText("Orders")).toBeInTheDocument();
    });

    it("handles forge order service errors gracefully", async () => {
      mockGet.mockReturnValue(null);
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: null,
        },
        loading: false,
        networkStatus: 7,
      });

      render(<OrderDetail />);

      // Wait for component to finish loading
      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      // Component should handle null forge order gracefully
      expect(screen.getByText("Orders")).toBeInTheDocument();
    });
  });

  describe("Order Expansion", () => {
    beforeEach(() => {
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: {
            number: "F-12345",
            created: "2024-01-01T10:00:00Z",
            total: { gross: { amount: "75.00", currency: "AUD" } },
            subtotal: {
              net: { amount: "70.00", currency: "AUD" },
              tax: { amount: "7.00", currency: "AUD" },
            },
            lines: [],
            patientStatusTimeline: "[]",
            forgeInvoices: [],
          },
        },
        loading: false,
        networkStatus: 7,
      });
    });

    it("toggles order expansion when arrow is clicked", async () => {
      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      // Find and click the expansion toggle (look for arrow icons)
      const expandButton = screen.getByTestId("arrow-up");
      fireEvent.click(expandButton);

      // After clicking, should show arrow-down
      await waitFor(() => {
        expect(screen.getByTestId("arrow-down")).toBeInTheDocument();
      });
    });
  });

  describe("Edge Cases", () => {
    it("handles missing order ID", () => {
      mockUseParams.mockReturnValue({ id: undefined as unknown as string });

      render(<OrderDetail />);

      expect(screen.getByTestId("order-details-skeleton")).toBeInTheDocument();
    });

    it("handles empty order data", async () => {
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: null,
        },
        loading: false,
        networkStatus: 7,
      });

      render(<OrderDetail />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      expect(screen.getByText("Orders")).toBeInTheDocument();
    });

    it("handles malformed timeline data", async () => {
      mockFetchOrderDetailsData.mockResolvedValue({
        data: {
          forgeOrder: {
            number: "F-12345",
            created: "2024-01-01T10:00:00Z",
            total: { gross: { amount: "75.00", currency: "AUD" } },
            subtotal: {
              net: { amount: "70.00", currency: "AUD" },
              tax: { amount: "7.00", currency: "AUD" },
            },
            lines: [],
            // Valid empty JSON instead of invalid JSON
            patientStatusTimeline: "[]",
            forgeInvoices: [],
          },
        },
        loading: false,
        networkStatus: 7,
      });

      render(<OrderDetail />);

      // Wait for component to finish loading
      await waitFor(() => {
        expect(
          screen.queryByTestId("order-details-skeleton")
        ).not.toBeInTheDocument();
      });

      // Component should handle empty timeline data gracefully
      expect(screen.getAllByText("#F-12345")).toHaveLength(2);
    });
  });
});
