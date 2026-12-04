const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim())
}

export function validateLoginForm({ email = '', password = '' } = {}) {
  const errors = {}

  if (!email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateRegisterForm({
  full_name = '',
  email = '',
  password = '',
  confirmPassword,
} = {}) {
  const errors = {}
  const trimmedName = full_name.trim()

  if (!trimmedName) {
    errors.full_name = 'Full name is required.'
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.full_name = 'Full name must be between 2 and 100 characters.'
  }

  if (!email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateProfileForm({ full_name = '', email = '' } = {}) {
  const errors = {}
  const trimmedName = full_name.trim()

  if (!trimmedName) {
    errors.full_name = 'Full name is required.'
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.full_name = 'Full name must be between 2 and 100 characters.'
  }

  if (!email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validatePasswordChangeForm({
  current_password = '',
  new_password = '',
  confirm_password = '',
} = {}) {
  const errors = {}

  if (!current_password) {
    errors.current_password = 'Current password is required.'
  }

  if (!new_password) {
    errors.new_password = 'New password is required.'
  } else if (new_password.length < 6) {
    errors.new_password = 'New password must be at least 6 characters.'
  } else if (new_password === current_password) {
    errors.new_password = 'New password must differ from current password.'
  }

  if (!confirm_password) {
    errors.confirm_password = 'Confirm your new password.'
  } else if (confirm_password !== new_password) {
    errors.confirm_password = 'Passwords do not match.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validatePreferencesForm({
  chatbot_name = '',
  theme = 'system',
  system_persona = '',
} = {}) {
  const errors = {}
  const trimmedBotName = chatbot_name.trim()

  if (!trimmedBotName) {
    errors.chatbot_name = 'Chatbot display name is required.'
  } else if (trimmedBotName.length > 50) {
    errors.chatbot_name = 'Chatbot name must not exceed 50 characters.'
  }

  if (!['light', 'dark', 'system'].includes(theme)) {
    errors.theme = 'Theme must be light, dark, or system.'
  }

  if (typeof system_persona === 'string' && system_persona.trim().length > 500) {
    errors.system_persona = 'System persona must not exceed 500 characters.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function isValidAvatarUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return true
  const trimmed = url.trim()
  if (trimmed.startsWith('data:image/')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function validateBotForm({
  name = '',
  tagline = '',
  avatar_url = '',
  system_persona = '',
} = {}) {
  const errors = {}
  const trimmedName = name.trim()
  const trimmedTagline = tagline.trim()
  const trimmedPersona = system_persona.trim()
  const trimmedAvatarUrl = avatar_url.trim()

  if (!trimmedName) {
    errors.name = 'Bot name is required.'
  } else if (trimmedName.length > 50) {
    errors.name = 'Bot name must not exceed 50 characters.'
  }

  if (trimmedTagline.length > 140) {
    errors.tagline = 'Description must not exceed 140 characters.'
  }

  if (trimmedAvatarUrl && !isValidAvatarUrl(trimmedAvatarUrl)) {
    errors.avatar_url = 'Enter a valid http(s) image URL.'
  }

  if (trimmedPersona.length > 500) {
    errors.system_persona = 'System prompt must not exceed 500 characters.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
