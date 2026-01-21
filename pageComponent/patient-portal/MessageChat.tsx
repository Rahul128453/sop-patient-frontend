"use client";
import { useParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
// import { MdDelete } from "react-icons/md";
import { RxCrossCircled } from "react-icons/rx";
import Link from "next/link";
// import { gql, useMutation } from "@apollo/client";
// import { gql, useMutation } from "@apollo/client";

import { AttachFile } from "@/icons";
import {
  createNewMessagesComment,
  fetchZendeskSingleTicket,
  getPatientMessagesCommentsList,
  zendeskPhotoUpload,
} from "@/services/thirdPartyService";
import { useUserStore } from "@/store/useStore";
import { getDateLabelWithTime } from "@/utils/helper";
import { fetchOrderDetails } from "@/components/featured/order/OrderService";
import { updateOrderStatus } from "@/graphql/services/orderService";
import Button from "@/components/shared/Button";
interface Props {
  className?: string;
}
// Define Message type to allow optional file attachments
interface Message {
  sender: string;
  text: string;
  file?:
    | {
        url: string;
        id: string;
        file_name: string;
        mapped_content_url: string;
      }[]
    | null;
  author_email: string;
  author_name: string;
  created_at: string;
  html_body: string;
  id: string;
  plain_body: string;
  public: boolean;
}
interface Comment {
  id: string;
  author_name: string;
  plain_body: string;
  html_body: string;
  created_at: string;
  author_email: string;
  attachments: string;
  public: boolean;
}
// const OPERATIONAL_STATUS_UPDATE = gql`
//   mutation forgeOrderUpdate($id: ID!, $input: ForgeOrderUpdateInput!) {
//     forgeOrderUpdate(id: $id, input: $input) {
//       order {
//         operationalStatus
//         operationalStatusValue
//       }
//       errors {
//         code
//         message
//         field
//       }
//     }
//   }
// `;
// PATIENT_RESPONDED_PR
// const OPERATIONAL_STATUS_UPDATE = gql`
//   mutation MyMutation($id: ID!, $operationalStatus: operationalStatus!) {
//     forgeOrderPatientStatusUpdate(
//       id: $id
//       operationalStatus: $operationalStatus
//     ) {
//       errors {
//         code
//         field
//         message
//       }
//     }
//   }
// `;
const MessageChat = ({ order_id }: { order_id: string }) => {
  const params = useParams();
  const scrollRef = useRef<HTMLDivElement>(null);
  const id = params?.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiCallingRef = useRef<NodeJS.Timeout | null>(null);
  const [imageMeta, setImageMeta] = useState({
    name: "",
    downloadUrl: "",
  });
  // const [operationalStatusUpdate] = useMutation(OPERATIONAL_STATUS_UPDATE);
  const [orderDetails, setOrderDetails] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [ticketMetaDetails, setTicketMetaDetails] = useState({
    subject: "",
    created_at: "",
    status: "",
    updated_at: "",
  });

  const [scrollToBottom, setScrollToBottom] = useState(true);
  const { user } = useUserStore();
  const [fetching, setFetching] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [attachedFile, setAttachedFile] = useState<
    | {
        uploadToken: string;
        attachments: {
          url: string;
          id: string;
          file_name: string;
        }[];
      }
    | undefined
  >(undefined);
  useEffect(() => {
    if (scrollRef.current && scrollToBottom) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, scrollToBottom]);
  const fetchComments = async (id: string) => {
    try {
      // setFetching(true);
      const response = await getPatientMessagesCommentsList({ ticket_id: id });
      if (response?.data) {
        const data = response?.data?.map((comment: Comment) => {
          return {
            id: comment?.id,
            sender: comment?.author_name,
            text: comment?.plain_body,
            html_body: comment?.html_body,
            created_at: comment?.created_at,
            author_email: comment?.author_email,
            file: comment?.attachments,
            public: comment?.public,
          };
        });
        setMessages(data);
      }
    } catch {
      toast.error("Error fetching comments");
    } finally {
      setFetching(false);
    }
  };
  const fetchTicket = async (id: string) => {
    try {
      const response = await fetchZendeskSingleTicket(id);

      if (response?.ticket) {
        setTicketMetaDetails({
          subject: response?.ticket?.subject,
          created_at: response?.ticket?.created_at,
          status: response?.ticket?.status,
          updated_at: response?.ticket?.updated_at,
        });
      }
    } catch {
      toast.error("Error fetching ticket");
    }
  };

  useEffect(() => {
    fetchComments(id);
    fetchTicket(id);
  }, [id]);
  if (!id) return <p>Loading...</p>;
  useEffect(() => {
    const orderDetailsFetch = async () => {
      const response = await fetchOrderDetails(order_id);
      if (response?.data) {
        // if (response?.data?.forgeOrder?.operationalStatus === "") {
        setOrderDetails(response?.data?.forgeOrder?.operationalStatus);
        // }
      }
    };
    orderDetailsFetch();
  }, [order_id]);
  const changeOrderStatus = async (id: string) => {
    const status = orderDetails?.includes("AWAITING_PT_RESPONSE_PCT")
      ? "PATIENT_RESPONDED_PCT"
      : orderDetails?.includes("AWAITING_PT_RESPONSE_PR")
        ? "PATIENT_RESPONDED_PR"
        : orderDetails?.includes("AWAITING_PT_RESPONSE_PH")
          ? "PATIENT_RESPONDED_PH"
          : "";

    if (status) {
      await updateOrderStatus({
        id,
        operationalStatus: status,
      });
    }
    // operationalStatusUpdate({
    //   variables: {
    //     id,
    //     operationalStatus: "PATIENT_RESPONDED_PR",
    //   },
    //   context: {
    //     headers: {
    //       "Content-Type": "application/json",
    //       Authorization: localStorage.getItem("token")
    //         ? `Bearer ${localStorage.getItem("token")}`
    //         : "",
    //     },
    //   },
    // })
    //   .then(() => {
    //     toast.success("Order status updated");
    //   })
    //   .catch(() => {
    //     toast.error("Error updating order status: ");
    //   });
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    setIsProcessing(true);
    setScrollToBottom(true);
    const comments = messages?.slice();
    comments.push({
      id: Date?.now()?.toString(),
      sender: user?.first_name + " " + user?.last_name || "",
      text: newMessage,
      html_body: `<p>${newMessage}</p>`,
      created_at: new Date().toISOString(),
      author_email: user?.user_email || "",
      author_name: user?.first_name + " " + user?.last_name || "",
      plain_body: newMessage,
      public: true,
      ...(imageMeta?.downloadUrl
        ? {
            file: [
              {
                url: imageMeta?.downloadUrl,
                id: Date?.now()?.toString(),
                file_name: imageMeta?.name,
                mapped_content_url: imageMeta?.downloadUrl,
              },
            ],
          }
        : { file: [] }),
    });
    setMessages(comments);
    const payLoad = {
      comment: newMessage,
      public: true,
      html_body: `<p>${newMessage}</p>`,
      ...(attachedFile && { uploadToken: attachedFile?.uploadToken }),
    };
    setNewMessage("");
    setAttachedFile(undefined);
    try {
      const response = await createNewMessagesComment(
        { ticket_id: id },
        payLoad
      );
      if (response) {
        setTimeout(() => {
          fetchComments(id);
          startPolling();
        }, 3000);
        // fetchComments(id);
        // if (!orderDetails?.includes("PATIENT_RESPONDED_PR")) {
        changeOrderStatus(order_id);
        // }
      }
    } catch {
      toast.error("Error sending message");
    } finally {
      setImageMeta({
        downloadUrl: "",
        name: "",
      });
      setTimeout(() => {
        setScrollToBottom(false);
      }, 8000);
      setNewMessage("");
      setAttachedFile(undefined);
      setIsProcessing(false);
    }
  };
  const uploadFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    fileInputRef.current?.click();
    const allowedFileType = ["jpg", "png", "jpeg", "gif", "svg"];
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);

      const invalidFiles = fileArray.filter((file) => {
        const extension = file.name.split(".").pop()?.toLowerCase() || "";
        return !allowedFileType.includes(extension);
      });
      const overSizeFiles = fileArray.filter((file) => {
        return file.size > 1024 * 1024 * 5;
      });
      // Update the invalid file types state
      const invalidExtensions = invalidFiles.map(
        (file) => file.name.split(".").pop()?.toLowerCase() || ""
      );
      // Show toast for invalid file types
      if (invalidExtensions.length > 0) {
        toast.error(
          `Invalid file type(s): ${invalidExtensions.join(", ")}. Please select valid files (jpg, jpeg, png, pdf).`
        );
        return;
      }
      if (overSizeFiles.length > 0) {
        toast.error(
          `File size exceeds the maximum limit of 5MB. Please select files smaller than 5MB.`
        );
        return;
      }
      // Create a new object URL for the selected file
      const newDownloadUrl = URL.createObjectURL(files[0]);
      setImageMeta({
        downloadUrl: newDownloadUrl,
        name: files[0].name,
      });
      // setFileName(file.name);
      const formData = new FormData();
      formData.append("file", files[0]);
      try {
        setIsUploading(true);
        const res = await zendeskPhotoUpload(formData);
        if (res) {
          const { data } = res;
          const details = {
            uploadToken: data?.token,
            attachments: data?.attachments?.map(
              (el: { url: string; id: string; file_name: string }) => ({
                url: el?.url,
                id: el?.id,
                file_name: el?.file_name,
              })
            ),
          };
          setAttachedFile(details);
        }
      } catch {
        toast.error("Error uploading file");
      } finally {
        setIsUploading(false);
      }
    }
  };
  const startPolling = () => {
    // if (apiCallingRef.current) return;
    stopPolling();
    apiCallingRef.current = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchComments(id);
      }
    }, 20000);
  };

  const stopPolling = () => {
    if (apiCallingRef.current) {
      clearTimeout(apiCallingRef.current);
      apiCallingRef.current = null;
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        startPolling();
      } else {
        stopPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    startPolling();

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [id]);
  return (
    <div className="bg-pure-white rounded-xl border border-forge-dark-grey-200 w-full">
      {/* Chat Header */}
      <div className="flex justify-between items-center py-3 px-4 border-b border-b-forge-dark-grey-200">
        <div>
          <h4 className="text-font-size-sm-xs font-normal text-forge-dark-grey-900">
            {ticketMetaDetails?.subject ? (
              ticketMetaDetails?.subject
            ) : (
              <div className="w-5 h-5 border-4 border-primary-red-600 border-t-transparent rounded-full animate-spin" />
            )}
          </h4>
          {!fetching && (
            <div className="text-font-size-xs font-normal text-forge-dark-grey-500 whitespace-nowrap">
              Ticket{" "}
              <span className="inline-block border-r border-r-forge-dark-grey-200 mr-2 pr-2">
                #{id}
              </span>{" "}
              <span>
                {ticketMetaDetails?.updated_at
                  ? getDateLabelWithTime(ticketMetaDetails?.updated_at)
                  : "Loading..."}
              </span>
            </div>
          )}
        </div>
        {/* <ThreeDots className="rotate-90" /> */}
      </div>

      {/* Chat Messages */}
      <div className="p-4">
        <div
          className="flex-1 overflow-y-auto no-scrollbar text-forge-dark-grey-700 text-font-size-sm-xs h-[520px]"
          ref={scrollRef}
        >
          {!messages?.length && !fetching ? (
            <span>No messages yet</span>
          ) : !messages?.length && fetching ? (
            <span>
              <div className="flex-1 overflow-y-auto no-scrollbar text-forge-dark-grey-700 text-font-size-sm-xs h-[520px] animate-pulse space-y-6 p-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex flex-col space-y-2">
                    <div className="self-start bg-gray-200 rounded-lg w-3/4 h-4"></div>
                    <div className="self-start bg-gray-200 rounded-lg w-1/2 h-4"></div>
                  </div>
                ))}
              </div>
            </span>
          ) : (
            messages
              .filter((msg) => msg?.public)
              ?.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-4 flex flex-col ${
                    msg.author_email === user?.user_email
                      ? "items-end"
                      : "items-start"
                  }`}
                >
                  <div
                    className={`mb-2 rounded-lg md:max-w-[70%] max-w-full ${
                      msg.author_email === user?.user_email
                        ? "bg-[#FAFAFA] px-4 py-3"
                        : "bg-[#EEF9FA] self-start py-3 px-4"
                    }`}
                  >
                    {msg.text}
                    {msg?.file && msg?.file?.length > 0 && (
                      <div className="mt-2 text-blue-500">
                        <Link
                          target="_blank"
                          href={msg?.file[0]?.mapped_content_url}
                        >
                          📎 {msg?.file[0]?.file_name} (Attached)
                        </Link>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-font-size-xs text-forge-dark-grey-500">
                    <span>{msg?.sender}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="4"
                      height="4"
                      viewBox="0 0 4 4"
                      fill="none"
                      className="mx-2"
                    >
                      <circle cx="2" cy="2" r="2" fill="#A4A4A5" />
                    </svg>
                    <span>{getDateLabelWithTime(msg?.created_at)}</span>&nbsp;
                  </div>
                </div>
              ))
          )}
        </div>
        {/* {fetching && (
          <div className="flex items-center justify-center h-[10px]">
            <svg
              className="animate-spin h-5 w-5 text-gray-500 mr-2"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
            <span className="text-gray-500">Loading messages...</span>
          </div>
        )} */}
        {/* Chat Footer */}
        {ticketMetaDetails?.status !== "solved" && (
          <div className="mt-4 flex flex-col gap-2 border border-forge-dark-grey-200 py-[10px] px-[14px] rounded-lg bg-pure-white shadow-shadow-dropdown max-h-[116px] min-[h]-[116px]">
            <input
              type="text"
              className="mb-2 text-font-size-sm-xs font-normal placeholder:text-forge-dark-grey-400 text-forge-dark-grey-900 outline-0 p-[10px]"
              placeholder="Write your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <div className="flex items-center justify-between">
              {!attachedFile?.attachments?.[0]?.file_name ? (
                <button onClick={() => fileInputRef.current?.click()}>
                  <AttachFile />
                </button>
              ) : (
                <div></div>
              )}
              <Button
                onClick={sendMessage}
                disabled={isProcessing || isUploading}
                className={
                  !newMessage.trim()
                    ? "!bg-[#FAFAFA] !w-9 !px-2 !rounded-md"
                    : "!bg-primary-red-600 !w-9 !px-2 !rounded-md"
                }
              >
                {isProcessing ? (
                  <div className="w-3 h-3 border-2 border-primary-red-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <SendIcon
                    className={
                      !newMessage.trim()
                        ? "stroke-forge-dark-grey-300"
                        : "stroke-pure-white"
                    }
                  />
                )}
              </Button>
            </div>
            {/* Hidden File Input */}
            <input
              type="file"
              accept="image/jpeg, image/png, image/gif, image/svg"
              ref={fileInputRef}
              className="hidden"
              onChange={uploadFile}
            />
          </div>
        )}
        {isUploading ? (
          <small className="text-font-size-xs">Uploading...</small>
        ) : (
          attachedFile?.attachments?.[0]?.file_name && (
            <div className="flex items-center justify-between text-forge-dark-grey-700 text-font-size-xs pt-[9px]">
              📎 {attachedFile?.attachments?.[0]?.file_name}{" "}
              <RxCrossCircled
                onClick={() => {
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                  setAttachedFile(undefined);
                }}
                className="cursor-pointer h-[16px] w-[36px]"
              />
            </div>
          )
        )}
      </div>
    </div>
  );
};
export default MessageChat;

export const SendIcon = ({ className }: Props): React.ReactNode => {
  return (
    <svg
      className={`${className}`}
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
    >
      <path
        d="M18.3332 1.66675L9.1665 10.8334M18.3332 1.66675L12.4998 18.3334L9.1665 10.8334L1.6665 7.50008L18.3332 1.66675Z"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
