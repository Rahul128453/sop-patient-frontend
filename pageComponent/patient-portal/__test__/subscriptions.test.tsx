import React from "react";
import { render, screen, waitFor } from "@testing-library/react";

jest.mock("@/components/featured/order/SubscriptionService", () => ({
  fetchSubscriptionOrderList: jest.fn().mockResolvedValue({
    data: {
      forgeOrders: {
        edges: [
          {
            node: {
              id: "s1",
              number: "123",
              subscriptionSharedData: {
                nextRefillDate: "2025-08-08",
                subscriptionStatus: "ACTIVE",
                currentStatusDate: "2025-08-01",
                currentStatusValue: "Delivered",
                nextCheckInDate: "2025-09-01",
                currentStatus: "OK",
                frequency: { displayValue: "4 weeks", id: "f1" },
                subscriptionPlan: {
                  name: "Plan A",
                  subscriptionType: "STEP_UP",
                },
              },
            },
          },
        ],
      },
    },
  }),
}));

jest.mock("@/store/useStore", () => ({
  useUserStore: () => ({ user: { id_check_required: false } }),
}));

import Subscriptions from "../subscriptions";

describe("Subscriptions page", () => {
  it("loads and displays subscription card", async () => {
    render(<Subscriptions />);

    await waitFor(() => {
      expect(screen.getByText(/#123/)).toBeInTheDocument();
    });
  });
});
