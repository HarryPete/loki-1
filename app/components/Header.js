'use client'

import user from '@/assets/user.png'
import logo from '@/assets/fints.png'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Settings, ArrowUpRight } from 'lucide-react'
import { toast } from 'sonner'
import axios from 'axios'

import { Badge, Button, IconTile, StatusDot } from '../components/fints'
import { cn } from '@/lib/utils'
import Logout from './Logout'

const Avatar = ({ src, alt, className, sizes }) => (
    <div className={cn('relative shrink-0 overflow-hidden border border-border bg-card', className)}>
        <Image src={src} fill sizes={sizes} className="object-cover" alt={alt} />
    </div>
)

/**
 * Header for the signed-in area.
 * The layout already loads the user and passes it as `userData`, so the header only fetches
 * on its own when it is used without that prop (undefined). That avoids requesting the same user twice.
 */
const Header = ({ userData: userDataProp }) => {
    const { data, status } = useSession()

    const [showDetails, setShowDetails] = useState(false)
    const [fetchedUser, setFetchedUser] = useState(null)

    const userId = data?.user?.id
    const shouldFetch = userDataProp === undefined && status === 'authenticated' && !!userId

    useEffect(() => {
        if (!shouldFetch) return

        const controller = new AbortController()

        const getUserData = async () => {
            try {
                const response = await axios.get(`/api/user/${userId}`, { signal: controller.signal })
                setFetchedUser(response.data)
            } catch (error) {
                if (axios.isCancel(error)) return
                toast.error(
                    error?.response?.data?.message ||
                    error?.message ||
                    'Unable to load user data'
                )
            }
        }

        getUserData()
        return () => controller.abort()
    }, [shouldFetch, userId])

    // Escape closes the profile panel
    useEffect(() => {
        if (!showDetails) return
        const onKey = (e) => e.key === 'Escape' && setShowDetails(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [showDetails])

    const userData = userDataProp ?? fetchedUser
    const avatar = userData?.imageURL || data?.user?.image || user
    const dashboardPath = data?.user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'

    return (
        <>
            <header className="fixed left-0 top-0 z-50 w-full border-b border-border bg-background/90 py-4 backdrop-blur-xl">
                <div className="page-container flex items-center justify-between">
                    <Link href="/" className="rounded outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <Image src={logo} alt="FINTS" priority className="h-8 w-auto object-contain" />
                    </Link>

                    {data?.user && (
                        <div className="flex items-center gap-3 sm:gap-5">
                            <Link
                                href={dashboardPath}
                                className="hidden items-center gap-2 rounded text-small font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground sm:flex"
                            >
                                Dashboard
                                <ArrowUpRight size={13} className="text-subtle-foreground" />
                            </Link>

                            <span className="hidden h-5 w-px bg-border sm:block" />

                            <button
                                type="button"
                                onClick={() => setShowDetails(true)}
                                aria-haspopup="dialog"
                                aria-expanded={showDetails}
                                className="group flex items-center gap-3 rounded-control border border-border bg-card px-2.5 py-2 outline-none transition-all duration-base hover:border-primary/30 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Avatar src={avatar} alt="Profile" sizes="28px" className="size-7 rounded-lg" />

                                <span className="hidden max-w-32 truncate text-caption font-medium text-muted-foreground lg:block">
                                    {data.user.name}
                                </span>

                                <Menu
                                    size={16}
                                    strokeWidth={1.7}
                                    className="text-subtle-foreground transition-colors group-hover:text-primary-soft"
                                />
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Profile panel */}
            <AnimatePresence>
                {showDetails && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="fixed inset-0 z-[60] bg-background/70 backdrop-blur-sm"
                        onClick={() => setShowDetails(false)}
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Profile"
                            initial={{ opacity: 0, y: -16, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -16, scale: 0.98 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-4 top-20 w-[calc(100%-2rem)] max-w-96 overflow-hidden rounded-card border border-border bg-popover shadow-elevated sm:right-6 sm:top-24"
                        >
                            <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-primary/10 blur-3xl" />

                            {/* Title */}
                            <div className="relative flex items-center justify-between border-b border-border px-5 py-4">
                                <div>
                                    <p className="text-caption font-medium text-primary-soft">Account</p>
                                    <p className="mt-0.5 text-small font-medium text-foreground">Profile</p>
                                </div>

                                <Button
                                    variant="secondary"
                                    size="icon"
                                    className="size-8"
                                    onClick={() => setShowDetails(false)}
                                    aria-label="Close profile"
                                >
                                    <X size={16} />
                                </Button>
                            </div>

                            {/* User information */}
                            <div className="relative flex items-center gap-4 px-5 py-5">
                                <Avatar src={avatar} alt="User" sizes="48px" className="size-12 rounded-control" />

                                <div className="min-w-0">
                                    <p className="truncate text-small font-medium text-foreground">{data?.user?.name}</p>
                                    <p className="mt-1 truncate text-caption text-muted-foreground">{data?.user?.email}</p>

                                    {data?.user?.role && (
                                        <Badge variant="primary" className="mt-2 capitalize">
                                            {data.user.role}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Navigation */}
                            <div className="relative border-t border-border p-3">
                                <Link
                                    href="/settings"
                                    onClick={() => setShowDetails(false)}
                                    className="group flex w-full items-center justify-between rounded-control px-3 py-3 outline-none transition-all duration-base hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <div className="flex items-center gap-3">
                                        <IconTile icon={Settings} size="sm" />
                                        <div>
                                            <p className="text-small text-foreground/80 transition-colors group-hover:text-foreground">Settings</p>
                                            <p className="mt-0.5 text-caption text-subtle-foreground">Manage your account</p>
                                        </div>
                                    </div>

                                    <ArrowUpRight
                                        size={14}
                                        className="text-subtle-foreground transition-all duration-base group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
                                    />
                                </Link>

                                <div className="mt-1 border-t border-border pt-2">
                                    <Logout />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-caption text-subtle-foreground">
                                <StatusDot />
                                FINTS · Secure learning environment
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default Header