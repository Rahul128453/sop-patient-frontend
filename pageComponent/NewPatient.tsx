"use client";
import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Account, Logo, SimpleLogo } from "@/icons";

const NewPatient: React.FC = () => {
  const router = useRouter();
  const logoImages = [
    "f-logo-1.jpg",
    "f-logo-2.jpg",
    "f-logo-3.jpg",
    "f-logo-4.jpg",
  ];
  const handleAssessmentType = () => {
    router.push(
      "/patient-assessment/4bd493a6-7734-41e6-a447-591e4cfe5a38/assessment-type"
    );
  };
  return (
    <div className="p-2 min-h-screen flex flex-col">
      <div className="bg-pure-white rounded-xl shadow-shadow-dropdown md:h-[calc(100vh-18px)] h-[calc(100vh-20px)] overflow-auto flex flex-col justify-between">
        <div className="self-baseline	md:py-5 py-3 px-4 md:px-10 flex justify-between items-center border-b border-b-[rgba(0,0,0,0.08)] w-full">
          <div className="flex-1">
            <div className="inline-flex items-center cursor-pointer bg-forge-grey-50 py-1 px-3 gap-1 duration-150 ease-out hover:bg-forge-grey-100 focus:bg-forge-grey-50 rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
              >
                <path
                  d="M6.99935 11.0832L2.91602 6.99984M2.91602 6.99984L6.99935 2.9165M2.91602 6.99984H11.0827"
                  stroke="#475467"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-forge-grey-600 items-center text-font-size-sm font-medium hidden md:block">
                Exit
              </span>
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="flex gap-2 justify-center items-center self-stretch my-auto w-9 h-9 bg-primary-blue-600 rounded-lg min-h-[36px] md:hidden">
              <Logo className="!relative !w-6 !h-6 " />
            </div>
            <SimpleLogo className="hidden md:block" />
          </div>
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
        <div className="flex flex-col items-center w-full font-text-font-family flex-grow">
          <div className="max-w-[600px] w-full mx-auto md:pt-16 md:pb-12 md:px-10 pt-10 px-4 pb-8 text-center">
            <div>
              <h4 className="text-font-size-3xl md:text-font-size-5xl font-medium text-forge-grey-900 leading-[46.8px]">
                Are you new here?
              </h4>
              <div className="bg-forge-grey-100 rounded-xl p-3 md:p-4 flex flex-col md:flex-row items-start md:my-8 my-6 gap-3 md:gap-0">
                <Image
                  src="/pro_pic.jpg"
                  width={32}
                  height={32}
                  alt="avatar"
                  className="md:w-12 md:h-12"
                />
                <div className="ml-0 md:ml-4 text-left text-forge-grey-600 text-font-size-sm md:text-font-size-base sm:text-sm">
                  “Welcome. I&apos;m Ab-dal, Medical Director and Superintendent
                  Pharmacist at Simple. My team and I are here to help you lose
                  weight for good. This assessment should take{" "}
                  <strong>no longer than 5 minutes</strong> to complete.
                  Let&apos;s begin when you&apos;re ready!&quot;
                </div>
              </div>
              <button
                className="w-full rounded-full bg-primary-red-600 text-pure-white text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-[48px] mb-4 focus:bg-primary-blue-600 focus:shadow-shadow-primary-red hover:transition-opacity hover:bg-primary-red-700"
                onClick={handleAssessmentType}
              >
                Continue as new patient
              </button>
              <button className="w-full rounded-full bg-pure-white border border-forge-grey-300 text-forge-grey-600 font-medium text-font-size-base px-10 py-2 shadow-shadow-xs ease-out duration-150 hover:bg-forge-grey-50 focus:bg-pure-white focus:shadow-shadow-secondary-white md:h-14 h-[48px]">
                Existing patient log in
              </button>
              <div className="text-font-size-sm leading-relaxed text-forge-grey-600 underline mt-20 font-medium cursor-pointer sm:text-xs">
                Exit assessment
              </div>
            </div>
            <div className="flex justify-center items-center space-x-4 py-6 sm:py-4">
              {logoImages.map((logo, index) => (
                <Image
                  key={index}
                  src={`/${logo}`}
                  alt="footer_logo"
                  width={50}
                  height={50}
                  className="md:w-100 md:h-100"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewPatient;
