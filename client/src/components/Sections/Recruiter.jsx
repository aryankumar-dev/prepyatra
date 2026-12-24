"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mail, Phone, Pencil, Trash2, Plus } from "lucide-react";
import RecruiterModal from '@/components/Sections/RecruiterModal.jsx';
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table.jsx";
import apiClient from '@/services/apiClient';

const STATUS_VARIANT = {
    screening: "secondary",
    in_progress: "outline",
    interviewing: "default",
    offer_letter: "default",
    rejected: "destructive",
};

function Recruiter() {
    const [show, setShow] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [contacts, setContacts] = useState([]);

    const fetchContacts = async () => {
        try {
            const response = await apiClient.getMyRecruiterNetwork();
            setContacts(response.data);
        } catch (error) {
            console.error("Error fetching contacts:", error);
            toast.error("Failed to load recruiter contacts.");
        }
    };

    const handleDelete = async (id) => {
        try {
            await apiClient.deleteRecruiterNetwork(id);
            toast.success("Contact deleted");
            fetchContacts();
        } catch (error) {
            console.error("Delete failed:", error);
            toast.error("Failed to delete contact.");
        }
    };

    const handleAddShow = () => {
        setEditMode(false);
        setSelectedContact(null);
        setShow(true);
    };

    const handleEditShow = (contact) => {
        setEditMode(true);
        setSelectedContact(contact);
        setShow(true);
    };

    const handleClose = () => {
        setShow(false);
        setEditMode(false);
        setSelectedContact(null);
        fetchContacts();
    };

    useEffect(() => { fetchContacts(); }, []);

    return (
        <section id="recruiters" className="scroll-mt-24 mx-auto max-w-6xl px-6">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl"><span className="h-7 w-1.5 rounded-full bg-primary" />Recruiter Contacts</h2>
            <p className="mt-2 text-muted-foreground">Never lose track of your valuable recruiter connections.</p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2"><p className="font-bold">Active Contacts</p><span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{contacts.length}</span></div>
                <Button onClick={handleAddShow} className="shadow-lg shadow-primary/20">
                    <Plus /> Add New Contact
                </Button>
                <RecruiterModal
                    show={show}
                    handleClose={handleClose}
                    editMode={editMode}
                    contact={selectedContact}
                />
            </div>

            <div className="mt-4 overflow-x-auto rounded-2xl border border-border/60 bg-card/40">
                <Table>
                    <TableHeader className="bg-muted/40">
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Position</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Follow Up</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Contacts</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {contacts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">No recruiter contacts yet — click <span className="font-semibold text-primary">Add New Contact</span> to save your first one.</TableCell>
                            </TableRow>
                        )}
                        {contacts.map(contact => (
                            <TableRow key={contact._id}>
                                <TableCell className="font-medium">{contact.name}</TableCell>
                                <TableCell>{contact.company}</TableCell>
                                <TableCell>{contact.appliedFor}</TableCell>
                                <TableCell className="text-muted-foreground">{contact.email}</TableCell>
                                <TableCell className="whitespace-nowrap">{contact.followUpDate || "—"}</TableCell>
                                <TableCell>
                                    <Badge variant={STATUS_VARIANT[contact.status] || "secondary"}>{contact.status}</Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button size="icon-sm" variant="outline" asChild>
                                            <a href={`mailto:${contact.email}`}><Mail /></a>
                                        </Button>
                                        {contact.phone ? (
                                            <Button size="icon-sm" variant="outline" asChild>
                                                <a href={`tel:${contact.phone}`}><Phone /></a>
                                            </Button>
                                        ) : (
                                            <Button size="icon-sm" variant="outline" disabled><Phone /></Button>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-1">
                                        <Button size="icon-sm" variant="outline" onClick={() => handleEditShow(contact)}>
                                            <Pencil />
                                        </Button>
                                        <Button size="icon-sm" variant="destructive" onClick={() => handleDelete(contact._id)}>
                                            <Trash2 />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}

export default Recruiter;