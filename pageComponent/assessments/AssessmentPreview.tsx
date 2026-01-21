"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import FooterTrust from "public/Trust-footer-logo.png";

import AssessmentCannotProceed from "./AssessmentCannotProceed";
import AssessmentReOrderCheck from "./AssessmentReOrderCheck";
import AssessmentError from "./AssessmentError";
import UpdateHealthInformationCheck from "./UpdateHealthInformationCheck";
import AssessmentOrderError from "./AssessmentOrderError";

// import AssessmentStart from "./AssessmentStart";

import { Help, Logo } from "@/icons";
import Button from "@/components/shared/Button";
import {
  getAllFormSections,
  submitAssessmentForm,
  getAlertMessage,
  createManualGP,
  // storeGPDetails,
  resumeAssessmentForm,
  updateGP,
} from "@/services/assessments/assessmentService";
import {
  getFlattenedMembers,
  handleGetCookie,
  handleSetCookie,
  isValidJSON,
  transformAssessmentData,
} from "@/utils/helper";
import { HeaderStepper } from "@/components/shared/Stepper";
import Question from "@/controllers/QuestionWrapper/Question";
import {
  AssessmentAnswerType,
  SectionQuestion,
  QuestionOption,
  Sections,
} from "@/types/type";
import SectionAlert from "@/components/shared/SectionAlert";
import { SkeletonContentLoader } from "@/components/shared/Loader";
import { SkeletonQuestionLoader } from "@/components/shared/Loader/SkeletonContentLoader";
import { AngleRight } from "@/icons/angleRight";
import { useAssessmentStore, useUserStore } from "@/store/useStore";
import { ProgressBarItem } from "@/components/shared/Stepper/stepper";
import { CONSENT_TEXT } from "@/constants/questions";
import { Account } from "@/icons/account";
import EditModal from "@/components/shared/Modal/EditModal";
import { CommonGPAnswer } from "@/store/slices/assessmentQuestionSlice";
// import { GPLookupData } from "@/types";
import SkeletonAssessmentPageLoader from "@/components/shared/Loader/SkeletonAssessmentPageLoader";
import { INPUT_TYPES } from "@/utils/questions";
// import { getCountryId } from "@/lib/session";
import AtomicAUReviewData from "@/components/shared/AtomicAUReviewData";
import RestrictedAccess from "@/components/shared/RestrictedAccess";

export interface ApiErrorResponse {
  response?: {
    data: {
      message?: string;
      errors?: {
        message: string | string[];
      };
      status?: boolean | number;
      status_code?: number;
      error?: string;
    };
  };
}

export interface AssessmentPatientAnswer {
  id: string;
  country_id: string;
  assessment_form_id: string;
  assessment_question_id: string;
  assessment_section_id: string;
  prescriber_conditions: string | null;
  assessment_answer: string;
  assessment_question_type: string;
  assessment_question_text: string;
  patient_submission_id: string;
  gp_id: string | null;
  gp_notified_at: string | null;
  is_take_later: boolean;
  expired_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  order_seq: number;
  gp_details: string | null;
}
export interface FormattedQuestion {
  assessment_question_id: string;
  question_text: string;
  question_type: string;
  answer: string;
  is_new?: boolean;
}

export interface FormattedSection {
  assessment_section_id: string;
  questions: FormattedQuestion[];
}

export interface FormattedData {
  country_id: string;
  sections: FormattedSection[];
  reorder_submission_id?: string;
  reorder_submission_type?: string;
}

interface AlertInputItem {
  id: string;
  type: string;
  name: string;
  primary_color: string;
  secondary_color: string;
  icon: string | null;
}

interface AssessmentPreviewProps {
  assessmentId: string;
  submissionId?: string;
  condition?: string;
}
const progressBarItems: ProgressBarItem[] = [
  {
    id: 1,
    name: "Getting started",
    progress: 50,
  },
  {
    id: 2,
    name: "Consultation",
    progress: 0,
  },
  {
    id: 3,
    name: "Treatment",
    progress: 0,
  },
];

interface BMIAnswer {
  height: { type: string; unit: string; value: string };
  weight: { type: string; unit: string; value: string };
}

