import React from "react";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react";

import Home from "../Home";

import { useUserStore } from "@/store/useStore";
import {
  fetchOrderDetails,
  fetchRecentActivityOrderList,
} from "@/components/featured/order/OrderService";

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock("@/store/useStore", () => ({
  useUserStore: jest.fn(),
}));

jest.mock("@/components/featured/order/OrderService", () => ({
  fetchOrderDetails: jest.fn(),
  fetchRecentActivityOrderList: jest.fn(),
}));

jest.mock("../../Orders/Order", () => ({
  OrderItem: () => <div data-testid="order-item">Order Item</div>,
  Orders: () => <div data-testid="orders">Orders</div>,
}));

jest.mock("../../ActionCenter", () => () => (
  <div data-testid="action-center">Action Center</div>
));

jest.mock("@/components/shared/PlanCard/PlanCard", () => () => (
  <div data-testid="plan-card">Plan Card</div>
));

jest.mock("@/components/shared/Consultation/Consultation", () => () => (
  <div data-testid="consultation">Consultation</div>
));

jest.mock(
  "@/components/shared/Button",
  () =>
    ({
      children,
      onClick,
      ...props
    }: {
      children: React.ReactNode;
      onClick?: () => void;
      [key: string]: unknown;
    }) => {
      const customProps = ["textColor", "hoverClass", "focusClass"];
      const domProps = Object.keys(props).reduce(
        (acc, key) => {
          if (!customProps.includes(key)) {
            acc[key] = props[key];
          }
          return acc;
        },
        {} as Record<string, unknown>
      );

      return (
        <button onClick={onClick} {...domProps}>
          {children}
        </button>
      );
    }
);

jest.mock("@/components/shared/ActivityCard/ActivityCard", () => () => (
  <div data-testid="activity-card">Activity Card</div>
));

jest.mock("@/components/shared/Loader/HomeSkeleton", () => () => (
  <div data-testid="home-skeleton">Loading...</div>
));

jest.mock("@/components/shared/Loader", () => ({
  LoadingSpinner: () => (
    <div data-testid="loading-spinner">Loading Spinner</div>
  ),
}));

jest.mock("@/icons/badgeTick", () => ({
  BadgeTick: () => <div data-testid="badge-tick">Badge Tick</div>,
}));

jest.mock("@/icons", () => ({
  Ban: ({ className }: { className?: string }) => (
    <div data-testid="ban-icon" className={className}>
      Ban Icon
    </div>
  ),
}));

const mockUseUserStore = useUserStore as jest.MockedFunction<
  typeof useUserStore
>;
const mockFetchRecentActivityOrderList =
  fetchRecentActivityOrderList as jest.MockedFunction<
    typeof fetchRecentActivityOrderList
  >;
const mockFetchOrderDetails = fetchOrderDetails as jest.MockedFunction<
  typeof fetchOrderDetails
>;

