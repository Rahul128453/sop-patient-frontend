"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import moment from "moment";

import { OrderItem, Orders } from "../Orders/Order";
import ActionCenter from "../ActionCenter";

import PlanCard from "@/components/shared/PlanCard/PlanCard";
import Consultation from "@/components/shared/Consultation/Consultation";
import { BadgeTick } from "@/icons/badgeTick";
import { useUserStore } from "@/store/useStore";
import Button from "@/components/shared/Button";
import ActivityCard from "@/components/shared/ActivityCard/ActivityCard";
import { Ban } from "@/icons";
import {
  fetchOrderDetails,
  fetchRecentActivityOrderList,
} from "@/components/featured/order/OrderService";
import HomeSkeleton from "@/components/shared/Loader/HomeSkeleton";
import { LoadingSpinner } from "@/components/shared/Loader";
import { Cart } from "@/icons/cart";
import { SubscriptionIcon } from "@/icons/SubscriptionIcon";

interface ProductListProps {
  categoriesAndConditions: {
    id: string;
    name: string;
    conditions: {
      id: string;
      name: string;
      slug: string;
    }[];
  }[];
}

const Home = ({ categoriesAndConditions }: ProductListProps) => {
  const router = useRouter();
  const { user } = useUserStore();
  const [orderList, setOrderList] = useState<OrderItem[]>([]);
  const [shippedOrderDetails, setShippedOrderDetails] = useState<OrderItem[]>(
    []
  );
  const [subscriptionOrderDetails, setSubscriptionOrderDetails] = useState<
    OrderItem[]
  >([]);

  const [isLoading, setIsLoading] = useState(true);
  const [showAllOrders, setShowAllOrders] = useState(false);

  const dedupeOrders = (orders: OrderItem[]): OrderItem[] => {
    const seen = new Set<string>();
    return orders.filter((order) => {
      const key = `${order.id}-${order.assessmentFormId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await fetchRecentActivityOrderList();
      const orders = response?.data?.forgeOrders?.edges.map((item: Orders) => {
        const timelineObj = JSON.parse(
          item?.node?.patientStatusTimeline || "{}"
        );
        const now = new Date();

        for (const { slug, timestamp } of Object.values(timelineObj) as {
          slug: string;
          timestamp: string;
        }[]) {
          const isShipped = slug === "shipped_wa";
          const isFutureDate =
            timestamp &&
            new Date(timestamp) > new Date(now.setDate(now.getDate() + 1));

          if (!isShipped || isFutureDate) {
            const firstLine = item?.node?.lines?.[0];
            return {
              icon: <Ban className="stroke-warning-600" />,
              id: item?.node?.number,
              order_id: item?.node?.id,
              name: firstLine?.variant?.name ?? item?.node?.name,
              date: moment(item?.node?.created)?.format("DD/MM/YYYY"),
              patientOrderStatusValue: item?.node?.patientOrderStatusValue,
              operationalStatus: item?.node?.operationalStatus,
            };
          }
        }
        return null;
      });
      setOrderList(orders?.filter(Boolean));
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchShippedOrders = async () => {
    try {
      const response = await fetchRecentActivityOrderList();
      const shippedOrders =
        response?.data?.forgeOrders?.edges
          ?.map((item: Orders) => {
            const timelineObj = JSON.parse(
              item?.node?.patientStatusTimeline || "{}"
            );

            for (const { slug } of Object.values(timelineObj) as {
              slug: string;
              timestamp: string;
            }[]) {
              if (slug === "shipped_wa") {
                const firstLine = item?.node?.lines?.[0];
                return {
                  icon: <Cart />,
                  id: item?.node?.number,
                  order_id: item?.node?.id,
                  name: firstLine?.variant?.name ?? item?.node?.name,
                  date: moment(item?.node?.created)?.format("DD/MM/YYYY"),
                  patientOrderStatusValue: item?.node?.patientOrderStatusValue,
                  operationalStatus: item?.node?.operationalStatus,
                };
              }
            }

            return null;
          })
          ?.filter(Boolean) ?? [];

      const shippedOrdersWithDetails = await Promise.all(
        shippedOrders.map(async (order: OrderItem) => {
          const data = await fetchOrderDetails(order.order_id as string);
          const assessmentFormId =
            data?.data?.forgeOrder?.lines?.[0]?.assessmentFormId ?? null;
          const assessmentSubmissionId =
            data?.data?.forgeOrder?.lines?.[0]?.assessmentSubmissionId ?? null;
          const conditionName =
            data?.data?.forgeOrder?.lines?.[0]?.variant?.product?.conditions
              ?.map((condition: { name: string }) => condition.name)
              .join(", ") ?? null;

          return {
            ...order,
            assessmentFormId,
            assessmentSubmissionId,
            conditionName,
          };
        })
      );

      setShippedOrderDetails((prev) =>
        dedupeOrders([...prev, ...shippedOrdersWithDetails])
      );
      setOrderList((prevOrders = []) => {
        const combined = [...prevOrders, ...shippedOrdersWithDetails];
        const uniqueOrdersMap = new Map();
        combined.forEach((order) => {
          uniqueOrdersMap.set(order.id, order);
        });
        return Array.from(uniqueOrdersMap.values());
      });
    } catch (error) {
      console.error("Error fetching shipped orders:", error);
    }
  };

  const fetchSubscriptionOrders = async () => {
    try {
      const response = await fetchRecentActivityOrderList();
      const subscriptionOrders =
        response?.data?.forgeOrders?.edges
          ?.map((item: Orders) => {
            const orderType = item?.node?.lines[0]?.purchaseType;
            const subscriptionType = item?.node?.lines[0]?.subscriptionType;
            if (orderType === "SUBSCRIPTION") {
              const firstLine = item?.node?.lines?.[0];
              return {
                icon: <SubscriptionIcon />,
                id: item?.node?.number,
                order_id: item?.node?.id,
                name: firstLine?.variant?.name ?? item?.node?.name,
                date: moment(item?.node?.created)?.format("DD/MM/YYYY"),
                patientOrderStatusValue: subscriptionType,
                operationalStatus: item?.node?.operationalStatus,
              };
            }

            return null;
          })
          ?.filter(Boolean) ?? [];

      const subscriptionOrdersWithDetails = await Promise.all(
        subscriptionOrders.map(async (order: OrderItem) => {
          return {
            ...order,
          };
        })
      );

      setSubscriptionOrderDetails((prev) =>
        dedupeOrders([...prev, ...subscriptionOrdersWithDetails])
      );
      setOrderList((prevOrders = []) => {
        const combined = [...prevOrders, ...subscriptionOrdersWithDetails];
        const uniqueOrdersMap = new Map();
        combined.forEach((order) => {
          uniqueOrdersMap.set(order.id, order);
        });
        return Array.from(uniqueOrdersMap.values());
      });
    } catch (error) {
      console.error("Error fetching shipped orders:", error);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchShippedOrders();
    fetchSubscriptionOrders();
  }, []);
  // console.log("shipped order", shippedOrderDetails);

  const shippedOrdersById = useMemo(() => {
    const map: Record<string, OrderItem[]> = {};

    shippedOrderDetails.forEach((item) => {
      if (typeof item.order_id === "string" && item.order_id.trim() !== "") {
        if (!map[item.order_id]) map[item.order_id] = [];
        map[item.order_id].push(item);
      } else {
        console.warn("Skipping item without valid order_id:", item);
      }
    });

    return map;
  }, [shippedOrderDetails]);

  const subscriptionOrdersById = useMemo(() => {
    const map: Record<string, OrderItem[]> = {};

    subscriptionOrderDetails.forEach((item) => {
      if (typeof item.order_id === "string" && item.order_id.trim() !== "") {
        if (!map[item.order_id]) map[item.order_id] = [];
        map[item.order_id].push(item);
      } else {
        console.warn("Skipping item without valid order_id:", item);
      }
    });

    return map;
  }, [subscriptionOrderDetails]);

  if (!user || isLoading) {
    return <HomeSkeleton />;
  }
  return (
    <>
      {
        <main className="w-full overflow-auto no-scrollbar h-full">
          <div>
            <span className="block text-forge-dark-grey-600 text-font-size-sm-xs md:text-font-size-base font-normal mb-[6px] md:mb-2">
              Welcome back
            </span>
            <div className="flex items-center text-forge-dark-grey-900 font-normal md:text-font-size-4xl text-font-size-xxl gap-3 leading-none">
              {user?.first_name ?? <LoadingSpinner />}

              {/* Test Icon: <BadgeTick /> */}
              {/* {user?.id_status === "Success" && <BadgeTick />} */}
              {/* {user?.id_check_required === false && <BadgeTick />} */}
              {true && <BadgeTick />}
            </div>
          </div>
          {user?.id_check_required && <ActionCenter pageType="HOME" />}
          {/* Recent orders starts here */}
          {orderList?.length > 0 && (
            <div className="md:mb-10 mb-8">
              <h3 className="md:text-font-size-xl text-font-size-xl font-normal text-forge-dark-grey-900 mb-4">
                Recent activity
              </h3>
              <div className="flex flex-col gap-4">
                {orderList
                  .slice(0, showAllOrders ? orderList.length : 2)
                  .map((order) => {
                    const orderId = order.order_id ?? "";
                    const shippedOrderDetail = shippedOrdersById[orderId] ?? [];
                    const subscriptionOrderDetail =
                      subscriptionOrdersById[orderId] ?? [];

                    return (
                      <ActivityCard
                        key={order.id}
                        id={order.id}
                        title={order.name}
                        status={order.patientOrderStatusValue}
                        date={order.date}
                        description={order.operationalStatus}
                        buttonStyle=""
                        showButtonIcon={false}
                        showDate={true}
                        icon={
                          order?.patientOrderStatusValue === "Shipped"
                            ? Cart
                            : Ban
                        }
                        mainBlockStyle="bg-pure-white"
                        iconColor="stroke-primary-red-600"
                        statusColor={
                          order?.patientOrderStatusValue === "Shipped"
                            ? "bg-success-50 text-primary-green-900"
                            : "bg-warning-50 text-primary-red-900"
                        }
                        showDesc={false}
                        buttonText="View order"
                        shippedOrderDetails={shippedOrderDetail}
                        subscriptionOrderDetails={subscriptionOrderDetail}
                        onClick={() =>
                          router.push(`/order-detail/${order.order_id}`)
                        }
                      />
                    );
                  })}

                {orderList.length > 2 && !isLoading && (
                  <div className="text-center">
                    <Button
                      size="medium"
                      type="button"
                      onClick={() => setShowAllOrders(!showAllOrders)}
                      variant="secondaryInfo"
                      className="overflow-hidden !text-forge-dark-grey-600 !text-font-size-base font-normal duration-150 ease-out leading-normal !px-10 !py-2 !rounded-full md:w-auto !h-12 border-0"
                      textColor="hover:text-forge-grey-700 focus:text-forge-grey-600"
                      hoverClass="ease-out duration-150 hover:bg-forge-grey-50"
                      focusClass="focus:shadow-shadow-secondary-white"
                    >
                      {showAllOrders ? "View less" : "View more"}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <h4 className="md:text-font-size-xxl text-font-size-xl text-forge-dark-grey-900 font-normal md:mb-5 mb-4 mt-0 md:mt-6">
              Start improving your health today
            </h4>
            <div className="rounded-xl border border-forge-dark-grey-200 overflow-hidden">
              {categoriesAndConditions
                .filter((category) => {
                  const gender = user?.gender?.toLowerCase();
                  const categoryName = category.name.toLowerCase();

                  if (gender === "male") return categoryName === "men's";
                  if (gender === "female") return categoryName === "women's";
                })
                .map((category, index) => {
                  return (
                    <div key={category.id}>
                      {category.conditions.map((condition) => {
                        const conditionImagePath =
                          process.env.NODE_ENV === "development"
                            ? `/${condition.slug}.webp`
                            : `/users/${condition.slug}.webp`;
                        return (
                          <PlanCard
                            key={condition.id}
                            plan={{
                              title: condition.name,
                              subtitle: `Category: ${category.name}`,
                              slug: condition.slug,
                              image: conditionImagePath,
                              week: -1,
                              isActive: true,
                              deactivateDate: "",
                              buttonText: "Reactivate",
                              buttonStyle: "",
                              globalCardClass:
                                "!border-b border-forge-grey-200 last:border-b-0",
                              isShowButton: false,
                            }}
                            index={index}
                          />
                        );
                      })}
                    </div>
                  );
                })}

              {/* <div className="flex items-center md:justify-between justify-normal md:py-5 md:px-6 p-4 md:gap-0 gap-4">
            <h4 className="text-font-size-base text-forge-grey-900 font-medium md:mb-1 md:order-1 order-2">
              View all treatments
            </h4>
            <div className="rounded-full shadow-shadow-card w-10 h-10 flex items-center justify-center cursor-pointer md:order-2 order-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="M7.5 15L12.5 10L7.5 5"
                  stroke="#475467"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div> */}
            </div>
            <div className="md:mt-12 mt-8">
              <Consultation />
            </div>
          </div>
          {/* {isModalOpen && url && verifyKey && (
            <ModalWrapper
              isOpen={isModalOpen}
              onClose={() => closeModal()}
              title="Scan QR code"
              modalCustomWidth="!w-[420px]"
              titleClassName="!text-font-size-xxl"
            >
              <div className="flex flex-col items-center">
                <p className="text-forge-grey-600 text-font-size-base font-normal mb-6">
                  Scan the QR code to capture your real-time photos with your
                  mobile device. Then, you'll be able to continue your
                  assessment on desktop.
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
          )} */}
        </main>
      }
    </>
  );
};

export default Home;
