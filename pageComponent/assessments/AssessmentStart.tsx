import React from "react";

import Button from "@/components/shared/Button";
const AssessmentStart = () => {
  return (
    <div className="bg-[#F7F2EE]">
      <div className="flex flex-col justify-center max-w-[600px] w-full mx-auto md:py-12 py-8 md:px-10 px-4 min-h-[calc(100vh-70px)]">
        <h4 className="md:text-font-size-4xl text-[28px] font-normal text-forge-dark-grey-900 md:leading-[35px] leading-[25px] relative mb-8">
          Start your first assessment
        </h4>
        <p className="mb-[72px] md:text-font-size-xxl text-font-size-xl">
          This looks like your first assessment for this treatment. It will only
          take a few minutes to complete.
        </p>
        <Button
          size="large"
          variant="primary"
          type="button"
          name="continue"
          className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12 hover:bg-[#CC3217] focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
        >
          <div className="flex items-center space-x-2">
            <span>Start assessment</span>
          </div>
        </Button>
      </div>
    </div>
  );
};

export default AssessmentStart;
