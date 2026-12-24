"use client";

import { useRouter } from "next/navigation";
import { Bot, ArrowRight, Users, BookOpen, Share2, Flame, GraduationCap, ClipboardList } from "lucide-react";
import Recruiter from "@/components/Sections/Recruiter.jsx"
import PrepLogs from "@/components/Sections/PrepLogs.jsx"
import Resource from "@/components/Sections/Resource.jsx"
import Progress from "@/components/Sections/Progress.jsx"
import AiInterview from "@/components/Sections/AiInterview.jsx"
import HireTutor from "@/components/Sections/HireTutor.jsx"
import TutorRequests from "@/components/Sections/TutorRequests.jsx"
import Nav from '@/components/Navbar/Nav.jsx';
import Footer from '@/components/Footer/Footer.jsx';
import { Button } from "@/components/ui/button.jsx";
import { useAuth } from '@/context/AuthContext.jsx';

const studentLinks = [
    { id: "recruiters", label: "Recruiters", icon: Users },
    { id: "preplogs", label: "Prep Logs", icon: BookOpen },
    { id: "resources", label: "Resources", icon: Share2 },
    { id: "progress", label: "Progress", icon: Flame },
    { id: "tutor", label: "Hire a Tutor", icon: GraduationCap },
    { id: "ai", label: "AI Buddy", icon: Bot },
];

const tutorLinks = [
    { id: "requests", label: "Tuition Requests", icon: ClipboardList },
    { id: "ai", label: "AI Buddy", icon: Bot },
];

function greeting() {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
}

function Dashboard() {
    const router = useRouter();
    const { user } = useAuth();
    const isTutor = user?.role === 'tutor';
    const name = (user?.fullName || user?.username || "").split(" ")[0];
    const links = isTutor ? tutorLinks : studentLinks;

    const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

    return (
        <div className="flex min-h-screen flex-col">
            <Nav />
            <div className="mx-auto w-full max-w-6xl px-6 pt-10">
                <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/15 via-card to-card p-8 sm:p-10">
                    <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
                    <div className="relative flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
                                {user?.role || "member"} dashboard
                            </span>
                            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                                {greeting()}{name ? `, ${name}` : ""} 👋
                            </h1>
                            <p className="mt-2 max-w-xl text-muted-foreground">
                                {isTutor
                                    ? "Review open tuition requests and manage the courses you've accepted."
                                    : "Keep your streak alive — log today's prep, track recruiters and level up your skills."}
                            </p>
                        </div>
                        <Button size="lg" className="shadow-lg shadow-primary/20" onClick={() => router.push('/chat')}>
                            <Bot /> Practice with AI <ArrowRight />
                        </Button>
                    </div>
                </div>

                <nav className="sticky top-[65px] z-30 -mx-6 mt-6 overflow-x-auto bg-background/70 px-6 py-3 backdrop-blur-xl">
                    <div className="flex gap-2">
                        {links.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => jump(id)}
                                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/60 px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                            >
                                <Icon className="size-4" /> {label}
                            </button>
                        ))}
                    </div>
                </nav>
            </div>
            <div className="space-y-12 py-10">
                {isTutor ? (
                    <TutorRequests />
                ) : (
                    <>
                        <Recruiter />
                        <PrepLogs />
                        <Resource />
                        <Progress />
                        <HireTutor />
                    </>
                )}
                <AiInterview />
            </div>
            <Footer />
        </div>
    );
}

export default Dashboard;
