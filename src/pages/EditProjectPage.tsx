import { useState, useRef, useCallback, useEffect, KeyboardEvent, MouseEvent } from "react";
import { Link, useParams, useNavigate, useBlocker } from "react-router-dom";
import Papa from "papaparse";
import logo from "@/assets/logo.png";
import logoText from "@/assets/Screenshot_2026-02-11_150622-removebg-preview.png";
import { useToast } from "@/hooks/use-toast";

// ─── Types ─────────────────────────────────────────────────────────────────────
type ProjectStatus = "Active" | "Warning";
interface Project { uuid: string; title: string; prompt: string; datapoints_count: number; status: ProjectStatus; last_active: string; icon: string; created_on: string; tags: string[]; csv_link: string; }
interface DataRow { id: string;[key: string]: string; }

const MOCK_USER = { name: "Alex Johnson", email: "alex.johnson@synthiot.com", avatarInitials: "AJ" };

const STATUS_STYLES: Record<ProjectStatus, { dot: string; badge: string }> = {
    Active: { dot: "bg-emerald-400", badge: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20" },
    Warning: { dot: "bg-amber-400 animate-pulse", badge: "bg-amber-400/10  text-amber-400  border-amber-400/20" },
};

type ColDef = { key: string; label: string; w: number; editable: boolean; right?: boolean };

// ─── AppHeader ─────────────────────────────────────────────────────────────────
function AppHeader() {
    const [open, setOpen] = useState(false);

    // User Context
    const [userName, setUserName] = useState("User Segment");
    const [userEmail, setUserEmail] = useState("");
    const [userInitials, setUserInitials] = useState("US");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const u = JSON.parse(storedUser);
                const name = u.name || "User";
                setUserName(name);
                setUserEmail(u.email || "");
                const parts = name.trim().split(" ");
                setUserInitials((parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? "")).toUpperCase());
            } catch (e) { console.error("Could not parse user", e); }
        }
    }, []);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between px-5">
                <Link to="/" className="flex items-center">
                    <img src={logo} className="h-12 w-12" alt="" />
                    <img src={logoText} className="h-9 -ml-4 relative top-1" alt="" />
                </Link>
                <div className="relative">
                    <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-1.5 text-sm hover:bg-muted transition-colors">
                        <div className="h-7 w-7 flex items-center justify-center rounded-lg bg-primary/20 text-xs font-bold text-primary">{userInitials}</div>
                        <span className="hidden sm:block font-medium text-foreground">{userName}</span>
                        <svg className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    {open && (
                        <div className="absolute right-0 mt-1.5 w-48 rounded-xl border border-border/60 bg-card shadow-2xl overflow-hidden z-50">
                            <div className="border-b border-border/50 px-4 py-2.5"><p className="text-sm font-semibold text-foreground">{userName}</p><p className="text-xs text-muted-foreground">{userEmail}</p></div>
                            <div className="p-1">
                                <Link to="/home" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted">Home</Link>
                                <Link to="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted">Profile</Link>
                                <div className="my-1 border-t border-border/50" />
                                <button onClick={() => { localStorage.removeItem("token"); localStorage.removeItem("user"); window.location.href = "/signin"; }} className="w-full flex items-center justify-start gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10">
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

// ─── Editable Cell ─────────────────────────────────────────────────────────────
function Cell({ value, editable, right, isActive, onActivate, onChange, onNav, onFillHandleMouseDown }: {
    value: string; editable: boolean; right?: boolean; isActive: boolean;
    onActivate: () => void; onChange: (v: string) => void; onNav: (d: "up" | "down" | "left" | "right" | "enter" | "escape") => void;
    onFillHandleMouseDown?: (e: React.MouseEvent) => void;
}) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(value);
    const ref = useRef<HTMLInputElement>(null);
    useEffect(() => { setDraft(value); }, [value]);
    useEffect(() => { if (isActive && editing) ref.current?.focus(); }, [isActive, editing]);
    const commit = () => { onChange(draft); setEditing(false); };
    const kd = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") { e.preventDefault(); commit(); onNav("enter"); }
        if (e.key === "Escape") { setDraft(value); setEditing(false); onNav("escape"); }
        if (e.key === "Tab") { e.preventDefault(); commit(); onNav(e.shiftKey ? "left" : "right"); }
        if (e.key === "ArrowDown") { e.preventDefault(); commit(); onNav("down"); }
        if (e.key === "ArrowUp") { e.preventDefault(); commit(); onNav("up"); }
    };
    const ck = (e: KeyboardEvent<HTMLDivElement>) => {
        if (!editable || editing) return;
        if (e.key === "Enter" || e.key === "F2") { setEditing(true); return; }
        if (e.key === "ArrowDown") { e.preventDefault(); onNav("down"); return; }
        if (e.key === "ArrowUp") { e.preventDefault(); onNav("up"); return; }
        if (e.key === "ArrowLeft") { e.preventDefault(); onNav("left"); return; }
        if (e.key === "ArrowRight") { e.preventDefault(); onNav("right"); return; }
        if (e.key === "Tab") { e.preventDefault(); onNav(e.shiftKey ? "left" : "right"); return; }
        if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); setDraft(""); commit(); return; }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
            // Don't setDraft(e.key) otherwise it double-types (11) because of autoFocus
            setDraft("");
            setEditing(true);
        }
    };
    return (
        <div tabIndex={0} onFocus={onActivate} onClick={onActivate} onDoubleClick={() => { if (editable) setEditing(true); }} onKeyDown={ck}
            className={`relative flex h-full w-full items-center outline-none select-none ${isActive ? "ring-2 ring-inset ring-primary z-10" : ""} ${editable ? "cursor-cell" : "cursor-default"}`}>
            {editing && editable
                ? <input ref={ref} value={draft} onChange={e => setDraft(e.target.value)} onBlur={commit} onKeyDown={kd}
                    className="absolute inset-0 w-full bg-[hsl(228_35%_17%)] px-3 text-sm text-foreground outline-none border-2 border-primary z-20" autoFocus />
                : <span className={`truncate px-3 text-sm text-foreground w-full ${right ? "text-right" : ""}`}>{value || <span className="text-muted-foreground/30">—</span>}</span>
            }
            {/* Fill handle — bottom-right corner, only on active cell */}
            {isActive && editable && onFillHandleMouseDown && (
                <div
                    onMouseDown={e => { e.stopPropagation(); onFillHandleMouseDown(e); }}
                    title="Drag to fill"
                    className="absolute bottom-0 right-0 h-3 w-3 cursor-crosshair bg-primary z-30"
                    style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
                />
            )}
        </div>
    );
}

