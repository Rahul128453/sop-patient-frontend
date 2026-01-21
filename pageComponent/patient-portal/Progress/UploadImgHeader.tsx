import React from "react";

import { SimpleLogo } from "@/icons/simpleLogo";
import { Logo } from "@/icons/Logo";
import { ArrowRight, CircleCross, Help } from "@/icons";
import { HeaderStepper } from "@/components/shared/Stepper";

interface AssessmentQuestion {
  id: string;
  question: string;
  answer?: string;
  question_type: string;
}

interface Step {
  id: number;
  name: string;
  progress: number;
}

interface Section {
  id: string;
  title: string;
  assessment_questions: AssessmentQuestion[];
}

interface UploadImgHeaderProps {
  steps?: Step[];
  sections?: Section[];
  showStepper?: boolean;
  activeStep?: number;
}
const handleBack = () => {
  window.location.href = "/progress";
};

const UploadImgHeader: React.FC<UploadImgHeaderProps> = ({
  steps = [],
  sections = [],
  showStepper = true,
  activeStep = 0,
}) => {
  return (
    <div className="self-baseline md:py-5 py-3 px-4 md:px-10 flex justify-between items-center border-b border-b-forge-grey-200 w-full">
      <div className="flex-none">
        {showStepper && (
          <div className="flex items-center">
            <button
              onClick={handleBack}
              className="text-forge-dark-grey-600 p-3"
            >
              <ArrowRight className="rotate-180 stroke-forge-dark-grey-700 mr-3" />
            </button>
            <div className="flex justify-center flex-grow">
              <SimpleLogo className="w-[130px]" />
            </div>
          </div>
        )}
      </div>

      {showStepper && (
        <div className="flex-1 flex justify-center mx-3">
          <HeaderStepper
            activeStep={activeStep}
            steps={steps}
            sections={sections}
            isSecondLastQuestionInLastSection={false}
            currentQuestionIndex={0}
            showQuestion={false}
            isPreviewLastQuestion={false}
          />
        </div>
      )}

      {!showStepper && (
        <div className="flex-1 flex justify-center">
          <Logo className="md:w-[130px] w-fit cursor-pointer" />
        </div>
      )}

      <div className="flex-none text-right">
        <div className="flex items-center justify-end gap-3">
          {showStepper ? (
            <div
              className="inline-flex items-center cursor-pointer bg-forge-dark-grey-50 py-1 px-3 gap-1 duration-150 ease-out hover:bg-forge-dark-grey-100 focus:bg-forge-dark-grey-50 rounded-full"
              aria-label="Help"
            >
              <Help aria-hidden="true" />
              <span className="text-forge-dark-grey-600 items-center text-font-size-sm font-medium block leading-none">
                Help
              </span>
            </div>
          ) : (
            <div
              className="inline-flex items-center cursor-pointer"
              aria-label="Close"
            >
              <CircleCross
                className="w-6 h-6 stroke-forge-grey-900"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadImgHeader;
