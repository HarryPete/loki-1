'use client'

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import axios from "axios"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { User, Building2, TrendingUp, TrendingDown, Wallet, ArrowRightLeft, ChevronDown, ChevronUp, FileText, Shield, Home, AlertTriangle, Briefcase, ScrollText } from "lucide-react"
import { Pill, Badge } from "@/app/components/fints/Index"
import PersonalCard from "@/app/components/360/PersonalCard"
import ProfileCard from "@/app/components/360/ProfileCard"
import KYC from "@/app/components/360/KYC"
import Passport from "@/app/components/360/Passport"
import Rental from "@/app/components/360/Rental"
import RiskScorecard from "@/app/components/360/RiskScorecard"
import TradeDetails from "@/app/components/360/TradeDetails"
import MOA from "@/app/components/360/MOA"
import { Dialog, DialogContent } from "@/components/ui/dialog"

const StatTile = ({ label, value, icon: Icon, positive }) => (
    <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
    >
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <Icon size={14} className={positive === undefined ? "text-primary" : positive ? "text-green-500" : "text-red-500"} />
        </div>
        <p className="text-xl font-bold tabular-nums text-foreground">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </motion.div>
)

const Search = () => {
    const params = useSearchParams()
    const id     = params.get('accNo')

    const [account,          setAccount]          = useState(null)
    const [transactions,     setTransactions]     = useState([])
    const [debit,            setDebit]            = useState(0)
    const [credit,           setCredit]           = useState(0)
    const [loading,          setLoading]          = useState(true)
    const [showTransactions, setShowTransactions] = useState(false)
    const [plotFilter,       setPlotFilter]       = useState('all')   // all | credit | debit
    const [typeFilter,       setTypeFilter]       = useState('count') // count | volume
    const [showKYC,          setShowKYC]          = useState(false)
    const [showPassport,     setShowPassport]     = useState(false)
    const [showRental,       setShowRental]       = useState(false)
    const [showRisk,         setShowRisk]         = useState(false)
    const [showTrade,        setShowTrade]        = useState(false)
    const [showMOA,          setShowMOA]          = useState(false)

    useEffect(() => { if (id) getAccount() }, [])

    async function getAccount() {
        try {
            const { data } = await axios.get(`/api/tool/account/${id}`)
            setAccount(data)
            const sorted = data.transactions.sort((a, b) => new Date(b.date) - new Date(a.date))
            setTransactions(sorted)
            let credits = 0, debits = 0
            data.transactions.forEach(tx => {
                if (id === tx.primaryAccount && tx.type !== 'Deposit') debits += tx.amount
                else credits += tx.amount
            })
            setDebit(debits)
            setCredit(credits)
        } catch (err) {
            toast.error('Failed to load account')
        } finally {
            setLoading(false)
        }
    }

    if (loading) return null
    if (!account) return null

    const balance = credit - debit
    // chart data
    const typeCounts = transactions.reduce((acc, tx) => { acc[tx.type] = (acc[tx.type] || 0) + 1; return acc }, {})
    const typeEntries = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])
    const typeMax = typeEntries[0]?.[1] || 1

    // per-transaction plot data sorted by date
    const plotData = [...transactions]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(tx => ({
            amount: tx.amount,
            date: new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            isDebit: id === tx.primaryAccount?._id && tx.type !== 'Deposit',
        }))
    const plotMax = Math.max(...plotData.map(p => p.amount), 1)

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
                    <Pill className="mb-5">{account.type} <Badge variant="primary" className="ml-0.5">{account.transactions?.length > 0 ? 'Active' : 'Unused'}</Badge></Pill>
                    <h1 className="text-h2 text-foreground">{account.accountName.split(' ').slice(0, -1).join(' ')} <span className="text-primary">{account.accountName.split(' ').slice(-1)}</span></h1>
                    <p className="mt-2 font-mono text-sm text-muted-foreground">{account._id}</p>
                </div>
            </motion.header>

            {/* entity doc buttons */}
            {account.type === 'Entity' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="flex gap-3"
                >
                    {[
                        { label: 'Risk Score',     icon: AlertTriangle, onClick: () => setShowRisk(true) },
                        { label: 'Trade Licence',  icon: Briefcase,     onClick: () => setShowTrade(true) },
                        { label: 'MOA',            icon: ScrollText,    onClick: () => setShowMOA(true) },
                    ].map(({ label, icon: Icon, onClick }) => (
                        <button
                            key={label}
                            onClick={onClick}
                            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                        >
                            <Icon size={14} className="text-muted-foreground" />
                            {label}
                        </button>
                    ))}
                </motion.div>
            )}

            {/* personal doc buttons */}
            {account.type === 'Personal' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="flex gap-3"
                >
                    {[
                        { label: 'KYC', icon: Shield, onClick: () => setShowKYC(true) },
                        { label: 'Passport', icon: FileText, onClick: () => setShowPassport(true) },
                        { label: 'Rent Agreement', icon: Home, onClick: () => setShowRental(true) },
                    ].map(({ label, icon: Icon, onClick }) => (
                        <button
                            key={label}
                            onClick={onClick}
                            className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                        >
                            <Icon size={14} className="text-muted-foreground" />
                            {label}
                        </button>
                    ))}
                </motion.div>
            )}

            {/* stat tiles */}
            <div className="grid grid-cols-3 gap-4">
                <StatTile label="Total Credit"  value={`$${credit.toLocaleString()}`}            icon={TrendingUp}   positive={true} />
                <StatTile label="Total Debit"   value={`$${debit.toLocaleString()}`}             icon={TrendingDown} positive={false} />
                <StatTile label="Balance"       value={`$${Math.abs(balance).toLocaleString()}`} icon={Wallet}       positive={balance >= 0} />
            </div>

            {/* charts + transactions */}
            {transactions.length > 0 && (
                <div className="flex flex-col gap-3">

                    {/* scatter plot â€” full width */}
                    {(() => {
                        const filtered = plotFilter === 'all' ? plotData : plotData.filter(p => plotFilter === 'debit' ? p.isDebit : !p.isDebit)
                        const fMax = Math.max(...filtered.map(p => p.amount), 1)
                        const filters = [{ k: 'all', label: 'All' }, { k: 'credit', label: 'Credit' }, { k: 'debit', label: 'Debit' }]
                        return (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                                className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
                            >
                                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Transaction Plot</p>
                                    <div className="flex items-center gap-2">
                                        <span className="flex items-center gap-1.5 text-[10px] text-green-500"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />Credit</span>
                                        <span className="flex items-center gap-1.5 text-[10px] text-red-500 mr-3"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" />Debit</span>
                                        {filters.map(f => (
                                            <button key={f.k} onClick={() => setPlotFilter(f.k)}
                                                className={`text-[10px] px-2.5 py-1 rounded-full border transition-colors ${plotFilter === f.k ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <svg width="100%" height="130" viewBox="0 0 800 100" preserveAspectRatio="none">
                                    {[0.25, 0.5, 0.75, 1].map(r => (
                                        <line key={r} x1="0" y1={100 - r * 90} x2="800" y2={100 - r * 90} stroke="hsl(var(--border))" strokeWidth="0.5" />
                                    ))}
                                    {filtered.map((p, i) => {
                                        if (i === 0) return null
                                        const prev = filtered[i - 1]
                                        const n = filtered.length - 1 || 1
                                        return <line key={i} x1={(i-1)/n*800} y1={100-(prev.amount/fMax)*90} x2={i/n*800} y2={100-(p.amount/fMax)*90} stroke="hsl(var(--border))" strokeWidth="1" />
                                    })}
                                    {filtered.map((p, i) => {
                                        const n = filtered.length - 1 || 1
                                        const cx = filtered.length > 1 ? (i / n) * 800 : 400
                                        const cy = 100 - (p.amount / fMax) * 90
                                        return (
                                            <circle key={i} cx={cx} cy={cy} r="4"
                                                fill={p.isDebit ? 'rgba(239,68,68,0.85)' : 'rgba(34,197,94,0.85)'}
                                                stroke={p.isDebit ? 'rgba(239,68,68,0.25)' : 'rgba(34,197,94,0.25)'}
                                                strokeWidth="4"
                                            >
                                                <title>${p.amount.toLocaleString()} Â· {p.date}</title>
                                            </circle>
                                        )
                                    })}
                                </svg>
                                <div className="relative h-4 mt-1">
                                    {filtered.map((p, i) => {
                                        const n = filtered.length - 1 || 1
                                        const show = filtered.length <= 6 || i % Math.ceil(n / 7) === 0 || i === n
                                        if (!show) return null
                                        return (
                                            <span key={i} className="absolute text-[9px] text-muted-foreground -translate-x-1/2 leading-none whitespace-nowrap" style={{ left: `${(i/n)*100}%` }}>
                                                {p.date}
                                            </span>
                                        )
                                    })}
                                </div>
                            </motion.div>
                        )
                    })()}

                    {/* type breakdown â€” full width */}
                    {(() => {
                        const typeFilters = [{ k: 'count', label: 'By Count' }, { k: 'volume', label: 'By Volume' }]
                        const typeVolumes = transactions.reduce((acc, tx) => { acc[tx.type] = (acc[tx.type] || 0) + tx.amount; return acc }, {})
                        const displayEntries = typeFilter === 'count'
                            ? typeEntries
                            : Object.entries(typeVolumes).sort((a, b) => b[1] - a[1])
                        const dispMax = displayEntries[0]?.[1] || 1
                        return (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                                className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
                            >
                                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Transaction Types</p>
                                    <div className="flex gap-2">
                                        {typeFilters.map(f => (
                                            <button key={f.k} onClick={() => setTypeFilter(f.k)}
                                                className={`text-[10px] px-2.5 py-1 rounded-full border transition-colors ${typeFilter === f.k ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}>
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                    {displayEntries.map(([type, val]) => (
                                        <div key={type} className="flex flex-col gap-1">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-foreground font-medium">{type}</span>
                                                <span className="text-muted-foreground">{typeFilter === 'count' ? val : `$${val.toLocaleString()}`}</span>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full bg-primary/10">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${Math.round((val / dispMax) * 100)}%` }}
                                                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                                    className="h-full rounded-full bg-primary"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )
                    })()}

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="relative overflow-hidden rounded-2xl border border-border bg-card"
                >
                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                    <button
                        onClick={() => setShowTransactions(v => !v)}
                        className="flex w-full items-center justify-between px-6 py-4"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
                                <ArrowRightLeft size={14} className="text-primary" />
                            </div>
                            <p className="text-sm font-semibold text-foreground">Transactions</p>
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{transactions.length}</span>
                        </div>
                        {showTransactions ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
                    </button>

                    {showTransactions && (
                        <div className="overflow-x-auto border-t border-border">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border bg-background">
                                        {['Date', 'Amount', 'Type', 'Counterparty', 'Description'].map(h => (
                                            <th key={h} className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((tx, i) => {
                                        const isDebit = id === tx.primaryAccount._id && tx.type !== 'Deposit'
                                        return (
                                            <tr key={tx._id} className={`border-b border-border transition hover:bg-primary/5 ${i % 2 === 0 ? '' : 'bg-background/50'}`}>
                                                <td className="px-4 py-3 text-muted-foreground">{new Date(tx.date).toLocaleDateString()}</td>
                                                <td className={`px-4 py-3 font-semibold tabular-nums ${isDebit ? 'text-red-500' : 'text-green-500'}`}>${tx.amount}</td>
                                                <td className="px-4 py-3 text-foreground">{id === tx.primaryAccount._id ? (tx.type === 'Deposit' ? 'Self' : 'Debit') : 'Payee'}</td>
                                                <td className="px-4 py-3 text-foreground">{id === tx.primaryAccount._id ? (id === tx.counterParty._id ? 'â€”' : tx.counterParty.accountName) : tx.primaryAccount.accountName}</td>
                                                <td className="px-4 py-3 text-muted-foreground">{tx.description}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
                </div>
            )}

            {/* entity doc dialogs */}
            {account.type === 'Entity' && (<>
                <Dialog open={showRisk} onOpenChange={setShowRisk}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <RiskScorecard account={account} />
                    </DialogContent>
                </Dialog>
                <Dialog open={showTrade} onOpenChange={setShowTrade}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <TradeDetails account={account} setShowLicence={setShowTrade} />
                    </DialogContent>
                </Dialog>
                <Dialog open={showMOA} onOpenChange={setShowMOA}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <MOA account={account} />
                    </DialogContent>
                </Dialog>
            </>)}

            {/* personal doc dialogs */}
            {account.type === 'Personal' && (<>
                <Dialog open={showKYC} onOpenChange={setShowKYC}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <KYC data={account} setShowKYC={setShowKYC} />
                    </DialogContent>
                </Dialog>
                <Dialog open={showPassport} onOpenChange={setShowPassport}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <Passport data={account} setShowPassport={setShowPassport} />
                    </DialogContent>
                </Dialog>
                <Dialog open={showRental} onOpenChange={setShowRental}>
                    <DialogContent className="max-w-fit p-0 border-0 bg-transparent shadow-none">
                        <Rental data={account} setShowPassport={setShowPassport} />
                    </DialogContent>
                </Dialog>
            </>)}

        </div>
    )
}

const Loader = () => (
    <Suspense fallback={null}>
        <Search />
    </Suspense>
)

export default Loader
