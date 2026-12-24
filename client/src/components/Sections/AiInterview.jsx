"use client";

import { useRouter } from "next/navigation";
import { Bot, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";

function AiInterview() {
    const router = useRouter();

    return (
        <section id="ai" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-10">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl"><span className="h-7 w-1.5 rounded-full bg-primary" />AI Interview Buddy</h2>
            <p className="mt-2 text-muted-foreground">Practice interview questions, get unstuck on tricky topics, and stay motivated — powered by AI.</p>

            <Card className="mt-6 border-primary/30 bg-gradient-to-br from-primary/15 via-card to-card">
                <CardContent className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Bot className="size-6" />
                        </div>
                        <div>
                            <p className="font-bold">Ready for a mock round?</p>
                            <p className="text-sm text-muted-foreground">Ask interview questions and get instant AI feedback, anytime.</p>
                        </div>
                    </div>
                    <Button size="lg" className="shadow-lg shadow-primary/20" onClick={() => router.push('/chat')}>
                        Start Chatting <ArrowRight />
                    </Button>
                </CardContent>
            </Card>
        </section>
    );
}

export default AiInterview;