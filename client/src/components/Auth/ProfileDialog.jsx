"use client";

import { useEffect, useState } from 'react';
import { toast } from "sonner";
import { Loader2, User, AtSign, Mail, Lock, KeyRound, Eye, EyeOff, BookOpen, Save } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog.jsx";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select.jsx";
import apiClient from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext.jsx';
import { getErrorMessage, getFieldErrors } from '@/lib/form-errors.js';

function IconInput({ icon: Icon, className = "", ...props }) {
    return (
        <div className="relative">
            <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className={`h-10 pl-9 ${className}`} {...props} />
        </div>
    );
}

function PasswordInput(props) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-10 pl-9 pr-10" type={show ? "text" : "password"} {...props} />
            <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
            >
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
        </div>
    );
}

function ProfileDialog({ open, onOpenChange }) {
    const { user, refresh } = useAuth();

    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [courseId, setCourseId] = useState('');
    const [courses, setCourses] = useState([]);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileErrors, setProfileErrors] = useState({});

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState({});

    useEffect(() => {
        if (user) {
            setFullName(user.fullName || '');
            setUsername(user.username || '');
            setEmail(user.email || '');
            setCourseId(user.courseId || '');
        }
    }, [user, open]);

    useEffect(() => {
        if (open) {
            apiClient.getCourses()
                .then((response) => setCourses(response.data.courses))
                .catch((error) => console.error("Failed to load courses:", error));
        }
    }, [open]);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileErrors({});

        try {
            const response = await apiClient.updateProfile({ fullName, username, email, courseId: courseId || undefined });
            toast.success(response.message || "Profile updated");
            await refresh();
        } catch (error) {
            setProfileErrors(getFieldErrors(error));
            toast.error(getErrorMessage(error, "Failed to update profile."));
        } finally {
            setProfileLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setPasswordErrors({ confirmPassword: "Passwords do not match" });
            return;
        }

        setPasswordLoading(true);
        setPasswordErrors({});

        try {
            const response = await apiClient.changePassword(currentPassword, newPassword);
            toast.success(response.message || "Password changed");
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            setPasswordErrors(getFieldErrors(error));
            toast.error(getErrorMessage(error, "Failed to change password."));
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-5 sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Account Settings</DialogTitle>
                    <DialogDescription>Manage your profile and password.</DialogDescription>
                </DialogHeader>

                <div className="flex items-center gap-4 rounded-2xl border border-border/60 bg-gradient-to-br from-primary/15 via-card to-card p-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-extrabold uppercase text-primary-foreground">
                        {(user?.fullName || user?.username || "?").split(" ").map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate font-bold">{user?.fullName || "Your profile"}</p>
                        <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
                        {user?.role && (
                            <span className="mt-1.5 inline-block rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-primary">
                                {user.role}
                            </span>
                        )}
                    </div>
                </div>

                <Tabs defaultValue="profile">
                    <TabsList className="w-full">
                        <TabsTrigger value="profile"><User /> Profile</TabsTrigger>
                        <TabsTrigger value="password"><KeyRound /> Password</TabsTrigger>
                    </TabsList>

                    <TabsContent value="profile">
                        <form className="space-y-4 pt-3" onSubmit={handleProfileSubmit}>
                            <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <IconInput
                                    icon={User}
                                    id="fullName"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    aria-invalid={!!profileErrors.fullName}
                                    required
                                />
                                {profileErrors.fullName && <p className="text-sm text-destructive">{profileErrors.fullName}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <IconInput
                                    icon={AtSign}
                                    id="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    aria-invalid={!!profileErrors.username}
                                    required
                                />
                                {profileErrors.username && <p className="text-sm text-destructive">{profileErrors.username}</p>}
                            </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <IconInput
                                    icon={Mail}
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    aria-invalid={!!profileErrors.email}
                                    required
                                />
                                {profileErrors.email && <p className="text-sm text-destructive">{profileErrors.email}</p>}
                            </div>

                            {user?.role !== 'tutor' && (
                                <div className="space-y-2">
                                    <Label>Course you&apos;re preparing for</Label>
                                    <Select value={courseId} onValueChange={setCourseId}>
                                        <SelectTrigger className="h-10 w-full"><BookOpen className="text-muted-foreground" />
                                            <SelectValue className="flex-1 text-left" placeholder="Select a course" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {courses.map((course) => (
                                                <SelectItem key={course._id} value={course._id}>{course.title}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {profileErrors.courseId && <p className="text-sm text-destructive">{profileErrors.courseId}</p>}
                                </div>
                            )}

                            <Button type="submit" className="h-10 w-full" disabled={profileLoading}>
                                {profileLoading ? <Loader2 className="animate-spin" /> : <Save />}
                                Save Changes
                            </Button>
                        </form>
                    </TabsContent>

                    <TabsContent value="password">
                        <form className="space-y-4 pt-3" onSubmit={handlePasswordSubmit}>
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Current Password</Label>
                                <PasswordInput
                                    id="currentPassword"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    aria-invalid={!!passwordErrors.currentPassword}
                                    required
                                />
                                {passwordErrors.currentPassword && <p className="text-sm text-destructive">{passwordErrors.currentPassword}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <PasswordInput
                                    id="newPassword"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    aria-invalid={!!passwordErrors.newPassword}
                                    required
                                />
                                {passwordErrors.newPassword && <p className="text-sm text-destructive">{passwordErrors.newPassword}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <PasswordInput
                                    id="confirmPassword"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    aria-invalid={!!passwordErrors.confirmPassword}
                                    required
                                />
                                {passwordErrors.confirmPassword && <p className="text-sm text-destructive">{passwordErrors.confirmPassword}</p>}
                            </div>

                            <Button type="submit" className="h-10 w-full" disabled={passwordLoading}>
                                {passwordLoading ? <Loader2 className="animate-spin" /> : <KeyRound />}
                                Change Password
                            </Button>
                        </form>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

export default ProfileDialog;