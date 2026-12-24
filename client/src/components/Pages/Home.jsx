"use client";

import { useRouter } from "next/navigation";
import { Users, BookOpen, Share2, Bot, Rocket, GraduationCap, Flame, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import Nav from "@/components/Navbar/Nav.jsx";
import Footer from "@/components/Footer/Footer.jsx";
import { useAuth } from "@/context/AuthContext.jsx";

const features = [
    { icon: Users, title: "Recruiter Network", desc: "Store HR contacts with company details, interview status and personal notes." },
    { icon: BookOpen, title: "Prep Logs", desc: "Log what you studied and for how long — share your journey with the community." },
    { icon: Flame, title: "Streaks & Progress", desc: "Stay consistent with streak counters, time invested and active-day tracking." },
    { icon: Share2, title: "Course Resources", desc: "Crowdsource questions, notes and links curated for the course you're preparing for." },
    { icon: GraduationCap, title: "Hire a Tutor", desc: "Request one-on-one tutoring and get matched with tutors who accept your course." },
    { icon: Bot, title: "AI Interview Buddy", desc: "Practice mock interview questions and get instant feedback, anytime." },
];

const steps = [
    { title: "Create your account", desc: "Sign up as a student or a tutor and pick the course you're preparing for." },
    { title: "Prepare every day", desc: "Log sessions, save recruiter contacts and explore shared resources." },
    { title: "Get hired", desc: "Practice with AI, learn from tutors and walk into interviews ready." },
];

function Home() {
    const router = useRouter();
    const { user } = useAuth();
    const primaryCta = user ? () => router.push('/dashboard') : () => router.push('/registration');

    return (
        <div className="flex min-h-screen flex-col">
            <Nav />

            <section className="relative overflow-hidden">
                <div className="grid-bg pointer-events-none absolute inset-0" />
                <div className="relative mx-auto max-w-5xl px-6 pb-20 pt-24 text-center sm:pt-32">
                    <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
                        <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                        Exam & placement prep, all in one place
                    </span>
                    <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
                        Turn <span className="text-gradient">Hustle</span>
                        <br />Into <span className="text-gradient">Hires</span>
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                        The community platform for job hunters to store recruiter contacts, track prep logs,
                        share resources, find tutors and practice with an AI interview buddy.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                        <Button size="lg" className="h-12 px-6 text-base shadow-lg shadow-primary/20" onClick={primaryCta}>
                            <Rocket /> {user ? "Go to Dashboard" : "Start Your Journey Free"}
                        </Button>
                        {!user && (
                            <Button size="lg" variant="outline" className="h-12 px-6 text-base" onClick={() => router.push('/login')}>
                                I already have an account <ArrowRight />
                            </Button>
                        )}
                    </div>
                    <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {["Free to use", "For students & tutors", "AI-powered practice"].map((t) => (
                            <span key={t} className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="size-4 text-primary" /> {t}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-y border-border/60 bg-card/30 px-6 py-20">
                <div className="mx-auto max-w-6xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Features</p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Everything you need to land your dream job
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            PrepYatra brings together the tools and community support for a successful job hunt.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div
                                key={title}
                                className="group rounded-2xl border border-border/60 bg-card/60 p-6 transition hover:-translate-y-1 hover:border-primary/40 hover:bg-card"
                            >
                                <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                                    <Icon className="size-5" />
                                </div>
                                <p className="text-lg font-bold">{title}</p>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="px-6 py-20">
                <div className="mx-auto max-w-5xl">
                    <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">How it works</h2>
                    <div className="mt-12 grid gap-6 sm:grid-cols-3">
                        {steps.map(({ title, desc }, i) => (
                            <div key={title} className="rounded-2xl border border-border/60 p-6">
                                <span className="text-4xl font-extrabold text-primary/80">0{i + 1}</span>
                                <p className="mt-3 text-lg font-bold">{title}</p>
                                <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 flex flex-col items-center gap-4 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-card to-card p-10 text-center">
                        <h3 className="text-2xl font-extrabold sm:text-3xl">Your journey to success starts here</h3>
                        <p className="max-w-lg text-muted-foreground">Join PrepYatra today and make every day of preparation count.</p>
                        <Button size="lg" className="h-12 px-6 text-base" onClick={primaryCta}>
                            {user ? "Open Dashboard" : "Create Free Account"} <ArrowRight />
                        </Button>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}

export default Home;
