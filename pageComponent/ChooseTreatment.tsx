"use client";
import React from "react";
import Image from "next/image";

import Button from "@/components/shared/Button";
import AnnouncementBar from "@/components/shared/AnnouncementBar/AnnouncementBar";
import { Account, Logo, SimpleLogo } from "@/icons";
import Profile1 from "@/../public/profile.jpeg";
import Profile2 from "@/../public/pro-pic-2.jpg";
import Profile3 from "@/../public/pro-pic-3.jpg";
import { PreviewCheckBoxButton } from "@/components/inputs/PreviewCheckBoxButton";
import { AngleRight } from "@/icons/angleRight";

const ChooseTreatment = () => {
  const images = [Profile1, Profile2, Profile3];
  return (
    <div>
      <div className="self-baseline	md:py-5 py-3 px-4 md:px-10 flex justify-between items-center border-b border-b-[rgba(0,0,0,0.08)] w-full">
        <div className="flex-1">
          <div className="flex gap-2 justify-center items-center self-stretch my-auto w-9 h-9 bg-primary-blue-600 rounded-lg min-h-[36px] md:hidden">
            <Logo className="!relative !w-6 !h-6 " />
          </div>
          <SimpleLogo className="hidden md:block" />
        </div>
        <div className="flex-1 flex justify-center"></div>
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
      <AnnouncementBar />
      <div className="flex gap-20 md:py-16 py-8 px-10 md:max-w-[600px] m-auto">
        <main className="w-full overflow-auto no-scrollbar h-full">
          <div className="flex justify-center mb-8">
            {images.map((image, index) => (
              <div
                key={index}
                className={`relative ${index !== 0 ? "-ml-4" : ""} z-${30 - index * 10}`}
              >
                <Image
                  src={image}
                  alt={`Image ${index + 1}`}
                  className="border-2 border-pure-white w-16 h-16 rounded-full object-cover"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col items-center justify-center">
            <div className="text-forge-grey-900 font-medium md:text-font-size-4xl text-font-size-3xl mb-3 leading-normal text-center">
              Choose my treatment for me
            </div>
            <span className="text-forge-grey-600 md:text-font-size-base text-font-size-sm font-normal">
              Please confirm you are happy with the following
            </span>
          </div>
          <div className="md:my-8 my-6">
            <ul className="rounded-xl bg-forge-grey-100 list-disc list-outside text-forge-grey-700 pl-10 p-4 flex flex-col gap-2">
              <li className="md:text-font-size-base text-font-size-sm">
                A clinician will review this request and suggest the most
                suitable treatment
              </li>
              <li className="md:text-font-size-base text-font-size-sm">
                They may follow up with you for more information
              </li>
              <li className="md:text-font-size-base text-font-size-sm">
                The cost of the medication and delivery is excluded from this
                option, you will have to pay for that separately (if a
                prescription is issued)
              </li>
            </ul>
          </div>
          <div className="p-1">
            <PreviewCheckBoxButton
              name={"optional-checkbox"}
              option={{
                label: "I am happy to proceed",
                value: "proceed",
              }}
              onChange={() => {}}
              index={1}
              wrapperClassName="p-5 mb-3 shadow-shadow-grey-border hover:shadow-shadow-light-red-border hover:bg-primary-blue-50"
              previewCheckBoxStyle="h-5 w-5 p-[3px]"
              value={[""]}
              labelClass="!text-font-size-lg !font-medium !text-forge-grey-900"
              inputClassName=""
              isBgRequired={true}
              borderClass="border border-forge-grey-200 focus:border-2 focus:border-primary-red-600"
              checked={false}
            />
          </div>
          <Button
            size="large"
            variant="primary"
            className="my-8 text-font-size-base font-medium text-forge-grey-600 px-5 py-2 !rounded-full w-full"
          >
            Continue
          </Button>
          <div className="flex items-center gap-1 cursor-pointer text-primary-blue-600 hover:text-primary-blue-800 ml-2 mt-6">
            <AngleRight className="rotate-180 stroke-forge-grey-600" />
            <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
              Go back
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChooseTreatment;
