import './WhatsAppShareButton.css'

function absoluteUrl(target) {
  if (typeof window === 'undefined') return target || ''
  if (!target) return window.location.href
  try {
    return new URL(target, window.location.href).href
  } catch {
    return window.location.href
  }
}

export default function WhatsAppShareButton({
  text,
  url,
  label,
  variant = 'icon',
  className = '',
}) {
  const fullText = `${text || 'SALEZ'}\n${absoluteUrl(url)}`
  const href = `https://wa.me/?text=${encodeURIComponent(fullText)}`

  return (
    <a
      className={`whatsapp-share whatsapp-share--${variant}${className ? ` ${className}` : ''}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      onClick={(event) => event.stopPropagation()}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.55 4.18 1.6 6L3 29l8.15-2.53A12 12 0 0 0 16.04 27h.01C22.68 27 28 21.6 28 15.03 28 8.4 22.68 3 16.04 3Zm0 21.82h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-4.84 1.5 1.54-4.72-.24-.37a9.94 9.94 0 0 1-1.53-5.3c0-5.5 4.48-9.97 9.99-9.97 2.67 0 5.17 1.04 7.06 2.93a9.9 9.9 0 0 1 2.92 7.05c0 5.5-4.48 9.97-9.98 9.97Zm5.47-7.47c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.86 1.21 3.06c.15.2 2.08 3.18 5.04 4.46.7.3 1.25.49 1.68.62.71.23 1.35.2 1.86.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
      </svg>
      {variant === 'inline' && label ? <span className="whatsapp-share__label">{label}</span> : null}
    </a>
  )
}
