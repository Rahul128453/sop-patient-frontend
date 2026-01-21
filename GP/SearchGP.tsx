"use client";
import React, { useEffect, useCallback } from "react";
import toast from "react-hot-toast";

import GPSearch from "../shared/GPSearch";
import Toast from "../shared/Toast";

import ManualGP from "./ManualGP";
import { Clinic as GP } from "./type";

import {
  getGP,
  getGPById,
  // removeGPDetails,
  deleteGPFromLibrary,
} from "@/services/assessments/assessmentService";
import { Selected } from "@/icons/selected";
import { useAssessmentStore, useCountriesStore } from "@/store/useStore";
import { Add } from "@/icons";
import { GPData } from "@/types/type";
import { GPLookupData } from "@/types";
import { ArrowRight } from "@/icons";
import { formatPhoneNumberReadonly, handleGetCookie } from "@/utils/helper";
import { Expire } from "@/icons/expire";
import { CommonGPAnswer } from "@/store/slices/assessmentQuestionSlice";

interface Props {
  questionId: string;
  question_text?: string;
  description?: string;
  show_description?: boolean;
  setRemoveGpLocally?: React.Dispatch<React.SetStateAction<boolean>>;
  gpData?: GPData;
}

interface GPOptions {
  id: string;
  label: string;
  value: string;
}

/**
 * React component for searching, selecting, and manually adding General Practitioner (GP) details within an assessment.
 *
 * Renders a search interface with infinite scroll for GP lookup, allows manual GP entry if not found, and displays selected GP details. Integrates with assessment state and backend services to fetch, store, and remove GP information, and manages UI feedback for loading and submission states.
 *
 * @param props - Component props including question ID, optional question text, description, and a flag to show the description.
 *
 * @returns The rendered GP search and selection UI.
 */
