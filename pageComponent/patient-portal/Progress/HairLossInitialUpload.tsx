import React, { useState } from "react";

import UploadImgHeader from "./UploadImgHeader";
import HairLossUploadExample from "./HairLossUploadExample";

import ModalWrapper from "@/components/shared/Modal/EditProfileModal/ModalWrapper";
import { ArrowRight } from "@/icons";
import HorizontalImgTextCard from "@/components/shared/HorizontalImgTextCard/HorizontalImgTextCard";
import Button from "@/components/shared/Button";

interface HairLossInitialUploadProps {
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const HairLossInitialUpload: React.FC<HairLossInitialUploadProps> = ({
  isModalOpen,
  setIsModalOpen,
}) => {
  const [isUploadExampleModalOpen, setIsUploadExampleModalOpen] =
    useState(false);

  const [isInitialUploadOpen, setIsInitialUploadOpen] = useState(true);

  const views = [
    {
      title: "Hairline",
      description:
        "Tilt your head slightly forward and capture as much of your hairline as possible.",
      image: "/hairline.png",
    },
    {
      title: "Top",
      description:
        "Take a photo of the top of your head. You may want a helping hand for this one!",
      image: "/top.png",
    },
  ];

  const handleBack = () => {
    window.location.href = "/progress";
  };

  const handleHairUploadExample = () => {
    console.log("Before update:", {
      isUploadExampleModalOpen,
      isInitialUploadOpen,
    });

    setIsUploadExampleModalOpen(true);
    setIsInitialUploadOpen(false);

    setTimeout(() => {
      console.log("After update (delayed):", {
        isUploadExampleModalOpen,
        isInitialUploadOpen,
      });
    }, 100);
  };

  // Consolidated content to avoid redundancy
  const renderContent = (
    <div className="w-full mx-auto">
      <div className="md:flex items-center gap-[6px] mb-4 hidden">
        <button onClick={handleBack} className="text-forge-dark-grey-600 p-3">
          <ArrowRight className="stroke-forge-dark-grey-700 rotate-180" />
        </button>
        <span className="text-font-size-base font-normal text-forge-dark-grey-700">
          Go back
        </span>
      </div>
      <h4 className="md:text-font-size-4xl text-font-size-xxl font-normal text-forge-dark-grey-900 mb-3">
        Ready for your close-up?
      </h4>
      <p className="text-font-size-base font-normal text-forge-dark-grey-700">
        Take 2 fuss-free photos of your hair to consistently track progress over
        time.
      </p>
      <div className="flex flex-col gap-3 my-8">
        {views.map((view) => (
          <HorizontalImgTextCard
            key={view.title}
            title={view.title}
            description={view.description}
            image={view.image}
            titleStyle=""
            descStyle="text-font-size-sm-xs"
          />
        ))}
      </div>
      <Button
        size="large"
        variant="primary"
        type="button"
        name="continue"
        className={`w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12`}
        bgColor="bg-primary-red-600"
        textColor="text-pure-white"
        hoverClass="hover:transition-opacity hover:bg-primary-red-700"
        focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
        onClick={handleHairUploadExample}
      >
        <div className="flex items-center space-x-2">
          <span>Take photos</span>
        </div>
      </Button>
    </div>
  );

  return (
    <div>
      {/* ModalWrapper for large screens (md and above) */}
      {isModalOpen && isInitialUploadOpen && (
        <div className="hidden md:block">
          <ModalWrapper
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title=""
            modalCustomWidth="!w-[520px]"
            titleClassName=""
            showHeader={false}
            modalBodySize="!p-10"
          >
            {renderContent}
          </ModalWrapper>
        </div>
      )}

      {/* Conditional rendering for HairLossUploadExample */}
      {isUploadExampleModalOpen || isInitialUploadOpen ? (
        <HairLossUploadExample
          isModalOpen={isUploadExampleModalOpen}
          setIsModalOpen={setIsUploadExampleModalOpen}
          setIsInitialUploadOpen={setIsInitialUploadOpen}
        />
      ) : null}

      {/* ModalWrapper for smaller screens (less than md) */}
      {isModalOpen && (
        <div className="md:hidden block fixed top-0 left-0 w-full bg-pure-white z-50 h-screen overflow-y-auto no-scrollbar">
          <UploadImgHeader />
          <div className="w-full mx-auto mt-10 my-20 p-4">{renderContent}</div>
        </div>
      )}
    </div>
  );
};

export default HairLossInitialUpload;
