"use client";
import React from "react";
import { useParams, useRouter } from "next/navigation";

import { SkeletonAssessmentTypeLoader } from "@/components/shared/Loader/SkeletonContentLoader";
import { Account, Logo, SimpleLogo } from "@/icons";

// import { HeaderStepper } from "@/components/shared/Stepper";

const AssessmentType: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const { id } = params ?? {};
  const AssessmentType = [
    {
      image: "online-assessment.jpg",
      title: "Online assessment",
      desc: "Something goes here",
      plan: "FREE",
    },
    {
      image: "video-consultation.png",
      title: "Video consultation",
      desc: "You’ll be taken to a site to book a consultation.",
      plan: "£5.00",
    },
  ];
  const [loading, setLoading] = React.useState(true);
  const handleAssembly = () => {
    if (id) {
      router.push(`/assessment/${id}`);
    }
  };
  React.useEffect(() => {
    const fetchData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setLoading(false);
    };
    fetchData();
  }, []);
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
          {/* <div className="flex-1">
            <HeaderStepper activeStep={0} />
          </div> */}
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
          <div className="md:max-w-[760px] w-full md:mx-auto md:pt-16 md:pb-6 md:px-10 px-4 pt-10 pb-8">
            <div>
              {loading ? (
                <SkeletonAssessmentTypeLoader />
              ) : (
                <div>
                  <h4 className="md:text-font-size-4xl text-font-size-xxl font-medium text-forge-grey-900 mb-6 md:mb-8 leading-[31.2px] md:leading-[46.8px] text-center">
                    Select an assessment type
                  </h4>
                  <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                    {AssessmentType.map((item, index) => (
                      <div
                        key={index}
                        className={`md:max-w-sm max-w-full bg-white border border-forge-grey-200 rounded-lg flex-1 ease-out duration-150 ${
                          item.title === "Video consultation"
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer hover:bg-forge-grey-100"
                        }`}
                        onClick={() => {
                          if (item.title !== "Video consultation") {
                            handleAssembly();
                          }
                        }}
                      >
                        <img
                          className="rounded-t-lg h-[176px]"
                          src={`${process.env.NODE_ENV === "production" ? "/users/" + item.image : "/" + item.image}`}
                          alt={`Assessment ${index + 1}`}
                          width="100%"
                        />
                        <div className="p-[12px_12px_16px_12px] md:p-5 md:pb-8">
                          <h5 className="md:mb-2 md:text-font-size-xl text-font-size-base font-medium text-forge-grey-900 dark:text-white">
                            {item.title || "Online assessment"}
                          </h5>
                          <p className="mb-3 font-normal text-font-size-sm text-forge-grey-700 md:h-[100px]">
                            {item.desc || "Something goes here"}
                          </p>
                          <div
                            className={`md:text-font-size-xl text-font-size-sm font-medium ${
                              item.plan === "FREE"
                                ? "text-success-700"
                                : "text-forge-grey-900"
                            }`}
                          >
                            {item.plan || "FREE"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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

export default AssessmentType;
