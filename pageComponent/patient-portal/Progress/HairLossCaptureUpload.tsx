"use client";
import React from "react";
import Webcam from "react-webcam";

import Button from "@/components/shared/Button/Button";
import { Camera } from "@/icons/camera";
import { Gallery, Process } from "@/icons";
import { AngleRight } from "@/icons/angleRight";

const HIGHT = 427;
const WIDTH = 320;

interface HairLossCaptureUploadProps {
  view: "Front" | "Side";
  webcamRef: React.RefObject<Webcam>;
  facingMode: "user" | "environment";
  captured: boolean;
  onTakeCapture: () => void;
  onRotate: () => void;
}

const HairLossCaptureUpload: React.FC<HairLossCaptureUploadProps> = ({
  webcamRef,
  facingMode,
  captured,
  onTakeCapture,
  onRotate,
}) => {
  return (
    <div className="w-full bg-pure-white text-center max-w-[440px] mx-auto aspect-[3/4]">
      <div className="relative h-screen flex justify-center items-center">
        <div className="w-full h-full relative z-[10] overflow-hidden">
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={{
              width: WIDTH,
              height: HIGHT,
              facingMode,
            }}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute h-screen w-full top-0 bottom-0 left-[50%] translate-x-[-50%] z-[10] p-6">
          <div className="pt-6 pl-6">
            <AngleRight className="stroke-pure-white !w-7 !h-7 rotate-180" />
          </div>
          <div className="flex flex-col mt-[30%]">
            <div className="absolute mb-6 bottom-5 w-full flex justify-between left-0 px-5">
              <Button
                variant="secondaryInfo"
                className="mt-4 bg-transparent-black text-pure-white !px-0 !py-0 !rounded-full border-0 !w-12 !h-12 left-0"
                Icon={<Gallery className="stroke-pure-white w-5 h-5" />}
                iconLeft={true}
                onClick={onRotate}
              />
              <Button
                variant="secondaryInfo"
                disabled={captured}
                className="mt-4 bg-transparent-black text-pure-white px-5 py-2 rounded border-0 !h-12 !shadow-toast-icon-shadow font-normal !text-font-size-base w-[170px]"
                Icon={<Camera className="stroke-pure-white w-5 h-5" />}
                iconLeft={true}
                buttonInnerWrapperClass="gap-2"
                onClick={onTakeCapture}
              >
                {captured ? "Capturing..." : "Capture now"}
              </Button>
              <Button
                variant="secondaryInfo"
                className="mt-4 bg-transparent-black text-pure-white !px-0 !py-0 !rounded-full border-0 !w-12 !h-12"
                Icon={<Process className="stroke-pure-white w-5 h-5" />}
                iconLeft={true}
                onClick={onRotate}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HairLossCaptureUpload;