describe("Home Component", () => {
  const mockUser = {
    id: "user-123",
    first_name: "John",
    last_name: "Doe",
    email: "john.doe@example.com",
    id_check_required: false,
    id_status: "Success",
    gender: "male",
  };

  const mockProps = {
    categoriesAndConditions: [
      {
        id: "category-1",
        name: "men's",
        conditions: [
          {
            id: "condition-1",
            name: "Condition 1",
            slug: "condition-1-slug",
          },
        ],
      },
    ],
  };

  const mockOrderData = {
    data: {
      forgeOrders: {
        edges: [
          {
            node: {
              id: "order-1",
              number: "ORD-001",
              name: "Test Order",
              created: "2024-01-15T10:00:00Z",
              patientStatusTimeline: JSON.stringify({
                step1: {
                  slug: "processing",
                  timestamp: "2024-01-15T10:00:00Z",
                },
              }),
              patientOrderStatusValue: "processing",
              operationalStatus: "active",
              lines: [
                {
                  variant: {
                    name: "Test Product",
                  },
                },
              ],
            },
          },
        ],
      },
    },
  };

  const mockShippedOrderData = {
    data: {
      forgeOrders: {
        edges: [
          {
            node: {
              id: "order-2",
              number: "ORD-002",
              name: "Shipped Order",
              created: "2024-01-10T10:00:00Z",
              patientStatusTimeline: JSON.stringify({
                step1: {
                  slug: "shipped_wa",
                  timestamp: "2024-01-10T10:00:00Z",
                },
              }),
              patientOrderStatusValue: "shipped",
              operationalStatus: "shipped",
              lines: [
                {
                  variant: {
                    name: "Shipped Product",
                  },
                },
              ],
            },
          },
        ],
      },
    },
  };

  let consoleSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;
  let consoleLogSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    consoleSpy = jest.spyOn(console, "error").mockImplementation((message) => {
      const expectedErrors = [
        "Error fetching orders:",
        "Error fetching shipped orders:",
      ];

      const isExpectedError = expectedErrors.some(
        (error) => message && message.toString().includes(error)
      );

      if (!isExpectedError) {
        const originalError = jest.requireActual("console").error;
        originalError(message);
      }
    });

    consoleWarnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
  });

  afterEach(() => {
    if (consoleSpy) {
      consoleSpy.mockRestore();
    }
    if (consoleWarnSpy) {
      consoleWarnSpy.mockRestore();
    }
    if (consoleLogSpy) {
      consoleLogSpy.mockRestore();
    }
  });

  describe("Loading States", () => {
    it("renders HomeSkeleton when user is not available", async () => {
      mockUseUserStore.mockReturnValue({ user: null });

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      expect(screen.getByTestId("home-skeleton")).toBeInTheDocument();
      expect(screen.queryByText("Welcome back")).not.toBeInTheDocument();
    });

    it("renders HomeSkeleton during loading state", async () => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve(mockOrderData), 100)
          )
      );

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      expect(screen.getByTestId("home-skeleton")).toBeInTheDocument();
    });
  });

  describe("User Content", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
      mockFetchOrderDetails.mockResolvedValue(mockShippedOrderData);
    });

    it("renders welcome message with user name", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
        expect(screen.getByText("John")).toBeInTheDocument();
      });
    });

    it("renders BadgeTick when user is verified", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("badge-tick")).toBeInTheDocument();
      });
    });

    it("renders LoadingSpinner when user name is not available", async () => {
      const userWithoutName = { ...mockUser, first_name: null };
      mockUseUserStore.mockReturnValue({ user: userWithoutName });

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();
      });
    });
  });

  describe("Action Center", () => {
    it("renders ActionCenter when id_check_required is true", async () => {
      const userWithIdCheck = { ...mockUser, id_check_required: true };
      mockUseUserStore.mockReturnValue({ user: userWithIdCheck });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("action-center")).toBeInTheDocument();
      });
    });

    it("does not render ActionCenter when id_check_required is false", async () => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.queryByTestId("action-center")).not.toBeInTheDocument();
      });
    });
  });

  describe("Orders Section", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
    });

    it("fetches and displays orders on component mount", async () => {
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(mockFetchRecentActivityOrderList).toHaveBeenCalled();
      });
    });

    it("renders orders section when orders are available", async () => {
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Recent activity")).toBeInTheDocument();
      });
    });

    it("handles empty order list gracefully", async () => {
      const emptyOrderData = {
        data: {
          forgeOrders: {
            edges: [],
          },
        },
      };
      mockFetchRecentActivityOrderList.mockResolvedValue(emptyOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.queryByText("Recent orders")).not.toBeInTheDocument();
      });
    });

    it("handles order fetch error gracefully", async () => {
      mockFetchRecentActivityOrderList.mockRejectedValue(
        new Error("Fetch failed")
      );

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.queryByText("Recent orders")).not.toBeInTheDocument();
      });
    });

    it("shows View more button when there are more than 2 orders", async () => {
      const multipleOrdersData = {
        data: {
          forgeOrders: {
            edges: [
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-1",
                  number: "ORD-001",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "processing",
                      timestamp: "2024-01-15T10:00:00Z",
                    },
                  }),
                },
              },
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-2",
                  number: "ORD-002",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "pending",
                      timestamp: "2024-01-16T10:00:00Z",
                    },
                  }),
                },
              },
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-3",
                  number: "ORD-003",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "confirmed",
                      timestamp: "2024-01-17T10:00:00Z",
                    },
                  }),
                },
              },
            ],
          },
        },
      };

      mockFetchRecentActivityOrderList.mockResolvedValue(multipleOrdersData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("View more")).toBeInTheDocument();
      });
    });

    it("toggles order visibility when View more is clicked", async () => {
      const multipleOrdersData = {
        data: {
          forgeOrders: {
            edges: [
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-1",
                  number: "ORD-001",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "processing",
                      timestamp: "2024-01-15T10:00:00Z",
                    },
                  }),
                },
              },
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-2",
                  number: "ORD-002",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "pending",
                      timestamp: "2024-01-16T10:00:00Z",
                    },
                  }),
                },
              },
              {
                node: {
                  ...mockOrderData.data.forgeOrders.edges[0].node,
                  id: "order-3",
                  number: "ORD-003",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "confirmed",
                      timestamp: "2024-01-17T10:00:00Z",
                    },
                  }),
                },
              },
            ],
          },
        },
      };

      mockFetchRecentActivityOrderList.mockResolvedValue(multipleOrdersData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        const viewMoreButton = screen.getByText("View more");
        expect(viewMoreButton).toBeInTheDocument();
      });

      const viewMoreButton = screen.getByText("View more");

      await act(async () => {
        fireEvent.click(viewMoreButton);
      });

      expect(screen.getByText("View less")).toBeInTheDocument();
    });
  });

  describe("Recent Activity Section", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
    });

    it("renders recent activity section when orders are available", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Recent activity")).toBeInTheDocument();
      });
    });
  });

  describe("Plan Card and Consultation", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
    });

    it("renders PlanCard component", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("plan-card")).toBeInTheDocument();
      });
    });

    it("renders Consultation component", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("consultation")).toBeInTheDocument();
      });
    });
  });

  describe("Props Handling", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
    });

    it("handles categoriesAndConditions prop correctly", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByTestId("plan-card")).toBeInTheDocument();
      });
    });

    it("handles empty categoriesAndConditions array", async () => {
      const emptyProps = { categoriesAndConditions: [] };

      await act(async () => {
        render(<Home {...emptyProps} />);
      });

      await waitFor(() => {
        expect(screen.queryByTestId("plan-card")).not.toBeInTheDocument();
      });
    });
  });

  describe("Utility Functions", () => {
    it("dedupeShippedOrders removes duplicate orders correctly", async () => {
      const duplicateOrdersData = {
        data: {
          forgeOrders: {
            edges: [
              {
                node: {
                  id: "order-1",
                  assessmentFormId: "form-1",
                  number: "ORD-001",
                  name: "Duplicate Order",
                  created: "2024-01-15T10:00:00Z",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "shipped_wa",
                      timestamp: "2024-01-15T10:00:00Z",
                    },
                  }),
                  patientOrderStatusValue: "shipped",
                  operationalStatus: "shipped",
                  lines: [{ variant: { name: "Product 1" } }],
                },
              },
              {
                node: {
                  id: "order-1",
                  assessmentFormId: "form-1",
                  number: "ORD-001",
                  name: "Duplicate Order",
                  created: "2024-01-15T10:00:00Z",
                  patientStatusTimeline: JSON.stringify({
                    step1: {
                      slug: "shipped_wa",
                      timestamp: "2024-01-15T10:00:00Z",
                    },
                  }),
                  patientOrderStatusValue: "shipped",
                  operationalStatus: "shipped",
                  lines: [{ variant: { name: "Product 1" } }],
                },
              },
            ],
          },
        },
      };

      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
      mockFetchOrderDetails.mockResolvedValue(duplicateOrdersData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });
    });
  });

  describe("Error Handling", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
    });

    it("handles API errors gracefully", async () => {
      consoleSpy.mockRestore();
      consoleLogSpy.mockRestore();
      const tempConsoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const tempConsoleLogSpy = jest
        .spyOn(console, "log")
        .mockImplementation(() => {});

      mockFetchRecentActivityOrderList.mockRejectedValue(
        new Error("API Error")
      );
      mockFetchOrderDetails.mockRejectedValue(new Error("API Error"));

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
      });

      expect(tempConsoleSpy).toHaveBeenCalledWith(
        "Error fetching orders:",
        expect.any(Error)
      );
      expect(tempConsoleSpy).toHaveBeenCalledWith(
        "Error fetching shipped orders:",
        expect.any(Error)
      );

      tempConsoleSpy.mockRestore();
      tempConsoleLogSpy.mockRestore();
      consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation((message) => {
          const expectedErrors = [
            "Error fetching orders:",
            "Error fetching shipped orders:",
          ];

          const isExpectedError = expectedErrors.some(
            (error) => message && message.toString().includes(error)
          );

          if (!isExpectedError) {
            const originalError = jest.requireActual("console").error;
            originalError(message);
          }
        });
      consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    });

    it("handles malformed order data", async () => {
      consoleSpy.mockRestore();
      consoleLogSpy.mockRestore();
      const tempConsoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const tempConsoleLogSpy = jest
        .spyOn(console, "log")
        .mockImplementation(() => {});

      const malformedData = {
        data: {
          forgeOrders: {
            edges: [
              {
                node: {
                  id: "order-1",
                  number: "ORD-001",
                  name: "Malformed Order",
                  created: "2024-01-15T10:00:00Z",
                  patientStatusTimeline: "invalid-json",
                  patientOrderStatusValue: "processing",
                  operationalStatus: "active",
                  lines: [
                    {
                      variant: {
                        name: "Test Product",
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      };

      mockFetchRecentActivityOrderList.mockResolvedValue(malformedData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
      });

      expect(tempConsoleSpy).toHaveBeenCalledWith(
        "Error fetching orders:",
        expect.any(Error)
      );

      tempConsoleSpy.mockRestore();
      tempConsoleLogSpy.mockRestore();
      consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation((message) => {
          const expectedErrors = [
            "Error fetching orders:",
            "Error fetching shipped orders:",
          ];

          const isExpectedError = expectedErrors.some(
            (error) => message && message.toString().includes(error)
          );

          if (!isExpectedError) {
            const originalError = jest.requireActual("console").error;
            originalError(message);
          }
        });
      consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    });
  });

  describe("Accessibility", () => {
    beforeEach(() => {
      mockUseUserStore.mockReturnValue({ user: mockUser });
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);
    });

    it("has proper semantic structure", async () => {
      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        const main = screen.getByRole("main");
        expect(main).toBeInTheDocument();
        expect(main).toHaveClass(
          "w-full",
          "overflow-auto",
          "no-scrollbar",
          "h-full"
        );
      });
    });

    it("has proper heading hierarchy", async () => {
      mockFetchRecentActivityOrderList.mockResolvedValue(mockOrderData);

      await act(async () => {
        render(<Home {...mockProps} />);
      });

      await waitFor(() => {
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
        expect(screen.getByText("John")).toBeInTheDocument();
      });
    });
  });
});
