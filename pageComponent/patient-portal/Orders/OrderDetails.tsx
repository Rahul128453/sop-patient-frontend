"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import moment from "moment";
import { useRouter, useSearchParams } from "next/navigation";
import { LuDownload } from "react-icons/lu";
import { LuCircleHelp } from "react-icons/lu";
import {
  MdOutlineKeyboardArrowUp,
  MdOutlineKeyboardArrowDown,
} from "react-icons/md";

import Button from "@/components/shared/Button";
import { RedCircleTick } from "@/icons/redCircleTick";
import ProductCard from "@/components/featured/order/ProductCard";
import { OperationalStatus, OptionalOperationalStatuses } from "@/constants";
import { fetchOrderDetailsData } from "@/graphql/services/orderService";
import OrderDetailsSkeleton from "@/components/shared/Loader/OrderDetailsSkeleton";
import { formatCurrency } from "@/utils/helper";
import { getLegacyOrderDetails } from "@/services/thirdParty/thirdPartyService";
import {
  ForgeOrderLineItem,
  InvoiceDetails,
  LegacyOrderProducts,
  LegacyOrderStatusTimeline,
  MappedTrackingItem,
  OrderData,
  OrderDetails,
  OrderStatus,
  Product,
  TimelineItem,
  TrackingData,
} from "@/types/order";

const defaultOrderDetails: OrderDetails = {
  order_number: "",
  product_price: "",
  gst_label: "",
  gst_amount: "",
  consultation_fee: false,
  ongoing_check_ins: false,
  delivery_fee: "",
  voucher_code: "",
  voucher_amount: 0,
  sub_total: "",
  total_price: "",
};

const defaultInvoiceDetails: InvoiceDetails = {
  invoice_number: "",
  invoice_url: "",
};

