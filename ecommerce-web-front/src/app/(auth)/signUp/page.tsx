"use client";
import { registerUser } from "@/api/authApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordInput from "@/utils/PasswordInput";
import axios from "axios";
//  Required icons import gareko
import { User, Mail, Phone, Lock, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SyntheticEvent, useState } from "react";
//  Axios Types - For error handling
import { AxiosError } from "axios";
import { useAuth } from "../../../context/AuthProvider";

export default function SignUpHeader() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  // # Added terms acceptance state
  //  WHY: Required for legal compliance - users must accept terms
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const router = useRouter();

  const { login } = useAuth();

  // # Added comprehensive form validation
  // WHY: Prevents invalid data from reaching the server
  // BENEFIT: Better UX with immediate feedback
  const validateForm = () => {
    if (!name || name.length < 2) {
      setError("Please enter your full name (minimum 2 characters)");
      return false;
    }

    // Email validation with regex
    // WHY: Ensures user enters a valid email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return false;
    }

    // Phone validation (Nepali format)
    // WHY: Validates Nepali phone numbers specifically
    // Format: Starts with 9, followed by 8/6/7, then 8 digits
    const phoneRegex = /^[9][8|6|7][0-9]{8}$/;
    if (!phone || !phoneRegex.test(phone)) {
      setError("Please enter a valid phone number (e.g., 9841669039)");
      return false;
    }

    // Password validation
    // WHY: Ensures minimum security standards
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }

    // Terms validation
    // WHY: Legal requirement - must accept terms before registration
    if (!termsAccepted) {
      setError("Please accept the Terms of Service and Privacy Policy");
      return false;
    }

    return true; // All validations passed
  };

  const submitHandler = async (e: SyntheticEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Client-side validation before API call
    // WHY: Saves unnecessary API calls for invalid data
    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      //  Log for debugging
      console.log("📤 Registering user:", { name, email, phone });

      const response = await registerUser({ name, email, phone, password });

      // IMPROVEMENT 11: Check success flag (fixed typo)
      // WHY: Consistent response handling
      if (response.data.success) {
        // Save auth data
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        // ✅ CRITICAL: Update AuthContext state
        login(response.data.user, response.data.accessToken); //

        // Show success message
        setSuccess("Account created successfully! Redirecting...");

        // IMPROVEMENT 12: Delayed redirect
        // WHY: User can see success message before redirect
        setTimeout(() => {
          router.push("/");
        }, 1500);
      } else {
        //  Handle unsuccessful response
        setError(response.data.message || "Registration failed");
      }
    } catch (error: any) {
      // IMPROVEMENT 13: Enhanced error handling
      // WHY: Handles different error types properly
      console.error("Registration error:", error);

      // IMPROVEMENT 14: Axios-specific error handling
      // WHY: Extracts server error messages
      if (error.isAxiosError) {
        const axiosError = error as AxiosError<any>;

        // IMPROVEMENT 15: Status code handling
        // WHY: Different messages for different error types
        if (axiosError.response?.status === 409) {
          // 409 Conflict - User already exists
          setError("This email is already registered. Please login instead.");
        } else {
          // Generic error
          const serverMessage = axiosError.response?.data?.message;
          const serverError = axiosError.response?.data?.error;

          setError(
            serverMessage ||
              serverError ||
              "Registration failed. Please try again.",
          );
        }
      } else {
        // Non-axios error
        setError(error.message || "Registration failed. Please try again.");
      }
    } finally {
      // IMPROVEMENT 16: Always reset loading state
      // WHY: Prevents UI from staying in loading state
      setLoading(false);
    }
  };
  return (
    <Card className="w-full max-w-md md:min-w-lg mx-auto bg-white overflow-hidden shadow-md rounded-2xl border border-slate-100 p-0">
      {/* Header Image Container */}
      <div className="relative h-36 overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-r from-amber-950/60 via-amber-900/40 to-amber-950/70 z-10" />

        <Image
          src="/signUpImage/signUpImage.png"
          alt="login-image"
          fill
          className="object-cover scale-105"
          priority
        />

        {/* Dead Center H1 Container */}
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
          <h1 className="text-white font-extrabold text-3xl tracking-wide text-center drop-shadow-md">
            Create Account
          </h1>
        </div>
      </div>

      {/* Content Area */}
      <CardContent className="px-6 py-4">
        <div className="text-center mb-6">
          <p className="text-slate-600 text-[16px] font-medium leading-relaxed max-w-xs mx-auto">
            Join our community to access authentic heritage products from the{" "}
            <span className="font-semibold text-amber-900">
              heart of Nepal.
            </span>
          </p>
        </div>

        {/* Enhanced error display */}
        {/* WHY: Clear, dismissible error messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2 mb-4">
            <span className="text-lg">⚠️</span>
            <span className="text-sm flex-1">{error}</span>
            <button
              onClick={() => setError("")}
              className="text-red-500 hover:text-red-700 transition-colors"
              type="button"
            >
              ✕ {/* Dismiss button */}
            </button>
          </div>
        )}

        {/* Form Elements */}
        <form onSubmit={submitHandler} className="space-y-6">
          {/* 1. Full Name Input Field */}
          <div className="space-y-2">
            <Label
              htmlFor="name"
              className="text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Full Name
            </Label>
            <div className="relative flex items-center ">
              {/* 🟢 Centered Icon positioning alignment */}
              <div className="absolute left-3.5 text-[#8D706D] pointer-events-none">
                <User size={18} strokeWidth={2.2} />
              </div>
              <Input
                type="text"
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(""); // Clear error on typing
                }}
                placeholder="Enter your full name"
                // 🟢 CRITICAL: pl-10 use gareko taaki text icon mathi nakhaptiyos
                className={`pl-10 bg-[#FFE9E6] border-[#E0BFBB] transition-all h-11 text-[16px] placeholder:text-[16px] ${
                  error && !name ? "border-red-500 focus:ring-red-500" : ""
                }`}
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* 2. Email Address Input Field */}
          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Email Address
            </Label>
            <div className="relative flex items-center  ">
              <div className="absolute left-3.5 text-[#8D706D] pointer-events-none">
                <Mail size={18} strokeWidth={2.2} />
              </div>
              <Input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                id="email"
                placeholder="name@example.com"
                className={`pl-10 border-[#E0BFBB] bg-[#FFE9E6] transition-all h-11 text-[16px] placeholder:text-[16px] ${
                  error && !email ? "border-red-500 focus:ring-red-500" : ""
                }`}
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* 3. Phone Number Input Field */}
          <div className="space-y-1.5">
            <Label
              htmlFor="phone"
              className="text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Phone Number
            </Label>
            <div className="relative flex items-center">
              {/* 🟢 Icon first tracking, then Country Code prefix */}
              <div className="absolute left-3.5 text-[#8D706D] flex items-center gap-1.5 pointer-events-none border-r pr-2 border-slate-700">
                <Phone size={16} strokeWidth={2.2} />
                <span className="text-[#8D706D] text-xs font-medium">+977</span>
              </div>
              <Input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => {
                  // 🆕 Only allow numbers
                  const value = e.target.value.replace(/\D/g, "");
                  setPhone(value);
                  setError("");
                }}
                placeholder="98XXXXXXXX"
                // 🟢 Padding left expanded to pl-24 because of icon + country code text
                className={`pl-22 bg-[#FFE9E6] border-[#E0BFBB] transition-all h-11 text-[16px] placeholder:text-[16px] ${
                  error && !phone ? "border-red-500 focus:ring-red-500" : ""
                }`}
                required
                disabled={loading}
                maxLength={10}
              />
            </div>
            <p className="text-xs text-slate-500">
              Enter 10-digit phone number
            </p>
          </div>

          {/* 4. Password Input Field */}
          {/* <div className="space-y-1.5">
            <Label
              htmlFor="password"
              className="text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Password
            </Label>
            <div className="relative flex items-center ">
              <div className="absolute left-3.5 text-[#8D706D] pointer-events-none">
                <Lock size={18} strokeWidth={2.2} />
              </div>
              <Input
                type="password"
                id="password"
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 bg-[#FFE9E6] border-[#E0BFBB]  transition-all h-11 text-[16px] placeholder:text-[16px]"
                required
              />
            </div> 
          </div> */}
          <div>
            <PasswordInput
              id="password"
              label="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              placeholder="Min. 8 characters"
              disabled={loading}
            />
          </div>

          {/* Terms & Conditions Box */}
          <div className="flex items-start gap-2.5 pt-1">
            <Checkbox
              checked={termsAccepted}
              onCheckedChange={(checked) => {
                // ✅ Added parentheses and arrow
                setTermsAccepted(checked as boolean);
                setError("");
              }}
              disabled={loading}
              id="terms"
              className="size-6 mt-0.5 border-slate-300 data-[state=checked]:bg-amber-800 data-[state=checked]:border-amber-800"
            />
            <label
              htmlFor="terms"
              className="text-sm leading-relaxed text-slate-600 select-none text-[12px] font-bold"
            >
              By creating an account, I agree to Himalayan Market's{" "}
              <span className="font-bold text-amber-800 hover:underline cursor-pointer">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="font-sbold text-amber-800 hover:underline cursor-pointer">
                Privacy Policy
              </span>
              .
            </label>
          </div>

          {/* Action Submit Button */}
          <Button
            className="w-full text-lg font-manrope  font-extrabold h-13 bg-amber-900 hover:bg-amber-950 text-white  rounded-lg transition-colors shadow-sm mt-2"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> {/* 🆕 Spinner */}
                Creating Account...
              </div>
            ) : (
              "Create Account"
            )}
          </Button>
        </form>

        {/* The 'OR' Divider System */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-slate-200"></div>
          <span className="px-3 text-[12px] font-bold text-slate-400 tracking-widest uppercase">
            OR
          </span>
          <div className="flex-1 border-t border-slate-200"></div>
        </div>
        {/* login */}
        <div className="text-center mb-8">
          <p className="text-xl font-bold">
            Already a member?{" "}
            <Link href="/login">
              {" "}
              <span className="font-extrabold text-amber-800 hover:underline cursor-pointer">
                log In Here
              </span>
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
