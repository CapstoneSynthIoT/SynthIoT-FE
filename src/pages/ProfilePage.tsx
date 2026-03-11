import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";
import logoText from "@/assets/Screenshot_2026-02-11_150622-removebg-preview.png";

// ─── Sub-components ──────────────────────────────────────────────────────────

function ProfileHeader({ user }: { user: { name: string; email: string; avatarInitials: string } }) {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
            <div className="container mx-auto flex h-20 items-center justify-between px-6">
                {/* Logo */}
                <Link to="/" className="flex items-center cursor-pointer">
                    <img src={logo} alt="SynthIoT S Logo" className="h-16 w-16" />
                    <img src={logoText} alt="ynthiot text" className="h-12 -ml-5 relative top-2" />
                </Link>

                {/* Right side */}
                <div className="flex items-center gap-4">

                    {/* Avatar + menu */}
                    <div className="relative">
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card px-3 py-2 transition-all hover:border-primary/40 hover:bg-muted"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-sm font-bold text-primary">
                                {user.avatarInitials}
                            </div>
                            <span className="hidden text-sm font-medium text-foreground sm:block">{user.name}</span>
                            <svg className={`h-4 w-4 text-muted-foreground transition-transform ${menuOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>

                        {menuOpen && (
                            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border/60 bg-card shadow-2xl overflow-hidden animate-in">
                                <div className="border-b border-border/50 px-4 py-3">
                                    <p className="text-sm font-semibold text-foreground">{user.name}</p>
                                    <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                                <div className="p-1.5">
                                    <Link to="/home" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted">
                                        <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Home
                                    </Link>
                                    <Link to="/projects" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted">
                                        <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                        Projects
                                    </Link>
                                    <div className="my-1 border-t border-border/50" />
                                    <button
                                        onClick={() => {
                                            localStorage.removeItem("token");
                                            localStorage.removeItem("user");
                                            window.location.href = "/signin";
                                        }}
                                        className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
                                    >
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}


// ─── Section Card Wrapper ─────────────────────────────────────────────────────
function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="card-shine rounded-2xl border border-border/60 bg-card shadow-md">
            <div className="flex items-center gap-3 border-b border-border/50 px-6 py-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {icon}
                </div>
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
            </div>
            <div className="p-6">{children}</div>
        </div>
    );
}

// ─── Field Row ────────────────────────────────────────────────────────────────
function Field({
    label, value, type = "text", placeholder, onChange, readOnly = false,
}: {
    label: string; value: string; type?: string; placeholder?: string;
    onChange?: (v: string) => void; readOnly?: boolean;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
            <input
                type={type}
                value={value}
                readOnly={readOnly}
                onChange={(e) => onChange?.(e.target.value)}
                placeholder={placeholder}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 ${readOnly
                    ? "cursor-not-allowed border-border/40 bg-muted/40 text-muted-foreground"
                    : "border-input bg-background/60 focus:border-primary"
                    }`}
            />
        </div>
    );
}

