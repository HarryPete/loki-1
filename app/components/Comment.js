'use client'

import axios from 'axios'
import { useState } from 'react'
import { ChevronRight, Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

import ReplyCard from './ReplyCard'

const Comment = ({ comment, getDiscussions, user }) => {
    const [reply, setReply] = useState('')
    const [viewReply, setViewReply] = useState(false)
    const [showReply, setShowReply] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleReply = async (id) => {
        if (!reply.trim()) return toast.error('Reply cannot be empty')
        if (!user) return

        try {
            setIsSubmitting(true)
            const response = await axios.post(`/api/reply/${id}`, { reply: reply.trim(), author: user })
            toast.success(response.data.message)
            setReply('')
            setViewReply(true)
            setShowReply(null)
            await getDiscussions()
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || 'Something went wrong')
        } finally {
            setIsSubmitting(false)
        }
    }

    const hasReplies = comment.replies?.length > 0

    return (
        <div className="space-y-3">
            <ReplyCard
                data={comment}
                type="comment"
                setShowReply={setShowReply}
                replyId={comment._id}
            />

            {/* replies toggle */}
            {hasReplies && (
                <button
                    type="button"
                    onClick={() => setViewReply((prev) => !prev)}
                    className="ml-11 inline-flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.03] px-3 py-1 text-xs text-muted-foreground outline-none transition hover:border-primary/40 hover:text-primary-soft focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <ChevronRight
                        size={12}
                        className={`transition-transform duration-200 ${viewReply ? 'rotate-90' : ''}`}
                    />
                    {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                </button>
            )}

            {/* replies list */}
            <AnimatePresence initial={false}>
                {viewReply && hasReplies && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="ml-11 overflow-hidden"
                    >
                        <div className="space-y-3 border-l border-border pl-4 pt-1">
                            {comment.replies.map((r) => (
                                <div
                                    key={r._id}
                                    className="rounded-xl border border-border bg-foreground/[0.02] p-3"
                                >
                                    <ReplyCard data={r} type="reply" />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* reply input */}
            <AnimatePresence initial={false}>
                {showReply === comment._id && user && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="ml-11 overflow-hidden"
                    >
                        <div className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] p-2">
                            <input
                                type="text"
                                placeholder="Write a reply…"
                                value={reply}
                                onChange={(e) => setReply(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault()
                                        handleReply(comment._id)
                                    }
                                }}
                                disabled={isSubmitting}
                                className="h-8 min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/50"
                            />
                            <button
                                type="button"
                                disabled={isSubmitting || !reply.trim()}
                                onClick={() => handleReply(comment._id)}
                                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white outline-none transition hover:brightness-90 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {isSubmitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default Comment
