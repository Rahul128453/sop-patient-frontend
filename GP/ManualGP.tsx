"use client";
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { parsePhoneNumberWithError, CountryCode } from "libphonenumber-js";
import { getNumberType } from "libphonenumber-js";

import TextBox from "../shared/TextBox";
import FormInputGroup from "../shared/FormInputGroup";
import SelectInput from "../shared/SelectInput";
import CountryPhoneField from "../shared/MobileNumberInput/CountryPhoneField";

import useCountriesFetch from "@/hooks/useFetchCountry";
import { useAssessmentStore, useCountriesStore } from "@/store/useStore";
import { CommonGPAnswer } from "@/store/slices/assessmentQuestionSlice";
import { getStateList } from "@/services/miscellaneous/miscellaneousService";
import { withMemoKeys } from "@/utils/withMemo";
import { formatPhoneNumber } from "@/utils/phoneValidation";

interface Props {
  questionId: string;
  selectedGP: CommonGPAnswer;
  isAssessment: boolean;
}

interface FormData {
  clinic_name: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  country_id: string;
  country_name: string;
  postcode: string;
  email: string;
  phone_no: string;
  state_id?: string;
  state_name?: string;
}

const dialCodes: Record<string, string> = {
  au: "61",
  gb: "44",
  de: "49",
  dk: "45",
  in: "91",
  us: "1",
};

const mobilePrefixes: Record<string, string> = {
  au: "4",
  gb: "7",
};

const initialFormData: CommonGPAnswer = {
  is_manually_added: true,
  clinic_name: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  country_id: "",
  country_name: "",
  postcode: "",
  email: "",
  phone_no: "",
  state_id: "",
  state_name: "",
};

interface State {
  id: string;
  name: string;
  code: string;
}

interface CustomFormData extends FormData {
  is_manually_added: boolean;
}

/**
 * Renders a form for manually entering General Practitioner (GP) practice details, including validation and state management.
 *
 * The form collects required information such as clinic name, address, suburb, state, postcode, country (preset and disabled), email, and phone number. It manages form state, validates input, and interacts with external data sources for country and state lists. The component updates the assessment store with the entered data and controls the ability to proceed based on form validity.
 *
 * @param props.questionId - The unique identifier for the current question, used to manage form state in the assessment store.
 */
