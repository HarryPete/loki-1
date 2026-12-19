'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Clock3, Loader2, MessageCircle, Send } from 'lucide-react'
import { toast } from 'sonner'

import { FormatTime } from '@/utility/formatTime'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import Comment from '@/app/components/Comment'
import { ErrorState, PageHero, Skeleton } from '@/app/components/fints/index'

const MAX_LENGTH = 1000

const DiscussionSkeleton = () => (
    <div className="mx-auto max-w-5xl space-y-6" aria-busy="true">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="h-14 w-4/5 rounded-2xl" />
        <div className="flex gap-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-8 w-24 rounded-full" />)}
        </div>
        <div className="space-y-4 pt-4">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
    </div>
)

const Discussion = () => {
    const [discussion, setDiscussion] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [isPosting, setIsPosting] = useState(false)
    const [comment, setComment] = useState('')

    const params = useSearchParams()
    const id = params.get('dId')
    const router = useRouter()
    const session = useSession()
    const user = session?.data?.user?.id

    const getDiscussion = useCallback(async () => {
        try {
            const { data } = await axios.get(`/api/forum/${id}`)
            setDiscussion(data)
            setFailed(false)
        } catch (error) {
            setFailed(true)
            toast.error(error?.response?.data?.message || error?.message || 'Unable to load discussion')
        } finally {
            setIsLoading(false)
        }
    }, [id])

    useEffect(() => {
        if (!id) { router.push('/forum'); return }
        getDiscussion()
    }, [id, router, getDiscussion])

    const handleComment = async (discussionId) => {
        const text = comment.trim()
        if (!text) { toast.error('Comment cannot be empty'); return }
        if (!user || isPosting) return

        try {
            setIsPosting(true)
            const { data } = await axios.post(`/api/comment/${discussionId}`, { comment: text, author: user })
            toast.success(data.message)
            setComment('')
            await getDiscussion()
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || 'Unable to post reply')
        } finally {
            setIsPosting(false)
        }
    }

    const commentCount = discussion?.comments?.length || 0

    return (
        <div className="relative min-h-screen bg-background text-foreground">
            {/* ambient */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="bg-glow-top-right absolute inset-0" />
                <div className="bg-grid mask-fade-b absolute inset-0 opacity-[0.06]" />
            </div>

            <Navbar />

            <main className="page-container relative z-10 pb-20 pt-28 sm:pt-32">
                {isLoading ? (
                    <DiscussionSkeleton />
                ) : failed || !discussion ? (
                    <ErrorState
                        title="Couldn't load this discussion"
                        onRetry={() => { setIsLoading(true); getDiscussion() }}
                    />
                ) : (
                    <article className="mx-auto">
                        {/* header */}
                        <PageHero
                            pill="FINTS community"
                            titleSize="text-lg sm:text-xl"
                            title={discussion.title}
                            description={
                                <div className="flex flex-wrap items-center gap-2 mt-5">
                                    <span className="flex items-center gap-2.5 rounded-full border border-border bg-foreground/[0.04] py-1 pl-1.5 pr-4 text-xs text-muted-foreground">
                                        <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-white">
                                            {discussion.author?.name?.charAt(0)?.toUpperCase() || 'U'}
                                        </span>
                                        {discussion.author?.name || 'Community member'}
                                    </span>
                                    <span className="flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-xs text-muted-foreground">
                                        <Clock3 size={12} className="text-primary" />
                                        {FormatTime(discussion.createdAt)}
                                    </span>
                                    <span className="flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-xs text-muted-foreground">
                                        <MessageCircle size={12} className="text-primary" />
                                        {commentCount} {commentCount === 1 ? 'response' : 'responses'}
                                    </span>
                                    {discussion.keywords?.map((k, i) => (
                                        <span key={i} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-soft">{k}</span>
                                    ))}
                                </div>
                            }
                        />

                        {/* conversation */}
                        <section className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
                            <div>
                                {commentCount > 0 ? (
                                    <div className="space-y-4">
                                        {discussion.comments.map((c, index) => (
                                            <motion.div
                                                key={c._id}
                                                initial={{ opacity: 0, y: 12 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true, amount: 0.15 }}
                                                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
                                                className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-5 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]"
                                            >
                                                <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />
                                                <Comment comment={c} user={user} getDiscussion={getDiscussion} />
                                            </motion.div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex min-h-[12rem] flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 text-center">
                                        <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary-soft">
                                            <MessageCircle size={18} />
                                        </span>
                                        <p className="text-sm font-medium text-foreground/80">No responses yet</p>
                                        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                                            Start the conversation and share your perspective.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* reply panel */}
                            <aside className="lg:sticky lg:top-28 lg:h-fit">
                                <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-5">
                                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                                    <h3 className="text-base font-semibold text-foreground">Add your perspective</h3>
                                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                                        Share your thoughts with the FINTS community.
                                    </p>

                                    {user ? (
                                        <div className="mt-5 space-y-3">
                                            <textarea
                                                value={comment}
                                                maxLength={MAX_LENGTH}
                                                onChange={(e) => setComment(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault()
                                                        handleComment(discussion._id)
                                                    }
                                                }}
                                                placeholder="Write a reply..."
                                                rows={4}
                                                aria-label="Write a reply"
                                                className="w-full resize-none rounded-xl border border-border bg-foreground/[0.03] px-4 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-muted-foreground/50 focus:border-primary/60 focus:bg-foreground/[0.05] focus:ring-2 focus:ring-primary/20"
                                            />

                                            <div className="flex items-center justify-between text-xs text-muted-foreground/60">
                                                <span>Enter to send · Shift+Enter for new line</span>
                                                <span className="tabular-nums">{comment.length}/{MAX_LENGTH}</span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleComment(discussion._id)}
                                                disabled={isPosting || !comment.trim()}
                                                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {isPosting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                                                {isPosting ? 'Posting…' : 'Post response'}
                                            </button>
                                        </div>
                                    ) : (
                                        <Link
                                            href="/login"
                                            className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            Sign in to reply
                                            <ArrowUpRight size={15} />
                                        </Link>
                                    )}
                                </div>
                            </aside>
                        </section>
                    </article>
                )}
            </main>

            <Footer />
        </div>
    )
}

const Page = () => (
    <Suspense fallback={
        <div className="min-h-screen bg-background pt-28">
            <div className="page-container">
                <DiscussionSkeleton />
            </div>
        </div>
    }>
        <Discussion />
    </Suspense>
)

export default Page
