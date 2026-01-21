"use client";
import React, { useState } from "react";
// import Avatar from "public/Avatars.png";

import AnnouncementBar from "@/components/shared/AnnouncementBar/AnnouncementBar";
// import ChooseMyTreatment from "@/components/shared/ChooseMyTreatment/ChooseMyTreatment";
import { Account, Logo, SimpleLogo } from "@/icons";
import Button from "@/components/shared/Button";
import TreatmentOption from "@/components/shared/TreatmentOption/TreatmentOption";
import { useZendeskWidget } from "@/hooks/useZendeskWidget";
const Treatments = () => {
  const [selectedOption, setSelectedOption] = useState("");
  const handleChange = (event: {
    target: { value: React.SetStateAction<string> };
  }) => {
    setSelectedOption(event.target.value);
  };

  // const [deliveryFrequency, setDeliveryFrequency] = useState("4 weeks");

  const treatmentOptions = [
    {
      id: "1",
      label: "Mounjaro",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: true,
      subscriptionAvailable: true,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hidableitem: true,
    },
    {
      id: "2",
      label: "Wegovy",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: false,
      subscriptionAvailable: true,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hidableitem: true,
    },
    {
      id: "3",
      label: "Saned",
      labelText: "Inject once per day",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: false,
      subscriptionAvailable: true,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hidableitem: true,
    },
  ];

  const strengthOptions = [
    {
      id: "1",
      label: "0.005mg",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: true,
      subscriptionAvailable: false,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hideMoreInfo: true,
      hidableText: true,
      stockStatus: "available",
      key: 1,
    },
    {
      id: "2",
      label: "1mg",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: false,
      subscriptionAvailable: false,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hideMoreInfo: true,
      hidableText: true,
      stockStatus: "runningLow",
      key: 2,
    },
    {
      id: "3",
      label: "2mg",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: false,
      subscriptionAvailable: false,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hidePrice: false,
      hideMoreInfo: true,
      hidableText: true,
      stockStatus: "out_of_stock",
      key: 3,
    },
    {
      id: "4",
      label: "2.5mg",
      labelText: "Inject once per week",
      price: "£00.00",
      discountedPrice: "£00.00",
      isRecommended: false,
      subscriptionAvailable: false,
      moreInfoLink: "/more-info",
      groupName: "treatment",
      isChecked: true,
      hidePrice: false,
      hideMoreInfo: true,
      hidableText: true,
      stockStatus: "out_of_stock",
      key: 4,
    },
  ];
  useZendeskWidget();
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
      <div className="flex gap-20 py-8 md:py-16 px-4 md:px-10 md:max-w-[1200px] m-auto">
        <main className="w-full overflow-auto no-scrollbar h-full">
          {/* Your treatment options */}
          <div className="flex items-center justify-center text-forge-grey-900 font-medium text-font-size-3xl md:text-font-size-5xl gap-3 leading-normal text-center">
            Your treatment options
          </div>
          <div className="max-w-[680px] m-auto">
            <div className="mb-8 md:mb-16 pt-2">
              <p className="text-font-size-sm md:text-font-size-base text-forge-grey-700 font-normal text-center">
                You’re eligible for the following medication. With Simple,
                you’ll get a progress dashboard, check-ins, and 24/7 care.
                You’ll start with the lowest dose and increase gradually.
              </p>
            </div>

            <div className="mb-8 rounded-xl md:shadow-perfect-shadow p-0 md:p-10 bg-pure-white sm:border sm:border-forge-grey-200">
              <div className="rounded-lg">
                <h2 className="text-font-size-xl md:text-font-size-xxl font-medium text-forge-grey-900 mb-8 text-center tracking-tight">
                  Choose a preferred treatment
                </h2>

                {treatmentOptions.map((option, index) => (
                  <TreatmentOption mediaUrl={""} key={index} {...option} />
                ))}

                <div className="text-center py-8">
                  <select
                    className="bg-transparent outline-none text-forge-grey-600 font-medium font-size-sm md:text-font-size-base underline"
                    value={selectedOption}
                    onChange={handleChange}
                  >
                    <option value="option1">Show more treatments</option>
                    <option value="option2">Show more treatments</option>
                    <option value="option3">Show more treatments</option>
                  </select>
                </div>
                <Button
                  variant="primary"
                  size="large"
                  className="w-full !rounded-full bg-primary-red-600 text-pure-white font-medium"
                  hoverClass="hover:bg-primary-red-700"
                >
                  Continue
                </Button>
              </div>
            </div>

            {/* <ChooseMyTreatment
              avatar={Avatar}
              heading="Choose my treatment for me"
              description="Have our certified clinical team choose the best treatment based on your assessment answers. It takes 2-3 days for us to select an applicable treatment."
              buttonText="Choose for me"
            /> */}
            <div className="text-center border-t border-dashed border-t-forge-grey-300 pt-12 mt-12 md:pt-16 md:mt-16">
              <h5 className="text-font-size-lg text-forge-grey-700 font-medium">
                Can’t find what you’re looking for?
              </h5>
              <p className="text-font-size-sm text-forge-grey-500 font-normal pt-2">
                Treatments shown are the most suitable for you based on your
                assessment answers.
              </p>
            </div>
          </div>

          {/* Choose a preferred strength */}
          <div className="mt-[50px]">
            <div className="max-w-[680px] m-auto">
              <div className="flex items-center justify-center text-forge-grey-900 font-medium text-font-size-3xl md:text-font-size-5xl gap-3 leading-normal text-center">
                Choose a preferred strength
              </div>

              <div className="border border-forge-grey-200 p-5 mb-5 mt-10 rounded-xl">
                <div className="flex items-center justify-between w-full">
                  <div>
                    <h5 className="text-forge-grey-500 font-medium text-font-size-xs">
                      Preferred treatment
                    </h5>
                    <h4 className="text-forge-dark-grey-900 font-medium text-font-size-base md:text-font-size-lg">
                      Mounjaro
                    </h4>
                  </div>
                  <Button className="!bg-forge-grey-50 !rounded-full !text-forge-grey-600">
                    Change
                  </Button>
                </div>
              </div>

              {/* <div className="mb-8 rounded-xl md:shadow-perfect-shadow p-0 md:p-10 bg-pure-white sm:border sm:border-forge-grey-200">
                <div className="rounded-lg">
                  <div>
                    {strengthOptions.map((option) => (
                      <TreatmentOption
                        mediaUrl={""}
                        {...{
                          ...option,
                          stockStatus: option.stockStatus as
                            | "available"
                            | "runningLow"
                            | "backSoon"
                            | undefined,
                        }}
                      />
                    ))}
                  </div>
                  <Button
                    variant="primary"
                    size="large"
                    className="w-full !rounded-full bg-primary-red-600 text-pure-white mt-6"
                    hoverClass="hover:bg-primary-red-700"
                  >
                    Continue
                  </Button>
                </div>
              </div> */}
              <div className="mb-8 rounded-xl md:shadow-perfect-shadow p-0 md:p-10 bg-pure-white sm:border sm:border-forge-grey-200">
                <div className="rounded-lg">
                  <div>
                    {strengthOptions.map((option) => (
                      <TreatmentOption
                        mediaUrl={""}
                        {...{
                          ...option,
                          stockStatus: option.stockStatus as
                            | "available"
                            | "running_low"
                            | "out_of_stock"
                            | undefined,
                        }}
                      />
                    ))}
                  </div>
                  <Button
                    variant="primary"
                    size="large"
                    className="w-full !rounded-full bg-primary-red-600 text-pure-white mt-6 font-medium"
                    hoverClass="hover:bg-primary-red-700"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Choose frequency strength */}
          <div className="mt-[50px]">
            <div className="max-w-[680px] m-auto">
              <div className="flex items-center justify-center text-forge-grey-900 font-medium text-font-size-3xl md:text-font-size-5xl gap-3 leading-normal text-center">
                Choose frequency
              </div>

              <div className="border border-forge-grey-200 p-5 mb-5 mt-10 rounded-xl">
                <div className="flex items-center justify-between w-full">
                  <div>
                    <h5 className="text-forge-grey-500 font-medium text-font-size-xs">
                      Preferred treatment
                    </h5>
                    <h4 className="text-forge-grey-900 font-medium text-font-size-lg">
                      Mounjaro 0.5mg
                    </h4>
                  </div>
                  <Button className="!bg-forge-grey-50 !rounded-full !text-forge-grey-600">
                    Change
                  </Button>
                </div>
              </div>

              <div className="mb-8 rounded-xl md:shadow-perfect-shadow p-0 md:p-10 bg-pure-white sm:border sm:border-forge-grey-200">
                <div className="rounded-lg">
                  <div>
                    <div className="">
                      <p className="text-font-size-sm text-forge-grey-600 font-normal mb-4 flex gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="34"
                          height="24"
                          viewBox="0 0 34 24"
                          fill="none"
                        >
                          <rect
                            x="0.5"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            fill="#FEB4C7"
                          />
                          <rect
                            x="0.5"
                            y="0.5"
                            width="33"
                            height="23"
                            rx="3.5"
                            stroke="#EAECF0"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M5.26922 15.3796H3.88574V9H5.26922V15.3796ZM8.72318 9H7.36971C7.36971 10.174 6.85968 11.2516 5.97043 11.9565L5.43421 12.3815L7.51189 15.3799H9.22015L7.3084 12.6209C8.2146 11.666 8.72318 10.3811 8.72318 9ZM10.9298 15.3779H9.6233V9.00122H10.9298V15.3779ZM14.8773 10.9669V11.2491C14.5247 10.9945 14.0992 10.845 13.6403 10.845C12.4257 10.845 11.441 11.887 11.441 13.1725C11.441 14.4579 12.4257 15.5 13.6403 15.5C14.0992 15.5 14.5247 15.3504 14.8773 15.096V15.3779H16.1252V10.9669H14.8773ZM14.8735 13.1725C14.8735 13.7993 14.3672 14.3074 13.7427 14.3074C13.1183 14.3074 12.612 13.7993 12.612 13.1725C12.612 12.5457 13.1183 12.0377 13.7427 12.0377C14.3672 12.0377 14.8735 12.5457 14.8735 13.1725ZM28.0424 11.2491V10.9669H29.2902V15.3779H28.0424V15.096C27.6898 15.3504 27.2643 15.5 26.8053 15.5C25.5907 15.5 24.606 14.4579 24.606 13.1725C24.606 11.887 25.5907 10.845 26.8053 10.845C27.2643 10.845 27.6898 10.9945 28.0424 11.2491ZM26.9078 14.3074C27.5323 14.3074 28.0385 13.7993 28.0385 13.1725C28.0385 12.5457 27.5323 12.0377 26.9078 12.0377C26.2833 12.0377 25.7771 12.5457 25.7771 13.1725C25.7771 13.7993 26.2833 14.3074 26.9078 14.3074ZM29.8318 14.6421C29.8318 14.1844 30.1824 13.8134 30.6149 13.8134C31.0473 13.8134 31.398 14.1844 31.398 14.6421C31.398 15.0998 31.0473 15.4709 30.6149 15.4709C30.1824 15.4709 29.8318 15.0998 29.8318 14.6421ZM22.3885 10.8482C21.89 10.8482 21.4183 11.012 21.1029 11.4639V10.9671H19.8604V15.3779H21.1181V13.0599C21.1181 12.3891 21.5432 12.0607 22.0549 12.0607C22.6033 12.0607 22.9186 12.4074 22.9186 13.0508V15.3779H24.165V12.5728C24.165 11.5463 23.3938 10.8482 22.3885 10.8482ZM18.0556 10.967V11.5415C18.3058 11.1969 18.7719 10.9672 19.2786 10.9672V12.2507L19.2717 12.2505L19.2638 12.2502C18.7701 12.2502 18.0585 12.6237 18.0585 13.3185V15.3779H16.778V10.967H18.0556Z"
                            fill="#17120F"
                          />
                        </svg>
                        <span>Buy now pay later available with Kana.</span>
                      </p>

                      {/* <div className="">
                         Subscribe and Save Option */}
                      {/* <div
                          className={`rounded-lg border-2 ${selectedOption === "subscribe" ? "bg-blue-50 border-primary-red-600" : "bg-pure-white"
                            }`}
                          onClick={() => setSelectedOption("subscribe")}
                        >
                          <div className="flex items-center justify-between p-5 border-b-2 border-primary-red-600">
                            <div className="flex items-center">
                              <input
                                type="radio"
                                name="subscription"
                                checked={selectedOption === "subscribe"}
                                onChange={() => setSelectedOption("subscribe")}
                                className="w-5 h-5 mr-3"
                              />
                              <span className="font-medium text-gray-800">Subscribe and save 10%</span>
                            </div>
                            <div className="text-right flex items-center gap-1">
                              <p className="text-gray-500 line-through text-sm">£199</p>
                              <p className="text-xl font-bold text-gray-900">£139</p>
                            </div>
                          </div>

                          {selectedOption === "subscribe" && (
                            <div className="p-4 bg-pure-white rounded-lg">
                              <ul className="text-sm text-gray-600 space-y-1">
                                <li className="flex items-center">
                                  <span className="mr-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                      <path
                                        d="M13.3334 4L6.00008 11.3333L2.66675 8"
                                        stroke="#039855"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </span> Save 10% on every order
                                </li>
                                <li className="flex items-center">
                                  <span className="mr-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                      <path
                                        d="M13.3334 4L6.00008 11.3333L2.66675 8"
                                        stroke="#039855"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>

                                  </span> Cancel anytime with no fees
                                </li>
                                <li className="flex items-center">
                                  <span className="mr-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                      <path
                                        d="M13.3334 4L6.00008 11.3333L2.66675 8"
                                        stroke="#039855"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </span> Edit your subscription anytime
                                </li>
                              </ul>

                              <div className="mt-3">
                                <label htmlFor="delivery-frequency" className="block text-sm font-medium text-gray-700">
                                  Delivery every
                                </label>
                                <select
                                  id="delivery-frequency"
                                  value={deliveryFrequency}
                                  onChange={(e) => setDeliveryFrequency(e.target.value)}
                                  className="mt-1 block w-full p-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                  <option value="4 weeks">4 weeks (most common)</option>
                                  <option value="2 weeks">2 weeks</option>
                                  <option value="8 weeks">8 weeks</option>
                                </select>
                              </div>
                            </div>
                          )}
                        </div> */}

                      {/* One-time Option */}
                      {/* <div
                          className={`mt-3 p-4 rounded-lg border ${selectedOption === "one-time" ? "bg-blue-50 border-blue-400" : "bg-white"
                            }`}
                          onClick={() => setSelectedOption("one-time")}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <input
                                type="radio"
                                name="subscription"
                                checked={selectedOption === "one-time"}
                                onChange={() => setSelectedOption("one-time")}
                                className="w-5 h-5 mr-3"
                              />
                              <span className="font-medium text-gray-800">One-time</span>
                            </div>
                            <p className="text-xl font-bold text-gray-900">£159</p>
                          </div>

                        </div> 
                      </div>*/}
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    size="large"
                    className="w-full !rounded-full bg-primary-red-600 text-pure-white mt-6 font-medium"
                    hoverClass="hover:bg-primary-red-700"
                  >
                    Continue
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Treatments;
