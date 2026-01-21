"use client";
import React from "react";

import MessageContent from "./MessageContent";

// import Button from "@/components/shared/Button";
// import CustomAccordion from "@/components/Accordion/Accordion";
// import { ArrowRight } from "@/icons";

export default function Messages() {
  // const [openIndex, setOpenIndex] = useState<number | null>(null);

  // const faqs = [
  //   {
  //     question: "Where is my order?",
  //     answer: "Tracking details will be sent to your email.",
  //   },
  //   {
  //     question: "What is your return policy?",
  //     answer: "You can return items within 30 days of purchase.",
  //   },
  //   {
  //     question: "How can I order a treatment online?",
  //     answer:
  //       "Simply browse our treatments, add them to your cart, and proceed to checkout. A prescription may be required.",
  //   },
  //   {
  //     question: "How do weight loss injection pens work?",
  //     answer: "They help regulate appetite by mimicking natural hormones.",
  //   },
  //   {
  //     question: "Can I subscribe to a treatment monthly?",
  //     answer: "Yes, we offer a subscription service for recurring orders.",
  //   },
  // ];

  // const handleToggle = (index: number) => {
  //   setOpenIndex(openIndex === index ? null : index);
  // };

  return (
    <div className="w-full md:my-0 my-10">
      <div className="flex items-center text-[#1C1C1E] font-normal md:text-font-size-4xl text-font-size-xxl gap-3 leading-none">
        Messages
      </div>
      <MessageContent showNoMessages={true} />
      {/* <div className="mt-6 mb-10">
        <h4 className="text-font-size-xxl font-normal text-forge-dark-grey-900 mb-5">
          Other patients asked
        </h4>
        <div>
          {faqs.map((item, index) => (
            <CustomAccordion
              key={index}
              buttonClass=""
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
              heading={
                <span className="flex items-center text-forge-grey-900 md:text-font-size-xl text-font-size-base font-normal">
                  {item.question}
                </span>
              }
            >
              <div className="text-forge-dark-grey-600 md:text-font-size-base text-font-size-sm-xs font-normal">
                {item.answer}
              </div>
            </CustomAccordion>
          ))}
        </div>
      </div> */}

      {/* <div className="mt-6">
        <p className="md:text-font-size-base text-font-size-sm-xs font-normal text-forge-dark-grey-600 mb-3">
          Can’t find the answer you’re looking for?
        </p>
        <Button
          size="small"
          iconRight
          Icon={
            <ArrowRight className="stroke-forge-dark-grey-600 -rotate-45" />
          }
          className="px-4 py-2 !h-12 !rounded-full !text-font-size-base font-normal flex-shrink-0 w-auto"
          variant="secondaryInfo"
          onClick={() => {
            window.open(
              "https://simpleonlinedoctor.zendesk.com/hc/en-gb/",
              "_blank"
            );
          }}
        >
          Visit the help centre
        </Button>
      </div> */}
    </div>
  );
}
