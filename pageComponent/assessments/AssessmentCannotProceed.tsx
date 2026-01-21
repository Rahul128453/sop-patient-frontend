import React from "react";

import Button from "@/components/shared/Button";

interface AssessmentCannotProceedProps {
  onGoBack: () => void;
  submitLoading: boolean;
  disableAssessmentNext: boolean;
}

const AssessmentCannotProceed: React.FC<AssessmentCannotProceedProps> = ({
  onGoBack,
  submitLoading,
  disableAssessmentNext,
}) => (
  <div className="flex flex-col justify-center h-[70vh]">
    <h4 className="md:text-font-size-4xl text-font-size-xl font-normal text-forge-dark-grey-900 md:leading-[35px] leading-[25px] relative md:mb-8 mb-6">
      You can't proceed at this time
    </h4>
    <div className="">
      <p className="text-forge-dark-grey-900 text-font-size-xxl font-normal leading-[30px] mb-6">
        Based on your response, we're unable to continue with this assessment.
      </p>
      <p className="text-forge-dark-grey-900 text-font-size-xxl font-normal leading-[30px]">
        For your safety and in line with Australian telehealth guidelines, a
        follow-up consultation with one of our doctors is required via a video
        or phone call.
      </p>
      <Button
        size="large"
        variant="secondaryInfo"
        type="button"
        name="continue"
        className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12 mt-[72px]"
        onClick={onGoBack}
        disabled={submitLoading || disableAssessmentNext}
        isLoading={submitLoading}
      >
        <div className="flex items-center space-x-2">
          <span>Go back</span>
        </div>
      </Button>
    </div>
  </div>
);

export default AssessmentCannotProceed;
