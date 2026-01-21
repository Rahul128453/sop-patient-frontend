import React, { useState, useMemo } from "react";

import { FilledStateRadioBox } from "../inputs/PreviewRadioButton";
import FormInputGroup from "../shared/FormInputGroup";
import CustomTextArea from "../shared/CustomTextArea";

import useDebouncedInputChange from "@/hooks/useDebouncedInputChange";
import { useAssessmentStore } from "@/store/useStore";
import { QuestionOption } from "@/types/type";

interface Props {
  questionId: string;
  question_options: QuestionOption[] | undefined;
}

function UnregisteredExplain(props: Props) {
  const { questionId, question_options } = props;
  const [radioChecked, setRadioChecked] = useState<number | null>(null);
  const [otherDetails, setOtherDetails] = useState<string>("");

  const { answers, setAnswers } = useAssessmentStore();

  React.useEffect(() => {
    const existingAnswer = answers[questionId];
    const answerObject = Array.isArray(existingAnswer)
      ? existingAnswer[0]
      : existingAnswer;

    if (
      answerObject &&
      typeof answerObject === "object" &&
      "value" in answerObject &&
      answerObject.value?.toLowerCase() === "other"
    ) {
      setRadioChecked(2);
      setOtherDetails(answerObject.note || "");
    }
  }, [answers, questionId]);

  const submitData = (
    selectedOption: QuestionOption,
    otherDetails?: string
  ) => {
    if (
      selectedOption?.value &&
      selectedOption?.value.toLowerCase() === "other"
    ) {
      const addedNote = {
        ...selectedOption,
        note: otherDetails,
      };
      setAnswers(questionId, addedNote);
    } else {
      setAnswers(questionId, selectedOption);
    }
  };

  const onChangePreviewRadio = (option: QuestionOption, index: number) => {
    setRadioChecked(index);
    submitData(option);
  };

  // Using your hook
  const handleDebouncedChange = useDebouncedInputChange((value: string) => {
    if (radioChecked === 2 && question_options?.[2]) {
      submitData(question_options[2], value);
    }
  }, 200);

  const handleOtherDetailsChange = (
    val: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const value = val.target.value;
    setOtherDetails(value);

    // Call the debounced function
    handleDebouncedChange(value);
  };

  const allInputProps = useMemo(
    () => ({
      hoverEffect: "border-primary-blue-600",

      inputClassName: `peer h-4 w-4 transition-all appearance-none rounded border border-slate-300 checked:bg-primary-blue-600 checked:border-primary-blue-600 checked:border-[5px] h-[16px] w-[15px]`,
      name: "option",
      showLabel: false,
      mode: "PREVIEW",
      required: false,
      readOnly: false,
      disable: false,
    }),
    []
  );
  return (
    <div>
      <>
        {Array.isArray(question_options) &&
          question_options.map((option, index) => (
            <div
              key={index}
              className={`group inline-flex items-center rounded-lg duration-150 ease-out shadow-shadow-grey-border w-full p-5 mb-3 last:mb-0 cursor-pointer hover:shadow-shadow-light-red-border hover:bg-primary-blue-50 bg-pure-white ${
                radioChecked === index
                  ? "!bg-primary-blue-50 !shadow-shadow-red-border"
                  : ""
              }`}
              onClick={() => onChangePreviewRadio(option, index)}
            >
              {" "}
              <FilledStateRadioBox
                option={option}
                onChange={() => onChangePreviewRadio(option, index)}
                index={index}
                labelClassName="peer-checked:bg-forge-grey-900"
                {...allInputProps}
                inputClassName="!w-5 !h-5"
                checked={
                  Array.isArray(answers[questionId])
                    ? (answers[questionId] as QuestionOption[])?.some(
                        (answer) => answer.value === option?.value
                      )
                    : (answers[questionId] as QuestionOption)?.value ===
                      option?.value
                }
              />
            </div>
          ))}
      </>
      {radioChecked === 2 && (
        <FormInputGroup
          label="Please provide more details"
          labelClassName="mt-5"
          wrapperClassName="!mb-0"
        >
          <CustomTextArea
            row={3}
            placeholder=""
            mode={"PREVIEW"}
            value={otherDetails}
            onChange={handleOtherDetailsChange}
          />
        </FormInputGroup>
      )}
    </div>
  );
}

export default UnregisteredExplain;
