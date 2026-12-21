export type NotificationType =
  | "REVIEW_APPROVED"
  | "REVIEW_REJECTED"
  | "COMMENT_APPROVED"
  | "COMMENT_REJECTED"
  | "COMMENT_REPLY"
  | "REVIEW_REACTION"
  | "SUBSCRIPTION_SUCCESSFUL"
  | "SUBSCRIPTION_EXPIRING"
  | "SUBSCRIPTION_EXPIRED"
  | "PAYMENT_SUCCESSFUL"
  | "PAYMENT_FAILED"
  | "REFUND_SUCCESSFUL"
  | "NEW_MEDIA_PUBLISHED"
  | "NEW_USER_REGISTRATION"
  | "NEW_REVIEW_SUBMITTED"
  | "NEW_COMMENT_SUBMITTED"
  | "NEW_CONTENT_REPORT"
  | "NEW_PAYMENT"
  | "REFUND_REQUESTED"
  | "SUBSCRIPTION_ISSUE"

export type Notification = {
  id: string
  type: NotificationType
  title: string
  message: string
  entityType: string | null
  entityId: string | null
  readAt: string | null
  createdAt: string
}

export type NotificationListData = {
  notifications: Notification[]
  unreadCount: number
}

export type NotificationActionResult = {
  success: boolean
  message: string
  notification?: Notification
  updatedCount?: number
}
