"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import UploadImgHeader from "./UploadImgHeader";

import Button from "@/components/shared/Button";
import ModalWrapper from "@/components/shared/Modal/EditProfileModal/ModalWrapper";

interface HairLossUploadExampleProps {
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsInitialUploadOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const HairLossUploadExample: React.FC<HairLossUploadExampleProps> = ({
  isModalOpen,
  setIsModalOpen,
}) => {
  const router = useRouter();

  const handleCaptureClick = () => {
    router.push("/progress-capture");
  };
  console.log("isModalOpen", isModalOpen);
  console.log("setIsModalOpen", setIsModalOpen);
  return (
    <div>
      {/* Modal for larger screens */}
      {isModalOpen && (
        <div className="hidden md:block">
          <ModalWrapper
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title=""
            modalCustomWidth="!w-[520px]"
            modalBodySize="!p-12"
            showHeader={false}
          >
            <h4 className="md:text-font-size-4xl text-font-size-xxl font-normal text-forge-dark-grey-900 mb-3">
              Hairline
            </h4>
            <p className="text-font-size-base font-normal text-forge-dark-grey-700">
              Tilt your head slightly forward and capture as much of your
              hairline as possible.
            </p>
            <div className="flex flex-col items-center gap-3 my-8 bg-primary-blue-50 rounded-xl p-6">
              <div className="relative">
                <Image
                  src={`${process.env.NODE_ENV === "production" ? "/users/hairline.png" : "/hairline.png"}`}
                  alt="example_view"
                  width={248}
                  height={310}
                  className="inline-block rounded-[20px] h-[340px] w-[248px] object-cover"
                />
                <div className="absolute bg-pure-white shadow-shadow-dropdown top-4 left-4 text-forge-dark-grey-700 font-normal text-font-size-sm-xs rounded-full px-3 py-1">
                  Example
                </div>
              </div>
            </div>
            <Button
              size="large"
              variant="primary"
              className="!rounded-full font-medium text-font-size-base w-full bg-primary-red-600"
              onClick={handleCaptureClick}
            >
              <span className="pl-1">Add photos now</span>
            </Button>
          </ModalWrapper>
        </div>
      )}

      {/* Full page for smaller screens */}
      {isModalOpen && (
        <div className="md:hidden block fixed top-0 left-0 w-full bg-pure-white z-50 h-screen overflow-y-auto no-scrollbar">
          <UploadImgHeader />
          <div className="pt-10 px-4 pb-20">
            <h4 className="md:text-font-size-4xl text-font-size-xxl font-normal text-forge-dark-grey-900 mb-3">
              Hairline
            </h4>
            <p className="text-font-size-base font-normal text-forge-dark-grey-700">
              Tilt your head slightly forward and capture as much of your
              hairline as possible.
            </p>
            <div className="flex flex-col items-center gap-3 my-8 bg-primary-blue-50 rounded-xl p-6">
              <div className="relative">
                <Image
                  src={`${process.env.NODE_ENV === "production" ? "/users/hairline.png" : "/hairline.png"}`}
                  alt="example_view"
                  width={248}
                  height={310}
                  className="inline-block rounded-[20px] h-[340px] w-[248px] object-cover"
                />
                <div className="absolute bg-pure-white shadow-shadow-dropdown top-4 left-4 text-forge-dark-grey-700 font-normal text-font-size-sm-xs rounded-full px-3 py-1">
                  Example
                </div>
              </div>
            </div>
            <Button
              size="large"
              variant="primary"
              className="!rounded-full font-medium text-font-size-base w-full bg-primary-red-600"
              onClick={handleCaptureClick}
            >
              <span className="pl-1">Add photos now</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HairLossUploadExample;
