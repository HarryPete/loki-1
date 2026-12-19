"use client";

import Loading from "@/app/components/Loading";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import JobListing from "../components/JobListing";
import { FormatDate } from "@/utility/FormatDate";
import { toast } from "sonner";
import axios from "axios";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    ArrowUpRight,
    BriefcaseBusiness,
    Plus,
} from "lucide-react";

const Jobs = () => {
    const [jobs, setJobs] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const { data: session } = useSession();
    const router = useRouter();

    const userRole = session?.user?.role;
    const canManage =
        userRole === "maintainer" || userRole === "admin";

    const getJobs = async () => {
        try {
            const response = await axios.get("/api/job");
            setJobs(response.data);
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Unable to load jobs"
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        getJobs();
    }, []);

    if (isLoading) {
        return <Loading />;
    }

    const hasJobs = jobs?.length > 0;

    return (
        <div className="relative mx-auto w-full max-w-[90rem]">
            <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-[#C94C5D]/[0.035] blur-[120px]" />

            <div className="relative">
                <div className="flex flex-col justify-between gap-6 border-b border-white/[0.06] pb-8 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-xl border border-[#C94C5D]/15 bg-[#C94C5D]/[0.045]">
                                <BriefcaseBusiness
                                    size={16}
                                    strokeWidth={1.4}
                                    className="text-[#D66A77]"
                                />
                            </div>

                            <span className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-[#C86472]">
                                FINTS Careers
                            </span>
                        </div>

                        <h1 className="text-4xl font-medium tracking-[-0.055em] text-white sm:text-5xl">
                            Career{" "}
                            <span className="bg-gradient-to-r from-[#C34052] via-[#D75D6B] to-[#E27C87] bg-clip-text text-transparent">
                                opportunities.
                            </span>
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-white/35">
                            Explore the latest opportunities and roles shared
                            with the FINTS community.
                        </p>

                        <div className="mt-5 flex items-center gap-3">
                            <span className="size-1.5 rounded-full bg-[#D66A77] shadow-[0_0_12px_rgba(214,106,119,0.35)]" />
                            <span className="text-[0.6rem] uppercase tracking-[0.18em] text-white/25">
                                {hasJobs
                                    ? `${jobs.length} ${
                                          jobs.length === 1
                                              ? "opening"
                                              : "openings"
                                      }`
                                    : "No current openings"}
                            </span>

                            {hasJobs && jobs[jobs.length - 1]?.createdAt && (
                                <>
                                    <span className="h-3 w-px bg-white/[0.08]" />
                                    <span className="text-[0.6rem] uppercase tracking-[0.14em] text-white/20">
                                        Updated{" "}
                                        {FormatDate(
                                            jobs[jobs.length - 1].createdAt
                                        )}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {canManage && (
                        <Button
                            type="button"
                            onClick={() => router.push("/admin/postJob")}
                            className="group h-11 shrink-0 rounded-xl border border-[#C94C5D]/25 bg-[#C94C5D]/[0.08] px-5 text-xs font-medium text-white/80 shadow-none transition-all duration-300 hover:border-[#D66A77]/40 hover:bg-[#C94C5D]/[0.13] hover:text-white"
                        >
                            <Plus
                                size={15}
                                strokeWidth={1.5}
                                className="mr-2 text-[#D66A77] transition-transform duration-300 group-hover:rotate-90"
                            />
                            Post a job
                        </Button>
                    )}
                </div>

                {hasJobs ? (
                    <div className="mt-8">
                        <JobListing jobs={jobs} />
                    </div>
                ) : (
                    <div className="relative mt-8 overflow-hidden rounded-[1.35rem] border border-white/[0.065] bg-[#0D0E12] px-6 py-24 text-center sm:py-32">
                        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-[#B93E50] via-[#DC6876] to-[#B93E50]/20 opacity-80" />

                        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111217]">
                            <BriefcaseBusiness
                                size={22}
                                strokeWidth={1.25}
                                className="text-white/20"
                            />
                        </div>

                        <h2 className="mt-5 text-lg font-medium tracking-[-0.03em] text-white/70">
                            No jobs listed yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/25">
                            New career opportunities will appear here as they
                            become available.
                        </p>

                        {canManage && (
                            <Button
                                type="button"
                                onClick={() =>
                                    router.push("/admin/postJob")
                                }
                                variant="ghost"
                                className="group mt-6 h-10 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 text-xs text-white/45 hover:border-[#C94C5D]/25 hover:bg-[#C94C5D]/[0.05] hover:text-white"
                            >
                                Post the first job
                                <ArrowUpRight
                                    size={14}
                                    strokeWidth={1.4}
                                    className="ml-2 text-[#D66A77] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Jobs;