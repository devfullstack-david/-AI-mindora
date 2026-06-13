export function getAvatarUrl(url?: string | null): string {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url
  }
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8021'
  const cleanUrl = url.startsWith('/') ? url : `/${url}`
  return `${apiBaseUrl}${cleanUrl}`
}
