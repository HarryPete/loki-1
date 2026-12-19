'use client'

import { signOut } from 'next-auth/react'
import { LogOut, ArrowUpRight } from 'lucide-react'

const Logout = () => {
    return (
        <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="group flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition-all duration-300 hover:bg-red-500/[0.05]"
        >
            <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg border border-white/[0.07] bg-[#101218] transition-colors group-hover:border-red-500/20 group-hover:bg-red-500/[0.06]">
                    <LogOut
                        size={16}
                        strokeWidth={1.7}
                        className="text-white/35 transition-colors group-hover:text-red-400"
                    />
                </div>

                <div>
                    <p className="text-sm text-white/55 transition-colors group-hover:text-white/80">
                        Logout
                    </p>
                    <p className="mt-0.5 text-[0.6rem] text-white/20">
                        End your current session
                    </p>
                </div>
            </div>

            <ArrowUpRight
                size={14}
                className="text-white/10 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-red-400"
            />
        </button>
    )
}

export default Logout