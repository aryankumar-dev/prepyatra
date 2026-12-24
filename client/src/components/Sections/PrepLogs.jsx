"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Clock, Calendar } from "lucide-react";
import PrepModal from '@/components/Sections/PrepModal.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import apiClient from '@/services/apiClient';
import { PREP_LOGS_UPDATED } from "@/lib/events.js";

function PrepLogs() {
    const [show, setShow] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedLog, setSelectedLog] = useState(null);
    const [logs, setLogs] = useState([]);

    const handleClose = () => {
        setShow(false);
        setEditMode(false);
        setSelectedLog(null);
    };

    const handleShow = () => {
        setEditMode(false);
        setSelectedLog(null);
        setShow(true);
    };

    const handleEditShow = (log) => {
        setSelectedLog(log);
        setEditMode(true);
        setShow(true);
    };

    const fetchLogs = async () => {
        try {
            const response = await apiClient.getMyPrepLogs();
            setLogs(response.data);
            window.dispatchEvent(new Event(PREP_LOGS_UPDATED));
        } catch (error) {
            console.error("Error fetching prep logs:", error);
            toast.error("Failed to load prep logs.");
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleDelete = async (id) => {
        try {
            await apiClient.deletePrepLog(id);
            toast.success("Prep log deleted");
            fetchLogs();
        } catch (error) {
            console.error("Error deleting prep log:", error);
            toast.error("Failed to delete prep log.");
        }
    };

    return (
        <section id="preplogs" className="scroll-mt-24 mx-auto max-w-6xl px-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl"><span className="h-7 w-1.5 rounded-full bg-primary" />Prep Logs</h2>
            <p className="mt-2 text-muted-foreground">Track your preparation journey, monitor progress, and never lose sight of your learning goals.</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <p className="font-bold">Your Sessions</p>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{logs.length}</span>
                </div>
                <Button onClick={handleShow} className="shadow-lg shadow-primary/20">
                    <Plus /> Add New Log
                </Button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {logs.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-border/80 px-6 py-12 text-center text-muted-foreground">
                        No prep logs yet — log your first study session to start your streak.
                    </div>
                )}
                {logs.map(log => (
                    <Card key={log._id} className="bg-card/60 transition hover:-translate-y-0.5 hover:border-primary/40">
                        <CardContent>
                            <h5 className="text-lg font-bold">{log.title}</h5>
                            <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{log.description}</p>
                            <div className="mt-4 flex flex-wrap gap-2 text-xs">
                                <span className="flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 font-semibold text-primary"><Clock className="size-3.5" /> {log.timespend} mins</span>
                                <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-muted-foreground"><Calendar className="size-3.5" /> {new Date(log.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <Button size="sm" variant="outline" className="w-full" onClick={() => handleEditShow(log)}>
                                    <Pencil /> Edit
                                </Button>
                                <Button size="sm" variant="outline" className="w-full hover:border-destructive/50 hover:text-destructive" onClick={() => handleDelete(log._id)}>
                                    <Trash2 /> Delete
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <PrepModal
                show={show}
                handleClose={() => { handleClose(); fetchLogs(); }}
                editMode={editMode}
                log={selectedLog}
            />
        </section>
    );
}

export default PrepLogs;