function SearchGP(props: Props) {
  const {
    answers,
    setBulkAnswers,
    setAnswers,
    setDisableAssessmentNext,
    isManualGP,
    setIsManualGP,
    // userGpActivityId,
    setUserGpLookupActivityId,
    manuallyAddedGP,
    setManuallyAddedGP,
    setIsEditGP,
    isEditGP,
    validationErrors,
    prefillSuppressedQuestions,
    setPrefillSuppressedQuestions,
    resetValidationError,
    // setRemoveGpLocally,
  } = useAssessmentStore();

  const { question_text, description, show_description, gpData } = props;
  const [isPopup, setIsPopup] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const [options, setOptions] = React.useState<GPOptions[]>([]);
  const [GPList, setGPList] = React.useState<GP[]>([]);
  const [selectedGP, setSelectedGP] = React.useState<GP | null>(null);
  const [page, setPage] = React.useState(1);
  const [hasMore, setHasMore] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasNextPage, setHasNextPage] = React.useState(false);
  const [token, setToken] = React.useState("");
  const [isLoadingToast, setIsLoadingToast] = React.useState(false);

  const observer = React.useRef<IntersectionObserver | null>(null);
  const fetchTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const setRemoveGpLocally = props.setRemoveGpLocally;
  const questionId = props.questionId;
  const { myCountry } = useCountriesStore();
  const fetchGP = useCallback(
    async (pageNum: number, search: string) => {
      if (!search || isLoading || !hasMore) return;
      setIsLoading(true);
      try {
        // Assuming getGP accepts page and search parameters
        const response = await getGP(
          search.toLowerCase(),
          myCountry.id,
          pageNum
        );
        if (response && response.data) {
          const newGPs = response.data;
          const newOptions: GPOptions[] = newGPs.map((item: GPData) => ({
            id: item.id,
            label: item.clinic_name,
            value: item.clinic_name,
            address: `${item?.address_line_1}${item?.address_line_2 ? `, ${item?.address_line_2}` : ""}${item?.address_line_3 ? `, ${item?.address_line_3}` : ""}, ${item?.city}, ${item?.state}, ${item?.country?.name}`,
          }));
          setGPList((prev) => (pageNum === 1 ? newGPs : [...prev, ...newGPs]));
          setOptions((prev) =>
            pageNum === 1 ? newOptions : [...prev, ...newOptions]
          );
          setHasNextPage(response?.meta?.next_page);
          setHasMore(response.data.length > 0);
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error fetching GPs:", error);
        setHasMore(false);
      } finally {
        setIsLoading(false);
      }
    },
    [myCountry.id]
  );

  const getCookiesData = async () => {
    const tokenData = await handleGetCookie("token");
    setToken(tokenData?.value);
  };

  useEffect(() => {
    getCookiesData();
  }, []);

  // If gpData is available from user store, prefer it to pre-populate selected GP
  // but DO NOT override if an answer already exists (user changed selection) or a GP is already selected
  useEffect(() => {
    if (!gpData) return;
    if (validationErrors?.[questionId]) return;
    if (prefillSuppressedQuestions?.includes(questionId)) return;
    const existingAnswer = answers[questionId] as CommonGPAnswer | undefined;
    if (existingAnswer?.gp_id || selectedGP) return;

    setSelectedGP(gpData as unknown as GP);
    setManuallyAddedGP(false);
    const gpId = (gpData as { id?: string })?.id;
    if (gpId) {
      setAnswers(questionId, {
        gp_id: gpId,
        is_manually_added: false,
      });
    }
  }, [
    gpData,
    questionId,
    validationErrors,
    prefillSuppressedQuestions,
    answers,
    selectedGP,
  ]);

  // useEffect(() => {
  //   if (fetchTimeout.current) {
  //     clearTimeout(fetchTimeout.current);
  //   }
  //   const trimmedSearchValue = searchValue.trim();
  //   if (trimmedSearchValue.length >= 2) {
  //     fetchTimeout.current = setTimeout(() => {
  //       setPage(1);
  //       setOptions([]);
  //       setGPList([]);
  //       setHasMore(true);
  //       fetchGP(1, trimmedSearchValue);
  //     }, 500);
  //   } else if (!selectedGP) {
  //     setOptions([]);
  //     setGPList([]);
  //     setHasMore(true);
  //     setIsPopup(false);
  //   }

  //   return () => {
  //     if (fetchTimeout.current) clearTimeout(fetchTimeout.current);
  //   };
  // }, [searchValue, fetchGP]);

  useEffect(() => {
    if (fetchTimeout.current) {
      clearTimeout(fetchTimeout.current);
    }
    const trimmedSearchValue = searchValue.trim();
    // Always reset page when search changes
    setPage(1);
    if (!searchValue) {
      setIsPopup(false);
    } else {
      setIsPopup(true);
    }
    fetchTimeout.current = setTimeout(() => {
      setOptions([]);
      setGPList([]);
      setHasMore(true);
      fetchGP(1, trimmedSearchValue);
    }, 500);

    return () => {
      if (fetchTimeout.current) clearTimeout(fetchTimeout.current);
    };
  }, [searchValue, fetchGP]);
  const loadMore = useCallback(() => {
    if (!isLoading && hasMore && hasNextPage) {
      fetchGP(page + 1, searchValue);
      setPage((prev) => {
        const nextPage = prev + 1;
        return nextPage;
      });
    }
  }, [isLoading, hasMore, searchValue, page]);

  // Infinite scroll observer
  const lastOptionCallback = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading || !node) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !isLoading) {
            loadMore();
          }
        },
        {
          root: null,
          rootMargin: "0px 0px 100px 0px",
          threshold: 0.1,
        }
      );

      observer.current.observe(node);
    },
    [isLoading, hasMore, loadMore]
  );

  // useEffect(() => {
  //   fetchGP(1, searchValue);
  // }, [searchValue]);

  useEffect(() => {
    return () => {
      if (observer.current) observer.current.disconnect();
      if (fetchTimeout.current) clearTimeout(fetchTimeout.current);
    };
  }, []);

  useEffect(() => {
    const fetchGPById = async () => {
      try {
        const answer = answers[props.questionId] as CommonGPAnswer;

        const response = await getGPById(answer?.gp_id ?? "");
        if (response && response.data) {
          return response.data;
        }
        return null;
      } catch (error) {
        console.error("Error fetching GP:", error);
        return null;
      }
    };
    const checkGpInStore = answers[props.questionId];
    const answer = answers[props.questionId] as CommonGPAnswer;

    if (
      checkGpInStore &&
      typeof checkGpInStore === "object" &&
      "is_manually_added" in checkGpInStore &&
      !isEditGP
    ) {
      const fetchAndSetGP = async () => {
        if (checkGpInStore.is_manually_added) {
          const gp = await fetchGPById();

          setSelectedGP(gp);
          setManuallyAddedGP(true);
        } else {
          const gp = await fetchGPById();

          setSelectedGP(gp ?? null);
          setManuallyAddedGP(false);
        }
      };

      if (answer?.gp_id) {
        fetchAndSetGP();
      }
    }
  }, [questionId, answers, GPList]);

  useEffect(() => {
    const shouldEnable = selectedGP && !isLoadingToast;
    setDisableAssessmentNext(!shouldEnable);
  }, [selectedGP, isLoadingToast]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setIsPopup(!!value && value.length >= 2);
    setSearchValue(value);
  };

  const submitGP = async (data: GPLookupData) => {
    try {
      setIsLoadingToast(true);
      setUserGpLookupActivityId(data?.gp_lookup_id ?? "");
      if (data) {
        toast.success("GP added successfully");
        // Clear any validation errors once GP is successfully added
        resetValidationError();
      }
      setIsLoadingToast(false);
    } catch (error) {
      toast.error(
        (error as Error).message ||
          "Error submitting assessment. Please try again."
      );
    }
  };

  const handleSelectGP = async (value: string) => {
    const found = GPList.find((item) => item.clinic_name === value);

    if (found) {
      const payload = {
        gp_id: found.id,
        is_manually_added: false,
      };
      const GPdata = {
        // user_id: user?.id ?? "",
        gp_lookup_id: found.id,
        // created_by: "admin",
      };
      setManuallyAddedGP(false);
      setAnswers(questionId, payload);
      setSearchValue("");
      setIsPopup(false);
      if (token) {
        // setIsLoadingToast(true);
        await submitGP(GPdata);
        // setIsLoadingToast(false);
      }
      setSelectedGP(found);
    }
  };

  const handleBackToSearch = async () => {
    const updatedAnswers = { ...answers };
    const currentGP = updatedAnswers[questionId] as CommonGPAnswer;
    delete updatedAnswers[questionId];
    setBulkAnswers(updatedAnswers);
    setSelectedGP(null);
    setSearchValue("");
    if (!prefillSuppressedQuestions?.includes(questionId)) {
      setPrefillSuppressedQuestions([
        ...(prefillSuppressedQuestions || []),
        questionId,
      ]);
    }
    // removeGPDetails()
    if (manuallyAddedGP) {
      await deleteGPFromLibrary(currentGP?.gp_id ?? "");
      // await removeGPDetails(
      //   token,
      //   userGpActivityId,
      //   manuallyAddedGP ? true : false
      // );
    } else {
      setRemoveGpLocally?.(true);
    }
  };

  return (
    <div>
      <div className="md:text-[28px] text-font-size-2xl font-normal text-forge-dark-grey-900 mb-3 leading-none">
        {isManualGP ? "Add your GP details" : question_text}
      </div>
      {show_description && description && (
        <p
          className="font-normal md:text-font-size-base text-font-size-sm text-forge-dark-grey-700 md:mb-8 mb-6"
          dangerouslySetInnerHTML={{ __html: description }}
        ></p>
      )}
      {!selectedGP && !isManualGP && (
        <GPSearch
          placeholder="Search for your GP"
          onChange={onChange}
          inputClassName="placeholder:font-normal placeholder:text-forge-grey-500 placeholder:text-font-size-base"
          isPopup={isPopup}
          options={options}
          onSelect={handleSelectGP}
          lastOptionRef={lastOptionCallback}
          isLoading={isLoading}
        />
      )}
      {isLoadingToast && (
        <div className="animate-pulse space-y-4">
          <div className="h-[160px] bg-gray-200 rounded"></div>
        </div>
      )}
      {selectedGP && !isLoadingToast && (
        <div>
          {!isManualGP && (
            <Toast
              icon={
                selectedGP?.status === "Inactive" ? (
                  <Expire className="text-warning-600 !w-6 !h-6" />
                ) : (
                  <Selected />
                )
              }
              iconClass={`mr-4 ${selectedGP?.status === "Inactive" ? "bg-transparent warning-600" : "bg-success-600"} !w-6 !h-6`}
              title={selectedGP.clinic_name}
              titleClass={"text-forge-dark-grey-900"}
              // desc={
              //   selectedGP.address_line_1 +
              //   (selectedGP.address_line_2
              //     ? `, ${selectedGP.address_line_2}`
              //     : "") +
              //   (selectedGP.address_line_3
              //     ? `, ${selectedGP.address_line_3}`
              //     : "")
              // }
              desc={`${selectedGP.address_line_1}${selectedGP.address_line_2 ? `, ${selectedGP.address_line_2}` : ""}${selectedGP.address_line_3 ? `, ${selectedGP.address_line_3}` : ""}`}
              descClass={"text-forge-dark-grey-500"}
              toastClass={`p-5 ${selectedGP?.status === "Inactive" ? "bg-warning-50" : "bg-[#ECFDF3]"} border-0`}
              buttonState={false}
              discussBtnState={false}
              toastWidth={"w-full"}
              thirdLine={`${selectedGP.city}, ${selectedGP.state}, ${selectedGP.country_name}`}
              forthLine={selectedGP.email || ""}
              fifthLine={formatPhoneNumberReadonly(selectedGP?.phone_no) || ""}
              handleBackToSearch={handleBackToSearch}
              toastContentStyle="!my-0"
              toastInternalClass=" md-!flex-row !flex-row mr-0 !items-start"
              isAssessment={true}
              active={selectedGP?.status === "Active"}
              handleBackToEdit={() => {
                setIsManualGP(true);
                setIsEditGP(true);
              }}
            />
          )}
        </div>
      )}

      {isManualGP && (
        <ManualGP
          questionId={questionId}
          selectedGP={selectedGP as CommonGPAnswer}
          isAssessment={true}
        />
      )}

      {!isManualGP && !selectedGP && !isLoadingToast && (
        <div className="md:mt-8 mt-6">
          <p className="flex flex-col text-font-size-base font-normal text-forge-dark-grey-700">
            Can't find your GP?{" "}
          </p>
          <div className="flex items-center cursor-pointer mt-[3px]">
            <Add className="stroke-primary-red-600 w-[14px] h-[14px] mr-[3px]" />
            <span
              className="text-primary-red-600 text-font-size-sm-xs font-normal"
              onClick={() => setIsManualGP(true)}
            >
              Add manually
            </span>
          </div>
        </div>
      )}
      {isManualGP && !selectedGP && (
        <div
          className="flex items-center cursor-pointer mt-6 md:mt-8 gap-1"
          onClick={() => setIsManualGP(false)}
        >
          <ArrowRight className="stroke-primary-red-600 rotate-180 w-[14px] h-[14px]" />
          <span className="text-font-size-sm-xs !font-normal text-primary-red-600 underline">
            Back to GP search
          </span>
        </div>
      )}
    </div>
  );
}

export default SearchGP;
