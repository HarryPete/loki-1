"use client";

import AnimatedCircularProgressBar from "@/components/ui/animated-circular-progress-bar";
import { useEffect, useState } from "react";
import Image from "next/image";

import logo from "../../assets/logo.png";

const Loading = () => {
    const [value, setValue] = useState(0);

    useEffect(() => {
        const handleIncrement = (prev) => {
            if (prev >= 100) return 0;
            return prev + 10;
        };

        setValue(handleIncrement);

        const interval = setInterval(() => {
            setValue(handleIncrement);
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#08090D]">

            {/* Background glow */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(45% 35% at 50% 35%, rgba(215,45,67,0.08), transparent 70%)",
                }}
            />

            {/* Subtle grid */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.05]"
                style={{
                    backgroundImage:
                        "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
                    backgroundSize: "4rem 4rem",
                    maskImage:
                        "radial-gradient(ellipse at center, black, transparent 70%)",
                    WebkitMaskImage:
                        "radial-gradient(ellipse at center, black, transparent 70%)",
                }}
            />

            {/* Loader */}
            <div className="relative flex items-center justify-center">

                {/* Loader surface */}
                <div className="absolute size-[148px] rounded-full border border-white/[0.06] bg-[#0D0F14]" />

                <AnimatedCircularProgressBar
                    max={100}
                    min={0}
                    value={value}
                    gaugePrimaryColor="#D72D43"
                    gaugeSecondaryColor="rgba(255,255,255,0.06)"
                />

                {/* Logo */}
                <div className="absolute flex items-center justify-center">
                    <Image
                        src={logo}
                        alt="FINTS AML"
                        priority
                        className="h-10 w-auto object-contain brightness-0 invert"
                    />
                </div>
            </div>

            {/* Loading label */}
            <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 items-center gap-2">
                <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#D72D43] opacity-50" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[#D72D43]" />
                </span>

                <span className="text-[0.55rem] font-medium uppercase tracking-[0.28em] text-white/25">
                    FINTS · Loading
                </span>
            </div>
        </div>
    );
};

export default Loading;