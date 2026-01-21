"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import { validateEmailToken } from "@/services/users/usersService";

function VerifyAccountContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");
  const [message, setMessage] = useState("Verifying...");
  const [status, setStatus] = useState("pending");

  useEffect(() => {
    if (!token) {
      setMessage("Invalid token!");
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await validateEmailToken(token);
        if (response?.status_code !== 201) {
          setStatus("failed");
          throw new Error("Verification failed");
        }
        setStatus("success");
        setMessage("Verification successful!");
      } catch (error) {
        if (error instanceof Error) {
          if (error.message.includes("409")) {
            setStatus("success");
            setMessage("Account already verified");
            return;
          } else {
            setMessage(error.message || "Verification failed!");
          }
        } else {
          setMessage("An unexpected error occurred.");
        }
      }
    };

    verifyToken();
  }, [token]);

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h2
        className={`text-2xl font-bold ${
          status === "success"
            ? "text-green-600"
            : status === "pending"
              ? "text-gray-600"
              : "text-red-600"
        }`}
      >
        {message}
      </h2>
      {status === "success" && (
        <Link href="/home">
          <h4 className="text-1xl font-bold text-blue-600">Go to Home</h4>
        </Link>
      )}
    </div>
  );
}

export default function VerifyAccount() {
  return (
    <Suspense fallback={<div className="text-center">Loading...</div>}>
      <VerifyAccountContent />
    </Suspense>
  );
}
