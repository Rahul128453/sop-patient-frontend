"use client";

import React, { useEffect, useState } from "react";

import ActionCenter from "./ActionCenter";

import SubscriptionCard from "@/components/shared/SubscriptionCard/SubscriptionCard";
import { fetchSubscriptionOrderList } from "@/components/featured/order/SubscriptionService";
import { SkeletonContentLoader } from "@/components/shared/Loader";
import { useUserStore } from "@/store/useStore";

interface Subscription {
  id: string;
  showDetails: boolean;
  paused: string;
  subscriptionId: string;
  deliveryDate: string;
  planType: string;
  nextRefill: string;
  frequency: string;
  nextCheckIn: string;
  showDetailsRedBtn: boolean;
  currentStatusValue: string;
}

const Subscriptions = () => {
  const { user } = useUserStore();
  const [isLoading, setIsLoading] = useState(() => true);
  const [isActionCenterLoading, setIsActionCenterLoading] = useState(true);
  const [subscriptionList, setSubscriptionList] = useState(() => []);
  const fetchSubscriptions = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await fetchSubscriptionOrderList();
      const newArray = response?.data?.forgeOrders?.edges.map(
        (item: {
          node: {
            id: string;
            number: string;
            status: string;
            subscriptionSharedData: {
              nextRefillDate: string;
              subscriptionStatus: string;
              currentStatusDate: string;
              currentStatusValue: string;
              nextCheckInDate: string;
              currentStatus: string;
              frequency: {
                displayValue: string;
                id: string;
              };
              subscriptionPlan: {
                name: string;
                subscriptionType: string;
              };
            };
          };
        }) => {
          const isCancelledOrPaused = ["CANCELLED"].includes(
            item?.node?.subscriptionSharedData?.subscriptionStatus
          );
          return {
            id: item.node.id,
            showDetails: !isCancelledOrPaused,
            showDetailsTop:
              isCancelledOrPaused ||
              item?.node?.subscriptionSharedData?.subscriptionStatus ===
                "PAUSED",
            paused:
              item?.node?.subscriptionSharedData?.subscriptionStatus ===
              "PAUSED"
                ? "Paused"
                : "Cancelled",
            subscriptionId: `#${item.node.number}`,
            deliveryDate: item?.node?.subscriptionSharedData?.currentStatusDate,
            currentStatusValue:
              item?.node?.subscriptionSharedData?.currentStatusValue,
            planType:
              item.node.subscriptionSharedData?.subscriptionPlan
                ?.subscriptionType,
            nextRefill: item.node.subscriptionSharedData?.nextRefillDate,
            frequency: `Deliver every ${
              item.node.subscriptionSharedData?.frequency?.displayValue
            }`,
            nextCheckIn: item?.node?.subscriptionSharedData?.nextCheckInDate,
            ...(item?.node?.subscriptionSharedData?.subscriptionStatus ===
              "CANCELLED" ||
            item?.node?.subscriptionSharedData?.currentStatus ===
              "CANCELLED_REFUNDED_PCT"
              ? {
                  showDetailsGreyBtn: true,
                  pausedColor: "forge-dark-grey-400",
                  plusIcon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="21"
                      viewBox="0 0 20 21"
                      fill="none"
                    >
                      <path
                        d="M12.5003 8.00008L7.50033 13.0001M7.50033 8.00008L12.5003 13.0001M18.3337 10.5001C18.3337 15.1025 14.6027 18.8334 10.0003 18.8334C5.39795 18.8334 1.66699 15.1025 1.66699 10.5001C1.66699 5.89771 5.39795 2.16675 10.0003 2.16675C14.6027 2.16675 18.3337 5.89771 18.3337 10.5001Z"
                        stroke="#A4A4A5"
                        strokeWidth="1.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ),
                }
              : {
                  showDetailsRedBtn: true,
                }),
            ...(item?.node?.subscriptionSharedData?.subscriptionStatus ===
              "PAUSED" && {
              bgPaused: "warning-50",
              plusIcon: (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="21"
                  viewBox="0 0 20 21"
                  fill="none"
                >
                  <path
                    d="M8.33366 13.0001V8.00008M11.667 13.0001V8.00008M18.3337 10.5001C18.3337 15.1025 14.6027 18.8334 10.0003 18.8334C5.39795 18.8334 1.66699 15.1025 1.66699 10.5001C1.66699 5.89771 5.39795 2.16675 10.0003 2.16675C14.6027 2.16675 18.3337 5.89771 18.3337 10.5001Z"
                    stroke="#DC6803"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            }),
          };
        }
      );
      setSubscriptionList(newArray);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions().then(() => {
      setIsActionCenterLoading(false);
    });
  }, []);

  const loading = isLoading || isActionCenterLoading;

  return (
    <div className="flex flex-col w-full">
      {loading ? (
        <SkeletonContentLoader />
      ) : (
        <>
          <h2 className="text-forge-dark-grey-900 font-normal text-font-size-4xl">
            Subscriptions
          </h2>

          <div
            className={`flex md:mt-10 mt-8 flex-col shrink-0 w-full ${
              subscriptionList?.length > 0 ? "overflow-x-auto" : ""
            }`}
          >
            {user?.id_check_required && (
              <ActionCenter pageType="SUBSCRIPTION" suppressLoader={true} />
            )}
            <hr className="my-6 bg-forge-dark-grey-200" />

            <div className="mb-4">
              <h2 className="text-font-size-xl font-normal text-forge-dark-grey-900">
                Your subscriptions
              </h2>
            </div>

            {subscriptionList?.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full">
                <p className="text-forge-dark-grey-600 text-font-size-base font-normal">
                  You don't have any subscription plans yet.
                </p>
              </div>
            )}

            {subscriptionList?.length > 0 &&
              subscriptionList.map((sub: Subscription) => (
                <SubscriptionCard key={sub.id} {...sub} />
              ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Subscriptions;
