import React from "react";
// eslint-disable-next-line import/order
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from "@testing-library/react";

jest.mock("next/navigation", () => ({ useParams: () => ({ id: "TKT1" }) }));

jest.mock("@/store/useStore", () => ({
  useUserStore: () => ({
    user: { first_name: "A", last_name: "B", user_email: "a@b.com" },
  }),
}));

const fetchOrderDetailsMock = jest.fn().mockResolvedValue({
  data: { forgeOrder: { operationalStatus: "AWAITING_PT_RESPONSE_PR" } },
});
jest.mock("@/components/featured/order/OrderService", () => ({
  fetchOrderDetails: (...args: Parameters<typeof fetchOrderDetailsMock>) =>
    fetchOrderDetailsMock(...args),
}));

const updateOrderStatusMock = jest.fn().mockResolvedValue({});
jest.mock("@/graphql/services/orderService", () => ({
  updateOrderStatus: (...args: Parameters<typeof updateOrderStatusMock>) =>
    updateOrderStatusMock(...args),
}));

jest.mock("@/services/thirdPartyService", () => ({
  getPatientMessagesCommentsList: jest.fn().mockResolvedValue({
    data: [
      {
        id: "1",
        author_name: "Agent",
        plain_body: "Hi",
        html_body: "<p>Hi</p>",
        author_email: "ag@e.com",
        created_at: new Date().toISOString(),
        attachments: [],
        public: true,
      },
    ],
  }),
  fetchZendeskSingleTicket: jest.fn().mockResolvedValue({
    ticket: {
      subject: "Subject",
      created_at: new Date().toISOString(),
      status: "open",
      updated_at: new Date().toISOString(),
    },
  }),
  createNewMessagesComment: jest.fn().mockResolvedValue({}),
  zendeskPhotoUpload: jest.fn().mockResolvedValue({
    data: {
      token: "tok",
      attachments: [{ url: "u", id: "i", file_name: "f.png" }],
    },
  }),
}));

jest.mock("react-hot-toast", () => {
  const fn = jest.fn() as jest.Mock & { success: jest.Mock; error: jest.Mock };
  fn.success = jest.fn();
  fn.error = jest.fn();
  return { __esModule: true, default: fn };
});

import toast from "react-hot-toast";
import type { Mocked } from "jest-mock";

import MessageChat from "@/components/pageComponent/patient-portal/MessageChat";

describe("MessageChat", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders fetched comments and sends message", async () => {
    render(<MessageChat order_id="ord1" />);

    await waitFor(() =>
      expect(screen.getByText(/Subject/)).toBeInTheDocument()
    );

    const input = screen.getByPlaceholderText(/Write your message/i);
    fireEvent.change(input, { target: { value: "Hello" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(screen.getByText(/Hello/)).toBeInTheDocument();
  });

  it("shows toast on fetch comments error", async () => {
    const thirdParty = jest.requireMock("@/services/thirdPartyService") as {
      getPatientMessagesCommentsList: jest.Mock;
    };
    thirdParty.getPatientMessagesCommentsList.mockRejectedValueOnce(
      new Error("err")
    );

    render(<MessageChat order_id="ord1" />);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Error fetching comments")
    );
  });

  it("validates file type and size on upload", async () => {
    render(<MessageChat order_id="ord1" />);
    await waitFor(() =>
      expect(screen.getByText(/Subject/)).toBeInTheDocument()
    );

    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    await waitFor(() => expect(fileInput).toBeInTheDocument());

    const badFile = new File([new ArrayBuffer(1024)], "bad.txt", {
      type: "text/plain",
    });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect((toast as Mocked<typeof toast>).error).toHaveBeenCalled();

    const bigFile = new File([new ArrayBuffer(6 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });
    expect((toast as Mocked<typeof toast>).error).toHaveBeenCalled();
  });

  it("uploads and shows attached filename", async () => {
    (global as typeof globalThis).URL.createObjectURL = jest.fn(
      () => "blob:mock"
    );

    render(<MessageChat order_id="ord1" />);
    await waitFor(() =>
      expect(screen.getByText(/Subject/)).toBeInTheDocument()
    );

    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const okFile = new File([new ArrayBuffer(1024)], "ok.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(fileInput, { target: { files: [okFile] } });

    await waitFor(() => expect(screen.getByText(/f.png/i)).toBeInTheDocument());
  });

  it("updates order status for different awaiting states", async () => {
    fetchOrderDetailsMock.mockResolvedValueOnce({
      data: { forgeOrder: { operationalStatus: "AWAITING_PT_RESPONSE_PR" } },
    });
    render(<MessageChat order_id="ordPR" />);
    await waitFor(() =>
      expect(screen.getByText(/Subject/)).toBeInTheDocument()
    );
    const input = screen.getByPlaceholderText(/Write your message/i);
    fireEvent.change(input, { target: { value: "x" } });
    const footer = input.closest("div")!.parentElement!;
    const sendBtn = within(footer).getAllByRole("button")[1];
    fireEvent.click(sendBtn);
    await waitFor(() =>
      expect(updateOrderStatusMock).toHaveBeenCalledWith({
        id: "ordPR",
        operationalStatus: "PATIENT_RESPONDED_PR",
      })
    );

    fetchOrderDetailsMock.mockResolvedValueOnce({
      data: { forgeOrder: { operationalStatus: "AWAITING_PT_RESPONSE_PCT" } },
    });
    render(<MessageChat order_id="ordPCT" />);
    await waitFor(() =>
      expect(screen.getAllByText(/Subject/).length).toBeGreaterThan(0)
    );
    const input2 = screen.getAllByPlaceholderText(/Write your message/i)[1];
    fireEvent.change(input2, { target: { value: "y" } });
    const footer2 = input2.closest("div")!.parentElement!;
    const sendBtn2 = within(footer2).getAllByRole("button")[1];
    fireEvent.click(sendBtn2);
    await waitFor(() =>
      expect(updateOrderStatusMock).toHaveBeenCalledWith({
        id: "ordPCT",
        operationalStatus: "PATIENT_RESPONDED_PCT",
      })
    );

    fetchOrderDetailsMock.mockResolvedValueOnce({
      data: { forgeOrder: { operationalStatus: "AWAITING_PT_RESPONSE_PH" } },
    });
    render(<MessageChat order_id="ordPH" />);
    await waitFor(() =>
      expect(screen.getAllByText(/Subject/).length).toBeGreaterThan(0)
    );
    const input3 = screen.getAllByPlaceholderText(/Write your message/i)[2];
    fireEvent.change(input3, { target: { value: "z" } });
    const footer3 = input3.closest("div")!.parentElement!;
    const sendBtn3 = within(footer3).getAllByRole("button")[1];
    fireEvent.click(sendBtn3);
    await waitFor(() =>
      expect(updateOrderStatusMock).toHaveBeenCalledWith({
        id: "ordPH",
        operationalStatus: "PATIENT_RESPONDED_PH",
      })
    );
  });
});