// ─── Generate Modal ─────────────────────────────────────────────────────────────
function GenerateModal({ count, defLoc, onGenerate, onClose, loading }: {
    count: number; defLoc: string;
    onGenerate: (p: string, l: string, s: number) => void; onClose: () => void; loading: boolean;
}) {
    const [prompt, setPrompt] = useState(""); const [loc, setLoc] = useState(defLoc); const [sm, setSm] = useState(1); const [err, setErr] = useState(false);
    const submit = (e: React.FormEvent) => { e.preventDefault(); if (!prompt.trim()) { setErr(true); return; } onGenerate(prompt.trim(), loc, sm); };
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={!loading ? onClose : undefined} />
            <div className="relative w-full max-w-lg card-shine rounded-2xl border border-border/60 bg-card shadow-2xl overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-primary/60 via-primary to-accent/60" />
                <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-primary/15">
                            <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div><h2 className="text-base font-bold text-foreground">Generate Data</h2><p className="text-xs text-muted-foreground">{count} rows selected</p></div>
                    </div>
                    {!loading && <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>}
                </div>
                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-5 px-8 py-14">
                        <div className="relative h-16 w-16">
                            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-primary" />
                            <div className="absolute inset-2 animate-ping rounded-full bg-primary/10" />
                        </div>
                        <div className="text-center"><p className="text-sm font-semibold text-foreground">Synthesizing data…</p><p className="mt-1 text-xs text-muted-foreground">Applying smoothing and generating {count} new readings</p></div>
                        <div className="w-full overflow-hidden rounded-full bg-muted h-1.5 relative">
                            <div className="h-full rounded-full bg-primary absolute" style={{ animation: "indeterminate 1.8s ease-in-out infinite" }} />
                        </div>
                        <style>{`@keyframes indeterminate{0%{left:0;width:0}50%{left:20%;width:60%}100%{left:100%;width:0}}`}</style>
                    </div>
                ) : (
                    <form onSubmit={submit} className="space-y-5 px-6 py-5">
                        <div>
                            <label className="mb-1.5 flex items-center gap-1 text-sm font-medium text-foreground">Prompt <span className="text-destructive text-xs">*</span><span className="ml-auto text-[10px] text-muted-foreground font-normal">Required</span></label>
                            <textarea rows={3} value={prompt} onChange={e => { setPrompt(e.target.value); if (e.target.value.trim()) setErr(false); }} placeholder="Describe the pattern, e.g. 'Gradual temperature rise with humidity spikes'…"
                                className={`w-full resize-none rounded-xl border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 ${err ? "border-destructive focus:ring-destructive/20" : "border-input focus:border-primary focus:ring-primary/20"}`} />
                            {err && <p className="mt-1 text-xs text-destructive">A prompt is required to generate data.</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-foreground">Location<span className="text-[10px] text-muted-foreground font-normal">Optional</span></label>
                                <input value={loc} onChange={e => setLoc(e.target.value)} placeholder="e.g. Rainforest, Lab-3…"
                                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div>
                                <label className="mb-1.5 flex items-center justify-between text-sm font-medium text-foreground">Smoothing<span className={`text-xs font-bold ${sm <= 1 ? "text-primary" : sm <= 2 ? "text-amber-400" : "text-emerald-400"}`}>{sm.toFixed(1)}</span></label>
                                <input type="range" min={0.1} max={5} step={0.1} value={sm} onChange={e => setSm(Number(e.target.value))} className="w-full accent-primary mt-1" />
                                <div className="flex justify-between text-[10px] text-muted-foreground mt-1"><span>Sharp</span><span>Default: 1.0</span><span>Smooth</span></div>
                            </div>
                        </div>
                        <div className="flex items-start gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                            <svg className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <p className="text-xs text-muted-foreground leading-relaxed">SynthIoT will synthesize new <strong className="text-foreground">Temperature</strong> and <strong className="text-foreground">Humidity</strong> values for the {count} selected rows.</p>
                        </div>
                        <div className="flex gap-3 border-t border-border/50 pt-4">
                            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors">Cancel</button>
                            <button type="submit" className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110 glow-primary transition-all">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>Generate
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function EditProjectPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();

    // Data mutation tracking
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Block navigation if there are unsaved changes
    const blocker = useBlocker(
        ({ currentLocation, nextLocation }) =>
            isDirty && currentLocation.pathname !== nextLocation.pathname
    );

    // Prevent closing/reloading the tab if unsaved changes exist
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    const handleSaveCSV = async () => {
        if (!project || rows.length === 0) return;
        setIsSaving(true);
        try {
            const token = localStorage.getItem("token");
            // 1. Strip the front-end specific 'id' column back out
            const exportRows = rows.map(({ id, ...rest }) => rest);
            // 2. Convert to CSV string with papaparse
            const csvString = Papa.unparse(exportRows);
            // 3. Create a File object
            const file = new File([csvString], `project_${project.uuid}.csv`, { type: "text/csv" });
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${project.uuid}/csv`, {
                method: "PATCH",
                headers: { "Authorization": `Bearer ${token}` },
                body: formData
            });

            if (!res.ok) throw new Error("Failed to save CSV to backend");
            setIsDirty(false);
            if (blocker.state === "blocked") blocker.proceed();

            toast({
                title: "Changes Saved",
                description: "Your dataset has been successfully updated on the server.",
            });
        } catch (e: any) {
            console.error("Save error:", e);
            toast({
                title: "Save Failed",
                description: e.message || "An error occurred while saving your changes.",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleDownloadCSV = () => {
        if (!project || rows.length === 0) return;
        // 1. Strip the front-end specific 'id' column back out
        const exportRows = rows.map(({ id, ...rest }) => rest);
        // 2. Convert to CSV string with papaparse
        const csvString = Papa.unparse(exportRows);
        // 3. Trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `project_${project.title.replace(/\s+/g, '_').toLowerCase()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Project and Data State
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [cols, setCols] = useState<ColDef[]>([]);
    const [rows, setRows] = useState<DataRow[]>([]);
    const [meta, setMeta] = useState({ name: "", description: "", status: "Active" as ProjectStatus, tags: [] as string[] });

    // Fetch project and CSV data
    useEffect(() => {
        const fetchProjectAndData = async () => {
            if (!id) return;
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (!res.ok) throw new Error("Failed to fetch project");
                const data = await res.json();

                // Calculate status
                const lastActivityDate = data.last_active ? new Date(data.last_active) : new Date(data.created_on);
                const daysDiff = (new Date().getTime() - lastActivityDate.getTime()) / (1000 * 3600 * 24);
                const computedStatus: ProjectStatus = daysDiff > 15 ? "Warning" : "Active";

                const proj: Project = {
                    uuid: data.uuid,
                    title: data.title,
                    prompt: data.prompt || "",
                    datapoints_count: data.datapoints_count || 0,
                    status: computedStatus,
                    last_active: data.last_active ? new Date(data.last_active).toLocaleDateString() : new Date(data.created_on).toLocaleDateString(),
                    icon: data.icon || "📊",
                    created_on: new Date(data.created_on).toISOString().split("T")[0],
                    tags: data.tags || [],
                    csv_link: data.csv_link || ""
                };

                setProject(proj);
                setMeta({ name: proj.title, description: proj.prompt, status: proj.status, tags: proj.tags });

                // Fetch and parse CSV securely using Signed URL endpoint
                if (proj.csv_link) {
                    try {
                        const dlRes = await fetch(`${import.meta.env.VITE_API_URL}/projects/${proj.uuid}/download_url`, {
                            headers: { "Authorization": `Bearer ${token}` }
                        });
                        if (dlRes.ok) {
                            const { download_url } = await dlRes.json();
                            Papa.parse(download_url, {
                                download: true,
                                header: true,
                                skipEmptyLines: true,
                                complete: (results) => {
                                    if (results.meta.fields) {
                                        const dynamicCols = results.meta.fields.map(field => ({
                                            key: field,
                                            label: field,
                                            w: 130, // Default width
                                            editable: true,
                                            right: results.data[0] && !isNaN(Number((results.data[0] as any)[field])) // align right if first row value is a number
                                        }));
                                        setCols(dynamicCols);
                                    }

                                    const parsedRows = results.data.map((row: any, i) => {
                                        const newRow: DataRow = { id: String(i + 1) };
                                        Object.keys(row).forEach(k => { newRow[k] = String(row[k]); });
                                        return newRow;
                                    });
                                    setRows(parsedRows);
                                }
                            });
                        } else {
                            console.error("Failed to generate secure download URL");
                        }
                    } catch (e) {
                        console.error("Failed fetching secure download URL", e);
                    }
                }
            } catch (err) {
                console.error("Error fetching project:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProjectAndData();
    }, [id]);

    // Sidebar
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [sidebarWidth, setSidebarWidth] = useState(288); // px, default ~18rem
    const isResizing = useRef(false);

    const startResize = (e: React.MouseEvent) => {
        e.preventDefault();
        isResizing.current = true;
        const startX = e.clientX;
        const startW = sidebarWidth;
        const onMove = (me: globalThis.MouseEvent) => {
            if (!isResizing.current) return;
            const next = Math.min(520, Math.max(160, startW + me.clientX - startX));
            setSidebarWidth(next);
        };
        const onUp = () => {
            isResizing.current = false;
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
    };

    // Meta additions
    const [tagInput, setTagInput] = useState("");
    const [saved, setSaved] = useState(false);

    // Table
    const [activeCell, setActiveCell] = useState<{ row: number; col: number } | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [search, setSearch] = useState("");
    const [sortCol, setSortCol] = useState<keyof DataRow | null>(null);
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [highlightIds, setHighlightIds] = useState<Set<string>>(new Set());
    // Drag-select state
    const dragStart = useRef<number | null>(null);
    const isDragging = useRef(false);
    const lastShiftAnchor = useRef<number | null>(null);

    // Fill-handle drag state
    type FillDrag = { srcRow: number; srcCol: number; srcValue: string; previewRows: Set<number> } | null;
    const [fillDrag, setFillDrag] = useState<FillDrag>(null);
    const fillDragRef = useRef<FillDrag>(null);
    fillDragRef.current = fillDrag;

    // Fill confirm pending state
    type FillConfirm = { srcRow: number; srcCol: number; srcValue: string; indices: number[] } | null;
    const [fillConfirm, setFillConfirm] = useState<FillConfirm>(null);

    const displayed = (() => {
        let list = rows.filter(r => !search || Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase())));
        if (sortCol) list = [...list].sort((a, b) => { const av = a[sortCol], bv = b[sortCol]; const n = Number(av) - Number(bv); const c = isNaN(n) ? String(av).localeCompare(String(bv)) : n; return sortDir === "asc" ? c : -c; });
        return list;
    })();

    const updateCell = useCallback((rowId: string, col: keyof DataRow, val: string) => { setIsDirty(true); setRows(p => p.map(r => r.id === rowId ? { ...r, [col]: val } : r)); }, []);

    const navCell = (dir: "up" | "down" | "left" | "right" | "enter" | "escape") => {
        if (!activeCell) return;
        const { row, col } = activeCell;
        const R = displayed.length, C = cols.length;
        if (dir === "down" || dir === "enter") setActiveCell({ row: Math.min(row + 1, R - 1), col });
        else if (dir === "up") setActiveCell({ row: Math.max(row - 1, 0), col });
        else if (dir === "right") setActiveCell({ row, col: Math.min(col + 1, C - 1) });
        else if (dir === "left") setActiveCell({ row, col: Math.max(col - 1, 0) });
        else if (dir === "escape") setActiveCell(null);
    };

    // ── Row selection helpers
    const selectRange = (from: number, to: number, base: Set<string>) => {
        const next = new Set(base);
        const lo = Math.min(from, to), hi = Math.max(from, to);
        for (let i = lo; i <= hi; i++) if (displayed[i]) next.add(displayed[i].id);
        return next;
    };

    const handleRowMouseDown = (e: MouseEvent, ri: number) => {
        // Don't interfere with cell editing clicks
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

        if (e.shiftKey && lastShiftAnchor.current !== null) {
            // Shift+click: range select from anchor
            setSelectedIds(selectRange(lastShiftAnchor.current, ri, new Set()));
            return;
        }
        if (e.ctrlKey || e.metaKey) {
            // Ctrl+click: toggle single
            const next = new Set(selectedIds);
            displayed[ri] && (next.has(displayed[ri].id) ? next.delete(displayed[ri].id) : next.add(displayed[ri].id));
            setSelectedIds(next);
            lastShiftAnchor.current = ri;
            return;
        }
        // Plain click — start drag
        isDragging.current = false;
        dragStart.current = ri;
        lastShiftAnchor.current = ri;

        const onMove = (me: globalThis.MouseEvent) => {
            if (!isDragging.current) isDragging.current = true;
            const rows2 = document.querySelectorAll("[data-row-index]");
            let closest: number | null = null;
            rows2.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (me.clientY >= rect.top && me.clientY <= rect.bottom) closest = Number(el.getAttribute("data-row-index"));
            });
            if (closest !== null && dragStart.current !== null) {
                setSelectedIds(selectRange(dragStart.current, closest, new Set()));
            }
        };
        const onUp = () => {
            if (!isDragging.current && dragStart.current !== null) {
                // simple click — select only this row (unless checkbox)
                const clickedId = displayed[dragStart.current]?.id;
                if (clickedId) setSelectedIds(new Set([clickedId]));
            }
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
    };

    // ── Fill handle drag
    const handleFillHandleMouseDown = (srcRow: number, srcCol: number, srcValue: string) => {
        setFillDrag({ srcRow, srcCol, srcValue, previewRows: new Set([srcRow]) });

        const onMove = (me: globalThis.MouseEvent) => {
            const els = document.querySelectorAll("[data-row-index]");
            let targetRow: number | null = null;
            els.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (me.clientY >= rect.top && me.clientY <= rect.bottom)
                    targetRow = Number(el.getAttribute("data-row-index"));
            });
            if (targetRow !== null && fillDragRef.current) {
                const { srcRow: sr } = fillDragRef.current;
                const lo = Math.min(sr, targetRow), hi = Math.max(sr, targetRow);
                const preview = new Set<number>();
                for (let i = lo; i <= hi; i++) preview.add(i);
                setFillDrag(prev => prev ? { ...prev, previewRows: preview } : null);
            }
        };

        const onUp = () => {
            const drag = fillDragRef.current;
            if (drag && drag.previewRows.size > 1) {
                const { srcRow: sr, srcCol: sc, srcValue: sv, previewRows } = drag;
                const indices = [...previewRows].sort((a, b) => a - b);
                // Instead of applying immediately, show confirmation
                setFillConfirm({ srcRow: sr, srcCol: sc, srcValue: sv, indices });
            }
            setFillDrag(null);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
    };

    // Apply the pending fill after confirmation
    const applyFill = () => {
        if (!fillConfirm) return;
        const { srcRow: sr, srcCol: sc, srcValue: sv, indices } = fillConfirm;
        const num = Number(sv);
        const isNum = !isNaN(num) && sv.trim() !== "";
        setRows(prev => {
            const next = [...prev];
            indices.forEach(dispIdx => {
                const rowId = displayed[dispIdx]?.id;
                if (!rowId) return;
                const ri = next.findIndex(r => r.id === rowId);
                if (ri === -1) return;
                const col = cols[sc].key;
                const offset = dispIdx - sr;
                const fillVal = isNum
                    ? (num + offset).toFixed(sv.includes(".") ? (sv.split(".")[1]?.length ?? 2) : 0)
                    : sv;
                next[ri] = { ...next[ri], [col]: fillVal };
            });
            return next;
        });
        setIsDirty(true);
        setFillConfirm(null);
    };

    const [showGenModal, setShowGenModal] = useState(false);
    const [genLoading, setGenLoading] = useState(false);
    const [genPrompt, setGenPrompt] = useState("");
    const [genLocation, setGenLocation] = useState("");
    const [genSmoothing, setGenSmoothing] = useState(1.0);

    const handleGenerate = async () => {
        if (!project || selectedIds.size < 2) return;
        // Get selected rows sorted by their display order
        const selectedRows = rows.filter(r => selectedIds.has(r.id));
        if (selectedRows.length < 2) return;
        setGenLoading(true);
        try {
            const token = localStorage.getItem("token");
            const startRow = selectedRows[0];
            const endRow = selectedRows[selectedRows.length - 1];

            // Build start/end datetime strings from Date + Time columns
            const startDate = `${startRow["Date"] ?? ""} ${startRow["Time"] ?? ""}`.trim();
            const endDate = `${endRow["Date"] ?? ""} ${endRow["Time"] ?? ""}`.trim();

            // Infer time_interval from two consecutive rows if possible
            let timeInterval = "30s";
            if (selectedRows.length >= 2) {
                const t1 = new Date(`${selectedRows[0]["Date"]} ${selectedRows[0]["Time"]}`);
                const t2 = new Date(`${selectedRows[1]["Date"]} ${selectedRows[1]["Time"]}`);
                const diffSec = Math.abs((t2.getTime() - t1.getTime()) / 1000);
                if (!isNaN(diffSec) && diffSec > 0) timeInterval = `${diffSec}s`;
            }

            const body = {
                start_date: startDate,
                end_date: endDate,
                time_interval: timeInterval,
                location: genLocation || "auto",
                start_temp: parseFloat(startRow["Temperature(F)"] ?? "0"),
                start_hum: parseFloat(startRow["Humidity(%)"] ?? "50"),
                end_temp: parseFloat(endRow["Temperature(F)"] ?? "0"),
                end_hum: parseFloat(endRow["Humidity(%)"] ?? "50"),
                smoothing_coefficient: genSmoothing,
                prompt: genPrompt || project.prompt,
            };

            const res = await fetch(`${import.meta.env.VITE_API_URL}/modify`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            if (res.ok) {
                const csvText = await res.text();
                Papa.parse(csvText, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        const newRows = results.data.map((row: any, i) => {
                            const nr: DataRow = { id: String(Date.now() + i) };
                            Object.keys(row).forEach(k => { nr[k] = String(row[k]); });
                            return nr;
                        });
                        // Replace selected rows with generated ones (inserted at same position)
                        setRows(prev => {
                            const firstSelIdx = prev.findIndex(r => selectedIds.has(r.id));
                            const next = prev.filter(r => !selectedIds.has(r.id));
                            next.splice(firstSelIdx, 0, ...newRows);
                            return next;
                        });
                        setIsDirty(true);
                        setSelectedIds(new Set());
                    }
                });
            } else {
                const errText = await res.text();
                console.error("Generation failed:", errText);
            }
        } catch (e) {
            console.error("Generation failed", e);
        } finally {
            setGenLoading(false);
            setShowGenModal(false);
        }
    };

    const addRow = () => {
        setIsDirty(true);
        setRows(p => {
            // Create a blank row based on cols
            const newRow: DataRow = { id: String(Date.now()) };
            cols.forEach(c => newRow[c.key] = "");
            return [...p, newRow];
        });
    };

    const deleteSelected = () => { setIsDirty(true); setRows(p => p.filter(r => !selectedIds.has(r.id))); setSelectedIds(new Set()); setActiveCell(null); };
    const addTag = () => { const t = tagInput.trim().toLowerCase(); if (t && !meta.tags.includes(t)) setMeta(m => ({ ...m, tags: [...m.tags, t] })); setTagInput(""); };

    // Fallbacks if data empty
    const canGen = selectedIds.size >= 5;

    if (isLoading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-background text-foreground">
                <AppHeader />
                <div className="flex animate-pulse flex-col items-center gap-4">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <p className="text-sm text-muted-foreground">Loading project data...</p>
                </div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-background text-foreground">
                <AppHeader />
                <p className="text-sm text-muted-foreground">Project not found.</p>
                <Link to="/projects" className="mt-4 text-primary hover:underline">Return to Projects</Link>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-background">
            <AppHeader />
            <div className="pointer-events-none fixed inset-0" style={{ background: "var(--gradient-glow)" }} />

            {/* ── Body: sidebar + table ─── */}
            <div className="flex flex-1 overflow-hidden pt-16">

                {/* ── LEFT SIDEBAR ─────────────────────────────────── */}
                <aside
                    className="flex flex-col border-r border-border/60 bg-card/60 backdrop-blur-sm overflow-y-auto flex-shrink-0 transition-[width] duration-300"
                    style={{ width: sidebarOpen ? sidebarWidth : 0, minWidth: 0, overflow: sidebarOpen ? undefined : "hidden" }}
                >
                    <div className="flex-1 px-4 py-4 space-y-5">

                        {/* Project header */}
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-2xl">{project.icon}</span>
                                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[project.status].badge}`}>
                                    <span className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${STATUS_STYLES[project.status].dot}`} />
                                    {project.status}
                                </span>
                            </div>
                            <input value={meta.name} onChange={e => setMeta(m => ({ ...m, name: e.target.value }))}
                                className="w-full bg-transparent text-base font-bold text-foreground focus:outline-none border-b border-transparent focus:border-primary pb-0.5 transition-colors" />
                        </div>

                        {/* Breadcrumb */}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground flex-wrap">
                            <Link to="/home" className="hover:text-foreground">Home</Link><span>/</span>
                            <Link to="/projects" className="hover:text-foreground">Projects</Link><span>/</span>
                            <span className="text-foreground truncate max-w-[7rem]">{meta.name}</span>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Description</label>
                            <textarea rows={3} value={meta.description} onChange={e => setMeta(m => ({ ...m, description: e.target.value }))}
                                className="mt-1 w-full resize-none rounded-lg border border-input bg-background/60 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20" />
                        </div>

                        {/* Status */}
                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Status</label>
                            <select value={meta.status} onChange={e => setMeta(m => ({ ...m, status: e.target.value as ProjectStatus }))}
                                className="mt-1 w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20">
                                <option value="Active">Active</option><option value="Warning">Warning</option><option value="Idle">Idle</option>
                            </select>
                        </div>

                        {/* No uptime for dynamic proj */}

                        {/* Tags */}
                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Tags</label>
                            <div className="mt-1 flex gap-1.5">
                                <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder="Add tag…"
                                    className="flex-1 min-w-0 rounded-lg border border-input bg-background/60 px-2.5 py-1.5 text-xs focus:border-primary focus:outline-none" />
                                <button onClick={addTag} className="rounded-lg border border-border/60 px-2.5 py-1.5 text-xs hover:bg-muted transition-colors">Add</button>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1">
                                {meta.tags.map(t => (
                                    <span key={t} className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                                        {t}<button onClick={() => setMeta(m => ({ ...m, tags: m.tags.filter(x => x !== t) }))} className="opacity-60 hover:opacity-100">×</button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="border-t border-border/50" />

                        {/* Dataset stats */}
                        <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Dataset Stats</label>
                            <div className="mt-2 space-y-2">
                                {[
                                    { label: "Total Rows", value: String(rows.length), color: "text-primary" },
                                ].map(st => (
                                    <div key={st.label} className="flex items-center justify-between rounded-lg bg-background/40 px-3 py-2">
                                        <span className="text-xs text-muted-foreground">{st.label}</span>
                                        <span className={`text-sm font-bold ${st.color}`}>{st.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Created at */}
                        <p className="text-[10px] text-muted-foreground">Created: <span className="text-foreground">{project.created_on}</span></p>
                    </div>

                    {/* Sidebar save button */}
                    <div className="border-t border-border/50 px-4 py-3 space-y-2">
                        <button onClick={() => navigate("/projects")} className="w-full flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>Back to Projects
                        </button>
                        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:brightness-110 glow-primary transition-all">
                            {saved
                                ? <><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Saved!</>
                                : <><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>Save Changes</>
                            }
                        </button>
                    </div>
                </aside>

                {/* ── Resize Handle ── */}
                {sidebarOpen && (
                    <div
                        onMouseDown={startResize}
                        className="group relative z-10 flex w-1 flex-shrink-0 cursor-col-resize items-center justify-center bg-border/40 hover:bg-primary/40 transition-colors duration-150"
                        title="Drag to resize sidebar"
                    >
                        {/* Visual pip */}
                        <div className="h-8 w-0.5 rounded-full bg-border/60 group-hover:bg-primary transition-colors duration-150" />
                    </div>
                )}

                {/* ── MAIN CONTENT ─────────────────────────────────── */}
                <main className="flex flex-1 flex-col overflow-hidden">

                    {/* Toolbar */}
                    <div className="flex items-center gap-2 border-b border-border/50 bg-card/40 px-4 py-2.5 flex-shrink-0 flex-wrap">
                        {/* Sidebar toggle */}
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} title="Toggle sidebar"
                            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex-shrink-0">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>

                        <div className="h-5 w-px bg-border/60 flex-shrink-0" />

                        {/* Search */}
                        <div className="relative flex-1 min-w-[160px] max-w-xs">
                            <svg className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                                className="w-full rounded-lg border border-input bg-card py-1.5 pl-8 pr-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20" />
                        </div>

                        {/* Selection badge */}
                        {selectedIds.size > 0 && (
                            <span className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium border ${canGen ? "border-primary/40 bg-primary/10 text-primary" : "border-border/60 bg-muted text-muted-foreground"}`}>
                                {selectedIds.size} selected{!canGen && <span className="opacity-60"> — select &gt;5</span>}
                            </span>
                        )}

                        <div className="ml-auto flex items-center gap-2 flex-wrap">
                            {/* View Analytics */}
                            <button onClick={() => window.open(`/projects/${project?.uuid}/analytics`, '_blank')}
                                className="flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary transition-all hover:bg-primary/20 hover:border-primary">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                                View Analytics
                            </button>

                            {/* Download CSV */}
                            <button onClick={handleDownloadCSV} disabled={rows.length === 0}
                                className="flex items-center gap-1.5 rounded-xl border border-border/60 bg-card px-4 py-1.5 text-sm font-semibold transition-all hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                Download CSV
                            </button>

                            {/* Save Changes */}
                            <button onClick={handleSaveCSV} disabled={isSaving || !isDirty}
                                className={`flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm font-semibold transition-all ${isDirty && !isSaving ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/50 hover:bg-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]" : "bg-card border border-border/60 text-muted-foreground opacity-50 cursor-not-allowed"}`}>
                                {isSaving ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500/50 border-t-emerald-500" />Saving…</> : <><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>{isDirty ? 'Save Changes' : 'Saved'}</>}
                            </button>

                            {/* Generate Selected */}
                            {canGen && (
                                <button onClick={() => setShowGenModal(true)}
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 hover:brightness-110 hover:-translate-y-px active:translate-y-0 transition-all">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                    Generate Selected
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">{selectedIds.size}</span>
                                </button>
                            )}
                            {/* Delete */}
                            {selectedIds.size > 0 && (
                                <button onClick={deleteSelected} className="flex items-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-sm text-destructive hover:bg-destructive/20 transition-colors">
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Delete
                                </button>
                            )}
                            {/* Add row */}
                            <button onClick={addRow} className="flex items-center gap-1.5 rounded-xl border border-border/60 bg-card px-3 py-1.5 text-sm text-foreground hover:bg-muted transition-colors">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Add Row
                            </button>

                            <div className="h-5 w-px bg-border/60 flex-shrink-0" />

                            {/* View Analytics - hidden as backend stats dynamic now */}
                        </div>
                    </div>

                    {/* Tip bar */}
                    <div className="flex items-center gap-3 px-4 py-1.5 bg-background/40 border-b border-border/30 flex-shrink-0">
                        <p className="text-[11px] text-muted-foreground">
                            💡 <strong>Click &amp; drag rows</strong> to select · <kbd className="rounded bg-muted px-1 font-mono text-[10px]">Shift</kbd>+click range · <kbd className="rounded bg-muted px-1 font-mono text-[10px]">Ctrl</kbd>+click toggle · <kbd className="rounded bg-muted px-1 font-mono text-[10px]">F2</kbd>/double-click to edit · <strong>Drag ▸ corner</strong> of active cell to fill (strings repeat, numbers AP) · &gt;5 rows → <span className="text-primary font-medium">Generate Selected</span>
                        </p>
                    </div>

                    {/* TABLE — fills all remaining height */}
                    <div className="flex-1 overflow-auto relative" style={{ userSelect: "none" }}>
                        <table className="w-full border-collapse text-sm" style={{ tableLayout: "fixed", minWidth: cols.reduce((s, c) => s + c.w, 80) }}>
                            <colgroup>
                                <col style={{ width: 40 }} />{/* checkbox */}
                                <col style={{ width: 40 }} />{/* # */}
                                {cols.map(c => <col key={c.key} style={{ width: c.w }} />)}
                            </colgroup>

                            <thead className="sticky top-0 z-20">
                                <tr className="border-b border-border/60 bg-[hsl(228_38%_9%)]">
                                    <th className="border-r border-border/40 px-3 py-3 text-center select-none">
                                        <input type="checkbox" checked={selectedIds.size === displayed.length && displayed.length > 0}
                                            onChange={e => setSelectedIds(e.target.checked ? new Set(displayed.map(r => r.id)) : new Set())}
                                            className="accent-primary cursor-pointer h-3.5 w-3.5" />
                                    </th>
                                    <th className="border-r border-border/40 px-2 py-3 text-center text-[11px] font-medium text-muted-foreground/50 select-none">#</th>
                                    {cols.map((col, ci) => (
                                        <th key={col.key} onClick={() => { if (sortCol === col.key) setSortDir(d => d === "asc" ? "desc" : "asc"); else { setSortCol(col.key); setSortDir("asc"); } }}
                                            className={`border-r border-border/40 px-3 py-3 text-left text-xs font-semibold text-muted-foreground cursor-pointer select-none hover:bg-muted/50 transition-colors ${ci === cols.length - 1 ? "border-r-0" : ""}`}>
                                            <span className="flex items-center gap-1">
                                                {col.label}
                                                {sortCol === col.key && <svg className="h-3 w-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sortDir === "asc" ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} /></svg>}
                                            </span>
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {displayed.length === 0
                                    ? <tr><td colSpan={cols.length + 2} className="py-20 text-center text-sm text-muted-foreground">No rows match your search.</td></tr>
                                    : displayed.map((row, ri) => {
                                        const isSel = selectedIds.has(row.id);
                                        const isFlash = highlightIds.has(row.id);
                                        return (
                                            <tr key={row.id}
                                                data-row-index={ri}
                                                onMouseDown={e => handleRowMouseDown(e, ri)}
                                                className={`border-b border-border/20 transition-colors duration-200 cursor-default
                                                    ${isFlash ? "bg-primary/15" : isSel ? "bg-primary/10" : ri % 2 !== 0 ? "bg-[hsl(228_35%_11%)]" : ""}
                                                    hover:bg-primary/5
                                                `}>
                                                <td className="border-r border-border/20 px-3 py-0 text-center h-10">
                                                    <input type="checkbox" checked={isSel} onChange={e => { const n = new Set(selectedIds); if (e.target.checked) { n.add(row.id); } else { n.delete(row.id); } setSelectedIds(n); }}
                                                        className="accent-primary cursor-pointer h-3.5 w-3.5" />
                                                </td>
                                                <td className="border-r border-border/20 px-2 py-0 text-center text-[11px] text-muted-foreground/50 select-none h-10">{ri + 1}</td>
                                                {cols.map((col, ci) => {
                                                    const isCellAct = activeCell?.row === ri && activeCell?.col === ci;
                                                    const isFillPreview = fillDrag !== null && fillDrag.previewRows.has(ri) && fillDrag.srcCol === ci && ri !== fillDrag.srcRow;
                                                    return (
                                                        <td key={col.key} className={`border-r border-border/20 p-0 h-10 ${ci === cols.length - 1 ? "border-r-0" : ""} ${isFillPreview ? "bg-primary/20 outline outline-1 outline-primary/50" : ""}`}>
                                                            <Cell value={String(row[col.key])} editable={col.editable} right={col.right}
                                                                isActive={isCellAct}
                                                                onActivate={() => setActiveCell({ row: ri, col: ci })}
                                                                onChange={v => updateCell(row.id, col.key, v)}
                                                                onNav={navCell}
                                                                onFillHandleMouseDown={isCellAct ? (e) => { e.preventDefault(); handleFillHandleMouseDown(ri, ci, String(row[col.key])); } : undefined} />
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })
                                }
                                {/* Add-row footer */}
                                <tr className="border-t border-border/30">
                                    <td colSpan={cols.length + 2} className="px-4 py-2.5">
                                        <button onClick={addRow} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Add row
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Status bar */}
                    <div className="flex items-center gap-4 border-t border-border/40 bg-card/40 px-4 py-1.5 text-[11px] text-muted-foreground flex-shrink-0">
                        <span><span className="text-foreground font-medium">{displayed.length}</span> rows</span>
                        <span className="h-3 w-px bg-border" />
                        <span><span className="text-foreground font-medium">{cols.length}</span> columns</span>
                        {selectedIds.size > 0 && <><span className="h-3 w-px bg-border" /><span><span className={`font-medium ${canGen ? "text-primary" : "text-foreground"}`}>{selectedIds.size}</span> selected{canGen && <span className="text-primary ml-1">✓ ready to generate</span>}</span></>}
                        {activeCell && <><span className="h-3 w-px bg-border" /><span>Cell <span className="font-mono text-foreground">{String.fromCharCode(65 + activeCell.col)}{activeCell.row + 1}</span></span></>}
                        <span className="ml-auto">Last saved: <span className="text-foreground">{saved ? "just now" : project.last_active}</span></span>
                    </div>
                </main>
            </div>

            {/* Fill Confirm Modal */}
            {fillConfirm && (() => {
                const { srcCol, srcValue, indices } = fillConfirm;
                const colLabel = cols[srcCol]?.label ?? "column";
                const fillCount = indices.length - 1; // exclude source row
                const num = Number(srcValue);
                const isNum = !isNaN(num) && srcValue.trim() !== "";
                const preview = isNum ? `${srcValue} → ${(num + fillCount).toFixed(srcValue.includes(".") ? (srcValue.split(".")[1]?.length ?? 2) : 0)}` : `"${srcValue}" × ${fillCount}`;
                return (
                    <div className="fixed inset-0 z-50 flex items-end justify-center pb-10 px-4 pointer-events-none">
                        <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-border/70 bg-card shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
                            <div className="h-0.5 w-full bg-gradient-to-r from-primary/60 via-primary to-accent/60" />
                            <div className="px-5 py-4">
                                <div className="flex items-start gap-3">
                                    <div className="mt-0.5 h-8 w-8 flex flex-shrink-0 items-center justify-center rounded-lg bg-primary/15">
                                        <svg className="h-4 w-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-foreground">Fill {fillCount} row{fillCount !== 1 ? "s" : ""} in <span className="text-primary">{colLabel}</span>?</p>
                                        <p className="mt-0.5 text-xs text-muted-foreground truncate">Values: <span className="font-mono text-foreground">{preview}</span></p>
                                        {isNum && <p className="mt-0.5 text-[10px] text-muted-foreground">Arithmetic progression (+1 per row)</p>}
                                    </div>
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <button onClick={() => setFillConfirm(null)}
                                        className="flex-1 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">Cancel</button>
                                    <button onClick={applyFill}
                                        className="flex-1 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:brightness-110 glow-primary transition-all">Fill Rows</button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })()}

            {/* Unsaved Changes Blocker Modal */}
            {blocker.state === "blocked" && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => blocker.reset()} />
                    <div className="relative w-full max-w-sm rounded-2xl border border-border/70 bg-card shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="h-0.5 w-full bg-amber-500" />
                        <div className="px-6 py-5">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-amber-500/15">
                                    <svg className="h-5 w-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">Unsaved Changes</h2>
                                </div>
                            </div>
                            <p className="text-sm text-muted-foreground ml-12">You have unsaved edits in this dataset. Are you sure you want to leave without saving?</p>
                            <div className="mt-6 flex gap-2">
                                <button onClick={() => blocker.reset()}
                                    className="flex-1 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">Go Back</button>
                                <button onClick={() => blocker.proceed()}
                                    className="flex-1 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/20 transition-all">Discard Changes</button>
                                <button onClick={handleSaveCSV} disabled={isSaving}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-500 hover:bg-emerald-500/20 transition-all disabled:opacity-50">
                                    {isSaving ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" /></> : "Save & Leave"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Generate Modal */}
            {showGenModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowGenModal(false)} />
                    <div className="relative w-full max-w-md rounded-2xl border border-border/70 bg-card shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="h-0.5 w-full bg-gradient-to-r from-primary via-accent to-primary" />
                        <div className="px-6 py-5">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-primary/15">
                                    <svg className="h-5 w-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">Generate Selected Rows</h2>
                                    <p className="text-xs text-muted-foreground">{selectedIds.size} rows selected · AI will regenerate them</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Prompt <span className="opacity-60">(optional - uses project prompt if blank)</span></label>
                                    <textarea value={genPrompt} onChange={e => setGenPrompt(e.target.value)}
                                        placeholder={project?.prompt || "Describe what data to generate…"}
                                        rows={2}
                                        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 resize-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">Location <span className="opacity-60">(optional)</span></label>
                                    <input value={genLocation} onChange={e => setGenLocation(e.target.value)}
                                        placeholder="e.g. Chennai, Mumbai…"
                                        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                                        Smoothing Coefficient <span className="opacity-60">· {genSmoothing.toFixed(1)}</span>
                                    </label>
                                    <p className="text-[10px] text-muted-foreground mb-1.5">1.0 = linear transition · &gt;1 = ease-in-out curve · &lt;1 = sharp transition</p>
                                    <input type="range" min={0.1} max={5} step={0.1} value={genSmoothing}
                                        onChange={e => setGenSmoothing(parseFloat(e.target.value))}
                                        className="w-full accent-primary cursor-pointer" />
                                    <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
                                        <span>0.1 (sharp)</span><span>1.0 (linear)</span><span>5.0 (smooth)</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 flex gap-2">
                                <button onClick={() => setShowGenModal(false)}
                                    className="flex-1 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">Cancel</button>
                                <button onClick={handleGenerate} disabled={genLoading}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-110 transition-all disabled:opacity-50">
                                    {genLoading ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Generating…</> : <>Generate</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
