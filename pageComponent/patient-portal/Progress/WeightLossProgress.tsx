import React from "react";

import ProgressHeader from "./ProgressHeader";

import ProgressCardWeightLoss from "@/components/shared/ProgressCard/ProgressCardWeightLoss";

interface WeightLossProgressProps {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const WeightLossProgress: React.FC<WeightLossProgressProps> = ({
  setIsModalOpen,
}) => {
  const progressData = [
    { date: "", items: [], canAddPhoto: true },
    {
      date: "",
      items: [1],
      canAddPhoto: false,
      imageUrl: "/weightLossGraph.png",
      imageStyle: "w-full",
    },
    {
      date: "October, 2024",
      items: [1],
      canAddPhoto: false,
      imageUrl: "/weightLoss.png",
      imageStyle: "",
    },
  ];
  const handleWeightLossProgress = () => {
    setIsModalOpen(true);
  };

  return (
    <div>
      {/* Reusable ProgressHeader with title and description */}
      <ProgressHeader
        title="Weight Loss"
        description="You can update your progress any time by clicking the “Add progress” button."
        onAddProgress={handleWeightLossProgress}
      />
      <div className="border border-forge-dark-grey-200 md:p-6 p-4 rounded-xl bg-pure-white mb-10">
        {progressData.map((progress, index) => (
          <ProgressCardWeightLoss
            key={index}
            date={progress.date}
            items={progress.items}
            canAddPhoto={progress.canAddPhoto}
            imageUrl={progress.imageUrl}
            imageStyle={progress.imageStyle}
          />
        ))}
      </div>
    </div>
  );
};

export default WeightLossProgress;
