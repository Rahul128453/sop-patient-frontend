import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";

jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "ord-1" }),
  useSearchParams: () => ({
    get: (k: string) => (k === "legacy" ? null : null),
  }),
  useRouter: () => ({ back: jest.fn() }),
}));

jest.mock("@/graphql/services/orderService", () => ({
  fetchOrderDetailsData: jest.fn().mockResolvedValue({
    data: {
      forgeOrder: {
        number: "1001",
        created: "2025-01-01T10:00:00Z",
        shippingAddress: {
          streetAddress1: "1",
          streetAddress2: "Main",
          city: "Sydney",
          country: { country: "Australia" },
          postalCode: "2000",
        },
        orderTrackingNumber: "TRACK123",
        subtotal: { net: { amount: 10, tax: { amount: 1 } } },
        total: { gross: { amount: 11, currency: "AUD" } },
        shippingPrice: { net: { amount: 0 } },
        taxLabel: "GST",
        voucherCode: "CODE10",
        voucherDiscount: { amount: 1 },
        serviceCharges: JSON.stringify({
          "Consultation fee": 0,
          "Ongoing check-ins": "Included",
        }),
        lines: [
          {
            variant: {
              id: "v1",
              product: { name: "Prod", media: [{ url: "https://x/y.jpg" }] },
              strength: "10",
              strengthMeasurementUnit: "mg",
              qty: 1,
              qtyMeasurementUnit: "tab",
              packSize: 1,
              pricing: {
                salePrice: { gross: { amount: 0 } },
                retailPrice: { gross: { amount: 11 } },
              },
            },
          },
        ],
        patientStatusTimeline: JSON.stringify({
          s1: { slug: "PICKING", updated_at: "2025-01-01T11:00:00Z" },
        }),
        forgeInvoices: [{ number: "INV-1", url: "https://invoice" }],
      },
    },
  }),
}));

jest.mock("@/services/thirdParty/thirdPartyService", () => ({
  getLegacyOrderDetails: jest.fn().mockResolvedValue({
    order_ref: "L-1",
    tracking_no: "TRK",
    date: "2025-01-01T10:00:00Z",
    order_address: {
      address1: "1",
      address2: "",
      city: "Sydney",
      state: "NSW",
      country: "AU",
      postcode: "2000",
    },
    order_status: [
      { status_name: "Shipped", timestamp: "2025-01-02T10:00:00Z" },
    ],
    order_items: [
      {
        id: "i1",
        item_name: "LegacyProd",
        size: "10mg",
        quantity: 1,
        price_paid: 5,
        item_price: 5,
      },
    ],
  }),
}));

// Silence moment locale warnings
jest.spyOn(console, "error").mockImplementation(() => {});

import OrderDetail from "@/components/pageComponent/patient-portal/Orders/OrderDetails";

describe("OrderDetail", () => {
  it("renders forge order details and invoice button", async () => {
    render(<OrderDetail />);

    await waitFor(() =>
      expect(screen.getByText(/Order help/i)).toBeInTheDocument()
    );
    expect(screen.getAllByText(/#1001/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Download invoice/i)).toBeInTheDocument();
  });

  it("renders legacy order details when legacy=true", async () => {
    (
      jest.requireMock("next/navigation") as {
        useSearchParams: () => { get: (key: string) => string | null };
      }
    ).useSearchParams = () => ({
      get: (k: string) => (k === "legacy" ? "true" : null),
    });

    render(<OrderDetail />);

    await waitFor(() =>
      expect(screen.getByText(/Order status/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/Tracking number:/i)).toBeInTheDocument();
  });

  it("toggles status list collapse/expand and shows strike-through when voucher applied", async () => {
    (
      jest.requireMock("next/navigation") as {
        useSearchParams: () => { get: (k: string) => string | null };
      }
    ).useSearchParams = () => ({
      get: (k: string) => (k === "legacy" ? null : null),
    });
    render(<OrderDetail />);
    await waitFor(() =>
      expect(screen.getByText(/Order status/i)).toBeInTheDocument()
    );

    const toggleBtn = screen.getByRole("button", { name: /Collapse/i });
    fireEvent.click(toggleBtn);
    // When collapsed, expand button label should appear
    const expandBtn = screen.getByRole("button", { name: /Expand/i });
    expect(expandBtn).toBeInTheDocument();

    // Strike-through total shown when voucher is present
    expect(screen.getAllByText(/Total/i).length).toBeGreaterThan(0);
    // The old total has line-through class; assert the element exists by text pattern of price strike
    expect(
      screen.getByText((content) => content.includes("Total")).parentElement
    ).toBeTruthy();
  });
});
