import apiClient from '@/services/api'

export async function submitMessageFeedback({
  message_id,
  rating,
  comment = null,
}) {
  const response = await apiClient.post('/api/feedback', {
    message_id,
    rating,
    comment:
      typeof comment === 'string' && comment.trim().length > 0
        ? comment.trim()
        : null,
  })
  return response.data?.feedback || null
}

export async function getMessageFeedback(messageId) {
  const response = await apiClient.get(`/api/feedback/${messageId}`)
  return response.data?.feedback || null
}

export async function updateMessageFeedbackById(
  messageId,
  { rating, comment = null },
) {
  const response = await apiClient.put(`/api/feedback/${messageId}`, {
    rating,
    comment:
      typeof comment === 'string' && comment.trim().length > 0
        ? comment.trim()
        : null,
  })
  return response.data?.feedback || null
}

export async function deleteMessageFeedbackById(messageId) {
  const response = await apiClient.delete(`/api/feedback/${messageId}`)
  return response.data
}
