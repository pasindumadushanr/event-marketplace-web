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
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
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
      const role = "CUSTOMER";
      const response = await api.post("/auth/register", { ...data, role });

      const tokenParts = response.data.accessToken.split(".");
      const payload = JSON.parse(atob(tokenParts[1]));

      const user = {
        id: payload.sub,
        email: payload.email,
        firstName: data.firstName,
        lastName: data.lastName,
        roleId: "",
        roleName: role,
      };

      login(response.data.accessToken, response.data.refreshToken, user);
      toast.success(t("Account created successfully!"));
    } catch (error: any) {
      toast.error(
        language === "en"
          ? error.response?.data?.message || t("Failed to register")
          : t("Failed to register"),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RegisterWelcome busy={isLoading}>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-zinc-700">
              {t("First name")}
            </Label>
            <Input
              id="firstName" autoComplete="given-name"
              placeholder="John"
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
            <Label htmlFor="lastName" className="text-zinc-700">
              {t("Last name")}
            </Label>
            <Input
              id="lastName" autoComplete="family-name"
              placeholder="Doe"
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
          <Label htmlFor="email" className="text-zinc-700">
            {t("Email")}
          </Label>
          <Input
            id="email" autoComplete="email"
            type="email"
            placeholder="name@example.com"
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
          <Label htmlFor="password" className="text-zinc-700">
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
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>{t("Creating account...")}</span>
            </div>
          ) : (
            t("Create account")
          )}
        </Button>
      </form>
    </RegisterWelcome>
  );
}
