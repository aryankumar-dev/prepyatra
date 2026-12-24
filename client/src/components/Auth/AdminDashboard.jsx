"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Users, GraduationCap, BookOpen, Handshake, Plus, Loader2, Ban, ShieldCheck, MailQuestion, Check, X, CalendarCheck, Clock, Inbox, Search, FilterX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog.jsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table.jsx";
import Nav from '@/components/Navbar/Nav.jsx';
import Footer from '@/components/Footer/Footer.jsx';
import apiClient from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext.jsx';
import { getErrorMessage, getFieldErrors } from '@/lib/form-errors.js';

const ROLE_VARIANT = {
    admin: "default",
    tutor: "secondary",
    student: "outline",
};

const SectionTitle = ({ children, count }) => (
    <h2 className="flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
        <span className="h-6 w-1.5 rounded-full bg-primary" />
        {children}
        {count !== undefined && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{count}</span>
        )}
    </h2>
);

const EmptyRow = ({ cols, text }) => (
    <TableRow>
        <TableCell colSpan={cols} className="py-10 text-center text-muted-foreground">{text}</TableCell>
    </TableRow>
);

function AdminDashboard() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [unblockRequests, setUnblockRequests] = useState([]);
    const [pendingOffers, setPendingOffers] = useState([]);
    const [openOffers, setOpenOffers] = useState([]);
    const [showAddCourse, setShowAddCourse] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [actioningId, setActioningId] = useState(null);
    const [selectedSections, setSelectedSections] = useState([]);
    const [userQuery, setUserQuery] = useState("");

    const fetchAll = () => {
        apiClient.getAdminStats().then((res) => setStats(res.data)).catch((error) => console.error(error));
        apiClient.getAdminUsers().then((res) => setUsers(res.data)).catch((error) => console.error(error));
        apiClient.getAdminAppointments().then((res) => setAppointments(res.data)).catch((error) => console.error(error));
        apiClient.getCourses().then((res) => setCourses(res.data.courses)).catch((error) => console.error(error));
        apiClient.getUnblockRequests().then((res) => setUnblockRequests(res.data)).catch((error) => console.error(error));
        apiClient.getPendingOffers().then((res) => setPendingOffers(res.data)).catch((error) => console.error(error));
        apiClient.getOpenOffers().then((res) => setOpenOffers(res.data)).catch((error) => console.error(error));
    };

    useEffect(() => {
        if (user?.role === 'admin') fetchAll();
    }, [user?.role]);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'admin')) {
            router.replace('/dashboard');
        }
    }, [authLoading, user, router]);

    if (authLoading || !user || user.role !== 'admin') return null;

    const handleAddCourse = async (e) => {
        e.preventDefault();
        setLoading(true);
        setFieldErrors({});
        try {
            const response = await apiClient.createCourse({ title, description });
            toast.success(response.message || "Course added");
            setTitle('');
            setDescription('');
            setShowAddCourse(false);
            fetchAll();
        } catch (error) {
            setFieldErrors(getFieldErrors(error));
            toast.error(getErrorMessage(error, "Failed to add course."));
        } finally {
            setLoading(false);
        }
    };

    const handleBlockToggle = async (targetUser) => {
        setActioningId(targetUser._id);
        try {
            if (targetUser.isBlocked) {
                await apiClient.unblockUser(targetUser._id);
                toast.success(`${targetUser.fullName} unblocked`);
            } else {
                await apiClient.blockUser(targetUser._id);
                toast.success(`${targetUser.fullName} blocked`);
            }
            fetchAll();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to update user."));
        } finally {
            setActioningId(null);
        }
    };

    const handleUnblockRequestUnblock = async (request) => {
        setActioningId(request._id);
        try {
            await apiClient.unblockUser(request.userId._id);
            toast.success("User unblocked");
            fetchAll();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to unblock user."));
        } finally {
            setActioningId(null);
        }
    };

    const handleDenyRequest = async (request) => {
        setActioningId(request._id);
        try {
            await apiClient.denyUnblockRequest(request._id);
            toast.success("Request denied");
            fetchAll();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to deny request."));
        } finally {
            setActioningId(null);
        }
    };

    const statCards = stats ? [
        { icon: Users, label: "Total Users", value: stats.totalUsers, section: "users" },
        { icon: GraduationCap, label: "Students", value: stats.totalStudents, section: "users" },
        { icon: Handshake, label: "Tutors", value: stats.totalTutors, section: "users" },
        { icon: BookOpen, label: "Courses", value: stats.totalCourses, section: "courses" },
        { icon: CalendarCheck, label: "Appointments", value: stats.totalAppointments, section: "appointments" },
        { icon: Inbox, label: "Open Offers", value: stats.totalOpenRequests, section: "openOffers" },
        { icon: Clock, label: "Pending Offers", value: stats.totalOfferedRequests, section: "pendingOffers" },
        { icon: Ban, label: "Blocked Users", value: stats.totalBlockedUsers, section: "users" },
        { icon: MailQuestion, label: "Unblock Requests", value: stats.pendingUnblockRequests, section: "unblockRequests" },
    ] : [];

    const handleStatClick = (section) => {
        setSelectedSections((prev) =>
            prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
        );
    };

    const q = userQuery.trim().toLowerCase();
    const filteredUsers = q
        ? users.filter((u) => [u.fullName, u.email, u.role, u.courseId?.title].some((v) => v?.toLowerCase().includes(q)))
        : users;

    const isSectionVisible = (section) => selectedSections.length === 0 || selectedSections.includes(section);

    return (
        <div className="min-h-screen">
            <Nav />
            <div className="mx-auto max-w-6xl px-6 py-10">
                <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-primary/15 via-card to-card p-8 sm:p-10">
                    <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
                    <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                            <ShieldCheck className="size-3.5" /> Admin
                        </span>
                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Admin Dashboard</h1>
                        <p className="mt-2 text-muted-foreground">Manage courses, users and monitor platform activity.</p>
                    </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground">
                        {selectedSections.length ? `Showing ${selectedSections.length} filtered section${selectedSections.length > 1 ? "s" : ""}` : "Click a card to filter sections"}
                    </p>
                    {selectedSections.length > 0 && (
                        <Button size="sm" variant="ghost" onClick={() => setSelectedSections([])}>
                            <FilterX /> Clear filter
                        </Button>
                    )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {statCards.map(({ icon: Icon, label, value, section }) => {
                        const active = selectedSections.includes(section);
                        return (
                            <button
                                key={label}
                                type="button"
                                onClick={() => handleStatClick(section)}
                                className={`group flex items-center gap-3 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-primary/40 ${active ? "border-primary bg-primary/10" : "border-border/60 bg-card/60"}`}
                            >
                                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition ${active ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary group-hover:bg-primary group-hover:text-primary-foreground"}`}>
                                    <Icon className="size-5" />
                                </span>
                                <span>
                                    <span className="block text-2xl font-extrabold leading-none">{value ?? 0}</span>
                                    <span className="mt-1 block text-xs text-muted-foreground">{label}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>

                {isSectionVisible("courses") && <section className="mt-12">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <SectionTitle count={courses.length}>Courses</SectionTitle>
                        <Button onClick={() => setShowAddCourse(true)}>
                            <Plus /> Add Course
                        </Button>
                    </div>
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-border/60 bg-card/40">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Created</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {courses.length === 0 && <EmptyRow cols={3} text="No courses yet." />}
                                {courses.map((course) => (
                                    <TableRow key={course._id}>
                                        <TableCell className="font-medium">{course.title}</TableCell>
                                        <TableCell className="max-w-md truncate text-muted-foreground">{course.description || "—"}</TableCell>
                                        <TableCell>{new Date(course.createdAt).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </section>}

                {isSectionVisible("users") && <section className="mt-12">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <SectionTitle count={filteredUsers.length}>All Users</SectionTitle>
                        <div className="relative w-full sm:w-72">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input className="pl-9" placeholder="Search name, email, role..." value={userQuery} onChange={(e) => setUserQuery(e.target.value)} />
                        </div>
                    </div>
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-border/60 bg-card/40">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.length === 0 && <EmptyRow cols={7} text="No users found." />}
                                {filteredUsers.map((u) => (
                                    <TableRow key={u._id}>
                                        <TableCell className="font-medium">{u.fullName}</TableCell>
                                        <TableCell>{u.email}</TableCell>
                                        <TableCell><Badge variant={ROLE_VARIANT[u.role]}>{u.role}</Badge></TableCell>
                                        <TableCell>{u.courseId?.title || "—"}</TableCell>
                                        <TableCell>
                                            <Badge variant={u.isBlocked ? "destructive" : "secondary"}>
                                                {u.isBlocked ? "blocked" : "active"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            {u.role !== 'admin' && (
                                                <Button
                                                    size="sm"
                                                    variant={u.isBlocked ? "outline" : "destructive"}
                                                    disabled={actioningId === u._id}
                                                    onClick={() => handleBlockToggle(u)}
                                                >
                                                    {u.isBlocked ? <ShieldCheck /> : <Ban />}
                                                    {u.isBlocked ? "Unblock" : "Block"}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </section>}

                {isSectionVisible("openOffers") && <section className="mt-12">
                    <SectionTitle count={openOffers.length}>Open Offers</SectionTitle>
                    <div className="mt-4 space-y-3">
                        {openOffers.length === 0 && (
                            <Card className="border-dashed bg-transparent">
                                <CardContent className="py-8 text-center text-muted-foreground">
                                    No open offers.
                                </CardContent>
                            </Card>
                        )}
                        {openOffers.map((offer) => (
                            <Card key={offer._id} className="bg-card/60 transition hover:border-primary/40">
                                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="font-bold">{offer.courseId?.title}</p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Student: {offer.studentId?.fullName} ({offer.studentId?.email})
                                        </p>
                                        {offer.message && (
                                            <p className="mt-1 text-sm text-muted-foreground">{offer.message}</p>
                                        )}
                                    </div>
                                    <Badge variant="outline">Open</Badge>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>}

                {isSectionVisible("pendingOffers") && <section className="mt-12">
                    <SectionTitle count={pendingOffers.length}>Pending Offers</SectionTitle>
                    <div className="mt-4 space-y-3">
                        {pendingOffers.length === 0 && (
                            <Card className="border-dashed bg-transparent">
                                <CardContent className="py-8 text-center text-muted-foreground">
                                    No pending offers.
                                </CardContent>
                            </Card>
                        )}
                        {pendingOffers.map((offer) => (
                            <Card key={offer._id} className="bg-card/60 transition hover:border-primary/40">
                                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="font-bold">{offer.courseId?.title}</p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Student: {offer.studentId?.fullName} ({offer.studentId?.email})
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Tutor: {offer.tutorId?.fullName} ({offer.tutorId?.email})
                                        </p>
                                    </div>
                                    <Badge variant="secondary">₹{offer.price}</Badge>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>}

                {isSectionVisible("unblockRequests") && <section className="mt-12">
                    <SectionTitle count={unblockRequests.length}>Unblock Requests</SectionTitle>
                    <div className="mt-4 space-y-3">
                        {unblockRequests.length === 0 && (
                            <Card className="border-dashed bg-transparent">
                                <CardContent className="py-8 text-center text-muted-foreground">
                                    No pending unblock requests.
                                </CardContent>
                            </Card>
                        )}
                        {unblockRequests.map((req) => (
                            <Card key={req._id} className="bg-card/60 transition hover:border-primary/40">
                                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="font-bold">{req.userId?.fullName} ({req.userId?.email})</p>
                                        <p className="mt-1 text-sm text-muted-foreground">{req.message}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            disabled={actioningId === req._id}
                                            onClick={() => handleUnblockRequestUnblock(req)}
                                        >
                                            <Check /> Unblock
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            disabled={actioningId === req._id}
                                            onClick={() => handleDenyRequest(req)}
                                        >
                                            <X /> Deny
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>}

                {isSectionVisible("appointments") && <section className="mt-12">
                    <SectionTitle count={appointments.length}>Appointments</SectionTitle>
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-border/60 bg-card/40">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Tutor</TableHead>
                                    <TableHead>Course</TableHead>
                                    <TableHead>Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {appointments.length === 0 && <EmptyRow cols={4} text="No appointments yet." />}
                                {appointments.map((a) => (
                                    <TableRow key={a._id}>
                                        <TableCell>{a.studentId?.fullName}</TableCell>
                                        <TableCell>{a.tutorId?.fullName}</TableCell>
                                        <TableCell>{a.courseId?.title}</TableCell>
                                        <TableCell>₹{a.price}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </section>}
            </div>

            <Dialog open={showAddCourse} onOpenChange={setShowAddCourse}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Course</DialogTitle>
                        <DialogDescription>Add a new course for students to select.</DialogDescription>
                    </DialogHeader>
                    <form className="space-y-4" onSubmit={handleAddCourse}>
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                aria-invalid={!!fieldErrors.title}
                                required
                            />
                            {fieldErrors.title && <p className="text-sm text-destructive">{fieldErrors.title}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="animate-spin" />}
                            Add Course
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            <Footer />
        </div>
    );
}

export default AdminDashboard;