"use client";

import Image from "next/image";
import google from "@/assets/google.png";
import { signIn } from "next-auth/react";
import { usePathname } from "next/navigation";

const GoogleAuth = () => {
    const pathname = usePathname();
    const callbackUrl = pathname || "/dashboard";

    const handleClick = () => {
        signIn("google", { callbackUrl });
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            className="
                group
                flex
                h-12
                w-full
                items-center
                justify-center
                gap-3
                rounded-xl
                border
                border-white/[0.07]
                bg-[#101218]
                text-sm
                font-medium
                text-white/70
                transition-all
                duration-300
                hover:border-white/[0.12]
                hover:bg-white/[0.045]
                hover:text-white
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D72D43]/20
            "
        >
            <Image
                className="h-4 w-4 object-contain"
                src={google}
                alt="Google"
            />

            <span>Sign in with Google</span>
        </button>
    );
};

export default GoogleAuth;