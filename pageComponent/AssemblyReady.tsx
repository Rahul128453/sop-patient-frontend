"use client";
import React from "react";
import { useRouter } from "next/navigation";

import { Account, Logo, SimpleLogo } from "@/icons";
import { AngleRight } from "@/icons/angleRight";

// import { HeaderStepper } from "@/components/shared/Stepper";

const AssembleReady: React.FC = () => {
  const router = useRouter();
  const handleGoBack = () => {
    router.push("/patient-assessment/new-patient/assessment-type");
  };
  const handleContinueButton = () => {
    router.push("/patient-assessment/new-patient/speed-map");
  };
  return (
    <div className="p-2 h-screen">
      <div className="bg-pure-white rounded-xl shadow-shadow-dropdown md:h-[calc(100vh-18px)] h-[calc(100vh-20px)] overflow-auto flex flex-col">
        <div className="self-baseline	md:py-5 py-3 px-4 md:px-10 flex justify-between items-center border-b border-b-[rgba(0,0,0,0.08)] w-full">
          <div className="flex-1">
            <div className="flex gap-2 justify-center items-center self-stretch my-auto w-9 h-9 bg-primary-blue-600 rounded-lg min-h-[36px] md:hidden">
              <Logo className="!relative !w-6 !h-6 " />
            </div>
            <SimpleLogo className="hidden md:block" />
          </div>
          <div className="flex-1">{/* <HeaderStepper activeStep={0} /> */}</div>
          <div className="flex-1 text-right">
            <div
              className="inline-flex items-center cursor-pointer bg-forge-grey-50 md:py-1 py-2 px-4 gap-[6px] rounded-full"
              aria-label="Log in"
            >
              <Account className="w-[16.4px] h-[19px]" aria-hidden="true" />
              <span className="text-forge-dark-grey-900 text-font-size-base font-normal hidden md:block">
                Log in
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col w-full font-text-font-family">
          <div className="max-w-[760px] mx-auto md:pt-16 md:pb-6 md:px-10 px-4 pt-10 pb-8">
            <h4 className="md:text-font-size-4xl text-font-size-xxl font-medium text-forge-grey-900 mb-8 md:leading-[31.2px] leading-[46.8px]">
              Get assessment ready!
            </h4>
            <div className="mb-8 font-normal text-forge-grey-600 text-font-size-lg">
              Make sure you&apos;ve got the following information to hand:
              <ul className="list-disc list-inside">
                <li>Your current weight</li>
                <li>Your height</li>
                <li>A list of current medications</li>
              </ul>
            </div>
            <button
              className="w-full rounded-full bg-primary-red-600 text-pure-white text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-[48px] my-8 focus:bg-primary-blue-600 focus:shadow-shadow-primary-red hover:transition-opacity hover:bg-primary-red-700"
              onClick={handleContinueButton}
            >
              Continue
            </button>
            <div
              className="flex items-center gap-1 cursor-pointer text-primary-blue-600 hover:text-primary-blue-800 ml-2"
              onClick={handleGoBack}
            >
              <AngleRight className="rotate-180 stroke-forge-grey-600" />
              <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
                Go back
              </div>
            </div>
          </div>
        </div>
        <div className="fixed bottom-20 right-10 md:flex hidden rounded-full cursor-pointer w-16 h-16 bg-[#18B296] justify-center items-center shadow-help-green-shadow">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
          >
            <path
              d="M15.1497 14.9999C15.5415 13.886 16.3149 12.9467 17.3329 12.3485C18.3344 11.7599 19.4726 11.5677 20.5595 11.7271C21.7681 11.9043 22.9133 12.5161 23.737 13.5008C24.6527 14.5956 25.0854 16.0513 24.5933 17.4999C23.9538 19.3821 21.9817 20.9614 19.8663 21.6666M19.9997 28.3333H20.0163M36.6663 19.9999C36.6663 29.2047 29.2044 36.6666 19.9997 36.6666C10.7949 36.6666 3.33301 29.2047 3.33301 19.9999C3.33301 10.7952 10.7949 3.33325 19.9997 3.33325C29.2044 3.33325 36.6663 10.7952 36.6663 19.9999Z"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default AssembleReady;
