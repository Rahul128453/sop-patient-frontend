"use client";
import React, { useState } from "react";

import PatientSidebar from "@/components/shared/Sidebar/PatientSidebar/PatientSidebar";
import { BadgeTick } from "@/icons";
import { Ban as BanIcon } from "@/icons";
import Button from "@/components/shared/Button";
import OrderCard from "@/components/shared/OrderCard/OrderCard";

const EmptyState = () => {
  const [plans, setPlans] = useState([
    {
      image: "./weight-loss.jpg",
      title: "Weight Loss",
      week: 6,
      isActive: true,
      deactivateDate: "",
    },
    {
      image: "./hair-loss.jpg",
      title: "Hair Loss",
      week: 6,
      isActive: false,
      deactivateDate: "DD/MM/YYYY",
    },
  ]);
  const handleReactivate = (index: number) => {
    const newPlans = [...plans];
    newPlans[index].isActive = true;
    newPlans[index].deactivateDate = "";
    setPlans(newPlans);
  };
  const RecentOrders = [
    {
      id: "1",
      icon: <BanIcon />,
      status: "On hold!",
      estimate: "Awaiting BMI verification",
      showDeliveryEstimateTime: true,
      patientOrderStatusValue: "On hold!",
      operationalStatusValue: "Awaiting BMI verification",
      product_image: "",
      name: "Finasteride 1mg",
      price: 152.2,
      quantity: "28 tablets",
    },
  ];
  return (
    <div className="md:max-w-[1200px] m-auto">
      <div className="flex gap-20 py-20 px-10">
        <aside className="h-screen sticky top-0 max-w-[280px] w-full">
          <PatientSidebar />
        </aside>
        <main className="w-full overflow-auto no-scrollbar h-full">
          <div>
            <span className="text-forge-grey-500 text-font-size-base font-normal mb-2">
              Welcome back
            </span>
            <div className="flex items-center text-forge-grey-900 font-medium text-font-size-4xl gap-3 leading-normal">
              Ramona
              <BadgeTick />
            </div>
          </div>
          <div className="my-10">
            {/* toasters starts here */}
            {/* <Toast /> */}
          </div>
          {/* Recent orders starts here */}
          <div className="mb-10">
            <h4 className="text-forge-grey-900 text-font-size-xxl font-medium mb-5">
              Recent orders
            </h4>
            {RecentOrders.map((item, index) => (
              <OrderCard
                key={index}
                {...item}
                // date="21/6/24"
                // price="£152.20"
                // productName="Finasteride 1mg"
                // quantity="28 tablets"
                // showDeliveryEstimateTime={item.showDeliveryEstimateTime}
              />
            ))}
          </div>
          {/* Plans starts here */}
          <div className="mb-10">
            <h4 className="text-forge-grey-900 text-font-size-xxl font-medium mb-5">
              Plans
            </h4>
            <div className="flex-col gap-3 rounded-xl border border-forge-grey-200">
              {/* Loop through plans to display each one */}
              {plans.map((plan, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between border-b border-forge-grey-200 last:border-0 py-5 px-6 ${
                    !plan.isActive ? "bg-grey-100" : ""
                  }`}
                >
                  <div className="flex items-center gap-5">
                    <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-full overflow-hidden">
                      <img
                        src={`${process.env.NODE_ENV === "production" ? plan.image?.replace("../", "../users/") : plan.image}`}
                        alt={plan.title}
                      />
                    </div>
                    <div className="text-sm font-normal">
                      <h4 className="text-font-size-base text-forge-grey-900 font-medium mb-1">
                        {plan.title}
                      </h4>
                      <span
                        className={`text-font-size-sm font-normal ${
                          plan.isActive
                            ? "text-success-700"
                            : "text-forge-grey-500"
                        }`}
                      >
                        {plan.isActive
                          ? `Week ${plan.week}`
                          : `Deactivated ${plan.deactivateDate}`}
                      </span>
                    </div>
                  </div>
                  {/* Reactivate button for deactivated plans */}
                  {!plan.isActive && (
                    <Button
                      size="small"
                      variant="secondaryInfo"
                      className="mt-4 text-font-size-base font-medium text-forge-grey-600 px-5 py-2 !rounded-full h-full"
                      onClick={() => handleReactivate(index)}
                    >
                      Reactivate
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex-col gap-3 rounded-xl border border-dashed divide-y border-forge-grey-200 my-3">
              <div className="flex items-center p-6 gap-5">
                <div className="rounded-full border border-forge-grey-300 shadow-shadow-xs w-12 h-12 flex items-center justify-center cursor-pointer">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M5 12H12M19 12H12M12 12V19M12 12V5"
                      stroke="#475467"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h4 className="text-font-size-base text-forge-grey-900 font-medium mb-[2px]">
                  Start a new plan
                </h4>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EmptyState;
