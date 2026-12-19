'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { toast } from 'sonner'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {Briefcase, Globe, Mail, MessageSquare, Pencil, Phone, User, Link as LinkIcon,} from 'lucide-react'
import defaultDP from '@/assets/defaultDP.png'
import ProfileDetails from '@/app/components/ProfileDetails'
import UpdateDisplayPicture from '@/app/components/UpdateDisplayPicture'
import Feedback from '@/app/components/Feedback'
import { Skeleton } from '@/app/components/fints/index'

/* ─── skeleton ───────────────────────────────────────────────── */
const SettingsSkeleton = () => (
    <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
    </div>
)

/* ─── info row ───────────────────────────────────────────────── */
const InfoRow = ({ icon: Icon, label, value, href }) => (
    <div className="flex items-start gap-4 py-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-foreground/[0.03]">
            <Icon size={14} className="text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
            <p className="text-[0.65rem] font-medium uppercase tracking-widest text-muted-foreground/60">{label}</p>
            {href ? (
                <Link href={href} target="_blank" className="mt-0.5 truncate text-sm text-primary-soft underline underline-offset-2 hover:text-primary">
                    {value || '—'}
                </Link>
            ) : (
                <p className="mt-0.5 truncate text-sm text-foreground/80">{value || '—'}</p>
            )}
        </div>
    </div>
)

/* ─── section card ───────────────────────────────────────────── */
const SectionCard = ({ title, children, action }) => (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            {action}
        </div>
        <div className="divide-y divide-border px-5">{children}</div>
    </div>
)

/* ─── main ───────────────────────────────────────────────────── */
const Settings = () => {
    const { data, status } = useSession()
    const router = useRouter()

    const [userData,     setUserData]     = useState(null)
    const [isLoading,    setIsLoading]    = useState(true)
    const [editInfo,     setEditInfo]     = useState(false)
    const [feedbackForm, setFeedbackForm] = useState(false)
    const [editDP,       setEditDP]       = useState(false)

    const getUserData = async () => {
        try {
            const { data: d } = await axios.get(`/api/user/${data.user.id}`)
            setUserData(d)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (status === 'authenticated')   getUserData()
        else if (status === 'unauthenticated') router.push('/')
        else setIsLoading(true)
    }, [status])

    if (status === 'loading' || isLoading) return <SettingsSkeleton />

    return (
        <div className="space-y-5 pb-10">

            {/* ── profile hero ─────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 80% at 100% 0%, hsl(var(--primary)/0.10), transparent 70%)' }} />

                <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-end">
                    {/* avatar — clicking opens UpdateDisplayPicture dialog */}
                    <div className="relative shrink-0">
                        <Image
                            src={userData?.imageURL || defaultDP}
                            width={96} height={96}
                            alt={userData?.name}
                            className="size-24 cursor-pointer rounded-2xl border-2 border-border object-cover object-top shadow-lg"
                            onClick={() => setEditDP(true)}
                        />
                        <button
                            onClick={() => setEditDP(true)}
                            className="absolute -bottom-1.5 -right-1.5 flex size-7 items-center justify-center rounded-full border border-border bg-card shadow"
                        >
                            <Pencil size={11} className="text-muted-foreground" />
                        </button>
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                        <p className="text-xl font-semibold text-foreground">{userData.name}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{userData.country || 'No country set'}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground/60">{userData.email}</p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setFeedbackForm(true)}
                            className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2 text-xs text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
                        >
                            <MessageSquare size={13} />
                            Feedback
                        </button>
                        <button
                            onClick={() => setEditInfo(true)}
                            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:brightness-90 hover:shadow-glow"
                        >
                            <Pencil size={13} />
                            Edit profile
                        </button>
                    </div>
                </div>

                {/* hidden dialog triggers */}
                <div className="hidden">
                    <UpdateDisplayPicture userData={userData} getUserData={getUserData} editDP={editDP} setEditDP={setEditDP} />
                    <ProfileDetails userData={userData} editInfo={editInfo} setEditInfo={setEditInfo} getUserData={getUserData} />
                    <Feedback feedbackForm={feedbackForm} setFeedbackForm={setFeedbackForm} />
                </div>
            </motion.div>

            {/* ── personal info ─────────────────────────────── */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
                <SectionCard title="Personal information">
                    <InfoRow icon={Mail}  label="Email"   value={userData.email} />
                    <InfoRow icon={Phone} label="Contact" value={userData.contact} />
                    <InfoRow icon={Globe} label="Country" value={userData.country} />
                    <InfoRow icon={User}  label="Role"    value="Learner" />
                </SectionCard>
            </motion.div>

            {/* ── professional info ─────────────────────────── */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.18 }}>
                <SectionCard title="Professional information">
                    <InfoRow icon={Briefcase} label="Organisation" value={userData.organisation} />
                    <InfoRow icon={Globe}     label="Domain"       value={userData.domain} />
                    <InfoRow icon={Briefcase} label="Experience"   value={userData.experience} />
                    <InfoRow icon={LinkIcon}  label="LinkedIn"     value={userData.linkedIn ? userData.name : ''} href={userData.linkedIn || undefined} />
                </SectionCard>
            </motion.div>
        </div>
    )
}

export default Settings
