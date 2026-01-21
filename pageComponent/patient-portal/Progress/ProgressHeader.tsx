import React from "react";

import Button from "@/components/shared/Button";
import { Add } from "@/icons";

interface ProgressHeaderProps {
  title: string;
  description?: string;
  onAddProgress: () => void;
}

const ProgressHeader: React.FC<ProgressHeaderProps> = ({
  title,
  description,
  onAddProgress,
}) => {
  return (
    <div>
      <div className="flex justify-between items-center md:mt-0 mt-6 md:mb-10 mb-8">
        <h4 className="md:text-font-size-4xl text-font-size-xxl text-forge-dark-grey-900 font-normal">
          {title}
        </h4>
        <Button
          size="small"
          variant="secondaryInfo"
          className="px-4 py-2 h-[40px] !rounded-full !text-font-size-sm-xs flex-shrink-0 transition-opacity duration-300 opacity-100 border-0 text-forge-dark-grey-600 font-normal"
          iconLeft
          Icon={<Add className="stroke-forge-dark-grey-600" />}
          onClick={onAddProgress}
        >
          Add progress
        </Button>
      </div>

      {description && (
        <div className="mb-5">
          <h4 className="block text-forge-dark-grey-900 md:text-font-size-xxl text-font-size-xl font-normal mb-2">
            Your progress
          </h4>
          <p className="md:text-font-size-base text-font-size-xs text-forge-dark-grey-600 font-normal">
            {description}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProgressHeader;
