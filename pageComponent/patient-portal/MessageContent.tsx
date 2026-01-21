"use client";
import React, { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import Button from "@/components/shared/Button";
import { ArrowRight } from "@/icons";
import {
  // fetchRequestsOfPatient,
  getPatientMessagesList,
  // getRequesterData,
  ticketMarkAsRead,
  // totalMessagesCount,
} from "@/services/thirdPartyService";
import { useUserStore } from "@/store/useStore";
import { getDateLabelWithTime } from "@/utils/helper";
import MessageSkeleton from "@/components/shared/Loader/MessageSkeleton";
import { openZendeskWidget, useZendeskWidget } from "@/hooks/useZendeskWidget";
// import { useZendeskWidget } from "@/hooks/useZendeskWidget";

interface MessageContentProps {
  showNoMessages: boolean;
}
interface Message {
  id: string;
  subject: string;
  status: string;
  submitterName: string;
  submitterId: string;
  requesterId: string;
  requesterName: string;
  updated_at: string;
  created_at: string;
  unreadCount: number;
  order_id: string;
}

export default function MessageContent({
  showNoMessages,
}: MessageContentProps) {
  const [selectedIndex, setSelectedIndex] = useState<string>("");
  const router = useRouter();
  const params = useParams();
  const docRef = useRef(null);
  const id = params ? params?.id : "";
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [tickets, setTickets] = useState<Message[]>([]);
  // const [requests] = useState<Message[]>([]);
  const [isFetchingMessage, setIsFetchingMessage] = useState<boolean>(true);
  // const [isFetchingRequest] = useState<boolean>(false);
  const [messagePagination, setMessagePagination] = useState<{
    currentPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    perPage: number;
    total: number;
    totalPages: number;
  }>({
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false,
    perPage: 10,
    total: 0,
    totalPages: 0,
  });
  // const [requestPagination, setRequestPagination] = useState<{
  //   currentPage: number;
  //   hasNextPage: boolean;
  //   hasPrevPage: boolean;
  //   perPage: number;
  //   total: number;
  //   totalPages: number;
  // }>({
  //   currentPage: 1,
  //   hasNextPage: false,
  //   hasPrevPage: false,
  //   perPage: 10,
  //   total: 0,
  //   totalPages: 0,
  // });
  const handleClick = (index: string, id: string, order_id: string) => {
    setSelectedIndex(index);
    router.push(`/message-detail/${id}?order_id=${order_id}`);
  };
  const handleBackClick = () => {
    router.push("/messages");
  };
  const { user } = useUserStore();

  // const fetchRequestMessages = async (
  //   payload: { limit: number; page: number },
  //   reset: boolean
  // ) => {
  //   const { limit, page } = payload;
  //   const payloadData = {
  //     email: user?.user_email,
  //   };
  //   try {
  //     // setIsFetchingRequest(true);
  //     if (!user?.user_email) return;
  //     const response = await getRequesterData(payloadData);
  //     if (response?.data?.requesters) {
  //       const reqId = response?.data?.requesters[0]?.id;
  //       if (reqId) {
  //         const reqPayload = {
  //           requesterIds: [reqId],
  //           limit,
  //           page,
  //         };
  //         const reqResponse = await fetchRequestsOfPatient(reqPayload);
  //         if (reqResponse?.data) {
  //           const data = reqResponse?.data?.tickets?.map(
  //             (ticket: {
  //               id: string;
  //               subject: string;
  //               status: string;
  //               submitterName: string;
  //               submitter_id: string;
  //               requester_id: string;
  //               requesterName: string;
  //               updated_at: string;
  //               created_at: string;
  //               unreadCount: number;
  //             }) => {
  //               return {
  //                 id: ticket?.id,
  //                 subject: ticket?.subject,
  //                 status: ticket?.status,
  //                 submitterName: "Customer Support",
  //                 submitterId: ticket?.submitter_id,
  //                 requesterId: ticket?.requester_id,
  //                 requesterName: ticket?.requesterName,
  //                 updated_at: ticket?.updated_at,
  //                 created_at: ticket?.created_at,
  //                 unreadCount: ticket?.unreadCount,
  //               };
  //             }
  //           );
  //           if (reset) {
  //             setRequests(data || []);
  //           } else {
  //             setRequests((old) => [...old, ...(data || [])]);
  //           }
  //           setRequestPagination(reqResponse?.data?.metadata);
  //         }
  //       }
  //     }
  //   } catch (error) {
  //     console.log("error", error);
  //   } finally {
  //     setIsFetchingRequest(false);
  //     setIsLoadingMore(false);
  //   }
  // };

  useZendeskWidget();
  const fetchPrescriberMessages = async (
    payload: { limit: number; page: number },
    reset: boolean
  ) => {
    const { limit, page } = payload;
    const payloadData = {
      patientEmail: user?.user_email,
      limit,
      page,
    };
    try {
      if (!user?.user_email) return;
      const response = await getPatientMessagesList(payloadData);
      if (response?.data) {
        const data = response?.data?.tickets?.map(
          (ticket: {
            id: string;
            subject: string;
            status: string;
            submitterName: string;
            submitter_id: string;
            requester_id: string;
            requesterName: string;
            updated_at: string;
            created_at: string;
            unreadCount: number;
            orderId: string;
          }) => {
            return {
              id: ticket?.id,
              subject: ticket?.subject,
              status: ticket?.status,
              submitterName: ticket?.submitterName,
              submitterId: ticket?.submitter_id,
              requesterId: ticket?.requester_id,
              requesterName: ticket?.requesterName,
              updated_at: ticket?.updated_at,
              created_at: ticket?.created_at,
              unreadCount: ticket?.unreadCount,
              order_id: ticket?.orderId,
            };
          }
        );
        if (reset) {
          setTickets(data || []);
        } else {
          setTickets((old) => [...old, ...(data || [])]);
        }
        setMessagePagination(response?.data?.metadata);
      }
    } catch (error) {
      console.log("error", error);
    } finally {
      setIsFetchingMessage(false);
      setIsLoadingMore(false);
    }
  };
  React.useEffect(() => {
    // fetchRequestMessages(
    //   {
    //     limit: 10,
    //     page: 1,
    //   },
    //   true
    // );
    fetchPrescriberMessages(
      {
        limit: 10,
        page: 1,
      },
      true
    );
  }, [user?.user_email]);
  const fetchParallelData = async () => {
    if (messagePagination?.hasNextPage && !isLoadingMore) {
      await fetchPrescriberMessages(
        {
          limit: 10,
          page: messagePagination?.currentPage + 1,
        },
        false
      );
    }
    // if (requestPagination?.hasNextPage && !isLoadingMore) {
    //   await fetchRequestMessages(
    //     {
    //       limit: 10,
    //       page: requestPagination?.currentPage + 1,
    //     },
    //     false
    //   );
    // }
  };
  const messagePaginateOnScroll = (e: React.UIEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (
      target?.scrollHeight - (target?.scrollTop + target?.clientHeight) <
      2
      // paginationData?.nextPage &&
      // !isFetchingUser
    ) {
      setIsLoadingMore(true);
      fetchParallelData();
    }
  };
  const markAsRead = async (id: string) => {
    try {
      const response = await ticketMarkAsRead({ ticket_id: id });
      if (response) {
        await fetchPrescriberMessages(
          {
            limit: 10,
            page: 1,
          },
          true
        );
        // await fetchRequestMessages(
        //   {
        //     limit: 10,
        //     page: 1,
        //   },
        //   true
        // );
        // fetchComments(id);
      }
    } catch {
      toast.error("Error marking as read");
    }
  };
  if (isFetchingMessage) {
    return (
      <div className="py-5">
        <MessageSkeleton />
      </div>
    );
  }
  // const countMessages = async () => {
  //   const payloadData = {
  //     email: user?.user_email,
  //   };
  //   try {
  //     const response = await totalMessagesCount(payloadData);
  //     if (response?.data) {
  //       setTotalMessagesCount(response?.data?.totalUnreadCount);
  //     }
  //   } catch {
  //     toast.error("Error fetching message count");
  //   }
  // };
  const updateCount = (count: number) => {
    if (count > 0) {
      // countMessages();
    }
  };
  const getInitials = (name: string) => {
    if (!name) return "";

    const parts = name.trim().split(" ");
    let initials = parts.map((w) => w[0]).join("");
    if (initials.length < 2 && parts[0].length > 1) initials += parts[0][1];
    return initials.substring(0, 2).toUpperCase();
  };

  const bgColors = [
    "bg-red-100",
    "bg-blue-100",
    "bg-green-100",
    "bg-yellow-100",
    "bg-purple-100",
    "bg-pink-100",
    "bg-indigo-100",
    "bg-orange-100",
  ];

  const textColors = [
    "text-red-600",
    "text-blue-600",
    "text-green-600",
    "text-yellow-600",
    "text-purple-600",
    "text-pink-600",
    "text-indigo-600",
    "text-orange-600",
  ];

  const getRandomColorPair = () => {
    const index = Math.floor(Math.random() * bgColors.length);
    return { bg: bgColors[index], text: textColors[index] };
  };

  return (
    <div ref={docRef}>
      {/* <ZendeskWidget name={"user?.user_name"} email={"user?.user_email"} /> */}
      {!showNoMessages && (
        <>
          <div
            className="flex items-center text-forge-dark-grey-700 cursor-pointer mt-2 gap-[6px] text-font-size-base font-normal"
            onClick={handleBackClick}
          >
            <ArrowRight className="stroke-forge-dark-grey-700 rotate-180 w-[14px] h-[14px]" />
            Back
          </div>
          <hr className="my-8 bg-forge-dark-grey-200" />
        </>
      )}
      {![...tickets]?.length && (
        <div className="bg-pure-white md:p-16 px-6 py-16 md:my-10 my-8 text-center rounded-xl">
          <h2 className="text-forge-dark-grey-900 text-font-size-base font-normal mb-3">
            You have no recent messages!
          </h2>
          <p className="md:text-font-size-sm-xs text-font-size-xs font-normal text-forge-dark-grey-600 mb-6">
            Reach out to our support team for further assistance.
          </p>
          <Button
            size="small"
            iconRight
            className="px-4 py-2 !h-10 !rounded-full !text-font-size-base font-normal flex-shrink-0 w-auto"
            variant="secondaryInfo"
            onClick={openZendeskWidget}
          >
            Chat with us
          </Button>
        </div>
      )}

      {/* Messages List */}
      <div
        className="rounded-xl overflow-y-auto no-scrollbar border border-forge-dark-grey-200 max-h-[610px] md:mt-10 mt-8"
        onScroll={messagePaginateOnScroll}
      >
        {[...tickets]
          ?.sort((a, b) => (b.unreadCount || 0) - (a.unreadCount || 0))
          ?.map((msg) => {
            const { bg, text } = getRandomColorPair();
            return (
              <div
                key={msg?.id}
                className={`flex items-center p-4 border-t border-t-forge-dark-grey-200 first:border-t-0 shadow-md cursor-pointer transition-colors ${
                  String(msg?.id) == String(selectedIndex) ||
                  String(msg?.id) == String(id)
                    ? "bg-forge-dark-grey-150"
                    : "bg-pure-white"
                }`}
                onClick={() => {
                  handleClick(msg?.id, msg.id, msg?.order_id);
                  markAsRead(msg?.id);
                  updateCount(msg?.unreadCount);
                }}
              >
                {/* Avatar */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full overflow-hidden flex justify-center items-center ${bg} ${text}`}
                >
                  {getInitials(msg?.requesterName)}
                  {/* <img
                  src={
                    msg?.submitterName === "Customer Support"
                      ? "https://randomuser.me/api/portraits/men/46.jpg"
                      : "https://randomuser.me/api/portraits/women/47.jpg"
                  }
                  alt={`https://randomuser.me/api/portraits/women/47.jpg Avatar`}
                  className="w-full h-full object-cover"
                /> */}
                </div>

                {/* Message Content */}
                <div className="ml-4 flex flex-1 justify-between items-center">
                  <div className="flex flex-col">
                    <h3
                      className={`text-font-size-base font-medium ${msg?.unreadCount > 0 ? "text-forge-dark-grey-900" : "text-forge-dark-grey-700"}`}
                    >
                      {msg?.requesterName}
                    </h3>
                    <p
                      className={`text-font-size-xs mt-[2px] ${msg?.unreadCount > 0 ? "text-forge-dark-grey-800" : "text-forge-dark-grey-500"}`}
                    >
                      {msg?.subject}
                    </p>
                  </div>

                  {/* Time & Message Count */}
                  <div className="text-right text-forge-dark-grey-700">
                    <p
                      className={`text-font-size-xs font-normal ${msg?.unreadCount > 0 ? "text-primary-red-600" : "text-forge-dark-grey-500"}`}
                    >
                      {getDateLabelWithTime(msg?.updated_at)}
                    </p>
                    {msg?.unreadCount > 0 && (
                      <span className="inline-block text-center bg-primary-red-600 text-pure-white text-font-size-xs font-normal h-5 w-5 rounded-full">
                        {msg?.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