// ─── Toast-like success banner ────────────────────────────────────────────────
function SaveBanner({ message, isError, onDismiss }: { message: string; isError?: boolean; onDismiss: () => void }) {
    return (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
            <div className={`flex items-center gap-3 rounded-xl border px-5 py-3 shadow-2xl backdrop-blur-sm ${isError ? 'border-destructive/30 bg-destructive/10' : 'border-emerald-400/30 bg-emerald-400/10'}`}>
                {isError ? (
                    <svg className="h-5 w-5 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <svg className="h-5 w-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                )}
                <span className={`text-sm font-medium ${isError ? 'text-destructive' : 'text-emerald-400'}`}>{message}</span>
                <button onClick={onDismiss} className={`ml-2 hover:brightness-150 ${isError ? 'text-destructive/60' : 'text-emerald-400/60'}`}>×</button>
            </div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const ProfilePage = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")!) : null;

    // Loading State
    const [isLoading, setIsLoading] = useState(true);

    // Personal Info State
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [bio, setBio] = useState("");
    const [location, setLocation] = useState("");
    const [joinedDate, setJoinedDate] = useState("Unknown");

    // Stats State
    const [stats, setStats] = useState({ projects: 0, dataPoints: 0 });

    // Password State
    const [currentPw, setCurrentPw] = useState("");
    const [newPw, setNewPw] = useState("");
    const [confirmPw, setConfirmPw] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [pwError, setPwError] = useState("");

    // UI state
    const [banner, setBanner] = useState<{ msg: string, isError: boolean } | null>(null);
    const [tab, setTab] = useState<"profile" | "security" | "danger">("profile");

    const showBanner = (msg: string, isError = false) => {
        setBanner({ msg, isError });
        setTimeout(() => setBanner(null), 3000);
    };

    // Initial Data Fetch
    useEffect(() => {
        if (!token || !storedUser?.uuid) {
            navigate("/signin");
            return;
        }

        const fetchUser = async () => {
            try {
                // Fetch User Info
                const userRes = await fetch(`${import.meta.env.VITE_API_URL}/users/${storedUser.uuid}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!userRes.ok) throw new Error("Failed to load user data");

                const data = await userRes.json();

                setName(data.name || "");
                setEmail(data.email || "");
                setPhone(data.phone_num || "");
                setBio(data.bio || "");
                setLocation(data.location || "");

                if (data.created_at) {
                    const date = new Date(data.created_at);
                    setJoinedDate(date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
                }

                // Fetch Stats
                try {
                    const projRes = await fetch(`${import.meta.env.VITE_API_URL}/projects/user/${storedUser.uuid}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (projRes.ok) {
                        const projectsList = await projRes.json();
                        const dpCount = projectsList.reduce((sum: number, p: any) => sum + (p.datapoints_count || 0), 0);
                        setStats({ projects: projectsList.length, dataPoints: dpCount });
                    }
                } catch (e) {
                    console.error("Could not load stats", e);
                }

            } catch (err) {
                console.error(err);
                showBanner("Failed to load profile data", true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [navigate, token, storedUser?.uuid]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${storedUser.uuid}`, {
                method: "PUT",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name, phone_num: phone, bio, location
                })
            });

            if (!res.ok) throw new Error("Update failed");

            const updatedData = await res.json();
            localStorage.setItem("user", JSON.stringify({ ...storedUser, name: updatedData.name }));
            showBanner("Profile updated successfully!");
        } catch (err) {
            console.error(err);
            showBanner("Failed to update profile", true);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPwError("");
        if (newPw.length < 6) { setPwError("Password must be at least 6 characters."); return; }
        if (newPw !== confirmPw) { setPwError("Passwords do not match."); return; }
        if (!currentPw) { setPwError("Please enter your current password."); return; }

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/change-password`, {
                method: "PUT",
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    current_password: currentPw,
                    new_password: newPw
                })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Failed to change password");
            }

            setCurrentPw(""); setNewPw(""); setConfirmPw("");
            showBanner("Password changed successfully!");
        } catch (err: any) {
            console.error(err);
            setPwError(err.message || "Failed to change password");
        }
    };

    const handleDeleteAccount = async () => {
        if (!confirm("Are you absolutely sure you want to delete your account? This action cannot be undone and will destroy all your projects.")) {
            return;
        }

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${storedUser.uuid}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!res.ok) throw new Error("Delete failed");

            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/signin");
        } catch (err) {
            console.error(err);
            showBanner("Failed to delete account", true);
        }
    };

    // Avatar colour derived from name
    const avatarColors = [
        "from-blue-500 to-indigo-600",
        "from-violet-500 to-purple-600",
        "from-emerald-500 to-teal-600",
    ];
    const colorIdx = (name || storedUser?.name || "U").charCodeAt(0) % avatarColors.length;

    const TABS = [
        { id: "profile", label: "Profile", icon: "👤" },
        { id: "security", label: "Security", icon: "🔒" },
        { id: "danger", label: "Danger Zone", icon: "⚠️" },
    ] as const;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center text-foreground">
                <p>Loading Profile...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <ProfileHeader user={{
                name: name || storedUser?.name || "User",
                email: email || storedUser?.email || "No email",
                avatarInitials: (name || storedUser?.name || "U").substring(0, 2).toUpperCase()
            }} />

            {/* Background effects */}
            <div className="pointer-events-none fixed inset-0" style={{ background: "var(--gradient-glow)" }} />
            <div className="pointer-events-none fixed right-1/4 top-1/3 h-80 w-80 animate-pulse-glow rounded-full bg-primary/5 blur-3xl" />
            <div className="pointer-events-none fixed left-1/4 bottom-1/4 h-64 w-64 animate-pulse-glow rounded-full bg-accent/5 blur-3xl" style={{ animationDelay: "2s" }} />

            <div className="relative mx-auto max-w-5xl px-6 pt-32 pb-16">

                {/* ── Breadcrumb ──────────────────────── */}
                <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
                    <Link to="/home" className="hover:text-foreground transition-colors">Home</Link>
                    <span>/</span>
                    <span className="text-foreground">Profile</span>
                </div>

                {/* ── Profile Hero Card ─────────────── */}
                <div className="card-shine mb-8 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xl">
                    {/* Top gradient strip */}
                    <div className="h-24 w-full bg-gradient-to-br from-primary/30 via-accent/20 to-transparent" />

                    <div className="px-8 pb-7">
                        {/* Avatar row — pulled up into the gradient strip with negative margin */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between -mt-10">
                            {/* Left: avatar + info */}
                            <div className="flex items-end gap-4">
                                {/* Avatar */}
                                <div className="relative shrink-0">
                                    <div className={`flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarColors[colorIdx]} text-2xl font-bold text-white shadow-xl ring-4 ring-card`}>
                                        {(name || storedUser?.name || "U").substring(0, 2).toUpperCase()}
                                    </div>
                                </div>

                                {/* Name & meta — sits beside avatar, aligned to bottom */}
                                <div className="pb-0.5">
                                    <h1 className="text-2xl font-bold text-foreground leading-tight">{name || storedUser?.name || "Unknown"}</h1>
                                    <p className="mt-0.5 text-sm text-muted-foreground">{email || storedUser?.email || "unknown@email.com"}</p>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className="text-xs text-muted-foreground">📍 {location || "Enter Location"}</span>
                                        <span className="text-xs text-muted-foreground">📝 {bio || "Enter Bio"}</span>
                                        <span className="hidden text-xs text-muted-foreground sm:inline">· Member since {joinedDate}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Account stats */}
                        <div className="mt-6 grid grid-cols-2 gap-3 max-w-sm">
                            {[
                                { label: "Projects", value: stats.projects },
                                { label: "Data Points", value: stats.dataPoints > 1000 ? `${(stats.dataPoints / 1000).toFixed(1)}k` : stats.dataPoints },
                            ].map((s) => (
                                <div key={s.label} className="rounded-xl bg-background/50 border border-border/40 px-4 py-3 text-center">
                                    <p className="text-xl font-bold text-primary">{s.value}</p>
                                    <p className="text-xs text-muted-foreground">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Tab Nav ───────────────────────── */}
                <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-border/60 bg-card p-1">
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id as any)}
                            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all ${tab === t.id
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            <span>{t.icon}</span>
                            <span className="hidden sm:inline">{t.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── Tab: Profile ──────────────────── */}
                {tab === "profile" && (
                    <form onSubmit={handleSaveProfile} className="space-y-6">
                        <SectionCard title="Personal Information" icon={
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        }>
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Full Name" value={name} onChange={setName} placeholder="Your full name" />
                                <Field label="Email" value={email} readOnly placeholder="your@email.com" />
                                <Field label="Phone Number" value={phone} onChange={setPhone} placeholder="+1 (555) 000-0000" />
                                <Field label="Location" value={location} onChange={setLocation} placeholder="City, Country" />
                            </div>

                            {/* Bio */}
                            <div className="mt-5">
                                <label className="mb-1.5 block text-sm font-medium text-foreground">Bio</label>
                                <textarea
                                    rows={3}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    placeholder="A short description about yourself..."
                                    className="w-full resize-none rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                                <p className="mt-1 text-right text-xs text-muted-foreground">{bio.length}/300</p>
                            </div>
                        </SectionCard>

                        <div className="flex justify-end">
                            <button type="submit" className="rounded-xl bg-primary px-7 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 glow-primary">
                                Save Changes
                            </button>
                        </div>
                    </form>
                )}

                {/* ── Tab: Security ─────────────────── */}
                {tab === "security" && (
                    <form onSubmit={handleChangePassword} className="space-y-6">
                        <SectionCard title="Change Password" icon={
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        }>
                            <div className="space-y-5">
                                {/* Current password */}
                                {[
                                    { label: "Current Password", value: currentPw, setter: setCurrentPw, show: showCurrent, toggle: setShowCurrent },
                                    { label: "New Password", value: newPw, setter: setNewPw, show: showNew, toggle: setShowNew },
                                    { label: "Confirm Password", value: confirmPw, setter: setConfirmPw, show: showConfirm, toggle: setShowConfirm },
                                ].map((f) => (
                                    <div key={f.label}>
                                        <label className="mb-1.5 block text-sm font-medium text-foreground">{f.label}</label>
                                        <div className="relative">
                                            <input
                                                type={f.show ? "text" : "password"}
                                                value={f.value}
                                                onChange={(e) => f.setter(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 pr-11 text-sm text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => f.toggle(!f.show)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    {f.show
                                                        ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                        : <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></>
                                                    }
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {/* Password strength indicator */}
                                {newPw.length > 0 && (
                                    <div>
                                        <div className="mb-1 flex items-center justify-between">
                                            <span className="text-xs text-muted-foreground">Password strength</span>
                                            <span className={`text-xs font-medium ${newPw.length >= 12 ? "text-emerald-400" :
                                                newPw.length >= 8 ? "text-amber-400" : "text-red-400"
                                                }`}>
                                                {newPw.length >= 12 ? "Strong" : newPw.length >= 8 ? "Fair" : "Weak"}
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={`h-full rounded-full transition-all ${newPw.length >= 12 ? "bg-emerald-400 w-full" :
                                                    newPw.length >= 8 ? "bg-amber-400 w-2/3" : "bg-red-400 w-1/3"
                                                    }`}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Error */}
                                {pwError && (
                                    <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                                        <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                        {pwError}
                                    </div>
                                )}
                            </div>
                        </SectionCard>

                        <div className="flex justify-end">
                            <button type="submit" className="rounded-xl bg-primary px-7 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 glow-primary">
                                Update Password
                            </button>
                        </div>
                    </form>
                )}

                {/* ── Tab: Danger Zone ──────────────── */}
                {tab === "danger" && (
                    <div className="space-y-6">
                        <SectionCard title="Danger Zone" icon={
                            <svg className="h-4 w-4 text-destructive" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        }>
                            <div className="space-y-3">
                                <div className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-foreground">Delete Account</p>
                                        <p className="text-xs text-muted-foreground">Permanently delete your account and all associated data. This cannot be undone.</p>
                                    </div>
                                    <button onClick={handleDeleteAccount} className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition-all border-destructive/40 hover:bg-destructive/10 text-destructive`}>
                                        Delete Account
                                    </button>
                                </div>
                            </div>
                        </SectionCard>
                    </div>
                )}
            </div>

            {/* ── Success Banner ────────────────────── */}
            {banner && <SaveBanner message={banner.msg} isError={banner.isError} onDismiss={() => setBanner(null)} />}
        </div>
    );
};

export default ProfilePage;
