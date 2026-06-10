"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useMyProfile, useUpdateProfile } from "@/hooks/use-user";
import { updateProfileSchema, type UpdateProfileFormValues } from "@/lib/validators/auth";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function HostSettingsPage() {
    const { data: profile, isLoading } = useMyProfile();
    const { mutate: updateProfile, isPending } = useUpdateProfile();

    const form = useForm<UpdateProfileFormValues>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: { full_name: "", phone: "" },
    });

    useEffect(() => {
        if (profile) {
            form.reset({ full_name: profile.full_name, phone: profile.phone ?? "" });
        }
    }, [profile, form]);

    function onSubmit(values: UpdateProfileFormValues) {
        updateProfile(
            { full_name: values.full_name, phone: values.phone || undefined },
            {
                onSuccess: () => toast.success("Profile updated"),
                onError: () => toast.error("Failed to update profile"),
            }
        );
    }

    if (isLoading || !profile) {
        return (
            <div className="p-8 max-w-2xl mx-auto">
                <div className="h-40 rounded-xl bg-muted/50 animate-pulse" />
            </div>
        );
    }

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight">Account</h1>
                <p className="text-muted-foreground text-sm mt-1">Manage your profile information</p>
            </div>

            <Card className="rounded-2xl mb-6">
                <CardContent className="flex items-center gap-4 pt-6">
                    <Avatar size="lg">
                        <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
                        <AvatarFallback>{profile.full_name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <p className="font-semibold truncate">{profile.full_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{profile.email}</p>
                    </div>
                    <Badge className="ml-auto capitalize bg-blue-100 text-blue-700 border-0">{profile.role}</Badge>
                </CardContent>
            </Card>

            <Card className="rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-base font-semibold">Profile details</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="full_name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Your name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone number</FormLabel>
                                        <FormControl>
                                            <Input placeholder="+233..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div>
                                <FormLabel className="mb-2 block">Email</FormLabel>
                                <Input value={profile.email} disabled />
                                <p className="text-xs text-muted-foreground mt-1.5">Your email address cannot be changed.</p>
                            </div>

                            <Button type="submit" disabled={isPending}>
                                {isPending ? "Saving..." : "Save changes"}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
