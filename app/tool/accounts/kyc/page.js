'use client'

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const ACCOUNT_TYPES = ["Personal", "Entity"]
const GENDERS       = ["Male", "Female", "Others"]

const Field = ({ label, children }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-sm text-foreground">{label}</label>
        {children}
    </div>
)

const inputCls = "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
const selectCls = `${inputCls} appearance-none`

/* ── submitted view ───────────────────────────────────────── */
const KYCResult = ({ data }) => {
    const [uploadID,    setUploadID]    = useState(false)
    const [uploadPhoto, setUploadPhoto] = useState(false)
    const [triggerKYC,  setTriggerKYC]  = useState(false)
    const [loading,     setLoading]     = useState(false)
    const [report,      setReport]      = useState(false)
    const [generate,    setGenerate]    = useState(false)

    function getKYC() {
        setLoading(true)
        setTriggerKYC(true)
        setTimeout(() => setLoading(false), 3000)
        setReport(false)
        setGenerate(false)
    }

    function getReport() {
        setReport(true)
        setGenerate(true)
        setTimeout(() => setGenerate(false), 3000)
    }

    const displayName = `${data.firstname} ${data.lastname}`

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
        >
            <div className="flex justify-between p-6 font-bold bg-primary text-white rounded-2xl">
                <p className="text-xl">{displayName}</p>
                <p>{data.type} account</p>
            </div>

            <div className="flex gap-4">
                {/* customer info */}
                <div className="w-[30%] border border-border rounded-2xl p-4 space-y-4 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-6">Customer Onboarding</div>
                    {[
                        { label: "Email",         value: data.email },
                        { label: "Contact",       value: data.contact },
                        { label: "DOB",           value: data.dob ? new Date(data.dob).toLocaleDateString() : "—" },
                        { label: "Occupation",    value: data.occupation || "—" },
                        { label: "Annual Income", value: data.annualIncome ? `$${data.annualIncome}` : "—" },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className="font-semibold text-sm text-foreground">{value}</p>
                        </div>
                    ))}
                </div>

                {/* documents */}
                <div className="w-[35%] flex flex-col border border-border rounded-2xl p-4 space-y-3 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-2">Supporting Documents</div>
                    <div className="rounded-xl border border-border bg-foreground/[0.03] p-4 space-y-2 text-sm">
                        <p className="font-semibold text-foreground">Passport</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                            <span className="text-muted-foreground">Number</span>      <span>{data.passportNumber}</span>
                            <span className="text-muted-foreground">Country</span>     <span>{data.countryOfIssue}</span>
                            <span className="text-muted-foreground">Date of Issue</span>  <span>{data.dateOfIssue ? new Date(data.dateOfIssue).toLocaleDateString() : "—"}</span>
                            <span className="text-muted-foreground">Date of Expiry</span> <span>{data.dateOfExpiry ? new Date(data.dateOfExpiry).toLocaleDateString() : "—"}</span>
                        </div>
                    </div>
                    <div className="rounded-xl border border-border bg-foreground/[0.03] p-4 space-y-2 text-sm">
                        <p className="font-semibold text-foreground">Address</p>
                        <p className="text-xs text-muted-foreground">{data.street}, {data.city}, {data.state}, {data.country} — {data.zipcode}</p>
                    </div>
                </div>

                {/* process KYC */}
                <div className="w-[35%] border border-border rounded-2xl p-4 space-y-8 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-6">Process KYC</div>

                    {[
                        { num: 1, title: "Identity Proof",  desc: "Upload a valid government-issued ID. Ensure the document is clear, complete, and readable.", done: uploadID,    action: () => setUploadID(true) },
                        { num: 2, title: "User Photo",      desc: "Upload a recent photo of yourself. Make sure your face is clearly visible with good lighting.", done: uploadPhoto, action: () => setUploadPhoto(true) },
                    ].map(({ num, title, desc, done, action }) => (
                        <div key={num} className="flex gap-6">
                            <p className="text-primary text-[48px] font-bold leading-none">{num}</p>
                            <div>
                                <p className="text-lg font-bold mt-1">{title}</p>
                                <p className="mb-3 text-sm text-muted-foreground">{desc}</p>
                                {done
                                    ? <div className="flex items-center gap-2 text-green-500 text-sm"><Check size={14} /> Uploaded</div>
                                    : <Button type="button" onClick={action}>Upload</Button>}
                            </div>
                        </div>
                    ))}

                    <div className="flex gap-6">
                        <p className="text-primary text-[48px] font-bold leading-none">3</p>
                        <div>
                            <p className="text-lg font-bold mt-1">Initiate Onboarding</p>
                            <p className="mb-3 text-sm text-muted-foreground">Click to start KYC onboarding process.</p>
                            {(uploadID && uploadPhoto) ? (
                                <Dialog open={triggerKYC} onOpenChange={setTriggerKYC}>
                                    <DialogTrigger asChild>
                                        <Button type="button" onClick={getKYC}>Initiate KYC</Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                        <DialogHeader>
                                            <DialogTitle>Customer Due Diligence</DialogTitle>
                                            <DialogDescription>Summary of identity verification and risk screening results.</DialogDescription>
                                        </DialogHeader>
                                        <div className="py-4">
                                            {loading ? (
                                                <div className="flex items-center justify-center py-12">
                                                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                                </div>
                                            ) : (
                                                <div className="space-y-6">
                                                    <div className="flex gap-6">
                                                        <p className="text-primary text-[48px] font-bold leading-none">1</p>
                                                        <div>
                                                            <p className="font-bold">Identity Verification Failed</p>
                                                            <p className="text-sm text-muted-foreground">Potential mismatch detected: Date of birth differs from National Identity Database.</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-6">
                                                        <p className="text-primary text-[48px] font-bold leading-none">2</p>
                                                        <div>
                                                            <p className="font-bold">Sanctions Match Detected</p>
                                                            <p className="text-sm text-muted-foreground">Potential match identified against sanctions or regulatory watchlists. Further review required.</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-center">
                                                        {report ? (
                                                            generate
                                                                ? <p className="font-bold text-sm">Generating report...</p>
                                                                : <div className="border border-border rounded-xl w-full p-4 space-y-2">
                                                                    <p className="font-bold text-sm">AI SAR</p>
                                                                    <p className="text-xs text-muted-foreground">Suspicious Activity Report generated based on identity and sanctions findings for {displayName}.</p>
                                                                </div>
                                                        ) : (
                                                            <Button onClick={getReport}>Generate SAR</Button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            ) : (
                                <p className="text-sm text-destructive">Upload identity and photo to initiate KYC</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

/* ── form ─────────────────────────────────────────────────── */
export default function KYCOnboard() {
    const [submitted, setSubmitted] = useState(null)
    const [form, setForm] = useState({
        type: "", firstname: "", lastname: "", email: "", contact: "",
        gender: "", dob: "", occupation: "", annualIncome: "",
        passportNumber: "", countryOfIssue: "", dateOfIssue: "", dateOfExpiry: "",
        street: "", city: "", state: "", country: "", zipcode: "",
    })

    const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }))

    const handleSubmit = (e) => {
        e.preventDefault()
        setSubmitted(form)
    }

    if (submitted) return <KYCResult data={submitted} />

    return (
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between bg-primary px-6 py-5">
                <h1 className="text-lg font-bold text-white">Fints Banking Co.</h1>
                <span className="text-sm font-semibold text-white/90">Open account</span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6">

                <Field label="Account Type">
                    <select value={form.type} onChange={set("type")} required className={selectCls}>
                        <option value="" disabled />
                        {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </Field>

                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-1">Personal Details</p>

                <div className="grid grid-cols-2 gap-4">
                    <Field label="First name"><input value={form.firstname} onChange={set("firstname")} required className={inputCls} /></Field>
                    <Field label="Last name"><input value={form.lastname} onChange={set("lastname")} required className={inputCls} /></Field>
                    <Field label="Email"><input type="email" value={form.email} onChange={set("email")} required className={inputCls} /></Field>
                    <Field label="Contact"><input value={form.contact} onChange={set("contact")} required className={inputCls} /></Field>
                    <Field label="Gender">
                        <select value={form.gender} onChange={set("gender")} required className={selectCls}>
                            <option value="" disabled />
                            {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </Field>
                    <Field label="Date of birth"><input type="date" value={form.dob} onChange={set("dob")} required className={inputCls} /></Field>
                    <Field label="Occupation"><input value={form.occupation} onChange={set("occupation")} className={inputCls} /></Field>
                    <Field label="Annual income ($)"><input type="number" value={form.annualIncome} onChange={set("annualIncome")} className={inputCls} /></Field>
                </div>

                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-1">Passport</p>

                <div className="grid grid-cols-2 gap-4">
                    <Field label="Passport number"><input value={form.passportNumber} onChange={set("passportNumber")} required className={inputCls} /></Field>
                    <Field label="Country of issue"><input value={form.countryOfIssue} onChange={set("countryOfIssue")} required className={inputCls} /></Field>
                    <Field label="Date of issue"><input type="date" value={form.dateOfIssue} onChange={set("dateOfIssue")} required className={inputCls} /></Field>
                    <Field label="Date of expiry"><input type="date" value={form.dateOfExpiry} onChange={set("dateOfExpiry")} required className={inputCls} /></Field>
                </div>

                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-1">Address</p>

                <div className="grid grid-cols-2 gap-4">
                    <Field label="Street"><input value={form.street} onChange={set("street")} required className={inputCls} /></Field>
                    <Field label="City"><input value={form.city} onChange={set("city")} required className={inputCls} /></Field>
                    <Field label="State"><input value={form.state} onChange={set("state")} required className={inputCls} /></Field>
                    <Field label="Country"><input value={form.country} onChange={set("country")} required className={inputCls} /></Field>
                    <Field label="Zipcode"><input value={form.zipcode} onChange={set("zipcode")} required className={inputCls} /></Field>
                </div>

                <button type="submit" className="mt-2 flex h-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-white transition hover:brightness-90">
                    Submit
                </button>
            </form>
        </div>
    )
}
