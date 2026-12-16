"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/language";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/auth/password-input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { RegisterWelcome } from "@/components/auth/LoginWelcome";

const registerSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Valid phone number is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function VendorRegisterPage() {
  const { login } = useAuth();
  const { language, t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    try {
      // Force VENDOR role
      const payload = { ...data, role: "VENDOR" };
      const response = await api.post("/auth/register", payload);

      // Auto login to set JWT, which will route them to /vendor
      login(
        response.data.accessToken,
        response.data.refreshToken,
        response.data.user,
      );

      toast.success(t("Account created! Please verify your email."));
      // The layout or auth context will route them, but since we want them to go to verify-email:
      window.location.href = "/vendor/verify-email";
    } catch (error: any) {
      toast.error(
        language === "en"
          ? error.response?.data?.message || t("Failed to create account")
          : t("Failed to create account"),
      );
      setIsLoading(false);
    }
  };

  return (
    <RegisterWelcome vendor busy={isLoading}>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="firstName"
              className="text-slate-700 font-semibold"
            >
              {t("First name")}
            </Label>
            <Input
              id="firstName" autoComplete="given-name"
              className="h-12"
              {...register("firstName")}
            />
            {errors.firstName && (
              <p className="text-sm text-red-500">
                {t(errors.firstName.message || "")}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="lastName"
              className="text-slate-700 font-semibold"
            >
              {t("Last name")}
            </Label>
            <Input
              id="lastName" autoComplete="family-name"
              className="h-12"
              {...register("lastName")}
            />
            {errors.lastName && (
              <p className="text-sm text-red-500">
                {t(errors.lastName.message || "")}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-slate-700 font-semibold">
            {t("Business Email")}
          </Label>
          <Input
            id="email" autoComplete="email"
            type="email"
            className="h-12"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">
              {t(errors.email.message || "")}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-slate-700 font-semibold">
            {t("Phone Number")}
          </Label>
          <Input
            id="phone" autoComplete="tel"
            type="tel"
            className="h-12"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-sm text-red-500">
              {t(errors.phone.message || "")}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="password"
            className="text-slate-700 font-semibold"
          >
            {t("Password")}
          </Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            showLabel={t("Show password")}
            className="h-12"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">
              {t(errors.password.message || "")}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
        >
          {t(isLoading ? "Creating account..." : "Continue to Onboarding")}
        </Button>

        <p className="text-center text-sm text-slate-500 mt-3">
          {t("By creating an account, you agree to our")}{" "}
          <a href="/terms" className="text-primary hover:underline">
            {t("Terms of Service")}
          </a>{" "}
          {t("and")}{" "}
          <a href="/privacy" className="text-primary hover:underline">
            {t("Privacy Policy")}
          </a>
          .
        </p>
      </form>
    </RegisterWelcome>
  );
}
