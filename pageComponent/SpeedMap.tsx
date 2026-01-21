"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

import { OptionProps } from "@/types/type";
import { FilledStateRadioBox } from "@/components/inputs/PreviewRadioButton";
import { AngleRight } from "@/icons/angleRight";
import { Account } from "@/icons";

// import { HeaderStepper } from "@/components/shared/Stepper";
// import { PreviewCheckBoxButton } from "@/components/shared/CheckBox";

const SpeedMap: React.FC = () => {
  const router = useRouter();
  const initialCheckboxData = [
    { label: "<Option 1>", value: "<Option1>" },
    { label: "<Option 2>", value: "<Option2>" },
    { label: "<Option 3>", value: "<Option3>" },
    { label: "<Option 4>", value: "<Option4>" },
  ];
  const initialRadioData = [
    { label: "Yes", value: "yes", checked: false },
    { label: "No", value: "no", checked: false },
  ];
  const [radioData, setRadioData] = useState(initialRadioData);
  // const [selectedCheckboxData, setSelectedCheckboxData] = useState<string[]>(
  //   []
  // );
  const [showRadioSection, setShowRadioSection] = useState(false);
  const [showCheckboxSection, setShowCheckboxSection] = useState(true);
  const [selectedRadioValue, setSelectedRadioValue] = useState<string | null>(
    null
  );

  const handleRadioChange = (option: OptionProps) => {
    setSelectedRadioValue(option.value);
    const updatedRadioData = radioData.map((item) => ({
      ...item,
      checked: item.value === option?.value,
    }));
    setRadioData(updatedRadioData);
  };

  // const getValue = (value: string) => {
  //   setSelectedCheckboxData((prev) => {
  //     if (prev.includes(value)) {
  //       return prev.filter((item) => item !== value);
  //     } else {
  //       return [...prev, value];
  //     }
  //   });
  // };

  const handleContinue = () => {
    setShowRadioSection(true);
    setShowCheckboxSection(false);
    router.push("/patient-assessment/new-patient/speed-bump");
  };
  // const handleBack = () => {
  //   setShowRadioSection(false);
  //   setShowCheckboxSection(true);
  // };
  const handleGoBack = () => {
    router.push("/patient-assessment/new-patient/assembly-ready");
  };
  return (
    <div className="p-2 h-screen">
      <div
        className="bg-pure-white rounded-xl shadow-shadow-dropdown sm:h-[calc(100vh-18px)] h-[calc(100vh-20px)] 
         overflow-auto"
      >
        <div className="self-baseline	py-5 pr-10 pl-10 flex justify-between items-center border-b border-b-[rgba(0,0,0,0.08)] w-full">
          <div className="flex-1">
            <img
              src={`${process.env.NODE_ENV === "production" ? "/users/simple-logo.png" : "/simple-logo.png"}`}
              alt=""
            />
          </div>
          {/* <HeaderStepper activeStep={0} /> */}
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
        <div className="flex flex-col items-center w-full font-text-font-family">
          <div className="max-w-[520px] mx-auto pt-16 pb-6">
            <div>
              {showCheckboxSection && (
                <div>
                  <h4 className="text-font-size-4xl font-medium text-forge-grey-900 mb-3 leading-[46.8px]">
                    Do you have any of the following health conditions?
                  </h4>
                  <div className="mb-8">
                    <label className="inline-block text-forge-dark-grey-700 text-font-size-base font-normal leading-[1.6] mb-8">
                      Select all that apply
                    </label>
                    {initialCheckboxData?.map((option, indx) => (
                      <React.Fragment key={indx}>
                        {/* <PreviewCheckBoxButton
                          key={option?.value + "" + indx}
                          option={option}
                          onChange={() => getValue(option.value)}
                          index={indx}
                          wrapperClassName="p-5 mb-3 border border-forge-grey-200 hover:bg-primary-blue-50 hover:border-primary-blue-200"
                          previewCheckBoxStyle="h-5 w-5 p-[3px]"
                          value={selectedCheckboxData}
                          checked={selectedCheckboxData.includes(option.value)}
                          labelClass="!text-font-size-lg !font-medium !text-forge-grey-900"
                          inputClassName=""
                          isBgRequired={true}
                          borderClass="border border-forge-grey-200 focus:border-2 focus:border-primary-red-600"
                        /> */}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
              {showRadioSection && (
                <div className="mb-8">
                  <h4 className="text-font-size-4xl font-medium text-forge-grey-900 mb-3">
                    Have you experienced option 1 in the past 6 months?
                  </h4>
                  {/* Outer holder */}
                  <div className="flex flex-wrap">
                    {radioData.map((item, indx) => (
                      <div
                        key={indx}
                        className={`group inline-flex items-center rounded-lg duration-150 ease-out hover:border-primary-blue-200 hover:bg-primary-blue-50 border border-forge-grey-200 w-full p-5 mb-3 last:mb-0 ${
                          item?.checked
                            ? "bg-primary-blue-50 shadow-shadow-blue-border"
                            : ""
                        }`}
                      >
                        <FilledStateRadioBox
                          option={item}
                          onChange={handleRadioChange}
                          index={indx}
                          labelClassName="peer-checked:bg-forge-grey-900 !text-forge-grey-900 text-font-size-base"
                          inputClassName="!w-5 !h-5"
                          checked={selectedRadioValue === item.value}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button
                onClick={handleContinue}
                className={`w-full rounded-full bg-primary-red-600 text-pure-white text-shadow-md font-medium text-font-size-base px-10 py-2 focus:bg-primary-blue-600 hover:transition-opacity ease-out duration-150 hover:bg-primary-red-700 h-14 ${
                  showRadioSection ? "mb-16" : "mb-8"
                }`}
              >
                Continue
              </button>

              <div
                className="flex items-center gap-1 cursor-pointer text-blue-600 hover:text-blue-800 ml-2"
                onClick={handleGoBack}
              >
                <AngleRight className="rotate-180 stroke-forge-grey-600" />
                <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
                  Go back
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeedMap;
