'use client'

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Image from "next/image"

// Passport-style photo — head/shoulders on a neutral blue-grey background
const PASSPORT_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="200" viewBox="0 0 160 200"><rect width="160" height="200" fill="#c8d8e8"/><ellipse cx="80" cy="78" rx="32" ry="36" fill="#8fa8b8"/><path d="M10 200 Q10 130 80 130 Q150 130 150 200Z" fill="#8fa8b8"/></svg>`)}`

// Selfie — slightly warmer background, same silhouette
const SELFIE_PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#d8cfc4"/><ellipse cx="100" cy="84" rx="36" ry="40" fill="#a09080"/><path d="M20 200 Q20 140 100 140 Q180 140 180 200Z" fill="#a09080"/></svg>`)}`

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

                    {/* photos */}
                    <div className="flex gap-2">
                        <div className="relative flex-1 overflow-hidden rounded-xl border border-border">
                            <Image src={PASSPORT_PHOTO} alt="Passport" width={200} height={240} className="w-full object-cover" unoptimized />
                            <p className="absolute bottom-0 left-0 right-0 bg-black/50 py-1 text-center text-[9px] font-semibold uppercase tracking-widest text-white">Passport</p>
                        </div>
                        <div className="relative flex-1 overflow-hidden rounded-xl border border-border">
                            <Image src={SELFIE_PHOTO} alt="Selfie" width={200} height={240} className="w-full object-cover" unoptimized />
                            <p className="absolute bottom-0 left-0 right-0 bg-black/50 py-1 text-center text-[9px] font-semibold uppercase tracking-widest text-white">Selfie</p>
                        </div>
                    </div>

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
                                                    {data.isPEP === 'Yes' ? (
                                                        <>
                                                            <div className="flex gap-6">
                                                                <p className="text-primary text-[48px] font-bold leading-none">1</p>
                                                                <div>
                                                                    <p className="font-bold">PEP Status Confirmed</p>
                                                                    <p className="text-sm text-muted-foreground">{displayName} is identified as a Politically Exposed Person. Enhanced Due Diligence (EDD) is mandatory prior to account approval.</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-6">
                                                                <p className="text-primary text-[48px] font-bold leading-none">2</p>
                                                                <div>
                                                                    <p className="font-bold">Elevated Risk — Sanctions Screening Required</p>
                                                                    <p className="text-sm text-muted-foreground">PEP classification triggers mandatory cross-check against OFAC, UN, and EU consolidated sanctions lists. Potential match flagged for review.</p>
                                                                </div>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="flex gap-6">
                                                                <p className="text-primary text-[48px] font-bold leading-none">1</p>
                                                                <div>
                                                                    <p className="font-bold text-green-500">PEP Screening Passed</p>
                                                                    <p className="text-sm text-muted-foreground">{displayName} is not classified as a Politically Exposed Person. Standard due diligence applies.</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-6">
                                                                <p className="text-primary text-[48px] font-bold leading-none">2</p>
                                                                <div>
                                                                    <p className="font-bold text-green-500">No Sanctions Match</p>
                                                                    <p className="text-sm text-muted-foreground">Customer has been screened against available watchlists with no adverse findings. Onboarding may proceed.</p>
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                    <div className="flex justify-center">
                                                        {data.isPEP === 'Yes' ? (
                                                            report ? (
                                                                generate
                                                                    ? <p className="font-bold text-sm">Generating report...</p>
                                                                    : <div className="border border-border rounded-xl w-full p-4 space-y-2">
                                                                        <p className="font-bold text-sm">AI SAR</p>
                                                                        <p className="text-xs text-muted-foreground">
                                                                            Suspicious Activity Report — {displayName} ({data.occupation}, {data.countryOfIssue}) has been identified as a Politically Exposed Person with an annual income of ${data.annualIncome}. EDD screening flagged potential exposure to sanctions watchlists. Passport {data.passportNumber} issued {new Date(data.dateOfIssue).toLocaleDateString()}. Immediate review and regulatory disclosure recommended.
                                                                        </p>
                                                                      </div>
                                                            ) : (
                                                                <Button onClick={getReport}>Generate SAR</Button>
                                                            )
                                                        ) : (
                                                            <p className="text-sm text-green-500 font-medium">No SAR required — customer cleared for onboarding.</p>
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

const DUMMY = {
    type:           "Personal",
    firstname:      "James",
    lastname:       "Okafor",
    email:          "james.okafor@gmail.com",
    contact:        "+44 7911 234567",
    gender:         "Male",
    dob:            "1985-03-22",
    occupation:     "Financial Analyst",
    annualIncome:   "95000",
    passportNumber: "P8821934K",
    countryOfIssue: "United Kingdom",
    dateOfIssue:    "2018-06-10",
    dateOfExpiry:   "2028-06-09",
    street:         "14 Kingsway Avenue",
    city:           "Manchester",
    state:          "Greater Manchester",
    country:        "United Kingdom",
    zipcode:        "M14 7HQ",
}

const DRow = ({ label, value }) => (
    <div className="flex flex-col gap-0.5">
        <p className="text-[9px] uppercase tracking-widest text-muted-foreground/50">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
)

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

/* ── static dummy kyc document ───────────────────────────── */
const KYCDocument = () => (
    <div className="flex flex-col gap-3 text-sm select-none">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground border-b border-border pb-1">Customer Document</p>

        {/* id card header */}
        <div className="overflow-hidden rounded-xl border border-border bg-foreground/[0.02]">
            <div className="flex items-center gap-2 bg-primary/10 px-4 py-2.5 border-b border-border">
                <span className="size-2 rounded-full bg-primary" />
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Fints Banking Co. · KYC Application</p>
            </div>

            {/* photo + name */}
            <div className="flex items-start gap-4 p-4">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-border">
                    <Image src={PASSPORT_PHOTO} alt="Passport photo" fill className="object-cover" unoptimized />
                </div>
                <div className="space-y-2 min-w-0">
                    <div>
                        <p className="text-[9px] uppercase tracking-widest text-muted-foreground/50">Full Name</p>
                        <p className="text-lg font-bold text-foreground">{DUMMY.firstname} {DUMMY.lastname}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{DUMMY.type}</span>
                        <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[10px] text-muted-foreground">{DUMMY.gender}</span>
                        <span className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[10px] text-muted-foreground">DOB: {fmtDate(DUMMY.dob)}</span>
                    </div>
                </div>
            </div>
        </div>

        {/* personal */}
        <div className="rounded-xl border border-border bg-foreground/[0.02] p-4 space-y-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-primary/60">Personal Details</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <DRow label="Email"         value={DUMMY.email} />
                <DRow label="Contact"       value={DUMMY.contact} />
                <DRow label="Occupation"    value={DUMMY.occupation} />
                <DRow label="Annual Income" value={`$${Number(DUMMY.annualIncome).toLocaleString()}`} />
            </div>
        </div>

        {/* passport */}
        <div className="rounded-xl border border-border bg-foreground/[0.02] p-4 space-y-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-primary/60">Passport</p>

            <div className="flex gap-3">
                {/* passport scan */}
                <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg border border-border">
                    <Image src={PASSPORT_PHOTO} alt="Passport scan" fill className="object-cover" unoptimized />
                    <p className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5 text-center text-[8px] text-white tracking-wider">PASSPORT</p>
                </div>
                {/* selfie */}
                <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg border border-border">
                    <Image src={SELFIE_PHOTO} alt="Selfie" fill className="object-cover" unoptimized />
                    <p className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5 text-center text-[8px] text-white tracking-wider">SELFIE</p>
                </div>
                {/* MRZ strip */}
                <div className="flex-1 overflow-hidden rounded-lg bg-foreground/[0.04] border border-border px-2 py-2 font-mono text-[9px] text-muted-foreground tracking-wider break-all">
                    P&lt;GBR{DUMMY.lastname.toUpperCase()}&lt;&lt;{DUMMY.firstname.toUpperCase()}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br />
                    {DUMMY.passportNumber}GBR8503222M{DUMMY.dateOfExpiry.replace(/-/g,'').slice(2)}&lt;&lt;&lt;&lt;&lt;&lt;&lt;
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <DRow label="Passport No."    value={DUMMY.passportNumber} />
                <DRow label="Country"         value={DUMMY.countryOfIssue} />
                <DRow label="Date of Issue"   value={fmtDate(DUMMY.dateOfIssue)} />
                <DRow label="Date of Expiry"  value={fmtDate(DUMMY.dateOfExpiry)} />
            </div>
        </div>

        {/* address */}
        <div className="rounded-xl border border-border bg-foreground/[0.02] p-4 space-y-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-primary/60">Residential Address</p>
            <DRow label="Street"  value={DUMMY.street} />
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <DRow label="City"    value={DUMMY.city} />
                <DRow label="State"   value={DUMMY.state} />
                <DRow label="Country" value={DUMMY.country} />
                <DRow label="Zipcode" value={DUMMY.zipcode} />
            </div>
        </div>

        <p className="text-center text-[10px] text-muted-foreground/40 italic">Reference document · enter details into the form</p>
    </div>
)

/* ── form ─────────────────────────────────────────────────── */
export default function KYCOnboard() {
    const [submitted, setSubmitted] = useState(null)
    const [form, setForm] = useState({
        type: "", firstname: "", lastname: "", email: "", contact: "",
        gender: "", dob: "", occupation: "", annualIncome: "", isPEP: "",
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
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between bg-primary px-6 py-5">
                <h1 className="text-lg font-bold text-white">Fints Banking Co.</h1>
                <span className="text-sm font-semibold text-white/90">KYC Onboarding</span>
            </div>

            <div className="flex flex-col lg:flex-row">
                {/* ── left: form ── */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6 lg:w-3/5 lg:border-r lg:border-border">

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
                        <Field label="Politically Exposed Person (PEP)">
                            <select value={form.isPEP} onChange={set("isPEP")} required className={selectCls}>
                                <option value="" disabled />
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                        </Field>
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

                {/* ── right: static document ── */}
                <div className="overflow-y-auto border-t border-border p-6 lg:w-2/5 lg:border-l lg:border-t-0">
                    <KYCDocument />
                </div>
            </div>
        </div>
    )
}
