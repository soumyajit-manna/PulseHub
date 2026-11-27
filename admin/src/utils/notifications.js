import { toast } from 'react-toastify'

const apiMessages = {
  'invalid credentials': "That email or password doesn't match. Please try again.",
  'user does not exist': "We couldn't find an account with that email.",
  'doctor does not exist': "We couldn't find that doctor account.",
  'missing details': 'Please complete all required fields.',
  'please enter a valid email': 'Enter a valid email address.',
  'please enter a strong password': 'Use a password with at least 8 characters.',
  'this email is already registered': 'A doctor is already registered with that email.',
  'mark failed': "We couldn't mark this visit as complete. Please try again.",
  'cancellation failed': "We couldn't cancel this visit. Please try again.",
}

export const panelNotifications = {
  success: (message) => toast.success(message, { autoClose: 3600 }),
  error: (message) => toast.error(message, { autoClose: 5200 }),
  warning: (message) => toast.warning(message, { autoClose: 4400 }),
}

export const friendlyPanelApiError = (message, fallback) => {
  const key = typeof message === 'string' ? message.trim().toLowerCase() : ''
  return apiMessages[key] || fallback
}

export const friendlyPanelRequestError = (error, fallback) => {
  const responseMessage = error?.response?.data?.message
  const mappedMessage = friendlyPanelApiError(responseMessage, '')
  if (mappedMessage) return mappedMessage

  const status = error?.response?.status
  if (status === 401) return 'Your session has ended. Please sign in again.'
  if (status === 403) return "You don't have permission to make that change."
  if (status >= 500) return "We're having trouble right now. Please try again shortly."
  if (!error?.response) return "We couldn't connect. Check your connection and try again."

  return fallback
}