function ManualGP(props: Props) {
  const {
    answers,
    setAnswers,
    setBulkAnswers,
    setDisableAssessmentNext,
    setIsManualGP,
    isValidatePhoneNo,
    setIsValidatePhoneNo,
  } = useAssessmentStore();
  const { myCountry } = useCountriesStore();

  const { questionId, selectedGP, isAssessment } = props;

  const [isOpenDropDown, setIsOpenDropDown] = useState(false);
  const [isOpenStateDropDown, setIsOpenStateDropDown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const { countryList, fetchCountries } = useCountriesFetch();
  const countryDropdownRef = useRef<HTMLDivElement | null>(null);
  const stateDropdownRef = useRef<HTMLDivElement | null>(null);
  const [stateList, setStateList] = useState<State[]>([]);

  const [validationError, setValidationError] = useState<{
    email: boolean | null;
    postcode: boolean | null;
    suburb: boolean | null;
    name: boolean | null;
    addressLine1: boolean | null;
  }>({
    email: null,
    postcode: null,
    suburb: null,
    name: null,
    addressLine1: null,
  });
  const editedForm: FormData = useMemo(() => {
    return {
      clinic_name: selectedGP?.clinic_name || "",
      address_line_1: selectedGP?.address_line_1 || "",
      address_line_2: selectedGP?.address_line_2 || "",
      city: selectedGP?.city || "",
      country_id: selectedGP?.country_id || "",
      country_name: selectedGP?.country_name || "",
      postcode: selectedGP?.postcode || "",
      email: selectedGP?.email || "",
      phone_no: selectedGP?.phone_no || "",
      state_id: selectedGP?.state_id || "",
      state_name: selectedGP?.state || "",
    };
  }, [selectedGP]);

  useEffect(() => {
    const initialize = async () => {
      if (countryList.length === 0) {
        await fetchCountries({ page: 1, limit: 50, sort: "name" });
      }
      const statesResponse = await getStateList();

      // Get initial phone value with country code and prefix
      const getInitialPhone = () => {
        // If editing and has phone, use existing phone
        if (isAssessment && selectedGP?.phone_no) {
          return selectedGP.phone_no;
        }
        // For new entry, show country code + prefix
        const countryCode = myCountry?.iso_code?.toLowerCase() || "au";
        const dialCode = dialCodes[countryCode] || "61";
        const prefix = mobilePrefixes[countryCode] || "";
        return `${dialCode}${prefix}`;
      };

      if (isAssessment) {
        setAnswers(questionId, {
          ...(answers[questionId] as CommonGPAnswer),
          ...editedForm,
          state_id:
            statesResponse?.data?.find(
              (state: State) => state.name === selectedGP?.state
            )?.id || "",
          country_id: myCountry?.id || "",
          country_name: myCountry?.name || "",
          phone_no: editedForm.phone_no || getInitialPhone(),
        });
      } else {
        setAnswers(questionId, {
          ...(answers[questionId] as CommonGPAnswer),
          country_id: myCountry?.id || "",
          country_name: myCountry?.name || "",
          phone_no: getInitialPhone(),
        });
      }
      setStateList(statesResponse?.data || []);
      setIsManualGP(true);
      // if (id) {
      //   fetchAddressById(id, statesResponse?.data || []);
      // }
    };
    initialize();

    const updatedAnswersObj = { ...answers };
    delete updatedAnswersObj[questionId];

    // Get initial phone format
    const countryCode = myCountry?.iso_code?.toLowerCase() || "au";
    const dialCode = dialCodes[countryCode] || "61";
    const prefix = mobilePrefixes[countryCode] || "";
    const initialPhone = `${dialCode}${prefix}`;

    updatedAnswersObj[questionId] = {
      ...initialFormData,
      phone_no: initialPhone,
    };
    setBulkAnswers(updatedAnswersObj);
  }, []);

  const validateForm = (formData: FormData): boolean => {
    return Object.entries(formData).every(([key, value]) => {
      // Skip validation for address_line_2
      if (key === "address_line_2") {
        return true;
      }

      // Handle email validation separately - allow empty, only validate format if text exists
      if (key === "email") {
        if (typeof value === "string") {
          const emailRegex = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*/;
          const trimmedValue = value.trim();

          // If email is empty, no error should be shown and validation passes
          if (trimmedValue === "") {
            setValidationError({
              ...validationError,
              email: true,
            });
            return true;
          }

          // If email has text, validate with regex
          const isValid = emailRegex.test(trimmedValue);
          setValidationError({
            ...validationError,
            email: isValid ? true : false,
          });
          return isValid;
        }
        // If email is not a string, allow it (shouldn't happen, but be safe)
        return true;
      }

      // Ensure the value is a string and trim whitespace before checking for emptiness
      if (typeof value === "string") {
        return value.trim() !== "";
      }
      // If the value is not a string (e.g., for country_id), ensure it's valid (not null/undefined)
      return value !== null && value !== undefined;
    });
  };

  const handleInputChange = useCallback(
    (field: keyof FormData) =>
      (
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement> | string
      ) => {
        if (
          field === "city" &&
          typeof event !== "string" &&
          event.target.value.match(/[0-9]/)
        ) {
          return;
        }
        const updatedAnswersObj = { ...answers };
        if (
          typeof updatedAnswersObj[questionId] === "object" &&
          updatedAnswersObj[questionId] !== null
        ) {
          updatedAnswersObj[questionId] = {
            ...updatedAnswersObj[questionId],
            [field]: typeof event === "string" ? event : event.target.value,
          };
        } else {
          updatedAnswersObj[questionId] = {
            [field]: typeof event === "string" ? event : event.target.value,
          };
        }
        setBulkAnswers(updatedAnswersObj);

        // Get raw phone number value
        const rawPhoneNo =
          (updatedAnswersObj[questionId] as CommonGPAnswer).phone_no ?? "";

        // Format phone number to ensure it has proper format
        const formattedPhoneNo = rawPhoneNo
          ? formatPhoneNumber(rawPhoneNo, myCountry?.iso_code)
          : "";

        const updatedFormData: CustomFormData = {
          ...updatedAnswersObj[questionId],
          clinic_name:
            (updatedAnswersObj[questionId] as CommonGPAnswer).clinic_name ?? "",
          address_line_1:
            (updatedAnswersObj[questionId] as CommonGPAnswer).address_line_1 ??
            "",
          address_line_2:
            (updatedAnswersObj[questionId] as CommonGPAnswer).address_line_2 ??
            "",
          city: (updatedAnswersObj[questionId] as CommonGPAnswer).city ?? "",
          postcode:
            (updatedAnswersObj[questionId] as CommonGPAnswer).postcode ?? "",
          country_name: myCountry?.name ?? "Australia",
          country_id: myCountry?.id ?? "",
          email: (updatedAnswersObj[questionId] as CommonGPAnswer).email ?? "",
          phone_no: formattedPhoneNo,
          state_id:
            (updatedAnswersObj[questionId] as CommonGPAnswer).state_id ?? "",
          state_name:
            (updatedAnswersObj[questionId] as CommonGPAnswer).state_name ?? "",
          is_manually_added: true,
        };

        // Validate phone number if phone field was changed
        // Use local variable to avoid stale state issues
        let nextIsValidatePhoneNo = isValidatePhoneNo;

        if (field === "phone_no" && formattedPhoneNo) {
          try {
            const phoneWithoutPlus = formattedPhoneNo.startsWith("+")
              ? formattedPhoneNo.slice(1)
              : formattedPhoneNo;

            const parsedNumber = parsePhoneNumberWithError(
              phoneWithoutPlus,
              myCountry?.iso_code?.toUpperCase() as CountryCode
            );

            if (!parsedNumber?.isValid()) {
              nextIsValidatePhoneNo = false;
            } else {
              const country = parsedNumber.country;
              if (["AU", "GB"].includes(country || "")) {
                const type = getNumberType(
                  parsedNumber.number,
                  parsedNumber.country as CountryCode
                );
                nextIsValidatePhoneNo =
                  type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE";
              } else {
                nextIsValidatePhoneNo = true;
              }
            }
          } catch {
            nextIsValidatePhoneNo = false;
          }

          // Only update state if it changed
          if (nextIsValidatePhoneNo !== isValidatePhoneNo) {
            setIsValidatePhoneNo(nextIsValidatePhoneNo);
          }
        }

        // Use computed validity instead of stale state
        if (validateForm(updatedFormData) && nextIsValidatePhoneNo) {
          setDisableAssessmentNext(false);
        } else {
          setDisableAssessmentNext(true);
        }
      },
    [
      answers,
      questionId,
      setBulkAnswers,
      myCountry?.name,
      myCountry?.id,
      myCountry?.iso_code,
      isValidatePhoneNo,
      setIsValidatePhoneNo,
      setDisableAssessmentNext,
    ]
  );

  const handleCountryChange = useCallback(
    async (value: string) => {
      const selectedCountry = countryList.find(
        (country) => country.value === value
      );

      setAnswers(questionId, {
        ...(answers[questionId] as CommonGPAnswer),
        country_id: selectedCountry?.value || "",
        country_name: selectedCountry?.icon || "",
      });
      setIsOpenDropDown(false);
      const updatedFormData = {
        ...(answers[questionId] as FormData),
        country_id: selectedCountry?.value || "",
        country_name: selectedCountry?.icon || "",
        state_id: "",
        state_name: "",
      };
      const statesResponse = await getStateList();
      setStateList(statesResponse?.data || []);
      if (validateForm(updatedFormData)) {
        setTimeout(() => {
          setDisableAssessmentNext(false);
        }, 1000);
      } else {
        setDisableAssessmentNext(true);
      }
    },
    [countryList, questionId, answers, setAnswers, setDisableAssessmentNext]
  );

  const fetchNextPage = useCallback(async () => {
    if (isFetchingNextPage) return;
    setIsFetchingNextPage(true);

    await fetchCountries({ page: currentPage + 1, limit: 10, sort: "name" });
    setCurrentPage((prevPage) => prevPage + 1);
    setIsFetchingNextPage(false);
  }, [isFetchingNextPage, fetchCountries, currentPage]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (
        scrollHeight - scrollTop <= clientHeight + 50 &&
        !isFetchingNextPage
      ) {
        fetchNextPage();
      }
    },
    [isFetchingNextPage, fetchNextPage]
  );
  const formData = (answers[questionId] as FormData) || initialFormData;
  const stateOptions = useMemo(
    () =>
      (stateList as State[]).map((state) => ({
        label: state.name,
        value: state.id,
      })),
    [stateList]
  );

  return (
    <div>
      <FormInputGroup
        label={
          <>
            GP practice name <span className="text-primary-red-600">*</span>
          </>
        }
        labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
        wrapperClassName="!mb-4"
      >
        <TextBox
          type="text"
          placeholder="GP practice name"
          value={formData.clinic_name}
          onChange={handleInputChange("clinic_name")}
          className="md:!h-14 !h-12"
        />
      </FormInputGroup>
      <FormInputGroup
        label={
          <>
            Address line 1 <span className="text-primary-red-600">*</span>
          </>
        }
        labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
        wrapperClassName="!mb-4"
      >
        <TextBox
          type="text"
          placeholder="Address line 1"
          value={formData.address_line_1}
          onChange={handleInputChange("address_line_1")}
          className="md:!h-14 !h-12"
        />
      </FormInputGroup>
      <FormInputGroup
        label="Address line 2"
        labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
        wrapperClassName="!mb-4"
      >
        <TextBox
          type="text"
          placeholder="Optional"
          value={formData.address_line_2}
          onChange={handleInputChange("address_line_2")}
          className="md:!h-14 !h-12"
        />
      </FormInputGroup>
      <div className="flex gap-3">
        <div className="w-full">
          <FormInputGroup
            label={
              <>
                Suburb <span className="text-primary-red-600">*</span>
              </>
            }
            labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
            wrapperClassName="!mb-4"
          >
            <TextBox
              type="text"
              placeholder="Suburb"
              value={formData.city}
              onChange={handleInputChange("city")}
              className="md:!h-14 !h-12 w-full"
            />
          </FormInputGroup>
        </div>
        <div className="w-[112px]">
          <FormInputGroup
            label={
              <>
                State <span className="text-primary-red-600">*</span>
              </>
            }
            labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
            wrapperClassName="!mb-4"
          >
            <div
              ref={stateDropdownRef}
              onScroll={handleScroll}
              className="relative"
            >
              <SelectInput
                isOpen={isOpenStateDropDown}
                setIsOpen={setIsOpenStateDropDown}
                placeholder={"State"}
                isSearchBoxEnabled={false}
                value={formData.state_id || ""}
                options={stateOptions}
                onChange={(value) => {
                  const selectedState = stateList.find(
                    (state) => state.id === value
                  );
                  setAnswers(questionId, {
                    ...(answers[questionId] as CommonGPAnswer),
                    state_id: selectedState?.id || "",
                    state_name: selectedState?.name || "",
                  });
                }}
                buttonClass={
                  "md:!h-14 !h-12 hover:!border-forge-dark-grey-300 focus:!border-primary-red-600"
                }
                dropDownMenuClassName={"!right-0 !min-w-[250px]"}
              />
            </div>
          </FormInputGroup>
        </div>
      </div>
      <div className="flex gap-3">
        <div className="w-[112px]">
          <FormInputGroup
            label={
              <>
                Postcode <span className="text-primary-red-600">*</span>
              </>
            }
            labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
            wrapperClassName="!mb-4"
          >
            <TextBox
              inputClass="md:!h-14 !h-12 w-full bg-pure-white border border-forge-dark-grey-300 rounded-lg p-3 outline-none focus:border-primary-red-600 focus:shadow-shadow-primary-red"
              mode={"PREVIEW"}
              type="text"
              value={formData.postcode}
              maxLength={4}
              placeholder="00000000"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                // const value = e.target.value;
                // const regex = /^\d*\.?\d*$/;
                // if (regex.test(value)) {
                handleInputChange("postcode")(e);
                // }
              }}
            />
          </FormInputGroup>
        </div>
        <div className="w-full">
          <FormInputGroup
            label={
              <>
                Country <span className="text-primary-red-600">*</span>
              </>
            }
            labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
            wrapperClassName="!mb-4"
          >
            <div
              ref={countryDropdownRef}
              onScroll={handleScroll}
              className="relative"
            >
              <SelectInput
                isOpen={isOpenDropDown}
                setIsOpen={setIsOpenDropDown}
                placeholder="Choose Country"
                isSearchBoxEnabled={false}
                value={myCountry.name ?? "Australia"}
                disabled={true}
                options={countryList.map(() => ({
                  label: myCountry.name ?? "Australia",
                  value: myCountry.name ?? "Australia",
                }))}
                onChange={handleCountryChange}
                // onChange={(value) => {
                //   // handleCountryChange(value);
                //   // field.onChange(value);
                //   // trigger("country_id");
                // }}
                buttonClass="md:!h-14 !h-12 hover:!border-forge-grey-300 focus:!border-primary-red-600"
                dropDownMenuClassName="absolute top-full left-0 w-full bg-white border border-gray-300 shadow-lg z-50 max-h-48 overflow-y-auto"
              />
              {/* <SelectInput
                isOpen={isOpenDropDown}
                setIsOpen={setIsOpenDropDown}
                placeholder={"Country"}
                isSearchBoxEnabled={false}
                value={formData.country_id}
                options={countryList}
                onChange={handleCountryChange}
                buttonClass={
                  "md:!h-14 !h-12 hover:!border-forge-dark-grey-300 focus:!border-primary-red-600"
                }
                noBorder={true}
              /> */}
            </div>
          </FormInputGroup>
        </div>
      </div>

      <FormInputGroup
        label={<>Email</>}
        labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
        wrapperClassName="!mb-4"
      >
        <TextBox
          type="email"
          placeholder=""
          value={formData.email}
          onChange={handleInputChange("email")}
          className="md:!h-14 !h-12"
          required={false}
        />
        {validationError.email === false && (
          <p className="text-font-size-sm text-error-600 mt-2">
            Please enter a valid email address
          </p>
        )}
      </FormInputGroup>
      <FormInputGroup
        label={
          <>
            Phone number <span className="text-primary-red-600">*</span>
          </>
        }
        labelClassName="mb-2 text-font-size-base text-forge-dark-grey-900"
        wrapperClassName="!mb-4"
      >
        <CountryPhoneField
          value={formData.phone_no}
          onChange={(value: string) => {
            handleInputChange("phone_no")(value);
          }}
          isoCode={myCountry.iso_code}
        />
        {/* <TextBox
          type="text"
          placeholder=""
          value={formData.phone_no}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            const regex = /^[0-9]*$/;
            if (regex.test(value)) {
              handleInputChange("phone_no")(e);
            }
          }}
          className="md:!h-14 !h-12"
        /> */}
        {isValidatePhoneNo === false && (
          <p className="text-font-size-sm text-error-600 mt-2">
            Please enter a valid phone number
          </p>
        )}
      </FormInputGroup>
    </div>
  );
}

// Optimize with React.memo - only re-render when critical props change
export default withMemoKeys(ManualGP, [
  "questionId",
  "selectedGP",
  "isAssessment",
]);
