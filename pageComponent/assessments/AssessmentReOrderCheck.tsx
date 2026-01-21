"use client";
import React from "react";
import { useRouter } from "next/navigation";

import Button from "@/components/shared/Button";
import { Info } from "@/icons";
import { AngleRight } from "@/icons/angleRight";

interface AssessmentReOrderCheck {
  setShowPreStepForReOrder: (value: boolean) => void;
  condition: string | undefined;
  setBulkSubmit: (value: boolean) => void;
  handleNothingChanged: () => void;
}

const AssessmentReOrderCheck = ({
  setShowPreStepForReOrder,
  condition,
  setBulkSubmit,
  handleNothingChanged,
}: AssessmentReOrderCheck) => {
  const router = useRouter();
  return (
    <div className="bg-[#F7F2EE]">
      <div className="max-w-[600px] w-full mx-auto md:px-10 md:pt-16 pt-10 md:pb-12 pb-8 px-4 min-h-[calc(100vh-70px)]">
        <span className="inline-block h-[26px] leading-[26px] px-3 bg-primary-red-100 text-font-size-xs text-primary-red-600 font-normal rounded-full mb-3">
          {condition}
        </span>
        <h4 className="md:text-[28px] text-font-size-xl font-normal text-forge-dark-grey-900 md:leading-[35px] leading-[25px] relative mb-4">
          Keep your details up to date
        </h4>
        <div className="flex bg-warning-50 rounded-xl px-5 py-4 mb-8 gap-3">
          <div className="w-8 h-8 aspect-square bg-warning-100 rounded-full flex items-center justify-center">
            <Info className="stroke-warning-900 w-4 h-4" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-font-size-base text-warning-900">
              Your details are prefilled
            </div>
            <div className="text-font-size-sm-xs text-warning-900">
              We’ve prefilled your answers from last time. If nothing has
              changed, you can continue without reviewing each question.
            </div>
          </div>
        </div>
        <div className="flex flex-col space-y-4">
          <Button
            size="large"
            variant="primary"
            type="button"
            name="continue"
            className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12 hover:bg-[#CC3217] focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
            onClick={() => {
              setShowPreStepForReOrder(false);
            }}
          >
            <div className="flex items-center space-x-2">
              <span>I need to update something</span>
            </div>
          </Button>
          <Button
            size="large"
            variant="secondaryInfo"
            type="button"
            name="continue"
            className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12"
            onClick={() => {
              console.log("Nothing has changed to be implemented");
              setBulkSubmit(true);
              handleNothingChanged();
            }}
          >
            <div className="flex items-center space-x-2">
              <span>Nothing has changed</span>
            </div>
          </Button>
        </div>
        <Button
          variant="secondaryInfo"
          className="flex items-center gap-1 cursor-pointer hover:text-forge-grey-900 focus:text-forge-grey-600 md:mt-8 mt-6 border-0 bg-transparent !p-0"
          onClick={() => router.back()}
          type="button"
          iconLeft
          Icon={
            <AngleRight className="rotate-180 stroke-forge-grey-600 h-[18px] w-[18px]" />
          }
        >
          <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
            Go back
          </div>
        </Button>
      </div>
    </div>
  );
};

export default AssessmentReOrderCheck;
