import React, { useState } from "react";

import UploadImgHeader from "./UploadImgHeader";

import ModalWrapper from "@/components/shared/Modal/EditProfileModal/ModalWrapper";
import { ArrowRight } from "@/icons";
import Button from "@/components/shared/Button";

interface WeightLossInitialUploadProps {
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const WeightLossInitialUpload: React.FC<WeightLossInitialUploadProps> = ({
  isModalOpen,
  setIsModalOpen,
}) => {
  const [weight, setWeight] = useState("");
  const [isImperial, setIsImperial] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  const handleBack = () => {
    window.location.href = "/progress";
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImage(imageUrl);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const renderContent = (
    <div className="w-full">
      {/* Go back button - ONLY for larger screens */}
      <div className="hidden md:flex items-center gap-2 mb-4">
        <button onClick={handleBack} className="text-forge-dark-grey-600 p-3">
          <ArrowRight className="stroke-forge-dark-grey-700 rotate-180" />
        </button>
        <span className="text-font-size-base font-normal text-forge-dark-grey-700">
          Go back
        </span>
      </div>

      <h4 className="text-font-size-xxl font-medium text-forge-dark-grey-900 mb-2">
        Chart your changes
      </h4>
      <p className="text-font-size-base font-normal text-forge-dark-grey-700">
        Good or bad, add your current weight and an optional photo to track your
        progress. Remember, weight loss can fluctuate, but adding losses and
        gains can help you make the right adjustments.
      </p>

      {/* Weight Input */}
      <div className="mt-6">
        <label className="text-forge-dark-grey-900 font-medium">
          Your weights
        </label>
        <input
          type="text"
          className="w-full border border-gray-300 rounded-lg p-3 mt-2 text-font-size-base"
          placeholder=""
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
        <button
          className="text-primary-red-600 mt-2 underline text-sm"
          onClick={() => setIsImperial(!isImperial)}
        >
          {isImperial ? "Switch to metric (Kg)" : "Switch to imperial (lbs)"}
        </button>
      </div>

      {/* Photo Upload */}
      <div className="mt-6">
        <p className="text-forge-dark-grey-900 font-medium">
          Your photo <span className="text-gray-500">(optional)</span>
        </p>

        <div className="border-dashed border-2 border-gray-300 rounded-lg p-6 mt-3 flex flex-col items-center">
          {image ? (
            <>
              <img
                src={image}
                alt="Uploaded preview"
                className="w-full rounded-lg object-cover"
              />
              <Button
                size="small"
                type="button"
                name="removePhoto"
                className="mt-4 border border-gray-400 !rounded-full px-4 py-2 text-gray-700"
                onClick={handleRemoveImage}
              >
                Remove
              </Button>
            </>
          ) : (
            <>
              <p className="text-gray-500 text-sm text-center mt-2">
                Upload your photo to help keep track of your progress.
              </p>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="fileUpload"
                onChange={handleImageUpload}
              />
              <label
                htmlFor="fileUpload"
                className="mt-4 border border-gray-400 !rounded-full px-4 py-2 text-gray-700 cursor-pointer"
              >
                Add photo
              </label>
            </>
          )}
        </div>
      </div>

      {/* Confirm Button */}
      <Button
        size="large"
        variant="primary"
        type="button"
        name="confirmUpdate"
        className="w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-3 mt-6 bg-primary-red-600 text-pure-white hover:bg-primary-red-700"
      >
        Confirm update
      </Button>
    </div>
  );

  return (
    <div>
      {/* Full-screen layout for small screens */}
      {isModalOpen && (
        <div className="md:hidden fixed top-0 left-0 w-full h-full bg-pure-white z-50 overflow-y-auto p-4">
          <UploadImgHeader />
          <div className="w-full mx-auto mt-10 my-20 p-4">{renderContent}</div>
        </div>
      )}

      {/* Modal for larger screens */}
      {isModalOpen && (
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
    </div>
  );
};

export default WeightLossInitialUpload;
