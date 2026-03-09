import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import logoText from "@/assets/Screenshot_2026-02-11_150622-removebg-preview.png";

export default function UnderConstruction() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden text-center px-4">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
            <div className="pointer-events-none absolute left-1/3 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-primary/10 blur-[100px]" />
            <div className="pointer-events-none absolute right-1/3 bottom-1/4 h-80 w-80 translate-x-1/2 translate-y-1/2 rounded-full bg-accent/10 blur-[100px]" />

            <div className="card-shine relative z-10 p-8 rounded-3xl bg-card border border-border/60 shadow-xl flex flex-col items-center max-w-lg w-full">

                {/* Logo */}
                <Link to="/" className="mb-6 flex flex-col items-center group">
                    <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 shadow-inner group-hover:scale-105 transition-transform duration-300">
                        <img src={logo} alt="SynthIoT Logo" className="h-14 w-14 drop-shadow-[0_0_15px_rgba(var(--primary),0.5)]" />
                    </div>
                </Link>

                <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
                    Under Construction
                </h1>

                <p className="text-muted-foreground text-sm mb-8 max-w-[280px]">
                    We're working hard to bring this page to life. Please check back later!
                </p>

                <div className="flex flex-col w-full gap-3">
                    <button onClick={() => window.history.back()} className="w-full rounded-xl border border-border/60 bg-card py-2.5 text-sm font-semibold text-foreground transition-all hover:bg-muted">
                        Go Back
                    </button>
                    <Link to="/" className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 glow-primary">
                        Return Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
