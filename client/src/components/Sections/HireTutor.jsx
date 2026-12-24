"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GraduationCap, Loader2, Check, X, Send, Search, Handshake, Clock, BookOpen, IndianRupee, MessageSquareText } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import { Label } from "@/components/ui/label.jsx";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select.jsx";
import apiClient from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext.jsx';
import { getErrorMessage } from '@/lib/form-errors.js';

const STATUS_STYLE = {
    open: { label: "Looking for tutor", bar: "bg-muted-foreground/50", chip: "border-border bg-muted text-muted-foreground", icon: Clock },
    offered: { label: "Offer received", bar: "bg-primary", chip: "border-primary/40 bg-primary/15 text-primary", icon: Handshake },
    accepted: { label: "Accepted", bar: "bg-emerald-400", chip: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300", icon: Check },
    rejected: { label: "Rejected", bar: "bg-destructive", chip: "border-destructive/40 bg-destructive/15 text-destructive", icon: X },
};

const STEPS = [
    { icon: Send, title: "Send a request", desc: "Pick a course and tell us what you need." },
    { icon: Search, title: "Tutors review it", desc: "Tutors for that course send you an offer." },
    { icon: Handshake, title: "Accept & learn", desc: "Accept the offer that works for you." },
];

function HireTutor() {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [courses, setCourses] = useState([]);
    const [show, setShow] = useState(false);
    const [courseId, setCourseId] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [respondingId, setRespondingId] = useState(null);

    const fetchRequests = () => {
        apiClient.getMyTuitionRequests()
            .then((response) => setRequests(response.data))
            .catch((error) => console.error("Error fetching tuition requests:", error));
    };

    useEffect(() => { fetchRequests(); }, []);

    useEffect(() => {
        if (show) {
            apiClient.getCourses()
                .then((response) => setCourses(response.data.courses))
                .catch((error) => console.error("Failed to load courses:", error));
            setCourseId(user?.courseId || '');
        }
    }, [show, user?.courseId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!courseId) {
            toast.error("Please select a course.");
            return;
        }
        setLoading(true);
        try {
            const response = await apiClient.createTuitionRequest({ courseId, message });
            toast.success(response.message || "Request sent");
            setMessage('');
            setShow(false);
            fetchRequests();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to send request."));
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id, accept) => {
        setRespondingId(id);
        try {
            const response = await apiClient.respondTuition(id, accept);
            toast.success(response.message || "Response submitted");
            fetchRequests();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to respond."));
        } finally {
            setRespondingId(null);
        }
    };

    const pendingOffers = requests.filter((r) => r.status === "offered").length;

    return (
        <section id="tutor" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-10">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl"><span className="h-7 w-1.5 rounded-full bg-primary" />Hire a Tutor</h2>
            <p className="mt-2 text-muted-foreground">Request a tutor for any course — we&apos;ll notify you when one is found.</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, desc }, i) => (
                    <div key={title} className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/40 p-4">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                            <Icon className="size-4" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold"><span className="text-primary">{i + 1}.</span> {title}</p>
                            <p className="text-xs text-muted-foreground">{desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">My Requests</p>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{requests.length}</span>
                    {pendingOffers > 0 && (
                        <span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                            {pendingOffers} offer{pendingOffers > 1 ? "s" : ""} waiting
                        </span>
                    )}
                </div>
                <Button onClick={() => setShow(true)} className="shadow-lg shadow-primary/20">
                    <GraduationCap /> Hire a Tutor
                </Button>
            </div>

            <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
                {requests.length === 0 && (
                    <div className="col-span-full flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/80 px-6 py-12 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                            <GraduationCap className="size-6" />
                        </span>
                        <p className="font-semibold">No tutor requests yet</p>
                        <p className="max-w-sm text-sm text-muted-foreground">Need one-on-one help? Send a request and tutors for your course will make you an offer.</p>
                        <Button variant="outline" onClick={() => setShow(true)}><Send /> Send your first request</Button>
                    </div>
                )}
                {requests.map((req) => {
                    const st = STATUS_STYLE[req.status] || STATUS_STYLE.open;
                    const StatusIcon = st.icon;
                    return (
                        <div key={req._id} className="relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/60 p-5 pl-6 transition hover:border-primary/30">
                            <span className={`absolute inset-y-0 left-0 w-1 ${st.bar}`} />
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-2">
                                    <BookOpen className="size-4 shrink-0 text-primary" />
                                    <p className="truncate font-bold">{req.courseId?.title || "Course"}</p>
                                </div>
                                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.chip}`}>
                                    <StatusIcon className="size-3" /> {st.label}
                                </span>
                            </div>
                            {req.message && (
                                <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                                    <MessageSquareText className="mt-0.5 size-4 shrink-0" />
                                    <span className="line-clamp-2">{req.message}</span>
                                </p>
                            )}
                            {(req.status === "offered" || req.status === "accepted") && req.tutorId && (
                                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/40 p-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-primary-foreground">
                                            {(req.tutorId?.fullName || "T").split(" ").map((w) => w[0]).slice(0, 2).join("")}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">{req.tutorId?.fullName}</p>
                                            <p className="text-xs text-muted-foreground">Tutor</p>
                                        </div>
                                    </div>
                                    {req.price != null && (
                                        <span className="flex items-center text-lg font-extrabold text-primary">
                                            <IndianRupee className="size-4" />{req.price}
                                        </span>
                                    )}
                                </div>
                            )}
                            {req.status === "offered" && (
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <Button
                                        size="sm"
                                        disabled={respondingId === req._id}
                                        onClick={() => handleRespond(req._id, true)}
                                    >
                                        {respondingId === req._id ? <Loader2 className="animate-spin" /> : <Check />} Accept
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="hover:border-destructive/50 hover:text-destructive"
                                        disabled={respondingId === req._id}
                                        onClick={() => handleRespond(req._id, false)}
                                    >
                                        <X /> Reject
                                    </Button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <Dialog open={show} onOpenChange={setShow}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hire a Tutor</DialogTitle>
                        <DialogDescription>
                            Pick a course and we&apos;ll find a tutor for you.
                        </DialogDescription>
                    </DialogHeader>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <Label>Course</Label>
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
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">What do you need help with? (optional)</Label>
                            <Textarea
                                id="message"
                                rows={3}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="e.g. Need help with React hooks and system design"
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : <Send />}
                            Submit Request
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </section>
    );
}

export default HireTutor;