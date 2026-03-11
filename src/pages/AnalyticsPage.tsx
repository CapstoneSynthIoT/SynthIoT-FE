import { useMemo, useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Papa from "papaparse";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, ReferenceLine, Brush,
} from "recharts";
import logo from "@/assets/logo.png";
import logoText from "@/assets/Screenshot_2026-02-11_150622-removebg-preview.png";

interface Project {
    uuid: string;
    title: string;
    prompt: string;
    icon: string;
    csv_link: string;
}

interface ChartRow {
    id: string;
    date: string;
    time: string;
    temperature: number;
    humidity: number;
}

// ─── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border border-border/60 bg-card px-4 py-3 shadow-2xl text-xs">
            <p className="mb-2 font-semibold text-foreground">{label}</p>
            {payload.map((p: any) => (
                <div key={p.dataKey} className="flex items-center gap-2 mt-1">
                    <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="text-muted-foreground capitalize">{p.name}:</span>
                    <span className="font-bold text-foreground">{p.value}{p.dataKey === "temperature" ? "°" : "%"}</span>
                </div>
            ))}
        </div>
    );
};

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
    return (
        <div className="card-shine rounded-2xl border border-border/60 bg-card px-5 py-4">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>
        </div>
    );
}

export default function AnalyticsPage() {
    const { id } = useParams<{ id: string }>();

    const [project, setProject] = useState<Project | null>(null);
    const [data, setData] = useState<ChartRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [visTemp, setVisTemp] = useState(true);
    const [visHum, setVisHum] = useState(true);
    const [visibleRows, setVisibleRows] = useState<number | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            setIsLoading(true);
            try {
                const token = localStorage.getItem("token");
                const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (!res.ok) throw new Error("Failed to fetch project");
                const pData = await res.json();
                setProject(pData);

                if (pData.csv_link) {
                    const dlRes = await fetch(`${import.meta.env.VITE_API_URL}/projects/${id}/download_url`, {
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    if (dlRes.ok) {
                        const { download_url } = await dlRes.json();
                        Papa.parse(download_url, {
                            download: true,
                            header: true,
                            skipEmptyLines: true,
                            complete: (results) => {
                                const parsed = results.data.map((row: any, i) => ({
                                    id: String(i),
                                    date: row["Date"] || "",
                                    time: row["Time"] || "",
                                    temperature: parseFloat(row["Temperature(F)"] || 0),
                                    humidity: parseFloat(row["Humidity(%)"] || 0),
                                }));
                                setData(parsed);
                                setIsLoading(false);
                            }
                        });
                    } else {
                        setIsLoading(false);
                    }
                } else {
                    setIsLoading(false);
                }
            } catch (error) {
                console.error("Error fetching analytics data", error);
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const temps = data.map(r => r.temperature).filter(n => !isNaN(n));
    const hums = data.map(r => r.humidity).filter(n => !isNaN(n));

    const avgTemp = temps.length ? (temps.reduce((s, v) => s + v, 0) / temps.length).toFixed(2) : "0.00";
    const avgHum = hums.length ? (hums.reduce((s, v) => s + v, 0) / hums.length).toFixed(1) : "0.0";
    const maxTemp = temps.length ? Math.max(...temps).toFixed(2) : "0.00";
    const minTemp = temps.length ? Math.min(...temps).toFixed(2) : "0.00";
    const maxHum = hums.length ? Math.max(...hums).toFixed(1) : "0.0";
    const minHum = hums.length ? Math.min(...hums).toFixed(1) : "0.0";

    const chartData = data;
    const displayedRowCount = visibleRows !== null ? visibleRows : data.length;

    // colours matching the app's design system
    const TEMP_COLOR = "hsl(262 83% 65%)"; // primary purple
    const HUM_COLOR = "hsl(198 89% 55%)"; // sky blue accent

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Ambient glow */}
            <div className="pointer-events-none fixed inset-0" style={{ background: "var(--gradient-glow)" }} />

            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-xl">
                <div className="flex h-16 items-center justify-between px-6">
                    <Link to="/" className="flex items-center">
                        <img src={logo} className="h-12 w-12" alt="" />
                        <img src={logoText} className="h-9 -ml-4 relative top-1" alt="" />
                    </Link>
                    <div className="flex items-center gap-3">
                        <span className="text-lg">{project?.icon || "📊"}</span>
                        <div>
                            <p className="text-sm font-semibold text-foreground leading-tight">{project?.title || "Loading..."}</p>
                            <p className="text-xs text-muted-foreground">Analytics Dashboard</p>
                        </div>
                    </div>
                    <Link to={`/projects/${id}/edit`}
                        className="flex items-center gap-2 rounded-xl border border-border/60 bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Editor
                    </Link>
                </div>
            </header>

            <div className="relative mx-auto max-w-7xl px-6 py-8 space-y-8">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32 opacity-50">
                        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        <p className="text-muted-foreground">Crunching analytics data...</p>
                    </div>
                ) : (
                    <>
                        {/* Page title */}
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Temperature &amp; Humidity Over Time</h1>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Sensor readings sampled every 30 seconds · {data.length} data points
                            </p>
                        </div>

                        {/* Stat cards */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                            <StatCard label="Avg Temp" value={`${avgTemp}°`} sub={`Mean of set`} color="text-primary" />
                            <StatCard label="Peak Temp" value={`${maxTemp}°`} sub="Max recorded" color="text-amber-400" />
                            <StatCard label="Least Temp" value={`${minTemp}°`} sub="Min recorded" color="text-blue-400" />
                            <StatCard label="Avg Hum" value={`${avgHum}%`} sub="Mean rel hum" color="text-sky-400" />
                            <StatCard label="Peak Hum" value={`${maxHum}%`} sub="Max recorded" color="text-teal-400" />
                            <StatCard label="Least Hum" value={`${minHum}%`} sub="Min recorded" color="text-cyan-600" />
                            <StatCard label="Data Points" value={String(data.length)} sub="Rows in set" color="text-emerald-400" />
                        </div>

                        {/* Main chart card */}
                        <div className="card-shine rounded-2xl border border-border/60 bg-card p-6">
                            {/* Chart toolbar */}
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-base font-semibold text-foreground">Sensor Readings</h2>
                                    <p className="text-xs text-muted-foreground">Showing {displayedRowCount} rows in the current window</p>
                                </div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    {/* Series toggles */}
                                    <button onClick={() => setVisTemp(!visTemp)}
                                        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${visTemp ? "border-primary/40 bg-primary/10 text-primary" : "border-border/50 bg-muted text-muted-foreground"}`}>
                                        <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: TEMP_COLOR }} />
                                        Temperature
                                    </button>
                                    <button onClick={() => setVisHum(!visHum)}
                                        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${visHum ? "border-sky-400/40 bg-sky-400/10 text-sky-400" : "border-border/50 bg-muted text-muted-foreground"}`}>
                                        <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: HUM_COLOR }} />
                                        Humidity
                                    </button>
                                </div>
                            </div>

                            {/* Chart */}
                            <ResponsiveContainer width="100%" height={420}>
                                <LineChart data={chartData} margin={{ top: 8, right: 20, left: 0, bottom: 8 }}>
                                    <defs>
                                        <linearGradient id="tempGrad" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor={TEMP_COLOR} stopOpacity={0.8} />
                                            <stop offset="100%" stopColor={TEMP_COLOR} stopOpacity={1} />
                                        </linearGradient>
                                        <linearGradient id="humGrad" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor={HUM_COLOR} stopOpacity={0.8} />
                                            <stop offset="100%" stopColor={HUM_COLOR} stopOpacity={1} />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(228 35% 18%)" vertical={false} />

                                    <XAxis dataKey="time"
                                        tick={{ fill: "hsl(215 20% 55%)", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "hsl(228 35% 20%)" }}
                                        interval={Math.floor(chartData.length / 8)}
                                    />

                                    {/* Left Y-axis for Temperature */}
                                    <YAxis yAxisId="temp"
                                        domain={["auto", "auto"]}
                                        tick={{ fill: TEMP_COLOR, fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v: number) => `${v}°`}
                                        width={48}
                                    />

                                    {/* Right Y-axis for Humidity */}
                                    <YAxis yAxisId="hum" orientation="right"
                                        domain={["auto", "auto"]}
                                        tick={{ fill: HUM_COLOR, fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(v: number) => `${v}%`}
                                        width={44}
                                    />

                                    <Tooltip content={<CustomTooltip />} />

                                    <Legend
                                        wrapperStyle={{ paddingTop: 16, fontSize: 12 }}
                                        formatter={(value) => <span style={{ color: "hsl(215 20% 65%)" }}>{value}</span>}
                                    />

                                    {/* Average reference lines */}
                                    {visTemp && (
                                        <ReferenceLine yAxisId="temp" y={parseFloat(avgTemp)}
                                            stroke={TEMP_COLOR} strokeDasharray="6 3" strokeOpacity={0.4}
                                            label={{ value: `avg ${avgTemp}°`, fill: TEMP_COLOR, fontSize: 10, position: "insideTopLeft" }} />
                                    )}
                                    {visHum && (
                                        <ReferenceLine yAxisId="hum" y={parseFloat(avgHum)}
                                            stroke={HUM_COLOR} strokeDasharray="6 3" strokeOpacity={0.4}
                                            label={{ value: `avg ${avgHum}%`, fill: HUM_COLOR, fontSize: 10, position: "insideTopRight" }} />
                                    )}

                                    {visTemp && (
                                        <Line yAxisId="temp" type="monotone" dataKey="temperature" name="Temperature"
                                            stroke={TEMP_COLOR} strokeWidth={2}
                                            dot={false} activeDot={{ r: 5, strokeWidth: 0 }}
                                        />
                                    )}
                                    {visHum && (
                                        <Line yAxisId="hum" type="monotone" dataKey="humidity" name="Humidity"
                                            stroke={HUM_COLOR} strokeWidth={2}
                                            dot={false} activeDot={{ r: 5, strokeWidth: 0 }}
                                        />
                                    )}

                                    {/* Brush for zooming */}
                                    <Brush dataKey="time" height={24} stroke="hsl(228 35% 25%)"
                                        fill="hsl(228 35% 14%)" travellerWidth={8}
                                        tickFormatter={() => ""}
                                        onChange={(e: any) => {
                                            if (e && e.startIndex !== undefined && e.endIndex !== undefined) {
                                                setVisibleRows(e.endIndex - e.startIndex + 1);
                                            }
                                        }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>

                            <p className="mt-3 text-center text-[11px] text-muted-foreground">
                                Drag the brush below the chart to zoom into a time window · Hover for exact values
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
