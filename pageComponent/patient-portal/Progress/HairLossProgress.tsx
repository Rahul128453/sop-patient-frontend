import React from "react";

import ProgressHeader from "./ProgressHeader";

import ProgressCard from "@/components/shared/ProgressCard/ProgressCard";

interface HairLossProgressProps {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const HairLossProgress: React.FC<HairLossProgressProps> = ({
  setIsModalOpen,
}) => {
  const progressData = [
    { date: "", items: [], canAddPhoto: true },
    { date: "October, 2024", items: [1, 2], canAddPhoto: false },
    { date: "September 20, 2024", items: [1, 2], canAddPhoto: false },
  ];

  const handleHairLossProgress = () => {
    setIsModalOpen(true);
  };

  return (
    <div>
      {/* Reusable ProgressHeader with title and description */}
      <ProgressHeader
        title="Hair Loss"
        description="You can update your progress any time by clicking the “Add progress” button."
        onAddProgress={handleHairLossProgress}
      />

      <div className="border border-forge-dark-grey-200 md:p-6 p-4 rounded-xl bg-pure-white mb-10">
        {progressData.map((progress, index) => (
          <ProgressCard
            key={index}
            date={progress.date}
            items={progress.items}
            canAddPhoto={progress.canAddPhoto}
          />
        ))}
      </div>
    </div>
  );
};

export default HairLossProgress;
