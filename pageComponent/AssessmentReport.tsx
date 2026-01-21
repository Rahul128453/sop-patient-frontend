"use client";
import React, { useMemo } from "react";
import dynamic from "next/dynamic";

// Dynamically import the AreaChart component with ssr: false
const AreaChart = dynamic(() => import("@/components/shared/Charts"), {
  ssr: false,
});
interface WeightDetails {
  goalWeight: {
    type: string;
    unit: string;
    value: string;
  };
  currentWeight: {
    type: string;
    unit: string;
    value: string;
  };
}
const AssessmentReport = ({
  showSubmitButton = true,
  weightDetails,
}: {
  showSubmitButton?: boolean;
  weightDetails?: WeightDetails;
}) => {
  const unitValue = weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg";

  const currentWeight =
    unitValue === "lbs"
      ? Number(weightDetails?.currentWeight?.value?.split(" ").map(Number)[0])
      : Number(weightDetails?.currentWeight?.value ?? 0);
  const goalWeight =
    unitValue === "lbs"
      ? Number(weightDetails?.goalWeight?.value?.split(" ").map(Number)[0])
      : Number(weightDetails?.goalWeight?.value ?? 0);
  const monthlyLossRate = 0.0125;

  const monthsNeeded = () => {
    if (!currentWeight || !goalWeight || currentWeight <= goalWeight) return 0;
    const weightLossPercentage = (currentWeight - goalWeight) / currentWeight;
    const months = weightLossPercentage / monthlyLossRate;
    return months;
  };

  const findReducedWeight = currentWeight * monthlyLossRate * 6;

  // Create graph data capped at goalWeight
  const weightGraph = Array.from(
    { length: Math.ceil(monthsNeeded()) },
    (_, ind) => {
      const projected =
        currentWeight - currentWeight * monthlyLossRate * (ind + 1);
      return projected > goalWeight ? projected : goalWeight;
    }
  );
  function trimArrayIfNeeded(arr: number[]) {
    if (arr.length > 6) {
      return arr.slice(1, 7);
    }
    if (arr?.length == 6) {
      return arr.slice(0, 6);
    }
    return arr;
  }
  const sixMothsArray = useMemo(
    () => trimArrayIfNeeded(weightGraph),
    [weightGraph]
  );

  return (
    <div className="flex flex-col w-full font-text-font-family">
      <div className="max-w-[600px] w-full mx-auto md:py-2 md:px-0 px-0 pb-8">
        <h4 className="md:text-[28px] text-font-size-xl font-medium text-forge-dark-grey-900 md-6 md:mb-8 md:leading-[31.2px] leading-[46.8px] text-center">
          Your Weight Loss Plan
        </h4>
        <div className="shadow-perfect-shadow bg-pure-white rounded-xl p-5 md:p-6 mb-4">
          <div className="flex justify-between">
            <div className="font-normal text-forge-grey-600 text-font-size-lg w-1/2">
              <span className="text-forge-dark-grey-700 text-font-size-sm-xs font-normal">
                Current weight
              </span>
              <div className="text-forge-dark-grey-900 text-[17px] md:text-font-size-xxl font-medium">
                {currentWeight || 0}{" "}
                {weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg"}
              </div>
            </div>
            <div className="font-normal text-forge-grey-600 text-font-size-lg w-1/2">
              <span className="text-forge-dark-grey-700 text-font-size-sm-xs font-normal">
                Goal weight
              </span>
              <div className="text-forge-grey-900 text-[17px] md:text-font-size-xxl font-medium">
                {goalWeight || 0}{" "}
                {weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg"}{" "}
                <span className="rounded-full bg-primary-blue-50 text-primary-red-600 px-2 md:px-3 py-1 text-font-size-sm-xs">
                  {(Number(goalWeight) - Number(currentWeight))?.toFixed(0)}{" "}
                  {weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg"}
                </span>
              </div>
            </div>
          </div>
          <hr className="my-4" />
          <div>
            <span className="text-forge-dark-grey-700 text-font-size-sm-xs font-normal mb-3">
              Your goals
            </span>
            <div className="flex justify-between md:justify-start items-center gap-1 mt-3">
              <span className="rounded-full bg-primary-blue-50 text-forge-dark-grey-900 px-3 py-1 text-font-size-sm-xs">
                Become healthier
              </span>
              <span className="rounded-full bg-primary-blue-50 text-forge-dark-grey-900 px-3 py-1 text-font-size-sm-xs">
                Look and feel better
              </span>
            </div>
          </div>
        </div>
        {Math.ceil(monthsNeeded()) >= 6 && (
          <div className="shadow-perfect-shadow rounded-xl p-6 bg-pure-white shadow-shadow-card-2">
            <div className="font-normal text-forge-grey-600 text-font-size-lg">
              <span className="text-forge-dark-grey-700 text-font-size-sm-xs font-normal">
                With our personalized plan, you could reach
              </span>
              <div className="text-forge-dark-grey-900 text-font-size-xl md:text-font-size-xxl font-normal">
                {(Number(currentWeight) - Number(findReducedWeight)).toFixed(0)}{" "}
                {weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg"} in
                6 months{" "}
                <span className="rounded-full bg-primary-blue-50 text-primary-red-600 px-3 py-1 text-font-size-sm-xs">
                  {/* {Number(findReducedWeight) -
                  Number(currentWeight)}{" "} */}
                  -{findReducedWeight?.toFixed(0)}
                  {weightDetails?.goalWeight?.unit === "pounds" ? "lbs" : "kg"}
                </span>
              </div>
            </div>
            <hr className="my-4" />
            <div>
              {/* Dynamically rendered AreaChart */}
              <AreaChart
                reducedWeight={currentWeight - findReducedWeight}
                sixMothsArray={sixMothsArray}
                unitValue={unitValue}
              />
            </div>
          </div>
        )}
        {showSubmitButton && (
          <button className="w-full rounded-full bg-primary-red-600 text-pure-white text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-[48px] my-8 focus:bg-primary-blue-600 focus:shadow-shadow-primary-red hover:transition-opacity hover:bg-primary-red-700">
            Create your plan
          </button>
        )}
      </div>
    </div>
  );
};

export default AssessmentReport;
