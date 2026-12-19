'use client'

import axios from "axios";
import Image from "next/image";
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner";
import { PageHero, Skeleton } from "@/app/components/fints/index";
import Rating from "@/app/components/Rating";
import defaultDP from '../../../assets/defaultDP.png'

const Page = () =>
{
    const [ feedbacks, setFeedbacks ] = useState(false)
    const [ isLoading, setIsLoading ] = useState(true);

    useEffect(()=>
    {
        getFeedbacks();
    },[])

    const getFeedbacks = async () =>
    {
        try
        {
            const url = '/api/feedback'
            const response = await axios.get(url);
            setFeedbacks(response.data)
        }
        catch(error)
        {
            toast.error()
        }
        finally
        {
            setIsLoading(false);
        }
    }

    if(isLoading)
        return (
            <div className="space-y-6">
                <Skeleton className="h-44 rounded-3xl" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
                </div>
            </div>
        )

    return (
        <div className="relative mx-auto w-full max-w-[90rem] space-y-8 text-foreground">
            <PageHero
                pill="Student feedback"
                title="Course"
                highlight="reviews."
                description="See what students say about their training experience."
                stat={feedbacks ? { value: feedbacks.length, label: feedbacks.length === 1 ? "review" : "reviews" } : null}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {feedbacks.map((feed) => (
                    <motion.div
                        key={feed._id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-5 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04]"
                    >
                        <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />
                        <div className="flex items-center gap-3">
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border">
                                <Image className="size-full object-cover object-top" src={feed.user?.imageURL || defaultDP} alt={feed.user?.name} width={48} height={48} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-foreground">{feed.user?.name}</p>
                                <p className="text-xs text-primary-soft">{feed.user?.country}</p>
                            </div>
                        </div>
                        <Rating value={feed.rating} className="mt-3" />
                        <p className="mt-3 text-sm leading-6 text-foreground/70">{feed.comment}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}

export default Page