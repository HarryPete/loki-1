'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Users, CheckCircle, Clock, ArrowUpRight } from "lucide-react"
import { Pill, Badge } from "@/app/components/fints/index"
import Fuse from "fuse.js"

function Accounts() {
    const [accounts, setAccounts] = useState([])
    const [query,    setQuery]    = useState('')
    const [loading,  setLoading]  = useState(true)
    const router = useRouter()

    useEffect(() => { getAccounts() }, [])

    async function getAccounts() {
        try {
            const { data } = await axios.get('/api/tool/account')
            setAccounts(data)
        } catch {
            setAccounts([])
        } finally {
            setLoading(false)
        }
    }

    const fuse = new Fuse(accounts, { keys: ['accountName', '_id', 'type'], threshold: 0.35 })
    const results = query.trim() ? fuse.search(query).map(r => r.item) : []

    const handleView = (account) => {
        if (account?.personalDetails || account?.entityDetails)
            router.push(`/tool/accounts/search?accNo=${account._id}&type=${account.type}`)
        else
            router.push(`/tool/accounts/create/details?id=${account._id}&type=${account.type}`)
    }

    return (
        <div className="flex flex-col gap-6">

            {/* header */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
                <div className="relative px-6 py-7 sm:px-8 lg:px-10">
                    <Pill className="mb-5">Accounts</Pill>
                    <h1 className="text-h2 text-foreground">Accounts</h1>
                    <p className="mt-3 text-base text-muted-foreground">Search for an account by name or ID to view details.</p>

                    {/* search */}
                    <div className="relative mt-6 max-w-xl">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Search by account name or IDâ€¦"
                            className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                </div>
            </motion.header>

            {/* empty state â€” no query */}
            {!query.trim() && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
                    <Search size={28} className="text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">Start typing to search accounts</p>
                    <p className="text-xs text-muted-foreground">{loading ? 'Loadingâ€¦' : `${accounts.length} accounts available`}</p>
                </div>
            )}

            {/* no results */}
            {query.trim() && !loading && results.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
                    <Search size={28} className="text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">No accounts found</p>
                    <p className="text-xs text-muted-foreground">Try a different name or account ID</p>
                </div>
            )}

            {/* results */}
            <AnimatePresence>
                {results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col gap-2"
                    >
                        <p className="text-xs text-muted-foreground">{results.length} result{results.length !== 1 ? 's' : ''}</p>
                        {results.map((account, i) => {
                            const kycDone = !!(account?.personalDetails || account?.entityDetails)
                            return (
                                <motion.div
                                    key={account._id}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <button
                                        onClick={() => handleView(account)}
                                        className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border border-border bg-card p-5 text-left transition-all duration-300 hover:border-primary/30 hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
                                    >
                                        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                                        <div className="flex items-center gap-4">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                                <Users size={15} className="text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">{account.accountName}</p>
                                                <p className="text-xs text-muted-foreground">{account.type} Â· {account.transactions?.length > 0 ? 'In use' : 'Unused'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${kycDone ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                                {kycDone ? <CheckCircle size={11} /> : <Clock size={11} />}
                                                {kycDone ? 'KYC Done' : 'KYC Pending'}
                                            </span>
                                            <ArrowUpRight size={15} className="text-muted-foreground transition-colors group-hover:text-primary" />
                                        </div>
                                    </button>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    )
}

export default Accounts
