import React, { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import toast from "react-hot-toast";
import Pusher from "pusher-js";
import { QRCodeCanvas } from "qrcode.react";
import { useRouter } from "next/navigation";

import { OrderItem, Orders } from "./Orders/Order";

import {
  getAllPendingActions,
  updateTakePhotoLater,
} from "@/services/assessments/assessmentService";
import { BookingUrl, PusherChannels, PusherDetails } from "@/utils/constants";
import { useUserStore } from "@/store/useStore";
import Section from "@/components/profile/Section";
import Toast from "@/components/shared/Toast";
import { BanCross } from "@/icons";
import ModalWrapper from "@/components/shared/Modal/EditProfileModal/ModalWrapper";
import {
  fetchOrderListData,
  forgeOrderStatusUpdate,
} from "@/graphql/services/orderService";
import HomeSkeleton from "@/components/shared/Loader/HomeSkeleton";
import ActivityCard from "@/components/shared/ActivityCard/ActivityCard";

interface AssessmentAction {
  assessment_question_type: string;
  assessment_question_id: string;
  real_time_photos: {
    status: boolean;
    url: string;
    re_request_try?: boolean;
  };
  evidence_of_prior_treatment?: {
    status: boolean;
    url: string;
  };
}

interface SubmissionActionItem {
  submission_id: string;
  order_id: string;
  order_number: string;
  actions: AssessmentAction;
}

interface ActionCenterProps {
  pageType: string;
  suppressLoader?: boolean;
}

const ActionCenter = ({ pageType, suppressLoader }: ActionCenterProps) => {
  const { user } = useUserStore();
  // console.log(user.id);
  const router = useRouter();
  const [previousOrderIds, setPreviousOrderIds] = useState<string[]>([]);

  const [isLoadingActions, setIsLoadingActions] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [verifyKey, setVerifyKey] = useState("");
  const [url, setUrl] = useState("");
  const [type, setType] = useState("");
  const [questionID, setQuestionID] = useState("");
  const [submissionID, setSubmissionID] = useState("");
  const [orderList, setOrderList] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionList, setActionList] = useState<SubmissionActionItem[]>([]);
  // const [filteredActions, setFilteredActions] = useState([]);
  const fetchOrders = async (searchValue?: string) => {
    // setIsLoading(true);
    if (!searchValue) {
      setIsLoading(true);
    }
    try {
      const data = await fetchOrderListData({
        filter: { operationalStatus: ["AWAITING_PT_TO_BOOK_APPOINTMENT_PR"] },
        first: 100,
      });
      const newArray = data?.forgeOrders?.edges.map((item: Orders) => {
        const firstLine = item?.node?.number;

        return firstLine;
      });

      setOrderList(newArray);
    } catch {
      toast.error("Failed to fetch orders. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const fetchActionsNeeded = async () => {
    const arr: { id: string }[] = [];

    if (pageType === "SUBSCRIPTION") {
      const data = await fetchOrderListData({
        filter: { purchaseTypes: "subscription" },
        first: 10,
      });

      const edges = (data?.forgeOrders?.edges || []) as {
        node: { id: string };
      }[];
      const orders = edges.map((e) => e.node);
      arr.push(...orders);
    }
    setIsLoadingActions(true);
    try {
      const response = await getAllPendingActions();
      const allActions = response?.data;
      let filteredActions = allActions;

      if (pageType === "SUBSCRIPTION") {
        const orderIds = new Set(arr.map((order) => order.id));

        filteredActions = (allActions as { order_id: string }[]).filter(
          (action) => orderIds.has(action.order_id)
        ) as typeof allActions;
      }
      setActionList(filteredActions);
      // setFilteredActions(filteredActions);
    } catch (error) {
      console.error("Error fetching actions:", error);
    } finally {
      setIsLoadingActions(false);
    }
  };

  const updatePhotoLater = async (
    question_id: string,
    submission_id: string,
    data: {
      Front: {
        url?: string;
        original_filename?: string;
      };
      Side?: {
        url?: string;
        original_filename?: string;
      };
    }
  ) => {
    try {
      const ans = {
        answer: [
          ...(data?.Front
            ? [
                {
                  name: "Front",
                  image_url: data?.Front?.url,
                  take_photo_later: false,
                  original_filename: data?.Front?.original_filename,
                  isNew: true,
                  exp: new Date(),
                },
              ]
            : []),
          ...(data?.Side
            ? [
                {
                  name: "Side",
                  image_url: data?.Side?.url,
                  take_photo_later: false,
                  original_filename: data?.Side?.original_filename,
                  isNew: true,
                  exp: new Date(),
                },
              ]
            : []),
        ],
      };
      const payload = {
        submission_id,
        patient_answer: JSON.stringify(ans),
      };
      await updateTakePhotoLater(question_id, payload);
    } catch (error) {
      console.error("Error updating photo later:", error);
    }
  };
  useEffect(() => {
    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY!;
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER!;
    console.log("Pusher Key:", pusherKey, "Pusher Cluster:", pusherCluster);
    console.log("Verify key:", verifyKey, type);
    if (!verifyKey) {
      console.error("Verify key is not set");
      return;
    }
    if (!pusherKey || !pusherCluster) {
      console.error("Pusher configuration is missing");
      return;
    }
    Pusher.logToConsole = true;

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });

    const channel =
      type === "real_time_photos"
        ? pusher.subscribe(PusherDetails[PusherChannels.SELFIE_UPLOAD].channel)
        : pusher.subscribe(
            PusherDetails[PusherChannels.CAPTURE_UPLOAD].channel
          );

    channel.bind(
      verifyKey,
      async (data: {
        message: {
          data: {
            Front: {
              url?: string;
              original_filename?: string;
            };
            Side?: {
              url?: string;
              original_filename?: string;
            };
          };
        };
      }) => {
        if (!data?.message?.data) {
          toast.error("No data received from Pusher! Please try again.");
          return;
        } else {
          await updatePhotoLater(questionID, submissionID, data.message.data);
          toast.success("Photos uploaded successfully!");
          fetchActionsNeeded();
        }

        setIsModalOpen(false);
        setVerifyKey("");
        setUrl("");
        setType("");
        setQuestionID("");
        setSubmissionID("");
      }
    );

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, [verifyKey, type, questionID, submissionID]);
  const openQRModal = (
    url: string,
    key: string,
    question_id: string,
    submission_id: string
  ) => {
    let device = "";
    const verifyKey = uuidv4();
    setVerifyKey(verifyKey);
    setUrl(url);
    setType(key);
    setQuestionID(question_id);
    setSubmissionID(submission_id);
    if (window) {
      const userAgent = window?.navigator?.userAgent?.toLowerCase();
      if (/mobile/i.test(userAgent) || /tablet/i.test(userAgent)) {
        device = "phone";
      } else {
        device = "PC";
      }
    }
    if (device === "phone") {
      window.open(`${url}&verify-key=${verifyKey}`, "_blank");
    } else {
      setIsModalOpen(true);
    }
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setVerifyKey("");
    setType("");
    setQuestionID("");
    setSubmissionID("");
    setUrl("");
  };

  const shouldShowIdVerificationSection =
    user?.id_status !== "Success" &&
    (user?.id_status === "Pending" || user?.id_status === null);

  // console.log(shouldShowIdVerificationSection);

  useEffect(() => {
    fetchActionsNeeded().then(() => {
      setIsLoadingActions(false);
    });
    fetchOrders();
  }, []);

  useEffect(() => {
    const handleCompletedOrders = async () => {
      const currentOrderIds = actionList.map((item) => item.order_id);

      const completedOrders = previousOrderIds.filter(
        (prevId) => !currentOrderIds.includes(prevId)
      );

      const successfulOrderIds: string[] = [];

      if (completedOrders.length > 0) {
        for (const orderId of completedOrders) {
          try {
            await forgeOrderStatusUpdate({
              id: orderId,
            });
            // console.log(response);
            successfulOrderIds.push(orderId);
            toast.success("Order submitted successfully");
          } catch (error) {
            console.error(error);
          }
        }
      }

      const newPreviousOrderIds = [
        ...currentOrderIds,
        ...completedOrders.filter((id) => !successfulOrderIds.includes(id)),
      ];

      setPreviousOrderIds(newPreviousOrderIds);
    };

    handleCompletedOrders();
  }, [actionList]);

  const CalendarIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className="mb-[50px] sm:mb-0"
    >
      <path
        d="M16 2.5V6.5M8 2.5V6.5M3 10.5H21M5 4.5H19C20.1046 4.5 21 5.39543 21 6.5V20.5C21 21.6046 20.1046 22.5 19 22.5H5C3.89543 22.5 3 21.6046 3 20.5V6.5C3 5.39543 3.89543 4.5 5 4.5Z"
        stroke="#1C1C1E"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const ArrowIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="15"
      viewBox="0 0 14 15"
      fill="none"
    >
      <path
        d="M4.0835 10.4173L9.91683 4.58398M9.91683 4.58398V10.4173M9.91683 4.58398H4.0835"
        stroke="#1C1C1E"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  // if (pageType === "SUBSCRIPTION" && filteredActions.length === 0) {
  //   return null; // don’t render anything
  // }
  return (
    <div>
      {!suppressLoader && isLoadingActions && isLoading && <HomeSkeleton />}
      {(actionList?.length > 0 || shouldShowIdVerificationSection) && (
        <h3 className="md:text-font-size-xl text-font-size-xl font-normal text-forge-dark-grey-900 mb-4 md:mt-10 mt-8">
          Actions needed
        </h3>
      )}
      <div
        className={`max-h-[300px] overflow-y-auto no-scrollbar ${orderList?.length ? "mb-4" : ""}`}
      >
        {orderList?.map((item, index) => (
          <div key={index + item?.toString()}>
            <ActivityCard
              key=""
              id=""
              title={
                <span className="">
                  Book your Doctor’s Consultation (Order{" "}
                  <span className="text-primary-red-600">{`#${item?.toString()}`}</span>
                  )
                </span>
              }
              status=""
              date=""
              description="You’ve been approved for treatment. Please book a quick appointment with one of our doctors to complete the process."
              buttonText="Book now"
              buttonStyle="!border-0 text-forge-dark-grey-900 !w-[107px]"
              showButtonIcon={true}
              buttonIcon={ArrowIcon}
              showDate={false}
              icon={CalendarIcon}
              mainBlockStyle="bg-secondary-blue-200 border-0 mb-4 !gap-0"
              iconColor="stroke-primary-red-600"
              statusColor="bg-warning-50 text-primary-red-900"
              showDesc={true}
              titleClassName="!inline"
              onClick={() => router.push(BookingUrl)}
              // redirectToMessagesTab={() => router.push(`/messages`)}
            />
          </div>
        ))}
      </div>

      {shouldShowIdVerificationSection && (
        <Section
          title="ID verification"
          className="mb-4"
          children={undefined}
          toastSection={true}
          userPersonalDetails={user as never}
          mainTitleStyle="mb-6"
        ></Section>
      )}

      {actionList?.length > 0 && (
        <div className="flex mt-4 flex-col shrink-0 w-full overflow-x-auto">
          {actionList?.flatMap((action: SubmissionActionItem) => {
            const toastTypes = [
              {
                key: "real_time_photos",
                title: action?.actions?.real_time_photos?.re_request_try
                  ? "Real-Time Photo Re-Upload Required"
                  : "Real-Time Photo Upload Required",
              },
              {
                key: "evidence_of_prior_treatment",
                title: "Evidence of treatment gap",
              },
            ] as const;

            return toastTypes?.flatMap(({ key, title }) => {
              const actionData = action.actions[key];
              if (!actionData) return [];

              return (
                <Toast
                  key={`${action.order_id}-${key}`}
                  icon={<BanCross className="stroke-primary-red-600" />}
                  iconClass="mr-3"
                  title={
                    <div className="flex items-center gap-2">
                      <span className="md:text-font-size-base text-font-size-sm-xs">
                        {title}
                      </span>
                      <button
                        className="text-primary-red-600 md:text-font-size-base !text-font-size-xs"
                        onClick={() =>
                          router.push(`/order-detail/${action?.order_id}`)
                        }
                      >
                        #{action?.order_number}
                      </button>
                    </div>
                  }
                  titleClass="text-forge-dark-grey-900 text-font-size-base font-normal"
                  desc={
                    title === "Real-Time Photo Upload Required"
                      ? "Your order is on hold while we wait for your real-time photos. Please upload them to continue."
                      : title === "Real-Time Photo Re-Upload Required"
                        ? "Your photos have been reviewed, and our doctor has requested that you submit new photos. Please re-upload them to continue."
                        : "Your order is on hold and needs further information."
                  }
                  descClass="text-font-size-sm-xs font-normal text-forge-dark-grey-700"
                  toastClass="px-4 py-5 mb-4 border border-forge-dark-grey-200 bg-pure-white"
                  discussBtnState={false}
                  buttonState={true}
                  primaryButtonText={
                    title === "Real-Time Photo Upload Required" ||
                    title === "Real-Time Photo Re-Upload Required" ? (
                      "Upload Now"
                    ) : (
                      <>
                        <div className="flex items-center gap-1">
                          Complete task
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                          >
                            <path
                              d="M4.0835 9.91732L9.91683 4.08398M9.91683 4.08398V9.91732M9.91683 4.08398H4.0835"
                              stroke="white"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </>
                    )
                  }
                  buttonStyle="!text-font-size-sm-xs min-w-[120px]"
                  toastContentStyle="!my-0"
                  toastWidth={
                    actionList?.length === 1
                      ? "w-full"
                      : "w-[calc(100%-32px)] w-full md:w-full shrink-0"
                  }
                  onClick={() =>
                    openQRModal(
                      actionData.url,
                      key,
                      action.actions.assessment_question_id,
                      action.submission_id
                    )
                  }
                />
              );
            });
          })}

          <hr className="my-6 bg-forge-dark-grey-200" />
        </div>
      )}
      {isModalOpen && url && verifyKey && (
        <ModalWrapper
          isOpen={isModalOpen}
          onClose={() => closeModal()}
          title="Scan QR code"
          modalCustomWidth="!w-[420px]"
          titleClassName="!text-font-size-xxl"
        >
          <div className="flex flex-col items-center">
            <p className="text-forge-grey-600 text-font-size-base font-normal mb-6">
              Scan the QR code to capture your real-time photos with your mobile
              device. Then, you'll be able to continue your assessment on
              desktop.
            </p>
            <div className="bg-forge-grey-50 rounded-lg py-12 px-6 w-full text-center">
              <div className="inline-block">
                <QRCodeCanvas
                  value={`${url}&verify-key=${verifyKey}`}
                  className="mb-4 !w-[189px] !h-[189px]"
                />
              </div>
            </div>
          </div>
        </ModalWrapper>
      )}
    </div>
  );
};

export default ActionCenter;
