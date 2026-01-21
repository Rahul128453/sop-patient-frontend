"use client";

import React from "react";

import { Sections } from "../../types/type";
import { ProgressBarItem } from "../shared/Stepper/stepper";

import Button from "@/components/shared/Button";
import AnnouncementBar from "@/components/shared/AnnouncementBar/AnnouncementBar";
import { Account, Logo, SimpleLogo } from "@/icons";
import { AngleRight } from "@/icons/angleRight";
import ImageTextBtnCard from "@/components/shared/ImageTextBtnCard/ImageTextBtnCard";
import Footer from "@/components/shared/Footer";
import { HeaderStepper } from "@/components/shared/Stepper";

const Addons = () => {
  const products = [
    {
      image: "../med.jpg",
      productName: "Product A",
      benefits: ["Benefit 1", "Benefit 2", "Benefit 3"],
      price: "£15",
      originalPrice: "£18",
    },
    {
      image: "../med-2.jpg",
      productName: "Product B",
      benefits: ["Benefit 1", "Benefit 2", "Benefit 3"],
      price: "£20",
      originalPrice: "£25",
    },
  ];
  const progressBarItems: ProgressBarItem[] = [
    {
      id: 1,
      name: "Getting started",
      progress: 100,
    },
    {
      id: 2,
      name: "Consultation",
      progress: 100,
    },
    {
      id: 3,
      name: "Treatment",
      progress: 0,
    },
  ];
  const sections: Sections[] = [
    {
      id: "1",
      assessment_questions: [
        {
          question_id: "q1",
          question_text: "What is your age?",
          question_type: "text",
          is_required: true,
        },
        {
          question_id: "q2",
          question_text: "What is your gender?",
          question_type: "radio",
          is_required: true,
        },
      ],
      name: "Personal Information",
      description: "This section gathers basic personal information.",
      order_seq: 1,
    },
    {
      id: "2",
      assessment_questions: [
        {
          question_id: "q3",
          question_text: "Do you have any medical conditions?",
          question_type: "checkbox",
          is_required: false,
        },
      ],
      name: "Medical History",
      description: "This section asks about your medical history.",
      order_seq: 2,
    },
  ];

  return (
    <div>
      <div className="self-baseline md:py-5 py-3 px-4 md:px-10 flex justify-between items-center border-b border-b-[rgba(0,0,0,0.08)] w-full">
        <div className="flex-1">
          <div className="flex gap-2 justify-center items-center self-stretch my-auto w-9 h-9 bg-primary-blue-600 rounded-lg min-h-[36px] md:hidden">
            <Logo className="!relative !w-6 !h-6 " />
          </div>
          <SimpleLogo className="hidden md:block" />
        </div>
        <div className="flex-1 flex justify-center">
          <HeaderStepper
            activeStep={0}
            steps={progressBarItems}
            sections={sections}
            currentQuestionIndex={1}
            showQuestion={true}
            isSecondLastQuestionInLastSection={false}
            isPreviewLastQuestion={false}
          />
        </div>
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
      <div className="flex gap-20 md:py-16 py-8 md:px-10 px-4 md:max-w-[760px] m-auto">
        <main className="w-full overflow-auto no-scrollbar h-full">
          <div className="flex flex-col items-center justify-center mb-10">
            <div className="text-forge-grey-900 font-medium md:text-font-size-4xl text-font-size-3xl mb-3 leading-normal text-center">
              Frequently bought together
            </div>
            <span className="text-forge-grey-600 md:text-font-size-base text-font-size-sm font-normal">
              Maximize your hair loss treatment with these popular add-ons.
            </span>
          </div>
          <div className="flex md:flex-row flex-col gap-5">
            {products.map((product, index) => (
              <ImageTextBtnCard
                key={index}
                image={product.image}
                productName={product.productName}
                benefits={product.benefits}
                price={product.price}
                originalPrice={product.originalPrice}
                productId={""}
                onProductSelect={function (): void {
                  throw new Error("Function not implemented.");
                }}
                isChecked={false}
              />
            ))}
          </div>
          <div className="text-center">
            <Button
              size="large"
              variant="secondaryInfo"
              className="my-10 text-font-size-base font-medium text-pure-white !px-6 py-2 !rounded-full"
            >
              Skip add-ons and go to basket
            </Button>
            <div className="flex items-center justify-center gap-1 cursor-pointer text-primary-blue-600 hover:text-primary-blue-800 mt-8">
              <AngleRight className="rotate-180 stroke-forge-grey-600" />
              <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
                Go back
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Addons;
