'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import axios from 'axios'
import { toast } from 'sonner'
import { Loader2, Star } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

const Feedback = ({ feedbackForm, setFeedbackForm }) => {
    const { data, status } = useSession()
    const [courses,         setCourses]         = useState([])
    const [isLoading,       setIsLoading]       = useState(true)
    const [submitting,      setSubmitting]       = useState(false)
    const [selectedCourse,  setSelectedCourse]  = useState(null)
    const [rating,          setRating]          = useState(0)
    const [hovered,         setHovered]         = useState(0)
    const [feedback,        setFeedback]        = useState('')

    useEffect(() => {
        axios.get('/api/course')
            .then(r => setCourses(r.data))
            .catch(e => toast.error(e.message))
            .finally(() => setIsLoading(false))
    }, [])

    const submitFeedback = async (e) => {
        e.preventDefault()
        if (status === 'unauthenticated') return
        if (!selectedCourse) return toast.error('Please select a course')
        if (!rating)         return toast.error('Please give a rating')
        if (!feedback.trim()) return toast.error('Please add a comment')
        try {
            setSubmitting(true)
            const { data: d } = await axios.post('/api/feedback', {
                user: data.user.id, course: selectedCourse, rating, comment: feedback,
            })
            toast.success(d.message)
            setRating(0)
            setFeedback('')
            setSelectedCourse(null)
            setFeedbackForm(false)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Dialog open={feedbackForm} onOpenChange={setFeedbackForm}>
            <DialogContent className="border-border bg-card text-foreground sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-foreground">Course feedback</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        Help us improve — takes less than a minute.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submitFeedback} className="space-y-4 pt-1">
                    {/* course select */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Course</label>
                        <Select disabled={isLoading} onValueChange={setSelectedCourse} value={selectedCourse ?? ''}>
                            <SelectTrigger className="h-10 border-border bg-foreground/[0.03] text-sm focus:ring-primary/40">
                                <SelectValue placeholder={isLoading ? 'Loading…' : 'Select a course'} />
                            </SelectTrigger>
                            <SelectContent className="border-border bg-card text-foreground">
                                {courses.map(c => (
                                    <SelectItem key={c._id} value={c._id} className="focus:bg-primary/15 focus:text-foreground">
                                        {c.title}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* star rating */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Rating</label>
                        <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map(v => (
                                <button
                                    key={v}
                                    type="button"
                                    onClick={() => setRating(v)}
                                    onMouseEnter={() => setHovered(v)}
                                    onMouseLeave={() => setHovered(0)}
                                    className="rounded-lg p-1 transition"
                                >
                                    <Star
                                        size={24}
                                        className={`transition-colors duration-150 ${
                                            v <= (hovered || rating)
                                                ? 'fill-amber-400 text-amber-400'
                                                : 'fill-foreground/[0.06] text-foreground/20'
                                        }`}
                                    />
                                </button>
                            ))}
                            {rating > 0 && (
                                <span className="ml-1 self-center text-xs text-muted-foreground">
                                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* comment */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground">Comment</label>
                        <Textarea
                            placeholder="Share your thoughts…"
                            value={feedback}
                            onChange={e => setFeedback(e.target.value)}
                            rows={3}
                            className="resize-none border-border bg-foreground/[0.03] text-sm placeholder:text-muted-foreground/50 focus-visible:ring-primary/40"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition hover:brightness-90 hover:shadow-glow disabled:opacity-60"
                    >
                        {submitting && <Loader2 size={15} className="animate-spin" />}
                        {submitting ? 'Submitting…' : 'Submit feedback'}
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default Feedback
