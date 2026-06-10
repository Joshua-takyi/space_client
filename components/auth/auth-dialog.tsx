"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { redirectToDesination } from "@/lib/utils";
interface AuthDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    defaultTab?: "login" | "register";
}

export function AuthDialog({ isOpen, onOpenChange, defaultTab = "login" }: AuthDialogProps) {
    const router = useRouter();
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px] gap-0 p-0 overflow-hidden" showCloseButton={false}>
                <DialogHeader className="sr-only">
                    <DialogTitle>Authentication modal</DialogTitle>
                    <DialogDescription>Authentication modal for users to sign in or register.</DialogDescription>
                </DialogHeader>
                <Tabs defaultValue={defaultTab} className="w-full">
                    {/* ── Header: logo mark + pill switcher ── */}
                    <div className="flex flex-col items-center gap-4 pt-8 pb-2 px-6">
                        <div className="size-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                            <span className="text-primary-foreground font-bold text-base tracking-tight">S</span>
                        </div>

                        <TabsList className="rounded-full bg-muted p-1 h-auto w-fit">
                            <TabsTrigger
                                value="login"
                                className="rounded-full px-6 py-1.5 text-sm font-medium transition-all
                  data-[state=active]:bg-background data-[state=active]:shadow-sm
                  data-[state=inactive]:text-muted-foreground"
                            >
                                Sign in
                            </TabsTrigger>
                            <TabsTrigger
                                value="register"
                                className="rounded-full px-6 py-1.5 text-sm font-medium transition-all
                  data-[state=active]:bg-background data-[state=active]:shadow-sm
                  data-[state=inactive]:text-muted-foreground"
                            >
                                Register
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/* ── Tab contents ── */}
                    <div className="px-6 pb-7 pt-2">
                        <TabsContent value="login" className="mt-0">
                            {/* <div className="mb-5 text-center">
                                <h2 className="text-xl font-bold tracking-tight">Welcome back</h2>
                                <p className="text-sm text-muted-foreground mt-1">Sign in to your SpaceBook account</p>
                            </div> */}
                            <LoginForm
                                onSuccess={(data) => {
                                    onOpenChange(false);
                                    toast.success("Logged in successfully");
                                    router.push(redirectToDesination(data.role));
                                }}
                                onError={(error: Error) => {
                                    toast.error(error.message);
                                }}
                            />
                        </TabsContent>

                        <TabsContent value="register" className="mt-0">
                            {/* <div className="mb-5 text-center">
                                <h2 className="text-xl font-bold tracking-tight">Create an account</h2>
                                <p className="text-sm text-muted-foreground mt-1">Join thousands of hosts and guests</p>
                            </div> */}
                            <div className="max-h-[62vh] overflow-y-auto pr-1 -mr-1">
                                <RegisterForm
                                    onSuccess={() => {
                                        onOpenChange(false);
                                        toast.success("Account created successfully");
                                    }}
                                />
                            </div>
                        </TabsContent>
                    </div>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