const makeAnchorBlue = (text = "") => {
  if (!text) return "";
  return text.replace(
    /<a\s+([^>]*?)>/gi,
    '<a $1 style="color: blue; text-decoration: underline;">'
  );
};
const getDescriptionContent = (
  showQuestions: boolean,
  currentQuestion?: { show_description?: boolean; description?: string },
  currentSection?: { description?: string }
) => {
  if (showQuestions) {
    const convertedDescription = currentQuestion?.description
      ? makeAnchorBlue(currentQuestion?.description)
      : "";
    return convertedDescription
      ? convertedDescription
      : currentQuestion?.show_description
        ? (currentQuestion?.description ?? "")
        : "";
  }
  return currentSection?.description ?? "";
};
const GET_STARTED_SECTION = [
  {
    id: "1",
    name: "Before proceeding, please confirm your agreement and consent to the following.",
    description: CONSENT_TEXT,
    assessment_questions: [],
  },
];
const getAllQuestionsFromSections = (
  sections: Sections[]
): (SectionQuestion & {
  section_id: string;
  section_name: string;
  section_index: number;
})[] => {
  const allQuestions: (SectionQuestion & {
    section_id: string;
    section_name: string;
    section_index: number;
  })[] = [];

  sections.forEach((section, sectionIndex) => {
    if (
      section.assessment_questions &&
      section.assessment_questions.length > 0
    ) {
      section.assessment_questions.forEach((question) => {
        allQuestions.push({
          ...question,
          section_id: section.id || "",
          section_name: section.name || "",
          section_index: sectionIndex,
        });
      });
    }
  });

  return allQuestions;
};
const AssessmentPreview = ({
  assessmentId,
  submissionId: prevSubmissionId,
  condition,
}: AssessmentPreviewProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<Sections[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [steps, setSteps] = useState<ProgressBarItem[]>(progressBarItems);
  const [selectedSection, setSelectedSection] = useState<number>(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [showQuestions, setShowQuestions] = useState(false);
  const [previewRequiredError, setPreviewRequiredError] = useState(false);
  const [isPreviewLastQuestion, setIsPreviewLastQuestion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sectionAlerts, setSectionAlerts] = useState<AlertInputItem[]>([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [openSaveProgressModal, setOpenSaveProgressModal] = useState(false);
  const [token, setToken] = useState("");
  const [isLast, setIsLast] = useState(false);
  const [openResumeAssessment, setOpenResumeAssessment] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const [showPreStepForReOrder, setShowPreStepForReOrder] = useState(false);
  const [apiError, setApiError] = useState<string>("");
  const [hasData, setHasData] = useState<boolean>(true);
  const [showPrefillError, setShowPrefillError] = useState(false);
  const [bulkSubmit, setBulkSubmit] = useState(false);
  const [expiredQuestionIDs, setExpiredQuestionIDs] = useState<string[]>([]);
  const [missingQuestionIDs, setMissingQuestionIDs] = useState<string[]>([]);
  const [showOnlyExpiredQuestions, setShowOnlyExpiredQuestions] =
    useState(false);
  const [originalNonExpiredAnswers, setOriginalNonExpiredAnswers] = useState<
    Record<string, AssessmentAnswerType>
  >({});
  const [originalFullSections, setOriginalFullSections] = useState<Sections[]>(
    []
  );
  const [allFormSections, setAllFormSections] = useState<Sections[]>([]);
  const [latestPatientAnswers, setLatestPatientAnswers] = useState<
    AssessmentPatientAnswer[]
  >([]);
  const [hasAppliedFiltering, setHasAppliedFiltering] = useState(false);
  const [noExpiredQuestions, setNoExpiredQuestions] = useState(false);
  const [userReOrderChoice, setUserReOrderChoice] = useState<string>("");
  const [showCanNotProceedAlert, setShowCanNotProceedAlert] =
    useState<boolean>(false);
  const [isAssessmentOrderError, setIsAssessmentOrderError] =
    useState<boolean>(false);
  const lastValidPositionRef = useRef({
    activeStep,
    currentSectionIndex,
    currentQuestionIndex,
    showQuestions,
  });

  // Function to identify questions that exist in form sections but are missing from patient answers
  // AND should be shown based on parent-child logic
  const getMissingQuestionIDs = useCallback(
    (
      formSections: Sections[],
      patientAnswers: AssessmentPatientAnswer[]
    ): string[] => {
      const answeredQuestionIDs = new Set(
        patientAnswers.map((answer) => answer.assessment_question_id)
      );

      // Create a map of answered questions with their values
      const answeredQuestionsMap = new Map(
        patientAnswers.map((answer) => [
          answer.assessment_question_id,
          answer.assessment_answer,
        ])
      );

      const allQuestionIDs: string[] = [];
      formSections.forEach((section) => {
        section.assessment_questions?.forEach((question) => {
          if (question.id) {
            // Check if question should be included based on parent-child logic
            if (!question.parent_question_id) {
              // Independent question - include if not answered
              if (!answeredQuestionIDs.has(String(question.id))) {
                allQuestionIDs.push(String(question.id));
              }
            } else {
              // Child question - check parent answer
              const parentAnswer = answeredQuestionsMap.get(
                question.parent_question_id
              );
              if (
                parentAnswer &&
                !answeredQuestionIDs.has(String(question.id))
              ) {
                try {
                  const parsedAnswer = JSON.parse(parentAnswer);
                  const parentOptions =
                    JSON.parse(
                      question.parent_question_options || '{"options": []}'
                    )?.options || [];

                  // Check if child should be shown based on parent answer
                  const shouldShowChild = parentOptions.some(
                    (option: { value: string }) => {
                      if (Array.isArray(parsedAnswer.answer)) {
                        return parsedAnswer.answer.some(
                          (ans: { value: string }) => ans.value === option.value
                        );
                      } else if (
                        parsedAnswer.answer &&
                        parsedAnswer.answer[0]
                      ) {
                        return (
                          parsedAnswer.answer[0].value === option.value ||
                          parsedAnswer.answer[0].label === option.value
                        );
                      }
                      return false;
                    }
                  );

                  if (shouldShowChild) {
                    allQuestionIDs.push(String(question.id));
                  }
                } catch (error) {
                  console.error(
                    `Error parsing parent answer for question ${question.id}:`,
                    error
                  );
                }
              }
            }
          }
        });
      });

      return allQuestionIDs;
    },
    []
  );

  const searchParams = useSearchParams();
  const {
    answers,
    setAnswers,
    setBulkAnswers,
    disableAssessmentNext,
    setDisableAssessmentNext,
    isManualGP,
    validationErrors,
    resetValidationError,
    setIsManualGP,
    setManuallyAddedGP,
    activeWeightLossStep,
    setActiveWeightLossStep,
    isValidatePhoneNo,
    bulkAnswersForPreview,
    setBulkAnswersForPreview,
    country_id,
    isEditGP,
    setIsEditGP,
  } = useAssessmentStore();

  const { user } = useUserStore();
  const questionsMap =
    sections &&
    sections[currentSectionIndex]?.assessment_questions?.reduce(
      (map, question) => {
        if (question.id !== undefined) {
          map[question.id] = question;
        }
        return map;
      },
      {} as Record<string, SectionQuestion>
    );
  const allSectionsQuestions = React.useMemo(
    () => getAllQuestionsFromSections(sections),
    [sections]
  );

  const checkExpiry = (questions: SectionQuestion[]) => {
    const cutoff = new Date();
    if (questions && questions.length > 0) {
      const question = questions[0];
      if (question?.question_type === "real_time_photos" && question?.id) {
        const realTimePhotoData = bulkAnswersForPreview?.[question.id] as {
          image_url: string;
          exp: string;
        }[];
        if (realTimePhotoData && realTimePhotoData[0]?.image_url) {
          const exp_date = realTimePhotoData[0]?.exp;
          const expiry = new Date(exp_date);
          return cutoff < expiry;
        }
      }
      return false;
    }
  };

  const fetchData = useCallback(
    async (id: string | number, signal?: AbortSignal) => {
      setLoading(true);
      try {
        const { value: token } = await handleGetCookie("token");
        const authToken = token ? token : null;
        const userCountryId = user?.country_id ?? country_id;
        if (userCountryId) {
          const sectionsResponse = await getAllFormSections(
            authToken,
            id,
            userCountryId,
            signal
          );

          if (
            sectionsResponse.data &&
            sectionsResponse.data.length > 0 &&
            sectionsResponse.data[0].assessment_form_status === "Live"
          ) {
            let flattened = sectionsResponse.data
              .filter(
                (section: Sections) => section.assessment_questions.length > 0
              )
              .map((section: Sections) => ({
                ...section,
                assessment_questions: getFlattenedMembers(
                  section.assessment_questions
                ),
              }));

            // Store all form sections for missing questions calculation
            setAllFormSections(flattened);

            if (prevSubmissionId) {
              // Store original full sections before any filtering
              setOriginalFullSections([...GET_STARTED_SECTION, ...flattened]);

              if (showOnlyExpiredQuestions) {
                // Directly use expired and missing questions if available
                const questionsToShow = new Set([
                  ...expiredQuestionIDs.map(String),
                  ...missingQuestionIDs.map(String),
                ]);

                // Always include mandate questions (autofill_interval === 0)
                const mandatedIds = new Set<string>();
                flattened.forEach((section: Sections) => {
                  section.assessment_questions.forEach((q) => {
                    if (q.autofill_interval === 0 && q.id) {
                      mandatedIds.add(String(q.id));
                    }
                  });
                });
                mandatedIds.forEach((id) => questionsToShow.add(id));

                if (questionsToShow.size > 0) {
                  flattened = flattened
                    .map((section: Sections) => ({
                      ...section,
                      assessment_questions: section.assessment_questions
                        .filter((q) => questionsToShow.has(String(q.id)))
                        .map((q) =>
                          // Treat mandate questions as required in this flow
                          q.autofill_interval === 0
                            ? { ...q, is_required: true }
                            : q
                        ),
                    }))
                    .filter(
                      (section: Sections) =>
                        section.assessment_questions.length > 0
                    );
                } else {
                  // For now, just show getting started section until filtering is applied
                  flattened = [];
                  setNoExpiredQuestions(false);
                }
              }
            }

            // Don't overwrite sections if filtering has already been applied
            if (!showOnlyExpiredQuestions) {
              setSections([...GET_STARTED_SECTION, ...flattened]);
            } else {
              // For "Nothing has changed", show GET_STARTED section first, filtering will add questions later
              setSections([...GET_STARTED_SECTION]);
            }
            const sectionNames = sectionsResponse.data
              .filter(
                (section: Sections) => section.assessment_questions.length > 0
              )
              .map((section: Sections) => section.name);
            setSteps(sectionNames);
            setHasData(true);
          }
        } else {
          setHasData(false);
          toast.error("Country not found");
        }
        setLoading(false);
        const sectionsAlertsResponse = await getAlertMessage(
          "Prescriber",
          signal
        );
        if (sectionsAlertsResponse.data) {
          setSectionAlerts(sectionsAlertsResponse.data);
        }
      } catch (error) {
        const apiError = error as ApiErrorResponse;
        const errorMessage =
          (Array.isArray(apiError?.response?.data?.errors?.message)
            ? apiError?.response?.data?.errors?.message?.[0]
            : apiError?.response?.data?.errors?.message) ??
          apiError?.response?.data?.error ??
          apiError?.response?.data?.message ??
          "ERR BAD RESPONSE. Please try again.";
        setApiError(errorMessage);
        if (apiError.response?.data?.status_code !== 403) {
          toast.error(errorMessage);
        }
        setLoading(false);
      }
    },
    [
      setSections,
      country_id,
      showOnlyExpiredQuestions,
      hasAppliedFiltering,
      // debugQuestionID,
      expiredQuestionIDs,
      missingQuestionIDs,
    ]
  );

  useEffect(() => {
    if (prevSubmissionId) {
      setShowPreStepForReOrder(true);
    }
  }, [prevSubmissionId]);

  useEffect(() => {
    lastValidPositionRef.current = {
      activeStep,
      currentSectionIndex,
      currentQuestionIndex,
      showQuestions,
    };
  }, [activeStep, currentSectionIndex, currentQuestionIndex, showQuestions]);

  // Calculate missing questions whenever form sections and patient answers are both available
  useEffect(() => {
    if (
      prevSubmissionId &&
      allFormSections.length > 0 &&
      latestPatientAnswers.length > 0
    ) {
      const missingIDs = getMissingQuestionIDs(
        allFormSections,
        latestPatientAnswers
      );
      setMissingQuestionIDs(missingIDs);
    }
  }, [
    allFormSections,
    latestPatientAnswers,
    prevSubmissionId,
    getMissingQuestionIDs,
  ]);

  // Apply filtering when missing questions are calculated
  useEffect(() => {
    if (
      prevSubmissionId &&
      showOnlyExpiredQuestions &&
      (missingQuestionIDs.length > 0 || expiredQuestionIDs.length > 0) &&
      originalFullSections.length > 0 &&
      !hasAppliedFiltering
    ) {
      const questionsToShow = new Set([
        ...expiredQuestionIDs.map(String),
        ...missingQuestionIDs.map(String),
      ]);

      // Always include mandate questions (autofill_interval === 0)
      originalFullSections.slice(1).forEach((section: Sections) => {
        section.assessment_questions.forEach((q) => {
          if (q.autofill_interval === 0 && q.id) {
            questionsToShow.add(String(q.id));
          }
        });
      });

      if (questionsToShow.size > 0) {
        const filteredSections = originalFullSections
          .slice(1)
          .map((section: Sections) => ({
            ...section,
            assessment_questions: section.assessment_questions
              .filter((q) => questionsToShow.has(String(q.id)))
              .map((q) =>
                q.autofill_interval === 0 ? { ...q, is_required: true } : q
              ),
          }))
          .filter(
            (section: Sections) => section.assessment_questions.length > 0
          );

        setSections([...GET_STARTED_SECTION, ...filteredSections]);
        setHasAppliedFiltering(true);
        // There are questions to answer; ensure the "noExpiredQuestions" flag is cleared
        setNoExpiredQuestions(false);

        // Do not auto-navigate; navigation begins when the user clicks Continue on GET STARTED
      } else {
        setNoExpiredQuestions(true);
      }
    } else {
      // Filtering conditions not met
    }
  }, [
    missingQuestionIDs,
    expiredQuestionIDs,
    showOnlyExpiredQuestions,
    prevSubmissionId,
    originalFullSections,
    hasAppliedFiltering,
  ]);

  const handleNothingChanged = () => {
    // User chose "Nothing has changed"
    setUserReOrderChoice("Nothing has changed");

    setBulkAnswers({});
    setBulkAnswersForPreview({});
    setShowOnlyExpiredQuestions(true);
    setNoExpiredQuestions(false);
    setHasAppliedFiltering(false);

    // Reset navigation states to ensure we start from the beginning
    setActiveStep(0);
    setCurrentSectionIndex(0);
    setCurrentQuestionIndex(0);
    setShowQuestions(false);

    // Refetch data with new filtering logic
    if (assessmentId && country_id) {
      fetchData(assessmentId);
    }
  };

  const handleGetCookies = async (name: string) => {
    const cookie = await handleGetCookie(name);
    return cookie;
  };
  const getLatestAnswers = React.useCallback(async () => {
    const { value: token } = await handleGetCookie("token");

    if (token && user?.id) {
      try {
        const res = await resumeAssessmentForm(
          token,
          user?.user_email,
          prevSubmissionId ? undefined : assessmentId,
          prevSubmissionId || undefined
        );

        if (res?.data?.partial_submission) {
          setSubmissionId(
            res.data.assessment_patient_answers[0]?.patient_submission_id
          );
        }

        const answers = res?.data?.assessment_patient_answers ?? [];
        // Store the latest patient answers for missing questions calculation
        if (prevSubmissionId) {
          setLatestPatientAnswers(answers);
        }
        if (prevSubmissionId) {
          const now = new Date();
          const expiredAnswers = answers.filter(
            (ans: AssessmentPatientAnswer) =>
              !!ans.expired_at && new Date(ans.expired_at) < now
          );
          const validAnswers = answers.filter(
            (ans: AssessmentPatientAnswer) =>
              !ans.expired_at || new Date(ans.expired_at) >= now
          );

          // Calculate expired question IDs
          const expiredIDs = expiredAnswers.map(
            (ans: AssessmentPatientAnswer) => ans.assessment_question_id
          );
          setExpiredQuestionIDs(expiredIDs);

          // Calculate missing question IDs locally if sections are available
          const missingIDsLocal =
            allFormSections.length > 0
              ? getMissingQuestionIDs(allFormSections, answers)
              : [];
          if (missingIDsLocal.length || allFormSections.length > 0) {
            setMissingQuestionIDs(missingIDsLocal);
          }

          const validAnswerData = transformAssessmentData(validAnswers);
          if (showOnlyExpiredQuestions) {
            // Prefill only non-expired; user will answer expired and/or missing ones
            setOriginalNonExpiredAnswers(validAnswerData);
            const hasAnyToAnswer =
              expiredIDs.length > 0 || missingIDsLocal.length > 0;
            setNoExpiredQuestions(!hasAnyToAnswer);
          } else {
            // I need to update something → prefill only non-expired
            setBulkAnswers(validAnswerData);
            setBulkAnswersForPreview(validAnswerData);
          }
        } else {
          const answerData = transformAssessmentData(answers);
          setBulkAnswers(answerData);
          setBulkAnswersForPreview(answerData);
        }
      } catch (error) {
        console.error(error);
      }
    }
  }, [
    user,
    assessmentId,
    prevSubmissionId,
    showOnlyExpiredQuestions,
    allFormSections,
    getMissingQuestionIDs,
  ]);

  useEffect(() => {
    if (!loading) {
      if (user?.id) {
        getLatestAnswers();
      } else {
        handleGetCookies("assessmentProgress").then(async (progress) => {
          const progressData = JSON.parse(progress?.value ?? "{}");
          if (
            progressData?.assessment_id === assessmentId &&
            progressData?.email !== "" &&
            !token &&
            !user
          ) {
            setOpenResumeAssessment(true);
          }
        });
      }
    }
  }, [assessmentId, user, loading]);
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      event.preventDefault();
      if (Object.keys(answers).length > 0 && !openSaveProgressModal) {
        setOpenSaveProgressModal(true);
        history.pushState(null, "", window.location.href);
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [answers, openSaveProgressModal]);

  useEffect(() => {
    if (assessmentId && country_id) {
      fetchData(assessmentId);
      const getCookiesData = async () => {
        const tokenData = await handleGetCookie("token");
        setToken(tokenData?.value);
      };
      getCookiesData();
    }
    const params = new URLSearchParams(searchParams?.toString());
    router.push(`?${params.toString()}`, { scroll: false });
  }, [assessmentId, country_id, prevSubmissionId]);

  useEffect(() => {
    const questionId =
      sections[currentSectionIndex]?.assessment_questions[currentQuestionIndex]
        ?.id;
    if (questionId) {
      const params = new URLSearchParams(searchParams?.toString());
      params.set("question", questionId || "");

      router.push(`?${params.toString()}`, { scroll: false });
    }
  }, [currentSectionIndex, currentQuestionIndex]);

  const isQuestionVisible = useCallback(
    (
      question: SectionQuestion | undefined,
      allQuestions: SectionQuestion[],
      visited: Set<string> = new Set()
    ): boolean => {
      if (!question) return false;

      const questionId = question.id ? String(question.id) : null;
      if (questionId && visited.has(questionId)) {
        console.warn(
          "[AssessmentPreview] Detected potential cyclic parent relationship",
          questionId
        );
        return false;
      }

      if (questionId) {
        visited.add(questionId);
      }

      if (question.parent_question_id === null) {
        return true;
      }

      const parentQuestion = allQuestions.find(
        (q) => q.id === question.parent_question_id
      );
      if (!parentQuestion) {
        return true;
      }

      const parentAnswer = parentQuestion.id
        ? answers[parentQuestion.id as unknown as string]
        : undefined;

      if (!parentAnswer) {
        return false;
      }

      const matchesParent = answerMatchesOption(
        parentAnswer as AssessmentAnswerType,
        getParentOptions(question)
      );

      if (!matchesParent) {
        return false;
      }

      return isQuestionVisible(parentQuestion, allQuestions, visited);
    },
    [answers]
  );

  const hasVisibleUpcomingQuestion = useCallback((): boolean => {
    let sectionIndex = currentSectionIndex;

    while (sectionIndex < sections.length) {
      const questions = sections[sectionIndex]?.assessment_questions ?? [];
      const startIndex =
        sectionIndex === currentSectionIndex ? currentQuestionIndex + 1 : 0;
      let questionIndex = startIndex;
      while (questionIndex < questions.length) {
        const upcomingQuestion = questions[questionIndex];
        if (upcomingQuestion) {
          const isVisible = isQuestionVisible(
            upcomingQuestion,
            allSectionsQuestions,
            new Set()
          );
          const isExpiredRealTimePhoto =
            upcomingQuestion?.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
            user?.id &&
            checkExpiry([upcomingQuestion]);

          if (isVisible && !isExpiredRealTimePhoto) {
            return true;
          }
        }
        questionIndex++;
      }

      sectionIndex++;
    }

    return false;
  }, [
    allSectionsQuestions,
    checkExpiry,
    currentQuestionIndex,
    currentSectionIndex,
    isQuestionVisible,
    sections,
    user,
  ]);

  const checkHasUpcomingQuestions = useCallback((): boolean => {
    const hasUpcoming = hasVisibleUpcomingQuestion();
    if (hasUpcoming) {
      setIsLast(false);
      return true;
    }

    const remainingQuestions =
      sections[currentSectionIndex]?.assessment_questions?.length ?? 0;
    console.error(
      "No upcoming visible questions found, flagging last question",
      JSON.stringify({
        currentSectionIndex,
        currentQuestionIndex,
        remaining: Math.max(remainingQuestions - currentQuestionIndex - 1, 0),
      })
    );
    setIsLast(true);
    return false;
  }, [
    allSectionsQuestions,
    currentSectionIndex,
    currentQuestionIndex,
    hasVisibleUpcomingQuestion,
    sections,
    user,
  ]);

  useEffect(() => {
    checkHasUpcomingQuestions();
    const getProgressCookie = async () => {
      await handleGetCookie("assessmentProgress");
    };
    getProgressCookie();
  }, [
    currentQuestionIndex,
    currentSectionIndex,
    sections,
    answers,
    checkHasUpcomingQuestions,
    allSectionsQuestions,
  ]);

  // Handle initial load when first question is a real-time photo question
  useEffect(() => {
    if (
      !loading &&
      sections.length > 0 &&
      currentQuestionIndex === 0 &&
      activeStep > 0
    ) {
      const currentSection = sections[currentSectionIndex];
      const questions = currentSection?.assessment_questions;

      if (questions && questions.length > 0) {
        const firstQuestion = questions[0];
        if (
          firstQuestion?.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
          user?.id &&
          checkExpiry([firstQuestion])
        ) {
          // Find the next non-expired question
          let nextIndex = 1;
          while (nextIndex < questions.length) {
            const nextQuestion = questions[nextIndex];
            if (
              nextQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
              user?.id &&
              checkExpiry([nextQuestion])
            ) {
              nextIndex++;
              continue;
            }
            setCurrentQuestionIndex(nextIndex);
            return;
          }
          // If all questions are expired, move to next section
          if (activeStep < sections.length - 1) {
            handleEndOfSection();
          }
        }
      }
    }
  }, [loading, sections, currentQuestionIndex, activeStep, user, checkExpiry]);

  const submitGP = async (data: CommonGPAnswer) => {
    try {
      const payload = {
        gp_data: [
          {
            clinic_name: data.clinic_name ?? "",
            address_line_1: data.address_line_1 ?? "",
            address_line_2: data.address_line_2 ?? "",
            postcode: data.postcode ?? "",
            country_id: data.country_id ?? "",
            country_name: data.country_name ?? "",
            ...(!isEditGP && { is_manually_added: true }),
            email: data.email ?? "",
            phone_no: (data.phone_no ?? "").startsWith("+")
              ? (data.phone_no ?? "")
              : `+${data.phone_no ?? ""}`,
            city: data.city ?? "",
            state: data.state_name ?? "",
          },
        ],
      };

      const questionId =
        sections[currentSectionIndex]?.assessment_questions[
          currentQuestionIndex
        ]?.id ?? "";
      let responseManual;
      if (isEditGP && (answers[questionId] as CommonGPAnswer)?.gp_id) {
        responseManual = await updateGP(
          payload?.gp_data[0],
          ((answers[questionId] as CommonGPAnswer)?.gp_id as string) || ""
        );
        setIsEditGP(false);
      } else {
        responseManual = await createManualGP(payload);
      }
      setManuallyAddedGP(true);

      const manualData = responseManual.data[0];

      if (user?.id) {
        // const GPdata = {
        //   gp_lookup_id: manualData.id,
        // };
        // const response = await storeGPDetails(GPdata as GPLookupData);
        // setUserGpLookupActivityId(
        //   response.data.user_gp_lookup_activities[0].id
        // );
        // if (response) {
        const payload = {
          gp_id:
            manualData?.id || (answers[questionId] as CommonGPAnswer)?.gp_id,
          is_manually_added: true,
        };
        setAnswers(questionId, payload);
        toast.success("GP added successfully");
        // }
      } else {
        const payload = {
          gp_id:
            manualData?.id || (answers[questionId] as CommonGPAnswer)?.gp_id,
          is_manually_added: true,
        };
        const updatedAnswers = { ...answers };
        updatedAnswers[questionId] = payload;
        setBulkAnswers(updatedAnswers);
      }
    } catch (error) {
      const errorMessage =
        (error as ApiErrorResponse).response?.data?.errors?.message[0] ??
        "Error submitting assessment. Please try again.";
      toast.error(errorMessage);
    }
  };

  const hasAnswerForQuestion = React.useCallback(
    (questionId?: string | number | null) => {
      if (questionId === undefined || questionId === null) {
        return false;
      }
      if (!answers) {
        return false;
      }
      return Object.prototype.hasOwnProperty.call(answers, String(questionId));
    },
    [answers]
  );

  // Helper function to find the previous non-expired question
  const findPreviousNonExpiredQuestion = (
    questions: SectionQuestion[],
    currentIndex: number
  ): number => {
    for (let i = currentIndex - 1; i >= 0; i--) {
      const prevQuestion = questions[i];

      // Skip expired real-time photos
      if (
        prevQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
        user?.id &&
        checkExpiry([prevQuestion])
      ) {
        continue;
      }

      if (!isQuestionVisible(prevQuestion, allSectionsQuestions, new Set())) {
        continue;
      }

      // Check if this question should be shown (independent or has answer)
      if (
        !prevQuestion.parent_question_id ||
        hasAnswerForQuestion(prevQuestion.id ?? null)
      ) {
        return i;
      }
    }
    return -1;
  };

  const handleManualGP = async (event: { preventDefault: () => void }) => {
    event.preventDefault();
    const currentSection = sections[activeStep];
    const questions = currentSection?.assessment_questions;
    const currentQ = questions[currentQuestionIndex];
    if (currentQ?.id !== undefined) {
      const currentAnswers = answers[currentQ.id];
      if (currentAnswers !== null) {
        await submitGP(currentAnswers as CommonGPAnswer);
        setIsManualGP(false);
      }
    }
  };

  const handleNextQuestion = React.useCallback(
    async (event: { preventDefault: () => void }) => {
      event.preventDefault();
      setQuestionLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 100));
      setQuestionLoading(false);

      const currentSection = sections[activeStep];
      const questions = currentSection?.assessment_questions;

      // Guard: if this section has no questions (filtered out in "Nothing has changed"), skip it
      if (activeStep > 0 && (!questions || questions.length === 0)) {
        if (activeStep >= sections.length - 1) {
          setIsPreviewLastQuestion(true);
          await submitAssessment();
          return;
        }
        await handleEndOfSection();
        return;
      }

      if (activeStep === 0) {
        // Check if we're in the "no expired or missing questions" scenario
        if (noExpiredQuestions && showOnlyExpiredQuestions) {
          await submitAssessment();
          return;
        }

        // In "Nothing has changed" mode, ensure filtered sections exist before moving on.
        if (showOnlyExpiredQuestions) {
          let hasFilteredQuestions =
            sections.length > 1 &&
            sections[1]?.assessment_questions &&
            sections[1].assessment_questions.length > 0;

          if (!hasFilteredQuestions) {
            // Attempt to compute and apply filtering synchronously on Continue
            const questionsToShow = new Set<string>([
              ...expiredQuestionIDs.map(String),
              ...missingQuestionIDs.map(String),
            ]);

            if (questionsToShow.size === 0 && allFormSections.length > 0) {
              // Compute missing locally if not already present
              const missingLocal = getMissingQuestionIDs(
                allFormSections,
                latestPatientAnswers
              );
              missingLocal.forEach((id) => questionsToShow.add(String(id)));
            }

            // Always include mandate questions (autofill_interval === 0)
            if (originalFullSections.length > 0) {
              originalFullSections.slice(1).forEach((section: Sections) => {
                section.assessment_questions.forEach((q) => {
                  if (q.autofill_interval === 0 && q.id) {
                    questionsToShow.add(String(q.id));
                  }
                });
              });
            }

            if (questionsToShow.size > 0 && originalFullSections.length > 0) {
              const filteredSections = originalFullSections
                .slice(1)
                .map((section: Sections) => ({
                  ...section,
                  assessment_questions: section.assessment_questions
                    .filter((q) => questionsToShow.has(String(q.id)))
                    .map((q) =>
                      q.autofill_interval === 0
                        ? { ...q, is_required: true }
                        : q
                    ),
                }))
                .filter(
                  (section: Sections) => section.assessment_questions.length > 0
                );

              if (filteredSections.length > 0) {
                setSections([...GET_STARTED_SECTION, ...filteredSections]);
                setHasAppliedFiltering(true);
                setNoExpiredQuestions(false);
                hasFilteredQuestions = true;
              }
            }

            if (!hasFilteredQuestions) {
              // Still nothing to answer; submit if appropriate
              setNoExpiredQuestions(true);
              await submitAssessment();
              return;
            }
          }
        }

        setActiveStep(1);
        setCurrentSectionIndex(1);
        setSteps((prevSteps) =>
          prevSteps.map((step, index) =>
            index === 0 ? { ...step, progress: 100 } : step
          )
        );
      }

      // Check if we're starting a new section and the first question is a real-time photo question
      if (currentQuestionIndex === 0 && activeStep > 0) {
        if (!questions || questions.length === 0) {
          await handleEndOfSection();
          return;
        }
        const firstQuestion = questions[0];
        if (
          firstQuestion?.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
          user?.id &&
          checkExpiry([firstQuestion])
        ) {
          // Skip to the next non-expired question
          let nextIndex = 1;
          while (nextIndex < questions.length) {
            const nextQuestion = questions[nextIndex];
            if (
              nextQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
              user?.id &&
              checkExpiry([nextQuestion])
            ) {
              nextIndex++;
              continue;
            }
            setCurrentQuestionIndex(nextIndex);
            return;
          }
          // If all questions are expired, move to next section
          await handleEndOfSection();
          return;
        }
      }
      const currentQ = questions[currentQuestionIndex];

      if (
        currentQ?.question_type !== undefined &&
        currentQ.question_type === INPUT_TYPES.GP_LOOKUP &&
        isManualGP
      ) {
        if (currentQ?.id !== undefined) {
          const currentAnswers = answers[currentQ.id];
          if (currentAnswers !== null) {
            if (token) {
              setSubmitLoading(true);
              if (!isManualGP) {
                await submitGP(currentAnswers as CommonGPAnswer);
              }
              setSubmitLoading(false);
            }
          } else {
            console.error("currentAnswers is null");
          }
        }
      }

      let nextIndex = currentQuestionIndex + 1;

      if (!showQuestions) {
        setShowQuestions(true);
        return;
      }

      if (currentQ?.is_required && !validateQuestion(currentQ)) {
        setPreviewRequiredError(true);
        return;
      }

      // If question is not required and has no answer, set default value based on question type
      if (currentQ && !currentQ.is_required) {
        const currentQuestionId = currentQ.id ? String(currentQ.id) : "";
        const currentAnswer = currentQuestionId
          ? answers[currentQuestionId]
          : undefined;

        // Check if question has no answer (undefined, null, or empty)
        const hasNoAnswer =
          currentAnswer === undefined ||
          currentAnswer === null ||
          currentAnswer === "" ||
          (Array.isArray(currentAnswer) && currentAnswer.length === 0);

        if (hasNoAnswer && currentQuestionId) {
          // Set default answer for non-required question
          const defaultAnswer = getDefaultAnswerForQuestion(currentQ);
          setAnswers(currentQuestionId, defaultAnswer);
        }
      }

      if (
        currentQ &&
        currentQ?.alert_name === "Can't Proceed" &&
        currentQ?.assessment_question_value
      ) {
        const alertData = isValidJSON(currentQ?.assessment_question_value)
          ? JSON.parse(currentQ?.assessment_question_value)
          : null;
        const alertValue = alertData?.options[0]?.value;
        const currentAnswer = answers[currentQ?.id ?? ""] as QuestionOption;
        if (alertValue && alertValue === currentAnswer?.value) {
          setShowCanNotProceedAlert(true);
          return;
        }
      }

      setPreviewRequiredError(false);

      if (paused) {
        return;
      }

      const currentQuestion = questions[currentQuestionIndex];
      const currentQuestionId: string = currentQuestion?.id ?? "";

      const children = questions.filter(
        (q) => q.parent_question_id === currentQuestionId
      );

      const validChildren = children.filter((child) =>
        answerMatchesOption(
          answers[currentQuestionId] as AssessmentAnswerType,
          getParentOptions(child)
        )
      );

      // Filter out real-time-photos questions that match expiry condition
      const nonExpiredValidChildren = validChildren.filter((child) => {
        if (
          child.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
          user?.id &&
          checkExpiry([child])
        ) {
          return false;
        }
        return true;
      });

      if (nonExpiredValidChildren.length > 0) {
        const firstValidChild = nonExpiredValidChildren.reduce((a, b) => {
          const aIndex = questions.findIndex((q) => q.id === a.id);
          const bIndex = questions.findIndex((q) => q.id === b.id);
          return aIndex < bIndex ? a : b;
        });
        setCurrentQuestionIndex(
          questions.findIndex((q) => q.id === firstValidChild.id)
        );
        return;
      }

      // 🔁 Loop to find the next question to display
      while (nextIndex < questions.length) {
        const nextQuestion = questions[nextIndex];

        // Check if the next question is a real-time photo question that should be skipped due to expiry
        if (
          nextQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
          user?.id &&
          checkExpiry([nextQuestion])
        ) {
          nextIndex++;
          continue;
        }

        const currentQuestion = questions[currentQuestionIndex];
        const currentQuestionId: string = currentQuestion?.id ?? "";

        // If it's an independent question (no parent), navigate to it
        if (!nextQuestion.parent_question_id) {
          setCurrentQuestionIndex(nextIndex);
          return;
        }

        const isChildQuestion =
          nextQuestion?.parent_question_id === currentQuestion?.id;

        const parentOptions = getParentOptions(nextQuestion);
        if (
          isChildQuestion &&
          answerMatchesOption(
            answers[currentQuestionId] as AssessmentAnswerType,
            parentOptions
          )
        ) {
          // Check if this child question should be skipped due to expiry
          if (
            nextQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
            user?.id &&
            checkExpiry([nextQuestion])
          ) {
            nextIndex++;
            continue;
          }
          setCurrentQuestionIndex(nextIndex);
          return;
        } else if (!isChildQuestion) {
          let parentId: string | null =
            currentQuestion?.parent_question_id ?? null;

          while (parentId) {
            if (!answers[parentId]) break;

            const siblingQuestions = questions.filter(
              (question) =>
                question.parent_question_id === parentId &&
                answerMatchesOption(
                  answers[parentId] as AssessmentAnswerType,
                  getParentOptions(question)
                )
            );

            // Filter out real-time-photos questions that match expiry condition
            const nonExpiredSiblingQuestions = siblingQuestions.filter(
              (sibling) => {
                if (
                  sibling.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
                  user?.id &&
                  checkExpiry([sibling])
                ) {
                  return false;
                }
                return true;
              }
            );

            const nextSibling = nonExpiredSiblingQuestions.find(
              (sibling) =>
                sibling.id !== currentQuestion?.id &&
                questions.findIndex((q) => q.id === sibling.id) >
                  currentQuestionIndex
            );

            if (nextSibling) {
              const nextSiblingIndex = questions.findIndex(
                (q) => q.id === nextSibling.id
              );
              const hasUnansweredChildren = questions
                .slice(currentQuestionIndex + 1, nextSiblingIndex)
                .some(
                  (q) =>
                    q.parent_question_id === currentQuestionId &&
                    answerMatchesOption(
                      answers[currentQuestionId] as AssessmentAnswerType,
                      getParentOptions(q)
                    ) &&
                    // Don't count expired real-time-photos questions as unanswered children
                    !(
                      q.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
                      user?.id &&
                      checkExpiry([q])
                    )
                );
              if (hasUnansweredChildren) {
                break;
              }
              setCurrentQuestionIndex(nextSiblingIndex);
              return;
            }

            const parentQuestion = questionsMap[parentId];
            parentId = parentQuestion?.parent_question_id || null;
          }
        }

        nextIndex++;
      }

      if (nextIndex >= questions.length) {
        handleEndOfSection();
      }
    },
    [
      activeStep,
      currentQuestionIndex,
      sections,
      showQuestions,
      assessmentId,
      answers,
      router,
      disableAssessmentNext,
      user,
      checkExpiry,
      noExpiredQuestions,
      showOnlyExpiredQuestions,
    ]
  );

  const handlePreviousQuestion = React.useCallback(
    async (event: { preventDefault: () => void }) => {
      event.preventDefault();
      setQuestionLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 300));
      setQuestionLoading(false);
      setPreviewRequiredError(false);
      setIsPreviewLastQuestion(false);

      const currentSection = sections[activeStep];
      const questions = currentSection.assessment_questions;
      const currentQuestion = questions[currentQuestionIndex];

      if (
        currentQuestion?.question_type === "weight_loss_plan" &&
        activeWeightLossStep === 2
      ) {
        setActiveWeightLossStep(1);
        return;
      }

      if (isLastSection(questions)) {
        setIsPreviewLastQuestion(false);
      }

      // const prevIndex = currentQuestionIndex - 1;

      if (disableAssessmentNext) {
        setDisableAssessmentNext(false);
      }

      if (currentQuestion?.id && validationErrors[currentQuestion.id]) {
        resetValidationError();
        const updatedAnswers = { ...answers };
        delete updatedAnswers[currentQuestion.id];
        setBulkAnswers(updatedAnswers);
        setDisableAssessmentNext(false);
        setPaused?.(false);
      }

      if (currentQuestionIndex === 0) {
        if (activeStep > 0) {
          setActiveStep((prevStep) => prevStep - 1);
          setCurrentSectionIndex((prevIndex) => prevIndex - 1);
          const previousSectionQuestions =
            sections[activeStep - 1].assessment_questions;

          const lastAnsweredQuestionIndex = previousSectionQuestions
            .map((q, index) => ({ ...q, index }))
            .reverse()
            .find(
              (q) =>
                hasAnswerForQuestion(q.id) &&
                isQuestionVisible(q, allSectionsQuestions, new Set())
            )?.index;

          let lastIndex = lastAnsweredQuestionIndex || 0;
          while (
            lastIndex >= 0 &&
            previousSectionQuestions[lastIndex] &&
            previousSectionQuestions[lastIndex].question_type ===
              INPUT_TYPES.REAL_TIME_PHOTOS &&
            user?.id &&
            checkExpiry([previousSectionQuestions[lastIndex]])
          ) {
            lastIndex--;
          }

          setCurrentQuestionIndex(Math.max(lastIndex, 0));
          if (activeStep === 1) {
            setShowQuestions(false);
          } else {
            setShowQuestions(true);
          }
        } else {
          setActiveStep(0);
          setIsPreviewLastQuestion(false);
        }
        return;
      }

      if (currentQuestion?.parent_question_id) {
        const parentIndex = questions.findIndex(
          (q) => q.id === currentQuestion.parent_question_id
        );

        if (parentIndex !== -1) {
          const currentQuestionIndex = questions.findIndex(
            (q) => q.id === currentQuestion.id
          );

          // Find the previous question that should be shown
          let lastAnsweredQuestionIndex = questions
            .map((q, index) => ({ ...q, index }))
            .filter((_, index) => index <= currentQuestionIndex)
            .reverse()
            .find(
              (q) =>
                q.id !== undefined &&
                hasAnswerForQuestion(q.id) &&
                q.id !== currentQuestion.id &&
                isQuestionVisible(q, allSectionsQuestions, new Set()) &&
                // Skip real-time-photos questions that match expiry condition
                !(
                  q.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
                  user?.id &&
                  checkExpiry([q])
                )
            )?.index;

          // If no answered question found, look for any previous question that's not expired
          if (lastAnsweredQuestionIndex === undefined) {
            for (let i = currentQuestionIndex - 1; i >= 0; i--) {
              const prevQuestion = questions[i];

              // Skip expired real-time photos
              if (
                prevQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
                user?.id &&
                checkExpiry([prevQuestion])
              ) {
                continue;
              }

              // Check if this question should be shown
              if (
                !prevQuestion.parent_question_id ||
                hasAnswerForQuestion(prevQuestion.id)
              ) {
                if (
                  !isQuestionVisible(
                    prevQuestion,
                    allSectionsQuestions,
                    new Set()
                  )
                ) {
                  continue;
                }
                lastAnsweredQuestionIndex = i;
                break;
              }
            }
          }

          setCurrentQuestionIndex(lastAnsweredQuestionIndex || 0);
          return;
        }
      }

      // Use helper function to find the previous non-expired question
      const previousQuestionIndex = findPreviousNonExpiredQuestion(
        questions,
        currentQuestionIndex
      );

      if (previousQuestionIndex !== -1) {
        setCurrentQuestionIndex(previousQuestionIndex);
        return;
      }

      // If no previous question found in current section, try to go to previous section
      if (activeStep > 0) {
        setActiveStep((prevStep) => prevStep - 1);
        setCurrentSectionIndex((prevIndex) => prevIndex - 1);
        const previousSectionQuestions =
          sections[activeStep - 1].assessment_questions;

        // Find the last non-expired question in the previous section
        const lastQuestionIndex = findPreviousNonExpiredQuestion(
          previousSectionQuestions,
          previousSectionQuestions.length
        );

        if (lastQuestionIndex !== -1) {
          setCurrentQuestionIndex(lastQuestionIndex);
        } else {
          // If no valid question found in previous section, go to first question
          setCurrentQuestionIndex(0);
        }

        if (activeStep === 1) {
          setShowQuestions(false);
        } else {
          setShowQuestions(true);
        }
      }
    },
    [
      activeStep,
      currentQuestionIndex,
      sections,
      showQuestions,
      disableAssessmentNext,
      setDisableAssessmentNext,
      currentSectionIndex,
      answers,
      validationErrors,
      activeWeightLossStep,
      setActiveWeightLossStep,
      user,
      checkExpiry,
      findPreviousNonExpiredQuestion,
      hasAnswerForQuestion,
    ]
  );

  // Clear local required error indicator when the current question receives an answer
  React.useEffect(() => {
    if (!previewRequiredError) return;
    const currentSection = sections[activeStep];
    const currentQuestion =
      currentSection?.assessment_questions?.[currentQuestionIndex];
    if (currentQuestion?.id && answers[currentQuestion.id]) {
      setPreviewRequiredError(false);
    }
  }, [
    answers,
    activeStep,
    currentQuestionIndex,
    previewRequiredError,
    sections,
  ]);

  const checkChildAnswerAndRemove = useCallback(
    (questionId: string) => {
      // Copy the current answers to a new object
      const updatedAnswers = answers && { ...answers };

      const currentSection = sections[currentSectionIndex];
      const questions = currentSection?.assessment_questions;
      delete updatedAnswers?.[questionId];

      // Recursive function to find and remove child questions
      const findAndRemoveChildQuestions = (questionId: string) => {
        // Find all child questions for the given parent question ID
        const childQuestions = questions?.filter(
          (q) => q.parent_question_id === questionId
        );

        if (childQuestions && childQuestions.length > 0) {
          childQuestions.forEach((child) => {
            // Remove the child's answer
            if (child.id) {
              delete updatedAnswers[child.id as unknown as string];
            }

            // Recursively remove answers for the child's children
            findAndRemoveChildQuestions(child.id ?? "");
          });
        }
      };

      // Start removing child questions
      findAndRemoveChildQuestions(questionId);

      // Remove the main question
      delete updatedAnswers?.[questionId];
      if (updatedAnswers) {
        setBulkAnswers(updatedAnswers);
      }
      // Update the global state
    },
    [sections, currentSectionIndex, answers, setBulkAnswers]
  );

  // Helper functions
  const validateQuestion = (question: SectionQuestion) => {
    const isSkippable =
      question.question_type === INPUT_TYPES.REAL_TIME_PHOTOS && !user?.id;
    if (isSkippable) {
      return true;
    }
    const answer =
      answers && question?.id !== undefined ? answers[question.id] : undefined;
    if (
      !answer ||
      answer === "" ||
      (question?.question_type === "bmi" && !isValidBMI(answer as BMIAnswer))
    ) {
      return false;
    }
    return true;
  };

  const isValidBMI = (answer: BMIAnswer) => {
    return answer?.height?.value !== "" && answer?.weight?.value !== "";
  };

  /**
   * Get default value for a question based on its type when skipped/not answered
   */
  const getDefaultAnswerForQuestion = (
    question: SectionQuestion
  ): AssessmentAnswerType => {
    const questionType = question?.question_type;

    switch (questionType) {
      case "file_upload":
      case "real_time_photos":
        // File uploads: null
        return null as unknown as AssessmentAnswerType;

      case "input_plain_text":
      case "textarea":
      case "dob":
        // Text inputs: empty string
        return "" as unknown as AssessmentAnswerType;

      case "select_one":
      case "multiple_choice":
      case "yes_no":
        // Select/choice: null
        return null as unknown as AssessmentAnswerType;

      case "bmi":
        // BMI: empty object with empty values
        return {
          height: { type: "", unit: "", value: "" },
          weight: { type: "", unit: "", value: "" },
        } as unknown as AssessmentAnswerType;

      case "gp_lookup":
        // GP lookup: null
        return null as unknown as AssessmentAnswerType;

      default:
        // Default: empty string for unknown types
        return "" as unknown as AssessmentAnswerType;
    }
  };

  const handleEndOfSection = async () => {
    // Use filtered sections length to control navigation in NC mode
    if (activeStep < sections.length - 1) {
      setActiveStep((prevStep) => prevStep + 1);
      setCurrentSectionIndex((prevIndex) => prevIndex + 1);
      setCurrentQuestionIndex(0);
      setIsPreviewLastQuestion(false);

      // Check if the first question in the new section is a real-time photo question that should be skipped
      const nextSection = sections[activeStep + 1];
      const nextSectionQuestions = nextSection?.assessment_questions;

      if (nextSectionQuestions && nextSectionQuestions.length > 0) {
        const firstQuestion = nextSectionQuestions[0];
        if (
          firstQuestion?.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
          user?.id &&
          checkExpiry([firstQuestion])
        ) {
          // Find the next non-expired question
          let nextIndex = 1;
          while (nextIndex < nextSectionQuestions.length) {
            const nextQuestion = nextSectionQuestions[nextIndex];
            if (
              nextQuestion.question_type === INPUT_TYPES.REAL_TIME_PHOTOS &&
              user?.id &&
              checkExpiry([nextQuestion])
            ) {
              nextIndex++;
              continue;
            }
            setCurrentQuestionIndex(nextIndex);
            return;
          }
          // If all questions are expired, move to next section
          if (activeStep + 1 < sections.length) {
            handleEndOfSection();
          } else {
            setIsPreviewLastQuestion(true);
            await submitAssessment();
          }
          return;
        }
      }
    } else {
      setIsPreviewLastQuestion(true);
      await submitAssessment();
    }
  };
  const checkIfRealTimePhotos = (
    questionId: string,
    answers: Record<string, AssessmentAnswerType>
  ) => {
    const questionIdKey = questionId as keyof typeof answers;
    if (answers && answers[questionId as keyof typeof answers]) {
      return;
    } else if (
      bulkAnswersForPreview &&
      bulkAnswersForPreview[questionId as keyof typeof bulkAnswersForPreview] &&
      answers
    ) {
      answers[questionIdKey as string] = bulkAnswersForPreview[
        questionId as keyof typeof bulkAnswersForPreview
      ] as AssessmentAnswerType;
    }
  };
  const submitAssessment = async () => {
    let assessmentAnswers: AssessmentAnswerType;
    let allAnswers: Record<string, AssessmentAnswerType>;

    // If we're in "showOnlyExpiredQuestions" mode, merge original answers with new answers
    if (
      showOnlyExpiredQuestions &&
      Object.keys(originalNonExpiredAnswers).length > 0
    ) {
      // Get all questions from sections for parent-child relationship checking
      const sectionsToUse =
        showOnlyExpiredQuestions && originalFullSections.length > 0
          ? originalFullSections
          : sections;
      const allQuestionsList = getAllQuestionsFromSections(sectionsToUse);

      // Intelligently merge answers with parent-child logic
      const mergedAnswers = mergeAnswersWithParentChildLogic(
        originalNonExpiredAnswers,
        answers as Record<string, AssessmentAnswerType>,
        allQuestionsList
      );

      assessmentAnswers = mergedAnswers as AssessmentAnswerType;
      allAnswers = mergedAnswers as Record<string, AssessmentAnswerType>;
    } else {
      // Normal flow
      assessmentAnswers = answers as AssessmentAnswerType;
      allAnswers = answers as Record<string, AssessmentAnswerType>;
    }

    const findAnyRealTimePhotos = getAllQuestionsFromSections(sections)?.find(
      (question) => question.question_type === INPUT_TYPES.REAL_TIME_PHOTOS
    );
    const findAnyRealTimePhotosAnswerParent = getAllQuestionsFromSections(
      sections
    )?.find(
      (question) => question.id === findAnyRealTimePhotos?.parent_question_id
    );
    const parentAnswer =
      findAnyRealTimePhotosAnswerParent?.id &&
      allAnswers[findAnyRealTimePhotosAnswerParent?.id as unknown as string];
    const answerMatches =
      parentAnswer &&
      answerMatchesOption(
        parentAnswer as AssessmentAnswerType,
        getParentOptions(findAnyRealTimePhotos as SectionQuestion)
      );
    const toBeIncluded = parentAnswer && answerMatches;
    if (
      findAnyRealTimePhotos &&
      findAnyRealTimePhotos.id &&
      assessmentAnswers &&
      toBeIncluded
    ) {
      checkIfRealTimePhotos(findAnyRealTimePhotos.id, allAnswers);
    }
    // Use original full sections for formatting when in "showOnlyExpiredQuestions" mode
    const sectionsToUse =
      showOnlyExpiredQuestions && originalFullSections.length > 0
        ? originalFullSections
        : sections;

    const formattedData: FormattedData = formatAssessmentData(
      sectionsToUse,
      assessmentAnswers
    );
    try {
      const { value: token } = await handleGetCookie("token");
      setSubmitLoading(true);
      const userEmail = user?.user_email ?? "";
      const res = await submitAssessmentForm(
        token || null,
        assessmentId,
        formattedData,
        userEmail,
        submissionId ?? null
      );
      const progressData = {
        assessment_id: assessmentId,
        patient_submission_id: res.data[0]?.patient_submission_id,
        email: user?.user_email ?? "",
      };
      await handleSetCookie({
        name: "assessmentProgress",
        value: JSON.stringify(progressData),
        maxAge: 86400,
      });
      if (res) {
        toast.success("Assessment submitted successfully!");
        router.push(
          `/assessment/${assessmentId}/treatment-select/${res?.data[0]?.patient_submission_id}?condition=${res?.data[0]?.condition?.name}`
        );
      }
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      const errorStatusFlag = apiError?.response?.data?.status;
      const errorMessage =
        (Array.isArray(apiError?.response?.data?.errors?.message)
          ? apiError?.response?.data?.errors?.message?.[0]
          : apiError?.response?.data?.errors?.message) ??
        apiError?.response?.data?.error ??
        apiError?.response?.data?.message ??
        "Error submitting assessment. Please try again.";

      console.error(errorMessage);

      if (errorStatusFlag === false) {
        setIsAssessmentOrderError(true);
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleTryAssessmentAgain = useCallback(() => {
    setIsAssessmentOrderError(false);
    const lastPosition = lastValidPositionRef.current;
    setActiveStep(lastPosition.activeStep);
    setCurrentSectionIndex(lastPosition.currentSectionIndex);
    setCurrentQuestionIndex(lastPosition.currentQuestionIndex);
    setShowQuestions(lastPosition.showQuestions);
    setPreviewRequiredError(false);
    setSubmitLoading(false);
    setQuestionLoading(false);
    setDisableAssessmentNext(false);
    setIsPreviewLastQuestion(false);
  }, [
    setActiveStep,
    setCurrentSectionIndex,
    setCurrentQuestionIndex,
    setDisableAssessmentNext,
    setPreviewRequiredError,
    setSubmitLoading,
    setQuestionLoading,
    setShowQuestions,
  ]);

  const formatAssessmentData = (
    sections: Sections[],
    answers: AssessmentAnswerType
  ) => {
    const allQuestionsList = getAllQuestionsFromSections(sections);

    const basePayload = {
      country_id: sections[1]?.country_id ?? user?.country_id ?? "",
      ...(prevSubmissionId &&
        userReOrderChoice && {
          reorder_submission_id: prevSubmissionId,
          reorder_submission_type: userReOrderChoice,
        }),
      sections: sections?.map((section) => ({
        assessment_section_id: String(section?.id),
        questions: section?.assessment_questions
          ?.filter((ques) => {
            if (!ques?.id) return false;
            // Only include questions that are currently visible in the UI
            return isQuestionVisible(ques, allQuestionsList);
          })
          ?.map((question) => {
            const questionId = String(question?.id);
            const isReOrder = prevSubmissionId && userReOrderChoice;

            const baseQuestion = {
              assessment_question_id: questionId,
              question_text: question?.question_text ?? "",
              question_type: question?.question_type,
              answer: formatAnswer(answers, question),
            };

            // Only add is_new field for "Nothing has changed" scenario
            if (isReOrder && userReOrderChoice === "Nothing has changed") {
              // For "Nothing has changed" scenarios, check if answer exists in original non-expired answers
              const existsInOriginal = originalNonExpiredAnswers[questionId];
              const isNew = !existsInOriginal;

              return {
                ...baseQuestion,
                is_new: isNew,
              };
            }

            // For regular assessments, return without is_new field
            return baseQuestion;
          }),
      })),
    };

    return basePayload;
  };

  const formatAnswer = (
    answers: AssessmentAnswerType,
    question: SectionQuestion
  ) => {
    const answer =
      question?.id !== undefined
        ? (answers as { [key: string]: AssessmentAnswerType })[question.id]
        : undefined;

    // If answer exists and is not null/undefined/empty, format it normally
    if (answer !== undefined && answer !== null && answer !== "") {
      // Check if it's an empty array
      if (Array.isArray(answer) && answer.length === 0) {
        // Empty array - use default based on type
      } else {
        // Valid answer exists
        return JSON.stringify({
          answer: Array.isArray(answer) ? answer : [answer],
        });
      }
    }

    // If answer doesn't exist or is empty, return default based on question type
    const defaultAnswer = getDefaultAnswerForQuestion(question);
    let defaultValue: unknown[] = [];

    if (defaultAnswer === null) {
      // null for file_upload, select, etc.
      defaultValue = [];
    } else if (defaultAnswer === "") {
      // Empty string for text inputs
      defaultValue = [""];
    } else if (
      typeof defaultAnswer === "object" &&
      defaultAnswer !== null &&
      "height" in defaultAnswer
    ) {
      // BMI object
      defaultValue = [defaultAnswer];
    } else {
      // Other types
      defaultValue = [defaultAnswer];
    }

    return JSON.stringify({ answer: defaultValue });
  };

  const isLastSection = (questions: SectionQuestion[]) => {
    return (
      activeStep === sections.length - 1 &&
      currentQuestionIndex === questions.length - 1
    );
  };

  useEffect(() => {
    console.log("sections", sections);
  }, []);
  const answerMatchesOption = (
    answer: AssessmentAnswerType,
    options: QuestionOption[] | QuestionOption
  ): boolean => {
    if (answer === null || answer === undefined) {
      return false;
    }

    if (Array.isArray(options)) {
      return options.some((option: QuestionOption) =>
        Array.isArray(answer)
          ? (answer as QuestionOption[]).some(
              (ans) => ans.value === option.value
            )
          : (() => {
              if (typeof answer === "string") {
                return option.value === answer;
              }
              return option.value === (answer as QuestionOption).value;
            })()
      );
    }
    return Array.isArray(answer)
      ? (answer as QuestionOption[]).some((ans) => ans.value === options.value)
      : typeof answer === "string";
  };

  const getParentOptions = (question: SectionQuestion) =>
    JSON.parse(question?.parent_question_options || "{}")?.options || [];

  /**
   * Intelligently merges original answers with new answers, handling parent-child relationships
   * When a parent question answer changes, removes all related child answers
   * When a parent answer remains the same, preserves valid child answers
   */
  const mergeAnswersWithParentChildLogic = useCallback(
    (
      originalAnswers: Record<string, AssessmentAnswerType>,
      newAnswers: Record<string, AssessmentAnswerType>,
      allQuestions: SectionQuestion[]
    ): Record<string, AssessmentAnswerType> => {
      const merged: Record<string, AssessmentAnswerType> = {
        ...originalAnswers,
      };
      const questionsMap = new Map<string, SectionQuestion>();
      const childrenMap = new Map<string, SectionQuestion[]>();

      // Build maps for quick lookup
      allQuestions.forEach((q) => {
        if (q.id) {
          questionsMap.set(String(q.id), q);
          if (q.parent_question_id) {
            const parentId = String(q.parent_question_id);
            if (!childrenMap.has(parentId)) {
              childrenMap.set(parentId, []);
            }
            childrenMap.get(parentId)?.push(q);
          }
        }
      });

      // Helper to recursively remove child answers
      const removeChildAnswers = (parentId: string) => {
        const children = childrenMap.get(parentId) || [];
        children.forEach((child) => {
          if (child.id) {
            const childId = String(child.id);
            delete merged[childId];
            // Recursively remove grandchildren
            removeChildAnswers(childId);
          }
        });
      };

      // Helper to compare answers
      const answersMatch = (
        answer1: AssessmentAnswerType,
        answer2: AssessmentAnswerType
      ): boolean => {
        if (!answer1 || !answer2) return false;

        // Handle array of options
        if (Array.isArray(answer1) && Array.isArray(answer2)) {
          if (answer1.length !== answer2.length) return false;
          const values1 = answer1
            .map((a) => {
              if (typeof a === "object" && a !== null && "value" in a) {
                return (a as QuestionOption).value;
              }
              return String(a);
            })
            .sort()
            .join(",");
          const values2 = answer2
            .map((a) => {
              if (typeof a === "object" && a !== null && "value" in a) {
                return (a as QuestionOption).value;
              }
              return String(a);
            })
            .sort()
            .join(",");
          return values1 === values2;
        }

        // Handle single option objects
        if (
          typeof answer1 === "object" &&
          answer1 !== null &&
          typeof answer2 === "object" &&
          answer2 !== null
        ) {
          if ("value" in answer1 && "value" in answer2) {
            return (
              (answer1 as QuestionOption).value ===
              (answer2 as QuestionOption).value
            );
          }
        }

        // Handle strings/primitive values
        return String(answer1) === String(answer2);
      };

      // Process each new answer
      Object.keys(newAnswers).forEach((questionId) => {
        const newAnswer = newAnswers[questionId];
        const originalAnswer = originalAnswers[questionId];
        const question = questionsMap.get(questionId);

        if (!question) return;

        // If this is a parent question
        if (!question.parent_question_id) {
          // Check if answer has changed
          if (originalAnswer && !answersMatch(originalAnswer, newAnswer)) {
            // Parent answer changed - update it
            merged[questionId] = newAnswer;

            // Check which children are still valid for the new parent answer
            const children = childrenMap.get(questionId) || [];
            children.forEach((child) => {
              if (child.id) {
                const childId = String(child.id);
                const parentOptions = getParentOptions(child);
                const newParentMatches = answerMatchesOption(
                  newAnswer as AssessmentAnswerType,
                  parentOptions
                );

                if (newParentMatches) {
                  // New parent answer still matches this child - keep it
                  // Prefer new answer if provided, otherwise keep original if it exists
                  if (newAnswers[childId]) {
                    merged[childId] = newAnswers[childId];
                  } else if (originalAnswers[childId]) {
                    // Keep original child answer if it exists - this is critical for required children
                    // Even if expired, we need to include it if the parent still requires it
                    merged[childId] = originalAnswers[childId];
                  }
                  // If neither exists, child will be handled by missing questions logic
                } else {
                  // New parent answer doesn't match - remove this child
                  delete merged[childId];
                  removeChildAnswers(childId);
                }
              }
            });
          } else if (!originalAnswer || originalAnswer !== newAnswer) {
            // New answer or different reference - update it
            merged[questionId] = newAnswer;
            // If parent answer is the same value but different reference, check children
            if (originalAnswer && answersMatch(originalAnswer, newAnswer)) {
              // Parent answer matches - preserve valid children, but check for expired ones
              const children = childrenMap.get(questionId) || [];
              children.forEach((child) => {
                if (child.id) {
                  const childId = String(child.id);
                  // Only keep child if it exists in original and wasn't expired
                  if (!originalAnswers[childId]) {
                    // Child was expired/missing, remove it if not in new answers
                    if (!newAnswers[childId]) {
                      delete merged[childId];
                      removeChildAnswers(childId);
                    }
                  }
                }
              });
            }
          } else {
            // Answer unchanged - keep original
            merged[questionId] = originalAnswer;
          }
        } else {
          // This is a child question
          const parentId = String(question.parent_question_id);
          const parentAnswer = merged[parentId] || originalAnswers[parentId];

          // Check if parent answer still matches the condition for this child
          if (parentAnswer) {
            const parentOptions = getParentOptions(question);
            const parentStillMatches = answerMatchesOption(
              parentAnswer as AssessmentAnswerType,
              parentOptions
            );

            if (parentStillMatches) {
              // Parent still matches - include this child answer
              merged[questionId] = newAnswer;
            } else {
              // Parent no longer matches - remove this child
              delete merged[questionId];
              removeChildAnswers(questionId);
            }
          } else {
            // Parent answer doesn't exist - remove child
            delete merged[questionId];
            removeChildAnswers(questionId);
          }
        }
      });

      // After processing new answers, do a comprehensive pass to ensure ALL valid original answers are included
      // This ensures required children and other valid answers are included even if parent answer changed
      Object.keys(originalAnswers).forEach((questionId) => {
        // Skip if already processed in newAnswers
        if (newAnswers[questionId]) return;

        const question = questionsMap.get(questionId);
        if (!question) return;

        // If this is a child question, check if parent still matches
        if (question.parent_question_id) {
          const parentId = String(question.parent_question_id);
          const parentAnswer = merged[parentId];

          if (parentAnswer) {
            const parentOptions = getParentOptions(question);
            const parentMatches = answerMatchesOption(
              parentAnswer as AssessmentAnswerType,
              parentOptions
            );

            if (parentMatches && !merged[questionId]) {
              // Parent matches and child not in merged - include it from original
              merged[questionId] = originalAnswers[questionId];
            }
          }
        } else {
          // This is a parent question - if not in merged and not in newAnswers, include it
          // (This handles cases where parent wasn't updated but should still be included)
          if (!merged[questionId]) {
            merged[questionId] = originalAnswers[questionId];
          }

          // Also check all its children to ensure they're included if valid
          const parentAnswer = merged[questionId];
          const children = childrenMap.get(questionId) || [];

          children.forEach((child) => {
            if (child.id) {
              const childId = String(child.id);
              // Skip if already in newAnswers or merged
              if (newAnswers[childId] || merged[childId]) return;

              const parentOptions = getParentOptions(child);
              const parentMatches = answerMatchesOption(
                parentAnswer as AssessmentAnswerType,
                parentOptions
              );

              if (parentMatches && originalAnswers[childId]) {
                // Parent matches and child exists in original - include it
                merged[childId] = originalAnswers[childId];
              }
            }
          });
        }
      });

      // Final comprehensive pass: Check ALL questions from sections to ensure valid ones are included
      // This ensures we don't miss any questions that should be in the payload
      // This is critical for required children that might have been removed earlier
      allQuestions.forEach((question) => {
        if (!question.id) return;
        const questionId = String(question.id);

        // If this is a child question, always check if it should be included based on current parent answer
        if (question.parent_question_id) {
          const parentId = String(question.parent_question_id);
          const parentAnswer = merged[parentId];

          if (parentAnswer) {
            const parentOptions = getParentOptions(question);
            const parentMatches = answerMatchesOption(
              parentAnswer as AssessmentAnswerType,
              parentOptions
            );

            if (parentMatches) {
              // Parent matches - ensure child is included
              // This is critical: even if child was removed earlier, re-add it if parent still requires it
              if (newAnswers[questionId]) {
                // New answer provided - use it
                merged[questionId] = newAnswers[questionId];
              } else if (originalAnswers[questionId]) {
                // No new answer but exists in original - include it from original
                // This ensures required children are included when parent answer changes
                merged[questionId] = originalAnswers[questionId];
              }
              // If neither exists, child will be handled as missing question
            }
            // If parent doesn't match, child will be removed in cleanup pass below
          }
        } else {
          // This is a parent question
          if (!merged[questionId]) {
            // Not in merged yet - include from original if exists and not in new
            if (originalAnswers[questionId] && !newAnswers[questionId]) {
              merged[questionId] = originalAnswers[questionId];
            }
          }
        }
      });

      // Clean up any orphaned children (children whose parents were removed or no longer match)
      // But be conservative: if child exists in originalAnswers and parent exists, only remove if certain it's invalid
      Object.keys(merged).forEach((questionId) => {
        const question = questionsMap.get(questionId);
        if (question?.parent_question_id) {
          const parentId = String(question.parent_question_id);
          const parentAnswer = merged[parentId];

          if (!parentAnswer) {
            // Parent doesn't exist in merged - remove this child
            delete merged[questionId];
            removeChildAnswers(questionId);
          } else {
            // Check if parent answer still matches condition for this child
            const parentOptions = getParentOptions(question);
            const parentStillMatches = answerMatchesOption(
              parentAnswer as AssessmentAnswerType,
              parentOptions
            );

            if (!parentStillMatches) {
              // Parent no longer matches - remove this child
              delete merged[questionId];
              removeChildAnswers(questionId);
            }
          }
        }
      });

      return merged;
    },
    [answerMatchesOption, getParentOptions]
  );

  const getAlertData = (alertData: AlertInputItem | null | undefined) => ({
    primary_color: alertData?.primary_color ?? "",
    secondary_color: alertData?.secondary_color ?? "",
    icon: alertData?.icon ? React.createElement(alertData.icon) : null,
  });
  const shouldDisplayWeightLossHeading = () => {
    return (
      currentQuestion?.question_type !== "weight_loss_plan" ||
      activeWeightLossStep !== 2
    );
  };
  const getHeading = (isQuestionAlert: boolean) =>
    isQuestionAlert
      ? (currentQuestion?.question_alert_heading ?? null)
      : (currentSection?.section_alert_heading ?? null);

  const currentSection = sections[currentSectionIndex];
  const currentQuestion =
    currentSection?.assessment_questions[currentQuestionIndex];
  const memoizedValues = React.useMemo(() => {
    const isSecondLastQuestionInLastSection =
      currentSection &&
      currentSection?.assessment_questions.length !== 1 &&
      currentSectionIndex === sections.length - 1 &&
      currentQuestionIndex === currentSection.assessment_questions.length - 1;

    const sectionQuestions = currentSection?.assessment_questions ?? [];
    const hasUpcoming = hasVisibleUpcomingQuestion();

    let noMoreQuestions =
      (currentSectionIndex === sections.length - 1 &&
        showQuestions &&
        currentQuestion?.id ===
          sectionQuestions[sectionQuestions.length - 1]?.id &&
        activeStep === sections.length - 1) ||
      !hasUpcoming;

    if (isLast && activeStep === sections.length - 1) {
      noMoreQuestions = true;
    }
    const sectionAlertData =
      currentSection?.section_alert_id && currentSection?.section_alert_heading
        ? sectionAlerts.find(
            (alert) => alert.id === currentSection?.section_alert_id
          )
        : null;

    const questionAlertData =
      currentQuestion?.question_alert_heading &&
      currentQuestion?.question_alert_id
        ? sectionAlerts.find(
            (alert) => alert.id === currentQuestion?.question_alert_id
          )
        : null;
    const questionType = currentQuestion?.question_type;
    const disabledContinue =
      questionType === INPUT_TYPES.GP_LOOKUP && isManualGP;
    const shouldDisableContinue =
      currentQuestion?.is_required &&
      hasUpcoming &&
      !validateQuestion(currentQuestion);

    return {
      isSecondLastQuestionInLastSection,
      noMoreQuestions,
      sectionAlertData,
      questionAlertData,
      disabledContinue,
      shouldDisableContinue,
    };
  }, [
    activeStep,
    allSectionsQuestions,
    currentSection,
    currentSectionIndex,
    currentQuestion,
    currentQuestionIndex,
    hasVisibleUpcomingQuestion,
    isLast,
    isManualGP,
    sectionAlerts,
    sections,
    sections.length,
    showQuestions,
  ]);

  const {
    isSecondLastQuestionInLastSection,
    noMoreQuestions,
    sectionAlertData,
    questionAlertData,
    disabledContinue,
    shouldDisableContinue,
  } = memoizedValues;
  const getButtonText = (
    submitLoading: boolean,
    activeStep: number,
    disabledContinue: boolean,
    noMoreQuestions: boolean
  ): React.ReactNode => {
    if (submitLoading) {
      return "Submitting...";
    }
    if (disabledContinue) {
      if (isEditGP) {
        return "Update GP";
      }
      return "Add GP";
    }
    if (noMoreQuestions) {
      return "Submit";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    return activeStep === 0 ? "Agree and continue" : "Continue";
  };

  const getDescriptionCssClass = React.useCallback(() => {
    if (showQuestions && currentQuestion?.description) {
      if (currentQuestion?.question_type === INPUT_TYPES.REAL_TIME_PHOTOS) {
        return "mb-5";
      }
      return "mb-[2px]";
    }
    if (
      showQuestions &&
      currentQuestion &&
      (!currentQuestion?.show_description || !currentQuestion?.description) &&
      currentQuestion.question_type === INPUT_TYPES.MULTIPLE_CHOICE
    ) {
      return "mb-[12px]";
    }
    return "md:mb-8 mb-6";
  }, [showQuestions, currentQuestion]);

  const headerBack = useCallback(
    (type: string) => {
      if (Object.keys(answers).length > 0 && !openSaveProgressModal) {
        setOpenSaveProgressModal(true);
        return;
      }

      const routes: Record<string, string> = {
        logo: process.env.NEXT_PUBLIC_URL!,
        account: "/home",
        login: `${process.env.NEXT_PUBLIC_URL!}/login`,
      };

      const route = routes[type];
      if (route) {
        type === "logo" || type === "login"
          ? (window.location.href = route)
          : router.push(route);
      }
    },
    [answers, openSaveProgressModal, router]
  );
  if (loading) {
    return <SkeletonAssessmentPageLoader />;
  }
  // if (bulkSubmit) {
  //   return (
  //     <UpdateHealthInformationCheck
  //       setShowPreStepForReOrder={setShowPreStepForReOrder}
  //       setBulkSubmit={setBulkSubmit}
  //       handleNothingChanged={handleNothingChanged}
  //     />
  //   );
  // }

  // if (showPreStepForReOrder) {
  //   return (
  //     <AssessmentReOrderCheck
  //       setShowPreStepForReOrder={(value) => {
  //         setShowPreStepForReOrder(value);
  //         if (!value) {
  //           // User chose "I need to update something"
  //           setUserReOrderChoice("I need to update something");
  //           // Reset the showOnlyExpiredQuestions when user chooses to update something
  //           setShowOnlyExpiredQuestions(false);
  //           setNoExpiredQuestions(false);
  //           setHasAppliedFiltering(false);
  //           // Refetch data to show full assessment
  //           if (assessmentId && country_id) {
  //             fetchData(assessmentId);
  //           }
  //         }
  //       }}
  //       condition={condition}
  //       setBulkSubmit={setBulkSubmit}
  //       handleNothingChanged={handleNothingChanged}
  //     />
  //   );
  // }

  // if (showPrefillError) {
  //   return (
  //     <AssessmentError
  //       setShowPreStepForReOrder={setShowPreStepForReOrder}
  //       setShowPrefillError={setShowPrefillError}
  //     />
  //   );
  // }
  return (
    <div className="rounded-xl h-[100vh] md:h-[calc(100vh-8px)] overflow-auto no-scrollbar">
      {sections && sections.length > 0 && hasData ? (
        <>
          {/* ✅ Navbar always visible */}
          <HeaderAssessment
            token={token}
            user={user?.first_name as string}
            activeStep={activeStep}
            sections={sections}
            currentQuestionIndex={currentQuestionIndex + 1}
            showQuestions={showQuestions}
            isSecondLastQuestionInLastSection={
              isSecondLastQuestionInLastSection
            }
            isPreviewLastQuestion={isPreviewLastQuestion}
            headerBack={headerBack}
          />

          {isAssessmentOrderError ? (
            <AssessmentOrderError onTryAgain={handleTryAssessmentAgain} />
          ) : (
            <>
              {/* ✅ Conditional render blocks below navbar */}
              {bulkSubmit ? (
                <UpdateHealthInformationCheck
                  setShowPreStepForReOrder={setShowPreStepForReOrder}
                  setBulkSubmit={setBulkSubmit}
                  handleNothingChanged={handleNothingChanged}
                />
              ) : showPrefillError ? (
                <AssessmentError
                  setShowPreStepForReOrder={setShowPreStepForReOrder}
                  setShowPrefillError={setShowPrefillError}
                />
              ) : showPreStepForReOrder ? (
                <AssessmentReOrderCheck
                  setShowPreStepForReOrder={(value) => {
                    setShowPreStepForReOrder(value);
                    if (!value) {
                      setUserReOrderChoice("I need to update something");
                      setShowOnlyExpiredQuestions(false);
                      setNoExpiredQuestions(false);
                      setHasAppliedFiltering(false);
                      if (assessmentId && country_id) {
                        fetchData(assessmentId);
                      }
                    }
                  }}
                  condition={condition}
                  setBulkSubmit={setBulkSubmit}
                  handleNothingChanged={handleNothingChanged}
                />
              ) : (
                // ✅ Default assessment body
                <div className="flex flex-col items-center w-full font-text-font-family bg-primary-red-50">
                  {loading ? (
                    <div className="max-w-[600px] w-full mx-auto md:px-10 md:py-12 pt-10 pb-8 px-4 bg-primary-red-50 min-h-[calc(100vh-70px)]">
                      <SkeletonContentLoader />
                    </div>
                  ) : (
                    <div className="max-w-[600px] w-full mx-auto md:px-10 md:pt-16 pt-10 md:pb-12 pb-8 px-4 min-h-[calc(100vh-70px)]">
                      {questionLoading && !submitLoading && !noMoreQuestions ? (
                        <div className="md:mb-8 mb-6">
                          <SkeletonQuestionLoader />
                        </div>
                      ) : (
                        <div className="relative">
                          {showCanNotProceedAlert ? (
                            <AssessmentCannotProceed
                              onGoBack={() => setShowCanNotProceedAlert(false)}
                              submitLoading={submitLoading}
                              disableAssessmentNext={disableAssessmentNext}
                            />
                          ) : (
                            <>
                              {currentQuestion?.question_type !== "bmi" &&
                                currentQuestion?.question_type !==
                                  "gp_lookup" &&
                                currentQuestion?.question_type !==
                                  "speed_bump" &&
                                shouldDisplayWeightLossHeading() && (
                                  <>
                                    <h4
                                      className={`md:text-[28px] text-font-size-xl font-normal text-forge-dark-grey-900 md:leading-[35px] leading-[25px] relative ${getDescriptionCssClass()}`}
                                    >
                                      {showQuestions
                                        ? currentQuestion?.question_text
                                        : currentSection?.id === "1" &&
                                          currentSection?.name}
                                      {showQuestions &&
                                        currentQuestion?.is_required && (
                                          <span className="inline-block align-super text-error-600 text-font-size-lg font-medium">
                                            *
                                          </span>
                                        )}
                                    </h4>

                                    <p
                                      className={`text-forge-dark-grey-700 !text-font-size-base font-normal leading-[1.6] mt-[10px] text_editor_color ${
                                        showQuestions &&
                                        currentQuestion?.description
                                          ? "mb-8"
                                          : "mb-0"
                                      }`}
                                      dangerouslySetInnerHTML={{
                                        __html: getDescriptionContent(
                                          showQuestions,
                                          currentQuestion,
                                          currentSection?.id === "1"
                                            ? currentSection
                                            : undefined
                                        ),
                                      }}
                                      style={{
                                        display:
                                          (showQuestions &&
                                            currentQuestion?.description) ||
                                          (!showQuestions &&
                                            currentSection?.description)
                                            ? "block"
                                            : "none",
                                      }}
                                    />
                                    {(showQuestions
                                      ? questionAlertData
                                      : sectionAlertData) && (
                                      <SectionAlert
                                        alertData={getAlertData(
                                          showQuestions
                                            ? questionAlertData
                                            : sectionAlertData
                                        )}
                                        heading={getHeading(showQuestions)}
                                      />
                                    )}
                                  </>
                                )}

                              {showQuestions && (
                                <div
                                  className={`${
                                    currentQuestion?.question_type ==
                                    "file_upload"
                                      ? "max-w-[360px]"
                                      : ""
                                  }`}
                                >
                                  {currentQuestion && (
                                    <Question
                                      formID={assessmentId}
                                      questions={currentQuestion}
                                      questionIndex={
                                        currentQuestion?.id as string
                                      }
                                      questionId={currentQuestion?.id as string}
                                      selectedSection={selectedSection}
                                      setSelectedSection={setSelectedSection}
                                      sections={sections}
                                      setSections={setSections}
                                      sectionId={
                                        sections[currentSectionIndex]?.id
                                      }
                                      mode="PREVIEW"
                                      setPaused={setPaused}
                                      checkChildAnswerAndRemove={
                                        checkChildAnswerAndRemove
                                      }
                                    />
                                  )}
                                </div>
                              )}

                              {previewRequiredError && Boolean(user?.id) && (
                                <div className="flex items-center gap-2 mt-4 md:mb-8 mb-6">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                  >
                                    <path
                                      d="M10.0003 6.66699V10.0003M10.0003 13.3337H10.0087M18.3337 10.0003C18.3337 14.6027 14.6027 18.3337 10.0003 18.3337C5.39795 18.3337 1.66699 14.6027 1.66699 10.0003C1.66699 5.39795 5.39795 1.66699 10.0003 1.66699C14.6027 1.66699 18.3337 5.39795 18.3337 10.0003Z"
                                      stroke="#D92D20"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  <p className="text-font-size-base text-error-600 font-medium">
                                    Oops! This field is required!
                                  </p>
                                </div>
                              )}
                              {previewRequiredError && (
                                <div className="bg-error-600 w-[2px] absolute -left-6 top-0 h-full z-10"></div>
                              )}

                              {(currentQuestion?.question_type !==
                                INPUT_TYPES.WEIGHT_LOSS_PLAN ||
                                activeWeightLossStep !== 1) && (
                                <Button
                                  size="large"
                                  variant="primary"
                                  type="button"
                                  name="continue"
                                  className={`w-full !rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12 md:my-8 my-6 hover:bg-[#CC3217] focus:bg-primary-red-600 focus:shadow-shadow-primary-red ${
                                    activeStep === 0 ? "!mb-4" : "!mb-8"
                                  }`}
                                  onClick={
                                    disabledContinue
                                      ? handleManualGP
                                      : handleNextQuestion
                                  }
                                  disabled={
                                    shouldDisableContinue ||
                                    (!user?.id &&
                                      (submitLoading ||
                                        disableAssessmentNext ||
                                        isValidatePhoneNo === false))
                                  }
                                  isLoading={submitLoading}
                                >
                                  <div className="flex items-center space-x-2">
                                    <span>
                                      {getButtonText(
                                        submitLoading,
                                        activeStep,
                                        disabledContinue,
                                        noMoreQuestions
                                      )}
                                    </span>
                                  </div>
                                </Button>
                              )}
                              {currentSectionIndex === 0 && <FooterContent />}
                              {getQuestionFooterContent(
                                currentQuestion,
                                activeWeightLossStep
                              )}

                              {(showQuestions || currentSectionIndex > 0) && (
                                <Button
                                  variant="secondaryInfo"
                                  className="flex items-center gap-1 cursor-pointer hover:text-forge-grey-900 focus:text-forge-grey-600 md:mt-8 mt-6 border-0 bg-transparent !p-0"
                                  onClick={handlePreviousQuestion}
                                  type="button"
                                  iconLeft
                                  Icon={
                                    <AngleRight className="rotate-180 stroke-forge-grey-600 h-[18px] w-[18px]" />
                                  }
                                >
                                  <div className="underline text-forge-dark-grey-700 relative w-fit font-text-font-family font-normal whitespace-nowrap md:text-font-size-base hover:text-forge-dark-grey-900 focus:text-forge-dark-grey-700 duration-150 ease-out">
                                    Go back
                                  </div>
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <NoDataFound errorMessage={apiError} hasData={hasData} />
      )}
      {/* ✅ Modals stay global */}
      <EditModal
        isOpen={openSaveProgressModal}
        onClose={() => setOpenSaveProgressModal(false)}
        modalType="save_progress_assessment"
        assessmentId={assessmentId}
        sections={sections}
      />
      <EditModal
        isOpen={openResumeAssessment}
        onClose={() => setOpenResumeAssessment(false)}
        modalType="resume_assessment"
        assessmentId={assessmentId}
      />
    </div>
  );
};

export default AssessmentPreview;

const FooterContent = () => {
  return (
    <div className="flex flex-wrap items-center md:gap-2 gap-1 md:justify-start justify-center">
      <AtomicAUReviewData className="flex flex-wrap items-center md:gap-2 gap-1 md:justify-start justify-center" />
    </div>
  );
};

const getQuestionFooterContent = (
  currentQuestion: SectionQuestion | undefined,
  activeWeightLossStep: number
): JSX.Element | null => {
  if (!currentQuestion) return null;
  if (currentQuestion.question_type === INPUT_TYPES.GP_LOOKUP) {
    return (
      <p className="text-forge-dark-grey-500 text-font-size-sm-xs font-normal inline-block md:mb-8 mb-6">
        It's clinically recommended to keep your regular GP informed if you're
        prescribed treatment. We'll only contact your GP if a prescription is
        issued, and only with your consent (which you give by providing their
        details).
      </p>
    );
  }

  if (
    currentQuestion.question_type === INPUT_TYPES.WEIGHT_LOSS_PLAN &&
    activeWeightLossStep === 2
  ) {
    return (
      <>
        <p className="text-forge-dark-grey-900 text-font-size-sm-xs font-normal inline-block md:mb-8 mb-6">
          Wegovy (semaglutide) and Mounjaro (tirzepatide) are prescription
          medications used for weight management in adults with obesity (BMI
          ≥30) or those who are overweight (BMI ≥27) with weight-related health
          conditions. They should be used alongside a reduced-calorie diet and
          increased physical activity. A healthcare professional should always
          be consulted to assess suitability. These medications may cause side
          effects such as nausea, vomiting, constipation, diarrhoea, and
          headaches. If you experience any adverse effects, speak to your
          healthcare provider.
        </p>
        <div className="my-5">
          <Image
            src={FooterTrust}
            alt="Description of image"
            width={233}
            height={45}
            className="mx-auto block"
          />
        </div>
      </>
    );
  }

  return null;
};

const NoDataFound = ({
  errorMessage,
  hasData: _hasData,
}: {
  errorMessage?: string;
  hasData?: boolean;
}) => {
  const router = useRouter();

  // Show API error message if there's an error, otherwise show default message for empty data
  const displayMessage =
    errorMessage ||
    "Sorry, we couldn't find any data to display here. Please try again later or contact support if the issue persists.";
  const isRestricted = useUserStore((state) => state.isRestricted);
  if (isRestricted) {
    return <RestrictedAccess />;
  }
  return (
    <div className="flex flex-col items-center justify-center h-full py-10">
      <h2 className="text-forge-dark-grey-900 text-font-size-xl font-semibold mb-4">
        No Data Found
      </h2>
      <p className="text-forge-dark-grey-600 text-font-size-base text-center mb-6">
        {displayMessage}
      </p>
      <Button
        size="large"
        variant="primary"
        type="button"
        name="go-back"
        className="!rounded-full text-shadow-md font-medium text-font-size-base px-10 py-2 ease-out duration-150 md:h-14 h-12"
        bgColor="bg-primary-red-600"
        textColor="text-pure-white"
        hoverClass="hover:transition-opacity hover:bg-primary-red-700"
        focusClass="focus:bg-primary-red-600 focus:shadow-shadow-primary-red"
        onClick={() => router.push("/")}
      >
        Go Back to Home
      </Button>
    </div>
  );
};

const HeaderAssessment = ({
  token,
  user,
  activeStep,
  sections,
  currentQuestionIndex,
  showQuestions,
  isSecondLastQuestionInLastSection,
  isPreviewLastQuestion,
  headerBack,
}: {
  token: string | null;
  user: string | null;
  activeStep: number;
  sections: Sections[];
  currentQuestionIndex: number;
  showQuestions: boolean;
  isSecondLastQuestionInLastSection: boolean;
  isPreviewLastQuestion: boolean;
  headerBack: (type: string) => void;
}): JSX.Element => {
  return (
    <div className="self-baseline md:py-5 py-3 px-4 md:px-10 flex flex-col md:flex-row items-center border-b border-b-[rgba(0,0,0,0.08)]">
      {/* Top row - Logo, Stepper, and Login */}
      <div className="flex items-center justify-between w-full">
        {/* Logo */}
        <div className="flex-shrink-0 flex-1 flex">
          <button onClick={() => headerBack("logo")}>
            <Logo className="md:w-[130px] w-fit cursor-pointer" />
          </button>
        </div>

        {/* Stepper (visible on larger screens) */}
        <div className="hidden md:flex justify-center !max-w-[520px] w-full mx-auto flex-1">
          <HeaderStepper
            activeStep={activeStep}
            steps={progressBarItems}
            sections={sections}
            currentQuestionIndex={currentQuestionIndex}
            showQuestion={showQuestions}
            isSecondLastQuestionInLastSection={
              isSecondLastQuestionInLastSection
            }
            isPreviewLastQuestion={isPreviewLastQuestion}
          />
        </div>

        {/* Help and Login */}
        <div className="flex items-center gap-3 flex-shrink-0 flex-1 justify-end">
          {/* Help icon */}
          <div
            className="inline-flex items-center cursor-pointer bg-forge-dark-grey-50 py-1 px-3 gap-1 duration-150 ease-out hover:bg-forge-dark-grey-100 focus:bg-forge-dark-grey-50 rounded-full"
            aria-label="Help"
          >
            <Help aria-hidden="true" />
            <span className="text-forge-dark-grey-600 items-center text-font-size-sm font-medium block leading-none">
              Help
            </span>
          </div>
          {/* Log in or user icon */}
          <div
            className="inline-flex items-center cursor-pointer bg-forge-grey-50 md:py-1 py-2 px-4 gap-[6px] rounded-full"
            aria-label="Log in"
          >
            {token && user ? (
              <button
                onClick={() => headerBack("account")}
                className="flex items-center space-x-2"
              >
                <Account className="w-[16.4px] h-[19px]" aria-hidden="true" />
                <div className="hidden md:flex items-center text-forge-dark-grey-900 font-normal md:text-font-size-base gap-3">
                  {user ?? ""}
                </div>
              </button>
            ) : (
              <button
                onClick={() => headerBack("login")}
                className="flex items-center space-x-2"
              >
                <div className="flex items-center space-x-2">
                  <Account className="w-[16.4px] h-[19px]" aria-hidden="true" />
                  <span className="text-forge-dark-grey-900 text-font-size-base font-normal hidden md:block">
                    Log in
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stepper (visible only on smaller screens) */}
      <div className="block md:hidden mt-4 w-full">
        <HeaderStepper
          activeStep={activeStep}
          steps={progressBarItems}
          sections={sections}
          currentQuestionIndex={currentQuestionIndex + 1}
          showQuestion={showQuestions}
          isSecondLastQuestionInLastSection={isSecondLastQuestionInLastSection}
          isPreviewLastQuestion={isPreviewLastQuestion}
        />
      </div>
    </div>
  );
};
