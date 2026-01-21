"use client";
import React, { useState } from "react";

import HairLossProgress from "./HairLossProgress";
import WeightLossProgress from "./WeightLossProgress";
import HairLossInitialUpload from "./HairLossInitialUpload";
import WeightLossInitialUpload from "./WeightLossInitialUpload";

import NotificationOption from "@/components/shared/NotificationRadio/NotificationOption";

const trackingOptions = [
  { title: "Hair Loss", showButton: true },
  { title: "Weight Loss", showButton: true },
];

const Progress = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isHairLossOpen, setIsHairLossOpen] = useState(false);
  const [isWeightLossOpen, setIsWeightLossOpen] = useState(false);

  return (
    <div className="w-full overflow-auto no-scrollbar h-full relative z-2">
      {/* Tracking Section */}
      {!selectedCategory && (
        <div className="rounded-lg border border-forge-grey-200 md:my-0 my-10">
          <h4 className="md:text-font-size-4xl text-font-size-xxl text-forge-dark-grey-900 font-normal mb-3">
            Tracking
          </h4>
          <p className="text-font-size-base text-forge-dark-grey-600 font-normal mb-10">
            It is up to you which categories you wish to track. Simply enable it
            with the toggle button and start tracking your journey.
          </p>
          <div className="flex flex-col md:my-8 mt-5 space-y-4">
            {trackingOptions.map((option, index) => (
              <div
                key={index}
                className="bg-pure-white p-5 rounded-xl border border-forge-dark-grey-200"
              >
                <NotificationOption
                  title={option.title}
                  description=""
                  titleFormatting="text-font-size-xl"
                  showButton={option.showButton}
                  onTrackProgressClick={() => setSelectedCategory(option.title)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Render the Progress Component Based on Selection */}
      {selectedCategory === "Hair Loss" && (
        <HairLossProgress setIsModalOpen={setIsHairLossOpen} />
      )}
      {selectedCategory === "Weight Loss" && (
        <WeightLossProgress setIsModalOpen={setIsWeightLossOpen} />
      )}
      {isHairLossOpen && (
        <HairLossInitialUpload
          isModalOpen={isHairLossOpen}
          setIsModalOpen={setIsHairLossOpen}
        />
      )}

      {isWeightLossOpen && (
        <WeightLossInitialUpload
          isModalOpen={isWeightLossOpen}
          setIsModalOpen={setIsWeightLossOpen}
        />
      )}
    </div>
  );
};

export default Progress;
