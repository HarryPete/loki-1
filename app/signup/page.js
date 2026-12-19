'use client'

import logo from '../../assets/fints.png'
import Image from 'next/image'
import successicon from '../../assets/success-icon.png'
import erroricon from '../../assets/error-icon.png'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import axios from 'axios'
import GoogleAuth from '../components/GoogleAuth'

import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

import { ArrowUpRight } from 'lucide-react'

const Signup = () => {
    const [errorMessage, setErrorMessage] = useState('')
    const [error, setError] = useState(false)

    const [successMessage, setSuccessMessage] = useState('')
    const [success, setSuccess] = useState(false)

    const [isLoading, setIsLoading] = useState(false)

    const router = useRouter()

    const handleSubmit = async (e) => {
        e.preventDefault()

        setSuccess(false)
        setSuccessMessage('')
        setError(false)
        setErrorMessage('')

        const formData = new FormData(e.currentTarget)

        const name = formData.get('name')
        const email = formData.get('email')
        const password = formData.get('password')

        if (!name) {
            setError(true)
            setErrorMessage('Name is required')
            return
        }

        if (!email) {
            setError(true)
            setErrorMessage('Email is required')
            return
        }

        if (!password) {
            setError(true)
            setErrorMessage('Password is required')
            return
        }

        if (password.length < 6) {
            setError(true)
            setErrorMessage('Password is too short')
            return
        }

        try {
            setIsLoading(true)

            const response = await axios.post('/api/user/signup', {
                name,
                email,
                password,
            })

            if (response.data.status !== 201) {
                setError(true)
                setErrorMessage(response.data.message)
                setIsLoading(false)
            } else {
                setSuccess(true)
                setSuccessMessage(response.data.message)

                setTimeout(() => {
                    router.push('/login')
                }, 700)
            }
        } catch (err) {
            setError(true)
            setErrorMessage(
                err?.response?.data?.message ||
                err?.message ||
                'Something went wrong. Please try again.'
            )

            setIsLoading(false)
        }
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08090D] px-5 py-12 text-white">

            {/* Background */}
            <div className="pointer-events-none absolute inset-0">

                {/* Red glow */}
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(45% 35% at 50% 0%, rgba(215,45,67,0.08), transparent 70%)',
                    }}
                />

                {/* Grid */}
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
                        backgroundSize: '4rem 4rem',
                        maskImage:
                            'radial-gradient(ellipse at center top, black, transparent 75%)',
                        WebkitMaskImage:
                            'radial-gradient(ellipse at center top, black, transparent 75%)',
                    }}
                />
            </div>

            {/* Logo */}
            <div className="absolute left-6 top-6 z-20 sm:left-8 sm:top-8 lg:left-10 lg:top-10">
                <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="cursor-pointer"
                >
                    <Image
                        src={logo}
                        alt="FINTS"
                        priority
                        className="h-10 w-auto object-contain brightness-0 invert"
                    />
                </button>
            </div>

            {/* Signup */}
            <div className="relative z-10 w-full max-w-[400px]">

                {/* Header */}
                <div className="mb-8 text-center">

                    <div className="mb-5 inline-flex items-center gap-2.5">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#D72D43] opacity-50 motion-reduce:hidden" />

                            <span className="relative inline-flex size-2 rounded-full bg-[#D72D43]" />
                        </span>

                        <span className="text-[0.65rem] font-medium uppercase tracking-[0.28em] text-[#FF8794]">
                            Create account
                        </span>
                    </div>

                    <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
                        Start your journey
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-white/40">
                        Create your FINTS account and begin learning.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-[1.5rem] border border-white/[0.07] bg-[#0D0F14] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.25)] sm:p-8">

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-5"
                    >

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2.5 block text-[0.6rem] font-medium uppercase tracking-[0.22em] text-white/35"
                            >
                                Name
                            </label>

                            <Input
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Your name"
                                autoComplete="name"
                                className="
                                    h-12
                                    rounded-xl
                                    border-white/[0.07]
                                    bg-[#101218]
                                    px-4
                                    text-sm
                                    text-white
                                    placeholder:text-white/20
                                    shadow-none
                                    transition
                                    focus-visible:border-[#D72D43]/60
                                    focus-visible:ring-2
                                    focus-visible:ring-[#D72D43]/10
                                "
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2.5 block text-[0.6rem] font-medium uppercase tracking-[0.22em] text-white/35"
                            >
                                Email
                            </label>

                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Email"
                                autoComplete="email"
                                className="
                                    h-12
                                    rounded-xl
                                    border-white/[0.07]
                                    bg-[#101218]
                                    px-4
                                    text-sm
                                    text-white
                                    placeholder:text-white/20
                                    shadow-none
                                    transition
                                    focus-visible:border-[#D72D43]/60
                                    focus-visible:ring-2
                                    focus-visible:ring-[#D72D43]/10
                                "
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2.5 block text-[0.6rem] font-medium uppercase tracking-[0.22em] text-white/35"
                            >
                                Password
                            </label>

                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Password"
                                autoComplete="new-password"
                                className="
                                    h-12
                                    rounded-xl
                                    border-white/[0.07]
                                    bg-[#101218]
                                    px-4
                                    text-sm
                                    text-white
                                    placeholder:text-white/20
                                    shadow-none
                                    transition
                                    focus-visible:border-[#D72D43]/60
                                    focus-visible:ring-2
                                    focus-visible:ring-[#D72D43]/10
                                "
                            />

                            <p className="mt-2 text-xs text-white/20">
                                Minimum 6 characters
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-red-500/10 bg-red-500/[0.04] px-3.5 py-3">
                                <Image
                                    src={erroricon}
                                    alt="error"
                                    className="size-5 shrink-0"
                                />

                                <p className="text-sm text-red-400">
                                    {errorMessage}
                                </p>
                            </div>
                        )}

                        {/* Success */}
                        {success && (
                            <div className="flex items-center gap-2.5 rounded-xl border border-[#D72D43]/10 bg-[#D72D43]/[0.04] px-3.5 py-3">
                                <Image
                                    src={successicon}
                                    alt="success"
                                    className="size-5 shrink-0"
                                />

                                <p className="text-sm text-[#FF8794]">
                                    {successMessage}
                                </p>
                            </div>
                        )}

                        {/* Signup button */}
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="
                                group
                                h-12
                                rounded-xl
                                bg-[#D72D43]
                                px-6
                                text-sm
                                font-semibold
                                text-white
                                shadow-none
                                transition-all
                                duration-300
                                hover:bg-[#E5485D]
                                hover:shadow-[0_0_32px_rgba(215,45,67,0.25)]
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {isLoading ? (
                                <>
                                    <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Creating account
                                </>
                            ) : (
                                <>
                                    Create account

                                    <ArrowUpRight
                                        size={16}
                                        className="ml-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    />
                                </>
                            )}
                        </Button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-4">
                        <div className="h-px flex-1 bg-white/[0.07]" />

                        <span className="text-[0.55rem] uppercase tracking-[0.2em] text-white/20">
                            or
                        </span>

                        <div className="h-px flex-1 bg-white/[0.07]" />
                    </div>

                    {/* Google */}
                    <GoogleAuth />

                    {/* Login */}
                    <div className="pt-6 text-center text-sm text-white/30">
                        Already have an account?

                        <Link
                            href="/login"
                            className="pl-1 text-[#FF8794] transition-colors hover:text-[#E5485D]"
                        >
                            Login
                        </Link>
                    </div>
                </div>

                {/* Status */}
                {/* <div className="mt-7 flex items-center justify-center gap-2">
                    <span className="size-1.5 rounded-full bg-[#D72D43]" />

                    <span className="text-[0.55rem] uppercase tracking-[0.25em] text-white/20">
                        FINTS · Secure learning environment
                    </span>
                </div> */}
            </div>

            {/* Bottom metadata */}
            <div className="absolute bottom-6 left-6 hidden text-[0.5rem] uppercase tracking-[0.3em] text-white/10 lg:block">
                AML · SANCTIONS · FINANCIAL CRIME
            </div>

            <div className="absolute bottom-6 right-6 hidden text-[0.5rem] uppercase tracking-[0.3em] text-white/10 lg:block">
                FINTS / REGISTER
            </div>

        </main>
    )
}

export default Signup