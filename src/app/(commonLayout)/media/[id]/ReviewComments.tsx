"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, ChevronUp, MessageCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MediaComment } from "@/types/media.types"

import ReactionPicker from "./ReactionPicker"

const formatDate = (date: string | null | undefined): string | null => {
  if (!date) return null

  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return null

  return parsedDate.toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}

function UserAvatar({
  name,
  image,
  className = "size-8",
}: {
  name: string
  image?: string | null
  className?: string
}) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        className={`${className} shrink-0 rounded-full border border-border object-cover`}
      />
    )
  }

  return (
    <div
      className={`${className} shrink-0 flex items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-rose-700 text-white text-xs font-semibold select-none shadow-sm`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}

const getCommentReplies = (
  comment: MediaComment,
  allComments: MediaComment[],
): MediaComment[] => {
  const replies = [
    ...(comment.replies ?? []),
    ...allComments.filter((item) => item.parentId === comment.id),
  ]
  const uniqueReplies = new Map<string, MediaComment>()
  for (const reply of replies) {
    uniqueReplies.set(reply.id, reply)
  }
  return [...uniqueReplies.values()]
}

function CommentThread({
  comment,
  allComments,
  mediaId,
  reviewId,
  currentUserId,
  ancestorIds = [],
}: {
  comment: MediaComment
  allComments: MediaComment[]
  mediaId: string
  reviewId: string
  currentUserId?: string
  ancestorIds?: string[]
}) {
  const commenter =
    comment.user?.name ?? comment.user?.username ?? "Viewer"
  const commentDate = formatDate(comment.createdAt)
  const currentAncestorIds = [...ancestorIds, comment.id]
  const replies = getCommentReplies(comment, allComments).filter(
    (reply) => !currentAncestorIds.includes(reply.id),
  )
  const replyHref = `/comment?mediaId=${encodeURIComponent(mediaId)}&reviewId=${encodeURIComponent(reviewId)}&parentId=${encodeURIComponent(comment.id)}`

  const userActiveReaction = comment.commentLikes?.find(
    (item) => item.userId === currentUserId,
  )?.type

  return (
    <li className="rounded-xl border bg-card/60 p-4 transition hover:bg-card">
      <div className="flex items-start gap-3">
        <UserAvatar name={commenter} image={comment.user?.image} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-semibold text-foreground">{commenter}</span>
            {comment.user?.role && (
              <span className="rounded-md border border-border/60 bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground uppercase">
                {comment.user.role}
              </span>
            )}
            {commentDate && (
              <time className="text-xs text-muted-foreground">
                · {commentDate}
              </time>
            )}
          </div>

          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground/90">
            {comment.content}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ReactionPicker
              targetId={comment.id}
              targetType="comment"
              reactions={comment.commentLikes ?? []}
              initialActiveReaction={userActiveReaction}
            />
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href={replyHref} />}
              className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <MessageCircle className="size-3.5" aria-hidden="true" />
              Reply
            </Button>
          </div>
        </div>
      </div>

      {replies.length > 0 && (
        <ul className="mt-4 space-y-3 border-l-2 border-border/60 pl-3 sm:pl-4">
          {replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              allComments={allComments}
              mediaId={mediaId}
              reviewId={reviewId}
              currentUserId={currentUserId}
              ancestorIds={currentAncestorIds}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function ReviewComments({
  comments,
  commentCount,
  mediaId,
  reviewId,
  currentUserId,
}: {
  comments: MediaComment[]
  commentCount: number
  mediaId: string
  reviewId: string
  currentUserId?: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  const topLevelComments = comments.filter(
    (comment) => !comment.parentId,
  )

  return (
    <div
      id={`comments-${reviewId}`}
      className="mt-4 rounded-xl border border-border/50 bg-muted/20"
    >
      {/* Toggle Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 rounded-xl"
      >
        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <MessageCircle className="size-3.5" aria-hidden="true" />
          Comments ({commentCount})
        </h3>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {isOpen ? (
            <>
              Hide
              <ChevronUp className="size-4" aria-hidden="true" />
            </>
          ) : (
            <>
              Show
              <ChevronDown className="size-4" aria-hidden="true" />
            </>
          )}
        </span>
      </button>

      {/* Collapsible Content */}
      {isOpen && (
        <div className="border-t border-border/50 px-4 pb-4 pt-3">
          <div className="mb-3 flex justify-end">
            <Button
              variant="outline"
              size="xs"
              nativeButton={false}
              render={
                <Link
                  href={`/comment?mediaId=${encodeURIComponent(mediaId)}&reviewId=${encodeURIComponent(reviewId)}`}
                />
              }
              className="text-xs"
            >
              <MessageCircle className="size-3 mr-1" aria-hidden="true" />
              Add comment
            </Button>
          </div>

          {topLevelComments.length > 0 ? (
            <ul className="space-y-3">
              {topLevelComments.map((comment) => (
                <CommentThread
                  key={comment.id}
                  comment={comment}
                  allComments={comments}
                  mediaId={mediaId}
                  reviewId={reviewId}
                  currentUserId={currentUserId}
                />
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              No comments yet. Start the conversation!
            </p>
          )}
        </div>
      )}
    </div>
  )
}
