"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";

import { loginSchema, type LoginFormValues } from "@/lib/validators/auth";
import { useLogin } from "@/hooks/use-auth";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { UserResponse } from "@/types";

interface LoginFormProps {
    onSuccess: (data: UserResponse) => void;
    onError?: (error: Error) => void;
}

export function LoginForm({ onSuccess, onError }: LoginFormProps) {
    const { mutate: login, isPending } = useLogin();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    function onSubmit(values: LoginFormValues) {
        login(values, {
            onSuccess: (data) => onSuccess(data.user),
            onError: (error) => onError?.(error),
        });
    }

    return (
        <div className="space-y-4">
            {/* Google OAuth — always first */}
            <GoogleOAuthButton />

            {/* Divider */}
            <div className="flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">or continue with email</span>
                <Separator className="flex-1" />
            </div>

            {/* Form */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email address</FormLabel>
                                <FormControl>
                                    <Input type="email" placeholder="you@example.com" autoComplete="email" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center justify-between">
                                    <FormLabel>Password</FormLabel>
                                    <a
                                        href="/forgot-password"
                                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                        tabIndex={-1}
                                    >
                                        Forgot password?
                                    </a>
                                </div>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? "text" : "password"}
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                            className="pr-10"
                                            {...field}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                            tabIndex={-1}
                                        >
                                            <HugeiconsIcon icon={showPassword ? ViewOffSlashIcon : ViewIcon} size={16} />
                                        </button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <Button type="submit" className="w-full mt-4!" size={"lg"} disabled={isPending}>
                        {isPending ? "Signing in…" : "Sign in"}
                    </Button>
                </form>
            </Form>
        </div>
    );
}

function GoogleOAuthButton() {
    return (
        <Button
            type="button"
            variant="outline"
            className="w-full gap-2.5 h-10 font-medium"
            onClick={() => {
                // TODO: implement Google OAuth redirect
            }}
        >
            <GoogleLogo />
            Continue with Google
        </Button>
    );
}

function GoogleLogo() {
    return (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden>
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
            />
        </svg>
    );
}
