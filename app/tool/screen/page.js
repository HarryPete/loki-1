"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import axios from "axios"
import { motion, AnimatePresence } from "framer-motion"
import { Search, User, Building2, AlertTriangle, X, ExternalLink } from "lucide-react"
import { Pill, Badge } from "@/app/components/fints/Index"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import Fuse from "fuse.js"
import Link from "next/link"

const formSchema = z.object({ accountName: z.string().min(1) })

const RiskBadge = ({ isPEP }) => isPEP === 'Yes'
    ? <span className="flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-semibold text-red-500"><AlertTriangle size={10} />PEP Hit</span>
    : <span className="flex items-center gap-1 rounded-full bg-green-500/10 px-2.5 py-1 text-[10px] font-semibold text-green-500">No Hit</span>

function HitModal({ account, onClose }) {
    const isPersonal = account.type === 'Personal'
    return (
        <motion.div
            className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* header */}
            <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">Hit Information</p>
                {isPersonal
                    ? <RiskBadge isPEP={account.personalDetails.isPEP} />
                    : <span className="text-[10px] text-muted-foreground">{account.entityDetails.industry}</span>
                }
            </div>

            {/* fields */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-5 text-xs">
                {isPersonal ? <>
                    <div className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Date of Birth</p>
                        <p className="mt-0.5 text-foreground">{new Date(account.personalDetails.dateOfBirth).toLocaleDateString()}</p>
                    </div>
                    <div className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Passport No</p>
                        <p className="mt-0.5 text-foreground font-mono">{account.personalDetails.passportDetails.passportNumber}</p>
                    </div>
                    <div className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Country</p>
                        <p className="mt-0.5 text-foreground">{account.personalDetails.passportDetails.countryOfIssue}</p>
                    </div>
                </> : <>
                    <div className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Industry</p>
                        <p className="mt-0.5 text-foreground">{account.entityDetails.industry}</p>
                    </div>
                    <div className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Region</p>
                        <p className="mt-0.5 text-foreground">{account.entityDetails.region}</p>
                    </div>
                </>}
            </div>

            {/* articles */}
            {account.articles?.length > 0 && (
                <div className="flex flex-col gap-0 border-t border-border">
                    <p className="px-5 py-2 text-[10px] text-muted-foreground uppercase tracking-widest bg-muted/40">Sources</p>
                    {account.articles.map(article => (
                        <div key={article._id} className="flex items-center justify-between px-5 py-2.5 border-b border-border last:border-0 hover:bg-primary/5 transition-colors">
                            <div>
                                <p className="text-xs text-foreground">{article.title.slice(0, 60)}{article.title.length > 60 ? '…' : ''}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">OFAC Black List</p>
                            </div>
                            <Link href={`/tool/web/fincle/${article._id}`}>
                                <ExternalLink size={13} className="text-muted-foreground hover:text-primary transition-colors" />
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    )
}

function Screen() {
    const [accounts,       setAccounts]       = useState([])
    const [results,        setResults]        = useState(null)
    const [noResults,      setNoResults]      = useState(false)
    const [activeAccount,  setActiveAccount]  = useState(null)

    useEffect(() => { getAccounts() }, [])

    async function getAccounts() {
        try {
            const { data } = await axios.get('/api/tool/account')
            setAccounts(data)
        } catch {}
    }

    const form = useForm({ resolver: zodResolver(formSchema), defaultValues: { accountName: '' } })

    function onSubmit({ accountName }) {
        const fuse = new Fuse(accounts, { includeScore: true, threshold: 0.3, keys: ['accountName'] })
        const hits = fuse.search(accountName)
        if (hits.length > 0) {
            setResults(hits.map(h => ({ ...h.item, matchScore: h.score })))
            setNoResults(false)
        } else {
            setResults(null)
            setNoResults(true)
        }
    }

    function clear() {
        form.reset()
        setResults(null)
        setNoResults(false)
    }

    return (
        <div className="flex flex-col gap-6">

            {/* header card */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
                <div className="relative px-6 py-7 sm:px-8 lg:px-10">
                    <Pill className="mb-5">
                        <Search size={14} className="text-primary" />
                        Screen · <Badge variant="primary" className="ml-0.5">AML Tool</Badge>
                    </Pill>
                    <h1 className="text-h2 text-foreground">Screen</h1>
                    <p className="mt-2 text-sm text-muted-foreground">Search for sanctioned individuals or entities.</p>

                    {/* search bar */}
                    <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 flex gap-3 max-w-xl">
                        <div className="relative flex-1">
                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                {...form.register('accountName')}
                                placeholder="Search by account name…"
                                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                        <button type="submit" className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                            Search
                        </button>
                        {(results || noResults) && (
                            <button type="button" onClick={clear} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                                <X size={13} /> Clear
                            </button>
                        )}
                    </form>
                </div>
            </motion.header>

            {/* empty state */}
            {!results && !noResults && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
                    <Search size={28} className="text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">Enter a name to screen</p>
                    <p className="text-xs text-muted-foreground">Checks against account records and OFAC sources</p>
                </div>
            )}

            {/* no results */}
            {noResults && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
                    <Search size={28} className="text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">No matches found</p>
                    <p className="text-xs text-muted-foreground">Try a different name or spelling</p>
                </div>
            )}

            {/* results */}
            <AnimatePresence>
                {results?.length > 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-2">
                        <p className="text-xs text-muted-foreground">
                            <span className="font-semibold text-red-500">{results.length} hit{results.length !== 1 ? 's' : ''}</span> found
                        </p>
                        {results.map((account, i) => {
                            const isPEP = account.personalDetails?.isPEP === 'Yes'
                            return (
                                <motion.div
                                    key={account._id}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <button
                                        onClick={() => setActiveAccount(account)}
                                        className={`group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border bg-card p-5 text-left transition-all duration-300 hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] ${isPEP ? 'border-red-500/30 hover:border-red-500/50' : 'border-border hover:border-primary/30'}`}
                                    >
                                        <span className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${isPEP ? 'via-red-500/40' : 'via-primary/30'}`} />
                                        <div className="flex items-center gap-4">
                                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${isPEP ? 'border-red-500/20 bg-red-500/10' : 'border-primary/20 bg-primary/10'}`}>
                                                {account.type === 'Personal'
                                                    ? <User size={15} className={isPEP ? 'text-red-500' : 'text-primary'} />
                                                    : <Building2 size={15} className={isPEP ? 'text-red-500' : 'text-primary'} />
                                                }
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-foreground">{account.accountName}</p>
                                                <p className="text-xs text-muted-foreground">{account.type}</p>
                                            </div>
                                        </div>
                                        <RiskBadge isPEP={account.personalDetails?.isPEP} />
                                    </button>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* hit modal */}
            <Dialog open={!!activeAccount} onOpenChange={v => !v && setActiveAccount(null)}>
                <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                    {activeAccount && <HitModal account={activeAccount} onClose={() => setActiveAccount(null)} />}
                </DialogContent>
            </Dialog>

        </div>
    )
}

export default Screen
