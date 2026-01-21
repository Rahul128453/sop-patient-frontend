import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { useRouter, useParams } from "next/navigation";
import toast from "react-hot-toast";

import MessageContent from "../MessageContent";

import { useUserStore } from "@/store/useStore";
import {
  getPatientMessagesList,
  ticketMarkAsRead,
} from "@/services/thirdPartyService";
import { openZendeskWidget } from "@/hooks/useZendeskWidget";

// Mock dependencies
jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useParams: jest.fn(),
}));

jest.mock("@/store/useStore", () => ({
  useUserStore: jest.fn(),
}));

jest.mock("@/services/thirdPartyService", () => ({
  getPatientMessagesList: jest.fn(),
  ticketMarkAsRead: jest.fn(),
}));

jest.mock("@/hooks/useZendeskWidget", () => ({
  useZendeskWidget: jest.fn(),
  openZendeskWidget: jest.fn(),
}));

jest.mock("@/utils/helper", () => ({
  getDateLabelWithTime: jest.fn((_date) => "2 hours ago"),
}));

jest.mock("react-hot-toast", () => {
  const fn = jest.fn() as jest.Mock & { success: jest.Mock; error: jest.Mock };
  fn.success = jest.fn();
  fn.error = jest.fn();
  return { __esModule: true, default: fn };
});

// Mock console.log to suppress warnings during tests
const originalConsoleLog = console.log;
beforeAll(() => {
  console.log = jest.fn();
});

afterAll(() => {
  console.log = originalConsoleLog;
});

jest.mock("@/components/shared/Loader/MessageSkeleton", () => {
  return function MessageSkeleton() {
    return <div data-testid="message-skeleton">Loading messages...</div>;
  };
});

jest.mock("@/components/shared/Button", () => {
  return function Button({
    children,
    onClick,
    iconRight: _iconRight,
    size: _size,
    className,
    variant: _variant,
    ...props
  }: React.ComponentProps<"button"> & {
    iconRight?: boolean;
    size?: string;
    className?: string;
    variant?: string;
  }) {
    return (
      <button onClick={onClick} className={className} {...props}>
        {children}
      </button>
    );
  };
});

jest.mock("@/icons", () => ({
  ArrowRight: ({ className }: { className: string }) => (
    <span className={className}>→</span>
  ),
}));

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  forward: jest.fn(),
  refresh: jest.fn(),
  replace: jest.fn(),
};

const mockUser = {
  user_email: "test@example.com",
  first_name: "John",
  last_name: "Doe",
};

const mockMessages = [
  {
    id: "1",
    subject: "Test Message 1",
    status: "open",
    submitterName: "Customer Support",
    submitterId: "sub1",
    requesterId: "req1",
    requesterName: "John Doe",
    updated_at: "2023-12-01T10:00:00Z",
    created_at: "2023-12-01T09:00:00Z",
    unreadCount: 2,
    orderId: "order1",
  },
  {
    id: "2",
    subject: "Test Message 2",
    status: "pending",
    submitterName: "Dr. Smith",
    submitterId: "sub2",
    requesterId: "req2",
    requesterName: "Jane Smith",
    updated_at: "2023-12-01T11:00:00Z",
    created_at: "2023-12-01T10:30:00Z",
    unreadCount: 0,
    orderId: "order2",
  },
];

