"use client";

import { useSession } from "next-auth/react";
import { UserCheck, X } from "lucide-react";

export default function ImpersonateBanner() {
    const { data: session, update } = useSession();

    if (!session?.user?.impersonatedBy) return null;

    const exit = async () => {
        await update({ exitImpersonate: true });
        window.location.href = "/admin/batches";
    };

    return (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
            <div className="flex items-center gap-3 rounded-full border border-amber-500/40 bg-amber-500/10 px-5 py-2.5 shadow-lg backdrop-blur-sm">
                <UserCheck size={15} className="text-amber-400" />
                <span className="text-sm text-amber-300">
                    Viewing as <span className="font-semibold">{session.user.name}</span>
                </span>
                <button
                    onClick={exit}
                    className="ml-1 flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/20 px-3 py-1 text-xs font-medium text-amber-300 transition-all hover:bg-amber-500/30"
                >
                    <X size={11} />
                    Exit
                </button>
            </div>
        </div>
    );
}
