import React from "react";

import Button from "@/components/shared/Button";

interface AssessmentOrderErrorProps {
  onTryAgain: () => void;
}

const AssessmentOrderError = ({ onTryAgain }: AssessmentOrderErrorProps) => {
  return (
    <div className="bg-[#F7F2EE]">
      <div className="flex flex-col justify-center max-w-[600px] w-full mx-auto md:py-12 py-8 md:px-10 px-4 min-h-[calc(100vh-70px)]">
        <h4 className="md:text-font-size-4xl text-[28px] font-normal text-forge-dark-grey-900 md:leading-[125%] tracking-[-0.72px] relative mb-8">
          We’re having trouble with your assessment
        </h4>
        <div className="mb-[72px] md:text-font-size-xxl text-font-size-xl">
          <p className="mb-6 text-forge-dark-grey-900 tracking-[-0.48px] md:leading-[125%]">
            Sorry, something went wrong on our side while submitting your
            answers.
          </p>
          <p className="text-forge-dark-grey-900 tracking-[-0.48px] md:leading-[125%]">
            Please try again. If this keeps happening, contact our Patient Care
            team so we can help you complete your order.
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <Button
            size="large"
            variant="primary"
            type="button"
            name="continue"
            className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12 hover:bg-[#CC3217] focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
            onClick={onTryAgain}
          >
            <div className="flex items-center space-x-2">
              <span>Try again</span>
            </div>
          </Button>
          <Button
            size="large"
            variant="secondaryInfo"
            type="button"
            name="continue"
            className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12"
            onClick={() => {
              window.open(
                "https://simpleonlinedoctor.zendesk.com/hc/en-gb/p/contact_us",
                "_blank"
              );
            }}
          >
            <div className="flex items-center space-x-2">
              <span>Contact Patient Care</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentOrderError;
