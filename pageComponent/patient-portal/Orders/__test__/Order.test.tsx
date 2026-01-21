import React from "react";
import { render, screen, waitFor } from "@testing-library/react";

jest.mock("@/graphql/services/orderService", () => ({
  fetchOrderListData: jest.fn().mockResolvedValue({
    forgeOrders: {
      edges: [
        {
          node: {
            id: "o1",
            name: "Order 1",
            patientOrderStatusValue: "Processing",
            operationalStatus: "CREATED",
            operationalStatusValue: "Created",
            lines: [
              {
                assessmentFormId: "af1",
                quantity: "1",
                qtyMeasurementUnit: "pc",
                variant: {
                  product: { media: [{ url: "/img.jpg" }] },
                  name: "Product A",
                  qty: "1",
                  qtyMeasurementUnit: "pk",
                  pricing: {
                    retailPrice: { gross: { amount: "10", currency: "USD" } },
                  },
                },
              },
            ],
          },
        },
      ],
    },
  }),
}));

jest.mock("@/services/thirdParty/thirdPartyService", () => ({
  getOrderHistory: jest.fn().mockResolvedValue({ data: [] }),
}));

jest.mock("@/store/useStore", () => ({
  useUserStore: () => ({ user: { legacy_member_id: null } }),
}));

jest.mock("@/components/featured/order/AllOrders", () => ({
  __esModule: true,
  default: ({ orderList }: { orderList: never[] }) => (
    <div data-testid="all-orders-stub">count:{orderList?.length}</div>
  ),
}));

import Order from "../Order";

describe("Orders page", () => {
  it("fetches orders and renders list via stub", async () => {
    render(<Order />);

    await waitFor(() => {
      expect(screen.getByTestId("all-orders-stub")).toHaveTextContent(
        "count:1"
      );
    });
  });
});
