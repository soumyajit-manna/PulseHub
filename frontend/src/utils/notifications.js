import { toast } from 'react-toastify'

const apiMessages = {
  'missing details': 'Please complete all required fields.',
  'data missing': 'Please fill in all required profile details.',
  'enter a valid email': 'Please enter a valid email address.',
  'enter a strong password': 'Please use a password with at least 8 characters.',
  'this email is already registered': 'An account with this email already exists. Try signing in instead.',
  'user does not exist': "We couldn't find an account with that email.",
  'invalid credentials': "The email or password doesn't match our records.",
  'doctor not available': "This doctor isn't available right now. Please choose another.",
  'slot not available': 'That time was just booked. Please choose another appointment slot.',
  'unauthorized action': "You don't have permission to update this appointment.",
  'appointment cancelled or not found': 'This appointment is already cancelled or no longer available.',
  'payment failed': "Your payment couldn't be completed. Please try again.",
}

export const notifications = {
  success: (message) => toast.success(message),
  error: (message) => toast.error(message),
  warning: (message) => toast.warning(message),
}

export const friendlyApiError = (message, fallback) => {
  const key = typeof message === 'string' ? message.trim().toLowerCase() : ''
  return apiMessages[key] || fallback
}

export const friendlyRequestError = (error, fallback) => {
  const status = error?.response?.status

  if (status === 401) return 'Your session has ended. Please sign in again.'
  if (status === 403) return "You don't have permission to do that."
  if (status >= 500) return "We're having trouble right now. Please try again shortly."
  if (!error?.response) return "We couldn't connect. Check your internet connection and try again."

  return fallback
}
