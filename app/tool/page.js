'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import axios from "axios"
import { motion } from "framer-motion"
import { Globe, Users, ArrowRightLeft, Shield, TrendingUp, Activity, DollarSign, AlertTriangle, ScanSearch, ClipboardCheck } from "lucide-react"
import { Pill, Badge } from "@/app/components/fints/index"

const navLinks = [
  { href: "/tool/web",          label: "Web Search",   icon: Globe },
  { href: "/tool/accounts",     label: "Accounts",     icon: Users },
  { href: "/tool/transactions",  label: "Transactions", icon: ArrowRightLeft },
  { href: "/tool/accounts/kyc", label: "KYC Onboard",  icon: ClipboardCheck },
  { href: "/tool/screen",       label: "Screen",       icon: Shield },
]

const TypeBar = ({ label, count, max, index }) => {
  const pct = max > 0 ? (count / max) * 100 : 0
  return (
    <motion.div
      className="flex flex-col gap-1.5"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-semibold tabular-nums text-foreground">{count}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/10">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.2 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  )
}

export default function Home() {
  const [transactions, setTransactions] = useState([])
  const [typeData,     setTypeData]     = useState([])
  const [loading,      setLoading]      = useState(true)

  useEffect(() => { getTransactions() }, [])

  const getTransactions = async () => {
    try {
      const { data: d } = await axios.get('/api/tool/transactions')
      setTransactions(d.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4))
      const map = {}
      d.forEach(({ type, amount }) => {
        if (!map[type]) map[type] = { count: 0, total: 0 }
        map[type].count += 1
        map[type].total += Number(amount) || 0
      })
      setTypeData(Object.entries(map).map(([type, v]) => ({ type, ...v })))
    } catch {
      setTransactions([])
      setTypeData([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) return null

  const totalTx  = typeData.reduce((s, t) => s + t.count, 0)
  const totalVol = typeData.reduce((s, t) => s + t.total, 0)
  const sorted   = [...typeData].sort((a, b) => b.count - a.count)
  const topType  = sorted[0]
  const maxCount = topType?.count ?? 1

  const stats = [
    { label: "Total Transactions", value: totalTx,           icon: Activity,      fmt: v => v },
    { label: "Total Volume",        value: totalVol,          icon: DollarSign,    fmt: v => `$${v.toLocaleString()}` },
    { label: "Transaction Types",   value: typeData.length,   icon: TrendingUp,    fmt: v => v },
    { label: "Top Type",            value: topType?.type ?? "—", icon: AlertTriangle, fmt: v => v },
  ]

  return (
    <div className="flex flex-col gap-6">

      {/* ── header card ── */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-border bg-card"
      >
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
        <div className="relative px-6 py-7 sm:px-8 lg:px-10">
          <Pill className="mb-5">AML Tool</Pill>
          <h1 className="text-h2 text-foreground">FINTS <span className="text-primary">360</span></h1>
          <p className="mt-2 text-sm text-muted-foreground">Screen entities, review accounts, and monitor transactions in one place.</p>
        </div>
      </motion.header>

      {/* ── row 1: nav pills ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap gap-2"
      >
        {navLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
          >
            {label}
          </Link>
        ))}
      </motion.div>

      {/* ── row 2: stat tiles ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, fmt }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-5"
          >
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
            <div className="mb-3 flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Icon size={14} className="text-primary" />
            </div>
            <p className="text-2xl font-bold tabular-nums text-foreground">{fmt(value)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* ── row 3: breakdown + recent ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* type breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-6"
        >
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <p className="mb-5 text-sm font-semibold text-foreground">Volume by Type</p>
          {sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {sorted.map(({ type, count }, i) => (
                <TypeBar key={type} label={type} count={count} max={maxCount} index={i} />
              ))}
            </div>
          )}
        </motion.div>

        {/* recent transactions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-6"
        >
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <p className="mb-5 text-sm font-semibold text-foreground">Recent Transactions</p>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No transactions found.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {transactions.map((tx, i) => (
                <motion.div
                  key={tx._id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href="/tool/transactions"
                    className="flex items-center justify-between rounded-xl border border-border p-3 transition hover:border-primary/30 hover:bg-primary/5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <ArrowRightLeft size={13} className="text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{tx.primaryAccount?.accountName}</p>
                        <p className="text-xs text-muted-foreground">{tx.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">${tx.amount}</p>
                      <p className="text-xs text-muted-foreground">{tx.type}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>
    </div>
  )
}