const OrderDetail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLegacyOrder = searchParams.get("legacy") === "true";
  const params = useParams();
  const id = params?.id as string;
  const [isExpanded, setIsExpanded] = useState(true);
  const [orderDetails, setOrderDetails] =
    useState<OrderDetails>(defaultOrderDetails);

  const [trackingData, setTrackingData] = useState<TrackingData[]>([]);

  const [orderData, setOrderData] = useState<OrderData[]>([]);

  const [products, setProducts] = useState<Product[]>([]);

  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails>(
    defaultInvoiceDetails
  );

  const [isLoading, setIsLoading] = useState(true);

  const buildLegacyOrderDetails = async (id: string) => {
    const legacyData = await getLegacyOrderDetails(id);
    if (!legacyData) return;

    const data = [
      {
        label: "Tracking number:",
        value: legacyData.tracking_no,
      },
      {
        label: "Order created:",
        value: moment(legacyData.date).format("DD/MM/YYYY"),
      },
      {
        label: "Delivery address:",
        value: `${legacyData?.order_address?.address1} ${legacyData?.order_address?.address2 ?? ""} ${legacyData?.order_address?.city} ${legacyData?.order_address?.state} ${legacyData?.order_address?.country === "AU" ? "Australia" : ""} ${legacyData?.order_address?.postcode}`,
      },
    ];
    setOrderData(data);

    const orderTrackingData = legacyData.order_status
      ?.slice()
      .sort((a: LegacyOrderStatusTimeline, b: LegacyOrderStatusTimeline) => {
        const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return bTime - aTime;
      })
      .map((item: LegacyOrderStatusTimeline) => ({
        status: item.status_name,
        date_time: item.timestamp
          ? moment(item.timestamp).format("DD/MM/YYYY HH:mm")
          : "",
        statusIcon: <RedCircleTick />,
        cardStyle: "",
      }));

    setTrackingData(orderTrackingData);

    setProducts(
      legacyData.order_items.map((item: LegacyOrderProducts) => ({
        id: item.id,
        name: item.item_name,
        image: "",
        dosage: `Size: ${item.size}`,
        quantity: `Quantity: ${item.quantity}`,
        actual_price: item.price_paid
          ? formatCurrency(item.price_paid, "AUD")
          : "0",
      }))
    );

    setOrderDetails({
      order_number: legacyData.order_ref,
      tracking_number: legacyData.tracking_no,
      consultation_fee: false,
      ongoing_check_ins: false,
      total_price: `$${legacyData.order_items.reduce(
        (sum: number, item: LegacyOrderProducts) => sum + item.price_paid,
        0
      )}`,
      delivery_fee: "$0",
      sub_total: legacyData.order_items.map(
        (item: LegacyOrderProducts) => `$${item.item_price}`
      ),
    });
  };

  const buildForgeOrderDetails = async (id: string) => {
    const response = await fetchOrderDetailsData(id);
    const order = response?.data?.forgeOrder;
    if (!order) return;

    const currency = order?.total?.gross?.currency;

    const order_status_raw = JSON.parse(order?.patientStatusTimeline ?? "{}");

    const timelineArray = Object.entries(
      order_status_raw as Record<string, OrderStatus>
    ).map(([_, value]) => ({
      status: value?.slug,
      date_time: value?.updated_at ?? "",
    }));

    timelineArray.sort(
      (a, b) =>
        new Date(b.date_time).getTime() - new Date(a.date_time).getTime()
    );

    const specialStatusMeanings = ["Picking", "In Review", "On Hold"];

    const filterTimelineData = (data: TimelineItem[]): TimelineItem[] => {
      const latestIndexMap: Record<string, number> = {};

      const optionalStatusSlugs = new Set(
        Object.keys(OptionalOperationalStatuses)
      );
      const processed = data
        .filter((item) => {
          const slug = item.status?.toUpperCase();
          // keep items with no status or whose slug is not in the optional set
          return !slug || !optionalStatusSlugs.has(slug);
        })
        .map((item) => {
          const slug = item.status?.toUpperCase();
          const mapped =
            // only look up a mapping if we have a slug
            (slug &&
              OperationalStatus[slug as keyof typeof OperationalStatus]) ??
            item.status;
          return {
            ...item,
            mappedMeaning: mapped,
          };
        });

      processed.forEach((item, index) => {
        if (specialStatusMeanings.includes(item.mappedMeaning)) {
          latestIndexMap[item.mappedMeaning] = index;
        }
      });

      return processed.filter((item, index) => {
        if (specialStatusMeanings.includes(item.mappedMeaning)) {
          return index === latestIndexMap[item.mappedMeaning];
        }
        return true;
      });
    };

    const filteredTimeline = filterTimelineData(timelineArray);

    const mappedTrackingData: MappedTrackingItem[] = filteredTimeline.map(
      (item) => {
        const slug = item.status?.toUpperCase();
        const status =
          OperationalStatus[slug as keyof typeof OperationalStatus] ??
          item.status;

        return {
          status,
          date_time: item?.date_time
            ? moment(item.date_time).format("DD/MM/YYYY HH:mm")
            : "",
          statusIcon: <RedCircleTick />,
          cardStyle: "",
        };
      }
    );

    setTrackingData(mappedTrackingData);

    const orderData = [
      {
        label: "Order created:",
        value: moment(order?.created).format("DD/MM/YYYY"),
      },
      {
        label: "Delivery address:",
        value: `${order?.shippingAddress?.streetAddress1} ${order?.shippingAddress?.streetAddress2} ${order?.shippingAddress?.city} ${order?.shippingAddress?.country?.country} ${order?.shippingAddress?.postalCode}`,
      },
    ];

    if (order?.orderTrackingNumber) {
      orderData.push({
        label: "Tracking number:",
        value: order.orderTrackingNumber,
      });
    }

    setOrderData(orderData);

    setProducts(
      order?.lines?.map((item: ForgeOrderLineItem) => ({
        id: item?.variant?.id,
        name: item?.variant?.product?.name,
        image: item?.variant?.product?.media?.[0]?.url ?? "",
        dosage: `${item?.variant?.strength} ${item?.variant?.strengthMeasurementUnit}`,
        quantity: `${item?.variant?.qty} ${item?.variant?.qtyMeasurementUnit} (${item?.variant?.packSize})`,
        line_through_price: item?.variant?.pricing?.salePrice?.gross?.amount
          ? formatCurrency(
              item.variant.pricing.salePrice.gross.amount,
              currency
            )
          : "0",
        actual_price: item?.variant?.pricing?.retailPrice?.gross?.amount
          ? formatCurrency(
              item.variant?.pricing?.retailPrice?.gross.amount,
              currency
            )
          : "0",
      }))
    );

    const serviceCharges = JSON.parse(order?.serviceCharges ?? "{}");

    setOrderDetails({
      order_number: order?.number,
      product_price: formatCurrency(order?.total?.gross?.amount, currency),
      gst_label: order?.taxLabel,
      gst_amount: formatCurrency(order?.subtotal?.tax?.amount, currency),
      consultation_fee: (() => {
        const fee = serviceCharges["Consultation fee"] ?? "Not Applicable";
        return !isNaN(Number(fee))
          ? formatCurrency(Number(fee), currency)
          : fee;
      })(),
      ongoing_check_ins: serviceCharges["Ongoing check-ins"] ?? "Not Included",
      delivery_fee: formatCurrency(order?.shippingPrice?.net.amount, currency),
      voucher_code: order?.voucherCode,
      voucher_amount: formatCurrency(
        order?.voucherDiscount?.amount,
        currency
      ) as unknown as number,
      sub_total: formatCurrency(order?.subtotal?.net?.amount, currency),
      total_price: formatCurrency(order?.subtotal?.net?.amount, currency),
    });

    setInvoiceDetails({
      invoice_number: order?.forgeInvoices?.[0]?.number,
      invoice_url: order?.forgeInvoices?.[0]?.url,
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      if (id) {
        setIsLoading(true);
        if (isLegacyOrder) {
          await buildLegacyOrderDetails(id);
        } else {
          await buildForgeOrderDetails(id);
        }
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // console.log(
  //   "process.env.NEXT_PUBLIC_HELP_URL",
  //   process.env.NEXT_PUBLIC_HELP_URL
  // );

  return (
    <>
      {isLoading ? (
        <div className="w-full">
          <OrderDetailsSkeleton />
        </div>
      ) : (
        <main className="w-full overflow-auto no-scrollbar h-full relative z-2">
          <div className="md:p-[2px] py-6">
            <button
              className="block text-forge-dark-grey-700 text-font-size-sm-xs font-normal md:mb-10 mb-8"
              onClick={() => router.back()}
            >
              Orders{" "}
              <span className="mx-1 text-forge-dark-grey-200 text-font-size-sm font-normal">
                /
              </span>{" "}
              <span className="text-primary-red-600 text-font-size-sm-xs font-normal">
                #{orderDetails?.order_number}
              </span>
            </button>
            <div className="flex justify-between">
              <div className="flex items-center text-forge-dark-grey-900 font-medium leading-normal mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="23"
                  viewBox="0 0 24 27"
                  fill="none"
                >
                  <path
                    d="M16.6667 11.1673C16.6667 12.405 16.175 13.592 15.2998 14.4672C14.4247 15.3423 13.2377 15.834 12 15.834C10.7623 15.834 9.57534 15.3423 8.70017 14.4672C7.825 13.592 7.33333 12.405 7.33333 11.1673M1.5 6.50065L5 1.83398H19L22.5 6.50065M1.5 6.50065V22.834C1.5 23.4528 1.74583 24.0463 2.18342 24.4839C2.621 24.9215 3.21449 25.1673 3.83333 25.1673H20.1667C20.7855 25.1673 21.379 24.9215 21.8166 24.4839C22.2542 24.0463 22.5 23.4528 22.5 22.834V6.50065M1.5 6.50065H22.5"
                    stroke="#039855"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="md:text-[28px] md:ml-2 ml-3 text-font-size-xxl">
                  Order
                </span>
                <span className="md:text-font-size-xxl text-primary-red-600 md:ml-4 ml-3 text-font-size-xl">
                  #{orderDetails?.order_number}
                </span>
              </div>

              {/*  */}
              <div className="flex md:flex-row flex-col gap-3">
                <a
                  href={process.env.NEXT_PUBLIC_HELP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="medium"
                    type="button"
                    name="Filter"
                    variant="secondaryInfo"
                    className="overflow-hidden cursor-pointer inline-flex flex-1 border-solid items-center justify-center !px-[20px] !py-2 md:h-[58px] h-12 !rounded-full !font-medium shadow-shadow-xs !z-[10] w-[153px]"
                    iconRight
                    Icon={
                      <LuCircleHelp
                        className="stroke-forge-dark-grey-600"
                        size={20}
                      />
                    }
                    bgColor="bg-pure-white"
                    hoverClass="hover:bg-forge-dark-grey-50 ease-out duration-150"
                    // onClick={() => {
                    //   window.open(
                    //     `${process.env.NEXT_PUBLIC_HELP_URL}`,
                    //     "_blank"
                    //   );
                    // }}
                  >
                    <div className="text-forge-dark-grey-600 relative w-fit text-font-size-base whitespace-nowrap">
                      Order help
                    </div>
                  </Button>
                </a>
                {invoiceDetails?.invoice_url && (
                  <Button
                    size="medium"
                    type="button"
                    name="Filter"
                    variant="secondaryInfo"
                    className="cursor-pointer inline-flex items-center justify-center border !border-forge-dark-grey-300 !px-4 !py-3 md:min-h-[58px] min-h-12 !rounded-full !font-medium shadow-shadow-xs !z-[10] !bg-primary-red-600 w-fit overflow-visible"
                    iconRight
                    Icon={
                      <LuDownload
                        className={`${!invoiceDetails?.invoice_url ? "stroke-forge-dark-grey-600" : "stroke-pure-white"} w-[20px] h-[20px] ml-2`}
                        size={20}
                      />
                    }
                    bgColor="!bg-primary-red-600"
                    hoverClass="hover:bg-forge-dark-grey-50 ease-out duration-150"
                    onClick={() => {
                      if (invoiceDetails?.invoice_url) {
                        window.open(invoiceDetails?.invoice_url, "_blank");
                      }
                    }}
                    disabled={!invoiceDetails?.invoice_url}
                  >
                    <div
                      className={`${!invoiceDetails?.invoice_url ? "text-forge-dark-grey-600" : "text-pure-white"} w-fit text-font-size-base whitespace-nowrap`}
                    >
                      Download invoice
                    </div>
                  </Button>
                )}
              </div>
            </div>
            <ul>
              {orderData.map((item, index) => (
                <li
                  key={index}
                  className="flex md:flex-row flex-col text-forge-dark-grey-600 text-font-size-sm-xs font-normal mb-2 last:mb-0"
                >
                  <span className="mr-1 md:mb-0 mb-[6px]">{item.label}</span>
                  <div className="flex items-center">
                    <span
                      className={`${
                        item.label === "Tracking number:"
                          ? "text-primary-red-600"
                          : "text-forge-dark-grey-900"
                      } ${item.icon ? "md:ml-2 ml-0" : ""}`}
                    >
                      {item.value}
                    </span>
                    {item.icon && (
                      <svg
                        className="ml-3"
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="19"
                        viewBox="0 0 20 19"
                        fill="none"
                      >
                        <path
                          d="M4.1665 11.9993H3.33317C2.89114 11.9993 2.46722 11.8238 2.15466 11.5112C1.8421 11.1986 1.6665 10.7747 1.6665 10.3327V2.83268C1.6665 2.39065 1.8421 1.96673 2.15466 1.65417C2.46722 1.34161 2.89114 1.16602 3.33317 1.16602H10.8332C11.2752 1.16602 11.6991 1.34161 12.0117 1.65417C12.3242 1.96673 12.4998 2.39065 12.4998 2.83268V3.66602M9.1665 6.99935H16.6665C17.587 6.99935 18.3332 7.74554 18.3332 8.66602V16.166C18.3332 17.0865 17.587 17.8327 16.6665 17.8327H9.1665C8.24603 17.8327 7.49984 17.0865 7.49984 16.166V8.66602C7.49984 7.74554 8.24603 6.99935 9.1665 6.99935Z"
                          stroke="#FF3E1D"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <hr className="md:my-10 my-8 bg-forge-dark-grey-200" />
            <div>
              <div className="flex items-center justify-between">
                <h3 className="md:text-font-size-xxl text-font-size-xl font-normal text-forge-dark-grey-900">
                  Order status
                </h3>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="rounded-full bg-pure-white justify-center items-center w-8 h-8 border border-forge-grey-200 p-1"
                  aria-label={isExpanded ? "Collapse" : "Expand"}
                >
                  {isExpanded ? (
                    <MdOutlineKeyboardArrowUp
                      className="text-primary-red-600"
                      size={24}
                    />
                  ) : (
                    <MdOutlineKeyboardArrowDown
                      className="text-primary-red-600"
                      size={24}
                    />
                  )}
                </button>
              </div>
              {isExpanded && (
                <ol className="relative mt-6">
                  {trackingData.map((item, index) => (
                    <li
                      key={`${item.status}-${index}`}
                      className={`flex justify-between rounded-2xl border border-forge-grey-200 bg-pure-white p-4 mb-[10px] relative last:mb-0 items-center ${item.cardStyle}`}
                    >
                      <div className="flex flex-col">
                        <h4 className="mb-1 text-font-size-base font-normal text-forge-dark-grey-900 leading-normal break-words">
                          {item?.status}
                        </h4>
                        <p className="text-font-size-xs font-normal text-forge-dark-grey-600 flex items-center">
                          {item.date_time}
                        </p>
                      </div>
                      <div className="rounded-full h-4 w-4 flex justify-center items-center">
                        {item.statusIcon}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <hr className="my-8 bg-forge-dark-grey-200" />
            <h3 className="md:text-font-size-xxl text-font-size-xl font-normal text-forge-dark-grey-900">
              Here’s what you’ve ordered
            </h3>
            <div className="rounded-xl border border-forge-dark-grey-200 bg-pure-white md:p-6 py-10 px-4 shadow-shadow-new-card mt-4">
              <div className="border-b border-forge-dark-grey-200 pb-7 mb-7">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    isLegacyOrder={isLegacyOrder}
                    product={product}
                    isLastProduct={index === products.length - 1}
                  />
                ))}
              </div>
              <div>
                <dl className="flex items-center justify-between mb-1">
                  <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    Products
                  </dt>
                  <dd className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    {orderDetails?.sub_total}
                  </dd>
                </dl>
                <dl className="flex items-center justify-between mb-1">
                  <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    {orderDetails?.gst_label}
                  </dt>
                  <dd className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    {orderDetails?.gst_amount}
                  </dd>
                </dl>
                {!isLegacyOrder && (
                  <dl className="flex items-center justify-between mb-1">
                    <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                      Ongoing check-ins
                    </dt>
                    <dd className="text-font-size-sm-xs font-normal text-success-700 leading-[23.4px]">
                      {orderDetails?.ongoing_check_ins}
                    </dd>
                  </dl>
                )}
                {!isLegacyOrder && (
                  <dl className="flex items-center justify-between mb-1">
                    <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                      Consultation fee
                    </dt>
                    <dd className="text-font-size-sm-xs font-normal text-success-700 leading-[23.4px]">
                      {orderDetails?.consultation_fee}
                    </dd>
                  </dl>
                )}
                <dl className="flex items-center justify-between mb-1">
                  <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    Delivery
                  </dt>
                  <dd className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                    {orderDetails?.delivery_fee}
                  </dd>
                </dl>
                {orderDetails?.voucher_code && (
                  <dl className="flex items-center justify-between mb-1">
                    <dt className="text-font-size-sm-xs font-normal text-forge-dark-grey-700 leading-[23.4px]">
                      {orderDetails?.voucher_code}
                    </dt>
                    <dd className="text-font-size-sm-xs font-normal text-success-700 leading-[23.4px]">
                      -{orderDetails?.voucher_amount}
                    </dd>
                  </dl>
                )}
              </div>
              <img
                className="my-7 mx-auto w-full"
                src={`${process.env.NODE_ENV === "production" ? "/users/dashed-divider.png" : "/dashed-divider.png"}`}
                alt="divider"
              />
              <dl className="flex items-center justify-between gap-4">
                <dt className="text-font-size-lg font-normal text-forge-dark-grey-900">
                  Total
                </dt>
                <dd className="font-normal">
                  {orderDetails?.voucher_amount &&
                    orderDetails?.product_price &&
                    orderDetails?.voucher_amount > 0 && (
                      <span className="text-font-size-sm-xs mr-2 text-forge-dark-grey-300 line-through">
                        {isLegacyOrder
                          ? orderDetails?.total_price
                          : orderDetails?.product_price +
                            orderDetails?.voucher_amount}
                      </span>
                    )}
                  <span className="text-font-size-lg text-forge-dark-grey-900">
                    {isLegacyOrder
                      ? orderDetails?.total_price
                      : orderDetails?.product_price}
                  </span>
                </dd>
              </dl>
            </div>
          </div>
        </main>
      )}
    </>
  );
};

export default OrderDetail;
