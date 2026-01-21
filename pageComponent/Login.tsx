"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";
import { useForm, Controller, SubmitHandler } from "react-hook-form";

import { LoginPayload, userLogin } from "@/services/auth/authService";
import TextBox from "@/components/shared/TextBox";
import Button from "@/components/shared/Button";
import PageError from "@/components/PageError";
import { handleGetCookie, handleSetCookie } from "@/utils/helper";

const LuEye = dynamic(() => import("react-icons/lu").then((mod) => mod.LuEye));
const LuEyeOff = dynamic(() =>
  import("react-icons/lu").then((mod) => mod.LuEyeOff)
);
const ReCAPTCHA = dynamic(
  () =>
    import("react-google-recaptcha").then((mod) => ({
      default: mod.default as unknown as React.ComponentType<{
        sitekey: string;
        onChange: (token: string | null) => void;
        onExpired: () => void;
        asyncScriptOnLoad: () => void;
      }>,
    })),
  {
    ssr: false,
  }
);

interface LoginResponse {
  message: string;
  status: {
    success: boolean;
  };
  data: {
    access_token: string;
    refresh_token: string;
  };
  // other properties...
}

const recaptcha_site_key: string = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!;
export default function Login() {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginPayload>();
  /** Loading state during form submission */
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [eye, setEye] = useState(false);
  const [recaptcha, setRecaptcha] = useState<string | undefined>();
  const [captchaLoading, setCaptchaLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState(false);
  const router = useRouter();

  const handleChange = (token: string | null) => {
    if (token) {
      setRecaptcha(token);
    } else {
      setRecaptcha(undefined);
    }
  };
  const checkAccess = async () => {
    const token = await handleGetCookie("token");
    if (token?.value) {
      router.push("/home");
    } else {
      if (process.env.NODE_ENV !== "development") {
        window.location.href = `${process.env.NEXT_PUBLIC_URL!}/login`;
      }
    }
  };
  React.useEffect(() => {
    checkAccess();
  }, []);
  const handleExpired = () => {
    setRecaptcha(undefined);
  };

  const handleRecaptchaLoad = () => {
    setCaptchaLoading(false);
  };

  const onSubmit: SubmitHandler<LoginPayload> = async (data) => {
    setIsError(false);
    const formData = {
      email: data.email,
      password: data.password,
      user_type: "Patient",
      recaptchaResponse: recaptcha ?? "",
    };

    setLoading(true);
    toast
      .promise(userLogin(formData), {
        loading: "logging...",
        success: (response: LoginResponse) => {
          setErrorMessage("");
          return (
            <span>{response?.message || "User  Logged in successfully!"}</span>
          );
        },
        error: (error) => {
          const errorMessage = Array.isArray(
            error?.response?.data?.errors?.message
          )
            ? error?.response?.data?.errors?.message[0]
            : error?.response?.data?.errors?.message ||
              error.message ||
              "Error submitting Log in. Please try again.";
          if (errorMessage === "Unexpected error occurred: 502") {
            setErrorMessage(errorMessage);
          }
          setIsError(true);
          setLoading(false);
          return <b>{errorMessage}</b>;
        },
      })
      .then(async (response) => {
        if (response.status.success) {
          await handleSetCookie({
            name: "token",
            value: response.data.access_token,
          });
          await handleSetCookie({
            name: "refreshToken",
            value: response.data.refresh_token,
          });
          router.push("/home");
        }
      })
      .catch((error) => {
        console.error(
          "Error details:",
          error?.response?.data || error.message || error
        );
        setIsError(true);
        setLoading(false);
      });
  };
  const handleForgotPassword = () => {
    router.push("/forgot-password");
  };
  const handleClickEyeOffOn = () => {
    setEye(!eye);
  };
  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);
  React.useEffect(() => {
    if (isError) {
      setRecaptcha(undefined);
      setCaptchaLoading(true);
    }
  }, [isError]);
  if (errorMessage) {
    return (
      <PageError
        message={"Sever is under working! Please wait for sometimes."}
      />
    );
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-forge-grey-100">
      <div className="max-w-[460px] w-full bg-pure-white shadow-shadow-xs rounded-xl p-10 gap-8 border border-forge-grey-200">
        <div className="text-center mb-8">
          <h2 className="text-forge-grey-900 text-3xl font-medium mb-4">
            Log in
          </h2>
          <span className="text-forge-grey-600 text-font-size-sm font-normal">
            Please log in or sign up to continue.
          </span>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-5">
            <label className="block text-forge-grey-900 text-font-size-sm font-medium mb-2">
              Email*
            </label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email address",
                },
              }}
              render={({ field }) => (
                <TextBox
                  type="text"
                  inputref={inputRef}
                  className="w-full px-[14px] py-2 border border-forge-dark-grey-300 rounded-lg shadow-shadow-xs h-[46px] duration-150 ease-in-out hover:border-forge-grey-500 focus:border-primary-blue-600 outline-none"
                  placeholder={"Enter your email"}
                  value={field.value}
                  onChange={field.onChange}
                  inputClass="focus:shadow-shadow-primary-blue"
                />
              )}
            />
            {errors.email && typeof errors.email.message === "string" && (
              <p className="text-error-600 text-xs mt-2">
                {errors.email.message}
              </p>
            )}
          </div>
          <div>
            <label className="block text-forge-grey-900 text-font-size-sm font-medium mb-2">
              Password*
            </label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
                maxLength: {
                  value: 20,
                  message: "Password must not exceed 20 characters",
                },
                pattern: {
                  value:
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/,
                  message:
                    "Password must include at least one uppercase letter, one lowercase letter, and one number",
                },
              }}
              render={({ field }) => (
                <div className="relative">
                  <TextBox
                    type={eye ? "text" : "password"}
                    className="w-full px-[14px] py-2 pr-10 border border-forge-dark-grey-300 rounded-lg shadow-shadow-xs h-[46px] duration-150 ease-in-out hover:border-forge-grey-500 focus:border-primary-blue-600 outline-none"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Enter your password"
                    inputClass="focus:shadow-shadow-primary-blue"
                  />
                  <div
                    className="absolute right-3 top-3"
                    onClick={handleClickEyeOffOn}
                  >
                    {eye ? (
                      <LuEyeOff className="text-forge-grey-500 w-5 h-5" />
                    ) : (
                      <LuEye className="text-forge-grey-500 w-5 h-5" />
                    )}
                  </div>
                </div>
              )}
            />
            {errors.password && typeof errors.password.message === "string" && (
              <p className="text-error-600 text-xs mt-2">
                {errors.password.message}
              </p>
            )}
          </div>
          <div className="flex w-full justify-center mt-4">
            {captchaLoading && !recaptcha_site_key && <p>Captcha loading...</p>}
            <ReCAPTCHA
              sitekey={recaptcha_site_key}
              onChange={handleChange}
              onExpired={handleExpired}
              asyncScriptOnLoad={handleRecaptchaLoad}
            />
          </div>
          <Button
            size="large"
            type="submit"
            name="Login"
            className="w-full py-2 !rounded-lg my-8 bg-primary-blue-600 h-12 text-font-size-base font-medium"
            textColor="text-white"
            bgColor="bg-blue-500"
            hoverClass="hover:bg-blue-600"
            disabled={loading}
          >
            {loading ? "Logging..." : "Log in"}
          </Button>
          <div
            className="flex items-center justify-center text-primary-blue-700 text-font-size-sm font-normal cursor-pointer gap-1"
            onClick={handleForgotPassword}
          >
            Forgot password?
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 18 19"
              fill="none"
            >
              <path
                d="M5.25 13.25L12.75 5.75M12.75 5.75V13.25M12.75 5.75H5.25"
                stroke="#0A3DEB"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </form>
      </div>
    </div>
  );
}
