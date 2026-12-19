'use client'

import Passport from "@/app/components/360/Passport";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const UserAccount = () =>
{
    const params = useSearchParams();
    const id   = params.get('id')   || null
    const type = params.get('type') || null

    const [account,     setAccount]     = useState()
    const [uploadID,    setUploadID]    = useState(false)
    const [uploadPhoto, setUploadPhoto] = useState(false)
    const [triggerKYC,  setTriggerKYC]  = useState(false)
    const [loading,     setLoading]     = useState(false)
    const [report,      setReport]      = useState(false)
    const [generate,    setGenerate]    = useState(false)

    const getUser = async () =>
    {
        try {
            const { data } = await axios.get(`/api/tool/account/${id}`)
            setAccount(data)
        } catch (err) {
            toast.error(err.response?.data?.error || err.message)
        }
    }

    function getUploadIdentity() { setUploadID(true);    toast.success("Identity uploaded") }
    function getUploadPhoto()    { setUploadPhoto(true); toast.success("Photo uploaded") }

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
    }

    useEffect(() => {
        if (!generate) return
        const timer = setTimeout(() => setGenerate(false), 3000)
        return () => clearTimeout(timer)
    }, [generate])

    useEffect(() => { if (id) getUser() }, [id])

    if (!account) return null

    const displayName = account.personalDetails
        ? `${account.personalDetails.firstname} ${account.personalDetails.lastname}`
        : account.email

    return (
        <div className="space-y-4">
            <div className="flex justify-between p-6 font-bold bg-primary text-white rounded-2xl">
                <p className="text-xl">{displayName}</p>
                <p>{type} account</p>
            </div>

            <div className="flex gap-4">
                {/* left: customer info */}
                <div className="w-[30%] border border-border rounded-2xl p-4 space-y-4 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-6">
                        Customer Onboarding
                    </div>
                    {[
                        { label: "Email",         value: account.email },
                        { label: "Contact",       value: account.contact },
                        { label: "DOB",           value: account.personalDetails?.dateOfBirth ? new Date(account.personalDetails.dateOfBirth).toLocaleDateString() : 'Not provided' },
                        { label: "Occupation",    value: account.personalDetails?.occupation ?? 'Not provided' },
                        { label: "Annual Income", value: account.personalDetails?.annualIncome != null ? `$${account.personalDetails.annualIncome}` : 'Not provided' },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-xs text-muted-foreground">{label}</p>
                            <p className="font-semibold text-sm text-foreground">{value}</p>
                        </div>
                    ))}
                </div>

                {/* middle: documents */}
                <div className="w-[35%] flex flex-col border border-border rounded-2xl p-4 space-y-2 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-2">
                        Supporting Documents
                    </div>
                    {account.personalDetails?.passportDetails && <Passport data={account} />}
                    {account.userSelfie && (
                        <Image
                            className="h-48 w-full object-scale-down object-top border border-border rounded-xl"
                            src={account.userSelfie}
                            width={100} height={100} alt="selfie"
                        />
                    )}
                </div>

                {/* right: process KYC */}
                <div className="w-[35%] border border-border rounded-2xl p-4 space-y-8 bg-card">
                    <div className="bg-primary font-bold text-lg p-2 text-white rounded-xl text-center mb-6">
                        Process KYC
                    </div>

                    {[
                        {
                            num: 1,
                            title: "Identity Proof",
                            desc: "Upload a valid government-issued ID. Ensure the document is clear, complete, and readable.",
                            done: uploadID,
                            doneLabel: "Uploaded",
                            action: <Button type="button" onClick={getUploadIdentity}>Upload Identity</Button>,
                        },
                        {
                            num: 2,
                            title: "User Photo",
                            desc: "Upload a recent photo of yourself. Make sure your face is clearly visible with good lighting.",
                            done: uploadPhoto,
                            doneLabel: "Uploaded",
                            action: <Button type="button" onClick={getUploadPhoto}>Upload Photo</Button>,
                        },
                    ].map(({ num, title, desc, done, doneLabel, action }) => (
                        <div key={num} className="flex gap-8">
                            <p className="text-primary p-4 py-2 rounded-md w-fit text-[48px] font-bold">{num}</p>
                            <div>
                                <p className="text-lg font-bold mt-2">{title}</p>
                                <p className="mb-4 text-sm text-muted-foreground">{desc}</p>
                                {done
                                    ? <div className="flex items-center gap-2 text-green-500"><Check className="h-4 w-4" />{doneLabel}</div>
                                    : action}
                            </div>
                        </div>
                    ))}

                    <div className="flex gap-8">
                        <p className="text-primary p-4 py-2 rounded-md w-fit text-[48px] font-bold">3</p>
                        <div>
                            <p className="text-lg font-bold mt-2">Initiate Onboarding</p>
                            <p className="mb-4 text-sm text-muted-foreground">Click to start KYC onboarding process.</p>
                            {(uploadID && uploadPhoto) ?
                                <Dialog open={triggerKYC} onOpenChange={setTriggerKYC}>
                                    <DialogTrigger asChild>
                                        <Button type="button" onClick={getKYC}>Initiate KYC</Button>
                                    </DialogTrigger>
                                    <DialogContent className="w-[1080px] max-w-[95vw]">
                                        <DialogHeader>
                                            <DialogTitle>Customer Due Diligence</DialogTitle>
                                            <DialogDescription>
                                                Summary of identity verification and risk screening results.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="py-6">
                                            {loading ? (
                                                <div className="flex items-center justify-center py-12">
                                                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                                </div>
                                            ) : (
                                                <div className="space-y-6">
                                                    <div className="flex gap-8">
                                                        <p className="text-primary p-4 py-2 rounded-md w-fit text-[48px] font-bold">1</p>
                                                        <div>
                                                            <p className="font-bold mt-2">Identity Verification Failed</p>
                                                            <p className="text-sm text-muted-foreground">Potential mismatch detected: Date of birth differs from National Identity Database (15/02/1980 as per passport).</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-8">
                                                        <p className="text-primary p-4 py-2 rounded-md w-fit text-[48px] font-bold">2</p>
                                                        <div>
                                                            <p className="font-bold mt-2">Sanctions Match Detected</p>
                                                            <p className="mb-4 text-sm text-muted-foreground">Potential match identified against sanctions or regulatory watchlists. Further review required.</p>
                                                            {account.articles?.map((article) => (
                                                                <a href={article.title} key={article._id} className="underline text-primary hover:text-primary/80 text-sm block">
                                                                    {article.title}
                                                                </a>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <div className="flex justify-center mt-4 text-sm">
                                                        {report ? (
                                                            generate
                                                                ? <p className="p-2 font-bold">Generating report...</p>
                                                                : <div className="border border-border rounded-xl w-full p-4 space-y-2">
                                                                    <h1 className="font-bold">AI SAR</h1>
                                                                    <p className="text-sm text-muted-foreground">{account?.sarReport}</p>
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
                                : <p className="flex items-center gap-2 text-destructive text-sm">Upload identity and photo to initiate KYC</p>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const Loader = () => (
    <Suspense fallback={null}>
        <UserAccount />
    </Suspense>
)

export default Loader