describe("MessageContent", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useParams as jest.Mock).mockReturnValue({ id: "1" });
    (useUserStore as jest.MockedFunction<typeof useUserStore>).mockReturnValue({
      user: mockUser,
    });
    (getPatientMessagesList as jest.Mock).mockResolvedValue({
      data: {
        tickets: mockMessages,
        metadata: {
          currentPage: 1,
          hasNextPage: false,
          hasPrevPage: false,
          perPage: 10,
          total: 2,
          totalPages: 1,
        },
      },
    });
    (ticketMarkAsRead as jest.Mock).mockResolvedValue({ success: true });
  });

  describe("Loading State", () => {
    it("shows loading skeleton when fetching messages", () => {
      render(<MessageContent showNoMessages={false} />);

      expect(screen.getByTestId("message-skeleton")).toBeInTheDocument();
    });
  });

  describe("Message Display", () => {
    it("renders messages list correctly", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Test Message 1")).toBeInTheDocument();
        expect(screen.getByText("Test Message 2")).toBeInTheDocument();
      });

      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    });

    it("displays unread count for messages with unread messages", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("2")).toBeInTheDocument();
      });
    });

    it("sorts messages by unread count (unread first)", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        const messageElements = screen.getAllByText(/Test Message/);
        // Has unread count
        expect(messageElements[0]).toHaveTextContent("Test Message 1");
        // No unread count
        expect(messageElements[1]).toHaveTextContent("Test Message 2");
      });
    });

    it("shows correct avatar initials based on requester name", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        // Component shows initials instead of images - find by text content
        expect(screen.getByText("JD")).toBeInTheDocument();
        expect(screen.getByText("JS")).toBeInTheDocument();

        // Verify no actual img elements are rendered since they're commented out
        expect(screen.queryAllByRole("img")).toHaveLength(0);
      });
    });
  });

  describe("Navigation", () => {
    it("shows back button and handles back navigation when showNoMessages is false", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Back")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText("Back"));
      expect(mockRouter.push).toHaveBeenCalledWith("/messages");
    });

    it("does not show back button when showNoMessages is true", () => {
      render(<MessageContent showNoMessages={true} />);

      expect(screen.queryByText("Back")).not.toBeInTheDocument();
    });

    it("navigates to message detail when message is clicked", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Test Message 1")).toBeInTheDocument();
      });

      const messageElement = screen.getByText("Test Message 1").closest("div");
      fireEvent.click(messageElement!);

      expect(mockRouter.push).toHaveBeenCalledWith(
        "/message-detail/1?order_id=order1"
      );
      expect(ticketMarkAsRead).toHaveBeenCalledWith({ ticket_id: "1" });
    });
  });

  describe("Empty State", () => {
    it("shows empty state when no messages are available", async () => {
      (getPatientMessagesList as jest.Mock).mockResolvedValue({
        data: {
          tickets: [],
          metadata: {
            currentPage: 1,
            hasNextPage: false,
            hasPrevPage: false,
            perPage: 10,
            total: 0,
            totalPages: 0,
          },
        },
      });

      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(
          screen.getByText("You have no recent messages!")
        ).toBeInTheDocument();
        expect(
          screen.getByText(
            "Reach out to our support team for further assistance."
          )
        ).toBeInTheDocument();
        expect(screen.getByText("Chat with us")).toBeInTheDocument();
      });
    });

    it("opens Zendesk widget when chat button is clicked", async () => {
      (getPatientMessagesList as jest.Mock).mockResolvedValue({
        data: {
          tickets: [],
          metadata: {
            currentPage: 1,
            hasNextPage: false,
            hasPrevPage: false,
            perPage: 10,
            total: 0,
            totalPages: 0,
          },
        },
      });

      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Chat with us")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText("Chat with us"));
      expect(openZendeskWidget).toHaveBeenCalled();
    });
  });

  describe("Pagination", () => {
    it("loads more messages on scroll when hasNextPage is true", async () => {
      (getPatientMessagesList as jest.Mock)
        .mockResolvedValueOnce({
          data: {
            tickets: mockMessages,
            metadata: {
              currentPage: 1,
              hasNextPage: true,
              hasPrevPage: false,
              perPage: 10,
              total: 20,
              totalPages: 2,
            },
          },
        })
        .mockResolvedValueOnce({
          data: {
            tickets: [
              {
                id: "3",
                subject: "Test Message 3",
                status: "open",
                submitterName: "Dr. Johnson",
                submitterId: "sub3",
                requesterId: "req3",
                requesterName: "Bob Johnson",
                updated_at: "2023-12-01T12:00:00Z",
                created_at: "2023-12-01T11:30:00Z",
                unreadCount: 1,
                orderId: "order3",
              },
            ],
            metadata: {
              currentPage: 2,
              hasNextPage: false,
              hasPrevPage: true,
              perPage: 10,
              total: 20,
              totalPages: 2,
            },
          },
        });

      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Test Message 1")).toBeInTheDocument();
      });

      const scrollContainer = screen
        .getByText("Test Message 1")
        .closest(".overflow-y-auto");

      // Simulate scroll to bottom
      Object.defineProperty(scrollContainer, "scrollHeight", { value: 1000 });
      Object.defineProperty(scrollContainer, "scrollTop", { value: 999 });
      Object.defineProperty(scrollContainer, "clientHeight", { value: 500 });

      fireEvent.scroll(scrollContainer!);

      await waitFor(() => {
        expect(getPatientMessagesList).toHaveBeenCalledTimes(2);
        expect(getPatientMessagesList).toHaveBeenLastCalledWith({
          patientEmail: "test@example.com",
          limit: 10,
          page: 2,
        });
      });
    });
  });

  describe("Error Handling", () => {
    it("handles error when fetching messages", async () => {
      (getPatientMessagesList as jest.Mock).mockRejectedValue(
        new Error("Network error")
      );

      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(
          screen.queryByTestId("message-skeleton")
        ).not.toBeInTheDocument();
      });
    });

    it("shows toast error when mark as read fails", async () => {
      (ticketMarkAsRead as jest.Mock).mockRejectedValue(
        new Error("Mark as read failed")
      );

      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Test Message 1")).toBeInTheDocument();
      });

      const messageElement = screen.getByText("Test Message 1").closest("div");
      fireEvent.click(messageElement!);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith("Error marking as read");
      });
    });
  });

  describe("User Authentication", () => {
    it("does not fetch messages when user email is not available", () => {
      (
        useUserStore as jest.MockedFunction<typeof useUserStore>
      ).mockReturnValue({
        user: { user_email: null },
      });

      render(<MessageContent showNoMessages={false} />);

      expect(getPatientMessagesList).not.toHaveBeenCalled();
    });
  });

  describe("Message Selection", () => {
    it("highlights selected message based on URL params", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        expect(screen.getByText("Test Message 1")).toBeInTheDocument();
      });

      // Find the message container that should have the highlighting class
      const messageContainers = screen.getAllByText("Test Message 1");
      const messageContainer = messageContainers[0].closest(".cursor-pointer");
      expect(messageContainer).toHaveClass("bg-forge-dark-grey-150");
    });

    it("applies correct styling for unread vs read messages", async () => {
      render(<MessageContent showNoMessages={false} />);

      await waitFor(() => {
        const johnDoeElement = screen.getByText("John Doe");
        const janeSmithElement = screen.getByText("Jane Smith");

        // John Doe has unread messages (unreadCount: 2)
        expect(johnDoeElement).toHaveClass("text-forge-dark-grey-900");

        // Jane Smith has no unread messages (unreadCount: 0)
        expect(janeSmithElement).toHaveClass("text-forge-dark-grey-700");
      });
    });
  });
});
