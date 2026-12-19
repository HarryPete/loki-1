'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { FormatDate } from '@/utility/FormatDate'

const VerifyCertificate = () => {
    const { enrollmentId } = useParams()
    const [data,    setData]    = useState(null)
    const [error,   setError]   = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        axios.get(`/api/certificate/${enrollmentId}`)
            .then(({ data: d }) => setData(d))
            .catch((e) => setError(e.response?.data?.error || 'Unable to verify certificate'))
            .finally(() => setLoading(false))
    }, [enrollmentId])

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
                {loading && (
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                        <Loader2 size={32} className="animate-spin text-primary" />
                        <p className="text-sm">Verifying certificate…</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="flex flex-col items-center gap-3">
                        <XCircle size={40} className="text-destructive" />
                        <p className="text-base font-semibold text-foreground">Invalid Certificate</p>
                        <p className="text-sm text-muted-foreground">{error}</p>
                    </div>
                )}

                {!loading && data && (
                    <div className="flex flex-col items-center gap-4">
                        <CheckCircle size={40} className="text-primary" />
                        <div>
                            <p className="text-xs font-medium uppercase tracking-widest text-primary-soft">Verified Certificate</p>
                            <h1 className="mt-2 text-2xl font-bold text-foreground">{data.name}</h1>
                        </div>
                        <div className="w-full rounded-xl border border-border bg-foreground/[0.03] p-4 text-left">
                            <p className="text-xs text-muted-foreground">Course</p>
                            <p className="mt-0.5 text-sm font-semibold text-foreground">{data.course}</p>
                            <p className="mt-3 text-xs text-muted-foreground">Issued on</p>
                            <p className="mt-0.5 text-sm text-foreground">{FormatDate(data.issuedOn)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">Issued by FINTS Academy · fintsaml.com</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default VerifyCertificate
