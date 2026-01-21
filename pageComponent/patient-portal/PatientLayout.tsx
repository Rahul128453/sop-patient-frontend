"use client";

import React, { ReactNode, useRef, useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import Pusher from "pusher-js";
import dynamic from "next/dynamic";

import MessageContent from "./MessageContent";

import PatientSidebar from "@/components/shared/Sidebar/PatientSidebar/PatientSidebar";
import { logoutUser } from "@/services/auth/authService";
import { fetchAdminUpdatedPhoneNumber } from "@/services/users/usersService";
import {
  setCooldown,
  handleGetCookie,
  handleSetCookie,
  handleDeleteCookie,
} from "@/utils/helper";
// import { LoadingSpinner } from "@/components/shared/Loader";
import { RESEND_DELAY } from "@/components/shared/Modal/EditProfileModal/UpdateEmail";
import { PusherChannels, PusherDetails } from "@/utils/constants";
import ModalWrapper from "@/components/shared/Modal/EditProfileModal/ModalWrapper";
import { VerifyEmail } from "@/components/shared/Modal/EditProfileModal";
import type { UserPersonalDetails } from "@/types/account";
import EditModal, {
  EditModalHandles,
} from "@/components/shared/Modal/EditModal";
import { useAuthUser } from "@/hooks/useAuthUser";
import { useUserStore } from "@/store/useStore";

const RestrictedAccessBanner = dynamic(
  () => import("@/components/shared/RestrictedAccessBanner"),
  { ssr: false }
);

interface PatientLayoutProps {
  children: ReactNode;
}

interface UserData {
  id?: string;
  email?: string;
  phone?: string;
}

interface EmailChangePayload {
  message: {
    encrypted_key: string;
    data: {
      email: string;
    };
  };
}

interface PhoneUpdatePayload {
  message: {
    encrypted_key: string;
    data?: unknown;
    new_phone_number: string;
  };
}

const PatientLayout = ({ children }: PatientLayoutProps) => {
  const authUser = useUserStore((state) => state.user);
  const { fetchUser, saveTokens } = useAuthUser();

  const searchParams = useSearchParams();
  const urlToken = searchParams?.get("token") ?? undefined;
  const urlRefreshToken = searchParams?.get("refresh_token") ?? undefined;

  // Initialize isAuthenticating to true if URL tokens are present
  const [isAuthenticating, setIsAuthenticating] = useState(
    !!(urlToken && urlRefreshToken)
  );

  const [wasOTPTriggeredByPusher, setWasOTPTriggeredByPusher] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState<UserData | undefined>();

  const editModalRef = useRef<EditModalHandles>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editModalType, setEditModalType] = useState<string>("");
  const [phoneEventData, setPhoneEventData] = useState<UserData | undefined>();

  const emailUpdateCooldownKey = React.useMemo(
    () => `email_verification_cooldown_expiry_${authUser?.id}`,
    [authUser?.id]
  );
  const phoneUpdateCooldownKey = React.useMemo(
    () => `phone_verification_cooldown_expiry_${authUser?.id}`,
    [authUser?.id]
  );

  useEffect(() => {
    if (urlToken && urlRefreshToken) {
      // isAuthenticating is already true from initial state
      console.log(
        "🔐 URL Token Authentication Started - Loader already active"
      );

      (async () => {
        try {
          // Clear old tokens if they exist
          const { value: token } = await handleGetCookie("token");
          if (token) {
            await handleDeleteCookie();
            localStorage.clear();
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }

          // Set new tokens
          await handleSetCookie({ name: "token", value: urlToken });
          await handleSetCookie({
            name: "refreshToken",
            value: urlRefreshToken,
          });

          // Wait for cookies to be written
          await new Promise((resolve) => setTimeout(resolve, 1000));

          // Fetch user data
          await fetchUser(urlToken);

          // Clear URL parameters
          const currentPath = window.location.pathname;
          window.history.replaceState({}, "", currentPath);

          console.log(
            "✅ URL Token Authentication Complete - Clearing global loader"
          );

          // Clear authenticating flag after successful authentication
          setIsAuthenticating(false);

          toast.success("Successfully logged in!");
        } catch (error) {
          console.error("❌ Failed to initialize auth:", error);

          // Clear authenticating flag on error
          setIsAuthenticating(false);

          toast.error("Failed to authenticate. Please try again.");

          // Redirect to login after error
          setTimeout(() => {
            window.location.href = "/login";
          }, 2000);
        }
      })();
      return;
    }

    // Normal flow - fetch user from existing cookies
    if (!urlToken && !urlRefreshToken) {
      (async () => {
        const { value: tokenFromCookies } = await handleGetCookie("token");
        if (tokenFromCookies) {
          await fetchUser(tokenFromCookies);
        }
      })();
    }
  }, [urlToken, urlRefreshToken, fetchUser, saveTokens, setIsAuthenticating]);

  useEffect(() => {
    if (!authUser?.id) return;

    const key = process.env.NEXT_PUBLIC_PUSHER_KEY!;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER!;
    if (!key || !cluster) {
      toast.error("Pusher configuration missing");
      return;
    }

    Pusher.logToConsole = true;
    const pusher = new Pusher(key, { cluster });

    const emailChannel = pusher.subscribe(
      PusherDetails[PusherChannels.EMAIL_CHANGE].channel
    );
    const phoneChannel = pusher.subscribe(
      PusherDetails[PusherChannels.PATIENT_PHONE_NUMBER_UPDATE_BY_ADMIN].channel
    );

    emailChannel.bind(authUser.id, (payload: EmailChangePayload) => {
      const data = payload?.message;
      if (!data?.encrypted_key || !data?.data) {
        toast.error("No data received from Pusher");
        return;
      }

      setNewUserData({
        id: data.encrypted_key,
        email: data.data.email,
      });
      setCooldown(emailUpdateCooldownKey, RESEND_DELAY);
      setEmailModalOpen(true);
    });

    phoneChannel.bind(authUser.id, (payload: PhoneUpdatePayload) => {
      const data = payload?.message;
      if (!data?.encrypted_key || !data?.data) {
        toast.error("No data received from Pusher");
        return;
      }

      const newPhone = data.new_phone_number;
      if (!newPhone) return;

      setWasOTPTriggeredByPusher(true);
      setPhoneEventData({
        id: data.encrypted_key,
        phone: newPhone,
      });

      setCooldown(phoneUpdateCooldownKey, RESEND_DELAY);
      setEditModalType("phone");
      setEditModalOpen(true);

      requestAnimationFrame(() => {
        editModalRef.current?.openPhoneVerifyModal(newPhone);
      });
    });

    return () => {
      emailChannel.unbind_all();
      emailChannel.unsubscribe();
      phoneChannel.unbind_all();
      phoneChannel.unsubscribe();
      pusher.disconnect();
    };
  }, [authUser?.id]);

  const pathname = usePathname();

  const refresh = () => {
    setWasOTPTriggeredByPusher(false);
    const fetchLatestUser = async () => {
      const { value: cookieToken } = await handleGetCookie("token");
      const accessToken = cookieToken;
      if (accessToken) {
        fetchUser(accessToken);
      }
    };
    fetchLatestUser();
  };

  const handleEmailModalClose = async () => {
    setEmailModalOpen(false);
    await logoutUser();
  };

  const handleEditModalClose = () => {
    const wasSuccessful =
      editModalRef.current?.wasPhoneVerificationSuccessful?.();

    if (wasOTPTriggeredByPusher && phoneEventData?.phone && !wasSuccessful) {
      requestAnimationFrame(() => {
        editModalRef.current?.openPhoneVerifyModal(phoneEventData.phone);
      });
      return;
    }

    setEditModalOpen(false);
    setPhoneEventData(undefined);
    setWasOTPTriggeredByPusher(false);
  };

  const getLoggedOutUserPhoneNumber = async () => {
    try {
      const response = await fetchAdminUpdatedPhoneNumber(authUser?.id);
      if (response?.status?.success === true) {
        const newPhone = response?.data?.phone_number;
        setPhoneEventData((prev) => ({
          ...prev,
          phone: newPhone,
        }));

        localStorage.setItem(
          phoneUpdateCooldownKey,
          (Date.now() + RESEND_DELAY * 1000).toString()
        );
        setEditModalType("phone");
        setEditModalOpen(true);

        requestAnimationFrame(() => {
          editModalRef.current?.openPhoneVerifyModal(newPhone);
        });
      }
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
    }
  };

  useEffect(() => {
    if (authUser?.is_patient_reset_phone_by_staff) {
      getLoggedOutUserPhoneNumber();
    }
  }, [authUser?.id]);

  // Show global loader when authenticating from URL tokens
  if (isAuthenticating) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-16 w-16 animate-spin rounded-full border-4 border-solid border-primary-blue-600 border-r-transparent"></div>
          <p className="text-lg font-medium text-forge-grey-900">
            Authenticating...
          </p>
          <p className="mt-2 text-sm text-forge-grey-600">
            Please wait while we securely log you in
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="md:max-w-[1200px] m-auto">
      <RestrictedAccessBanner />
      <div className="flex gap-5 py-2 px-4 lg:px-10 flex-col md:flex-row lg:gap-20 md:py-20">
        <aside
          className={`bg-forge-grey-200 z-10 max-w-[767px] w-full ${
            pathname?.startsWith("/message-detail")
              ? "md:max-w-[340px] md:h-auto"
              : "md:max-w-[280px] md:h-screen sticky top-0"
          }`}
        >
          {pathname?.startsWith("/message-detail") ? (
            <MessageContent showNoMessages={false} />
          ) : (
            <PatientSidebar />
          )}
        </aside>

        {children}
      </div>

      {emailModalOpen && (
        <ModalWrapper
          isOpen={emailModalOpen}
          onClose={handleEmailModalClose}
          title="Verify your email"
          modalCustomWidth="!w-[420px]"
          showHeader
        >
          <VerifyEmail
            onClose={() => setEmailModalOpen(false)}
            email={newUserData?.email as string}
            userId={newUserData?.id}
          />
        </ModalWrapper>
      )}

      <EditModal
        ref={editModalRef}
        isOpen={editModalOpen}
        onClose={handleEditModalClose}
        modalType={editModalType}
        userData={
          phoneEventData
            ? ({
                id: phoneEventData.id,
                phone_number: phoneEventData.phone,
              } as UserPersonalDetails)
            : undefined
        }
        refresh={refresh}
      />
    </div>
  );
};

export default PatientLayout;
