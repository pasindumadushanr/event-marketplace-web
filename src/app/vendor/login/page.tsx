"use client";

import { useState } from "react";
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
import Link from "next/link";
import { LoginWelcome } from "@/components/auth/LoginWelcome";
import { useSignInGreeting } from "@/components/auth/SignInGreeting";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function VendorLoginPage() {
  const { login } = useAuth();
  const greet = useSignInGreeting();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await api.post("/auth/login", data);

      const role =
        response.data.user?.roleName || response.data.user?.role?.name;
      if (role !== "VENDOR") {
        toast.error("Unauthorized. Please use the customer login.");
        setIsLoading(false);
        return;
      }

      login(
        response.data.accessToken,
        response.data.refreshToken,
        response.data.user,
      );
      greet();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to login");
      setIsLoading(false);
    }
  };

  return (
    <LoginWelcome vendor busy={isLoading}>
      <form
        noValidate
        method="POST"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(onSubmit)(e);
        }}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="email" className="text-slate-700 font-semibold">
            Business Email
          </Label>
          <Input
            id="email"
            type="email"
            className="h-12"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="password"
              className="text-slate-700 font-semibold"
            >
              Password
            </Label>
            <Link
              href="/forgot-password?from=vendor"
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            className="h-12"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-500">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="button"
          onClick={handleSubmit(onSubmit)}
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? "Signing In..." : "Sign In"}
        </Button>
      </form>
    </LoginWelcome>
  );
}
