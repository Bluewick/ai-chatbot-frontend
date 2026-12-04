import apiClient from '@/services/api'

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash'

export const RETIRED_GEMINI_MODELS = ['gemini-2.5-pro', 'gemini-2.0-flash']

export const SUPPORTED_GEMINI_MODELS = [
  {
    value: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    description: 'Fast, high-intelligence reasoning & coding',
  },
  {
    value: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    description: 'Frontier reasoning, analysis & complex coding',
  },
  {
    value: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    description: 'Next-gen fast general-purpose intelligence',
  },
  {
    value: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    description: 'Ultra-fast, lightweight low-latency responses',
  },
  {
    value: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    description: 'Balanced everyday reasoning (2.5 series)',
  },
]

export async function createConversation({
  title = 'New Conversation',
  model = DEFAULT_GEMINI_MODEL,
} = {}) {
  const response = await apiClient.post('/api/conversations', {
    title,
    model,
  })
  return response.data
}

export async function listConversations({
  page = 1,
  limit = 20,
  is_archived = false,
  q = '',
} = {}) {
  const params = {
    page,
    limit,
    is_archived: String(is_archived),
  }

  if (typeof q === 'string' && q.trim().length > 0) {
    params.q = q.trim()
  }

  const response = await apiClient.get('/api/conversations', { params })
  return {
    conversations: response.data?.conversations || [],
    meta: response.meta || {
      page,
      limit,
      total: 0,
      total_pages: 1,
    },
  }
}

export async function getConversationById(
  conversationId,
  { page = 1, limit = 50 } = {},
) {
  const response = await apiClient.get(`/api/conversations/${conversationId}`, {
    params: { page, limit },
  })
  return {
    conversation: response.data?.conversation || null,
    messages: response.data?.messages || [],
    meta: response.meta || {
      page,
      limit,
      total: 0,
      total_pages: 1,
    },
  }
}

export async function getConversationMessages(
  conversationId,
  { page = 1, limit = 50 } = {},
) {
  const response = await apiClient.get(
    `/api/conversations/${conversationId}/messages`,
    {
      params: { page, limit },
    },
  )
  return {
    messages: response.data?.messages || [],
    meta: response.meta || {
      page,
      limit,
      total: 0,
      total_pages: 1,
    },
  }
}

export async function sendConversationMessageRest(conversationId, { content }) {
  const response = await apiClient.post(
    `/api/conversations/${conversationId}/messages`,
    { content },
  )
  return response.data
}

export async function updateConversation(conversationId, payload) {
  const response = await apiClient.patch(
    `/api/conversations/${conversationId}`,
    payload,
  )
  return response.data
}

export async function deleteConversation(conversationId) {
  const response = await apiClient.delete(
    `/api/conversations/${conversationId}`,
  )
  return response.data
}
