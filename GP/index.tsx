import React from "react";

import SearchGP from "./SearchGP";

import { GPData } from "@/types/type";
interface Props {
  questionId: string;
  question_text?: string;
  description?: string;
  show_description?: boolean;
  gpData?: GPData;
}

function Index({
  questionId,
  question_text,
  description,
  show_description,
  gpData,
}: Props) {
  return (
    <SearchGP
      questionId={questionId}
      question_text={question_text}
      description={description}
      show_description={show_description}
      gpData={gpData ?? undefined}
    />
  );
}

export default Index;
