import Image from 'next/image'
import { FormatTime } from '@/utility/formatTime'
import defaultDP from '@/assets/defaultDP.png'

const ReplyCard = ({ data, type, setShowReply, replyId }) => {
    const isComment = type === 'comment'
    const authorName = data?.author?.name || 'Anonymous'

    const handleReplyClick = () => {
        if (setShowReply && replyId)
            setShowReply((prev) => (prev === replyId ? null : replyId))
    }

    return (
        <div className="flex items-start gap-3">
            {/* avatar */}
            <div className="relative shrink-0 size-8 overflow-hidden rounded-full border border-border bg-foreground/[0.04]">
                <Image
                    className="size-full object-cover object-top"
                    src={data?.author?.imageURL || defaultDP}
                    alt={authorName}
                    width={32}
                    height={32}
                />
            </div>

            {/* content */}
            <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-foreground">{authorName}</p>

                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground/75">
                    {isComment ? data?.comment : data?.reply}
                </p>

                <div className="flex items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                    {isComment && (
                        <>
                            <button
                                type="button"
                                onClick={handleReplyClick}
                                className="font-medium text-primary-soft outline-none transition-colors hover:text-primary focus-visible:text-primary"
                            >
                                Reply
                            </button>
                            <span>·</span>
                        </>
                    )}
                    <span>{FormatTime(data?.createdAt)}</span>
                </div>
            </div>
        </div>
    )
}

export default ReplyCard
