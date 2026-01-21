"use client";
import React, { useEffect, useState } from "react";

import AllOrders from "../../../featured/order/AllOrders";

import { Ban as BanIcon } from "@/icons";
import { fetchOrderListData } from "@/graphql/services/orderService";
import OrderSkeleton from "@/components/shared/Loader/OrderSkeleton";
import { formatCurrency } from "@/utils/helper";
import { getOrderHistory } from "@/services/thirdParty/thirdPartyService";
import { useUserStore } from "@/store/useStore";

export interface Orders {
  node: {
    icon: React.ReactNode;
    id: string;
    name: string;
    price: string;
    number: string;
    created: string;
    patientStatusTimeline: string;
    patientOrderStatusValue: string;
    operationalStatus: string;
    operationalStatusValue: string;
    lines: {
      subscriptionType?: string;
      purchaseType?: string;
      assessmentFormId: string;
      assessmentSubmissionId: string;
      quantity: string;
      qtyMeasurementUnit: string;
      variant: {
        product: {
          media?: { url: string }[];
          image?: string[];
          conditions?: { name: string }[];
        };
        name: string;
        qty: string;
        qtyMeasurementUnit: string;
        pricing: {
          retailPrice?: { gross: { amount: string; currency: string } };
          salePrice?: { gross: { amount: string; currency: string } };
        };
      };
    }[];
    isButtonDisabled: boolean;
  };
}

export interface LegacyOrder1 {
  id: string;
  name: string;
  icon: React.ReactNode;
  quantity: string;
  price: number;
  status_name: string;
  product_image: string;
  status_bg_color: string;
  patientOrderStatusValue: string;
  is_button_disabled: boolean;
}

export interface LegacyOrder {
  id: string;
  name: string;
  icon: React.ReactNode;
  quantity: string;
  order_items: {
    item_name: string;
    size: string;
    quantity: string;
    price_paid: number;
  }[];
  status_name: string;
  status_bg_color: string;
  is_button_disabled: boolean;
  legacy_order: boolean;
}

export interface OrderItem {
  assessmentFormId?: string;
  assessmentSubmissionId?: string;
  conditionName?: string;
  borderColor?: string;
  statusBgColor?: string;
  icon: React.ReactNode;
  id: string;
  name: string;
  price: number | string;
  quantity: string;
  operationalStatus?: string;
  patientOrderStatusValue?: string;
  operationalStatusValue?: string;
  product_image?: string;
  date?: string;
  order_id?: string;
  isButtonDisabled?: boolean;
  legacy_order?: boolean;
}

const Order = () => {
  const { user } = useUserStore();
  const [searchValue, setSearchValue] = useState("");
  const [orderList, setOrderList] = useState<OrderItem[]>([]);
  const [legacyOrderList, setLegacyOrderList] = useState<LegacyOrder1[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrders = async (searchValue?: string) => {
    // setIsLoading(true);
    if (!searchValue) {
      setIsLoading(true);
    }
    try {
      const data = await fetchOrderListData({
        filter: { ...(searchValue && { search: searchValue }) },
        first: 100,
      });
      const newArray = data?.forgeOrders?.edges.map((item: Orders) => {
        const firstLine = item?.node?.lines?.[0];

        const currency =
          firstLine?.variant?.pricing?.salePrice?.gross?.currency ||
          firstLine?.variant?.pricing?.retailPrice?.gross?.currency;

        return {
          icon: <BanIcon className="stroke-warning-600" />,
          borderColor: "border-warning-600",
          statusBgColor: "bg-warning-50",
          id: item.node.id,
          name: firstLine?.variant?.name ?? item.node.name,
          price: formatCurrency(
            Number(
              firstLine?.variant?.pricing?.retailPrice?.gross?.amount ??
                firstLine?.variant?.pricing?.salePrice?.gross?.amount
            ) || 0,
            currency
          ),
          assessmentFormId: firstLine?.assessmentFormId,
          assessmentSubmissionId: firstLine?.assessmentSubmissionId,
          conditionName: firstLine?.variant?.product?.conditions
            ?.map((condition) => condition.name)
            .join(", "),
          pricingUnit:
            firstLine?.variant?.pricing?.retailPrice?.gross?.currency ??
            firstLine?.variant?.pricing?.salePrice?.gross?.currency,
          patientOrderStatusValue: item?.node?.patientOrderStatusValue,
          operationalStatus: item?.node?.operationalStatus,
          operationalStatusValue: item?.node?.operationalStatusValue,
          product_image: firstLine?.variant?.product?.media?.[0]?.url ?? "",
          quantity: `${firstLine?.variant?.qty} ${firstLine?.variant?.qtyMeasurementUnit}`,
          isButtonDisabled: false,
        };
      });
      // console.log(newArray);
      setOrderList(newArray);
    } catch (error) {
      console.log(error);
    } finally {
      await legacyOrderListFunc();
      setIsLoading(false);
    }
  };

  const legacyOrderListFunc = async () => {
    try {
      if (user?.legacy_member_id) {
        const response = await getOrderHistory({
          member_id: user?.legacy_member_id as string,
        });
        setLegacyOrderList(
          response?.data?.map((item: LegacyOrder) => {
            return {
              id: item?.id,
              name: `${item?.order_items?.[0]?.item_name} ${item?.order_items?.[0]?.size} x ${item?.order_items?.[0]?.quantity}`,
              price: item?.order_items?.[0]?.price_paid ?? "",
              product_image:
                "https://forge-saleor-dev.s3.amazonaws.com/thumbnails/products/Box2_52392f8e_thumbnail_4096_thumbnail_4096.png",
              quantity: `${item?.order_items?.[0]?.quantity}`,
              patientOrderStatusValue: item?.status_name,
              statusBgColor: "bg-pure-white",
              isButtonDisabled: true,
              legacy_order: item?.legacy_order,
            };
          })
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(searchValue);
  }, [searchValue]);

  if (isLoading) {
    return <OrderSkeleton />;
  }

  return (
    <main className="w-full overflow-auto no-scrollbar h-full relative z-2">
      <div className="flex items-center text-forge-dark-grey-900 font-medium md:text-font-size-4xl text-font-size-3xl gap-3 leading-none">
        Orders
      </div>

      <AllOrders
        setSearchValue={setSearchValue}
        searchValue={searchValue}
        orderList={orderList}
        legacyOrderList={legacyOrderList}
      />
    </main>
  );
};

export default Order;
