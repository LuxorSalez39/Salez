import wordmark from '../../../assets/salez-wordmark.png'
import './Logo.css'

/**
 * The SALEZ wordmark, recoloured with CSS so it always matches the theme.
 *
 * The PNG is used as a mask and filled with a design token, so one image
 * covers every surface. `variant`:
 * - auto: follows the active theme (default)
 * - default: for light surfaces (plum)
 * - inverse: for dark surfaces (petal)
 *
 * The mark is never mirrored, cropped or distorted.
 */
export default function Logo({
  variant = 'auto',
  href = null,
  size = 'default',
  className = '',
  onClick,
}) {
  const classes = ['logo', `logo--${variant}`, `logo--${size}`, className]
    .filter(Boolean)
    .join(' ')

  const mark = (
    <span className="logo__mark" style={{ '--logo-src': `url(${wordmark})` }}>
      {/* Invisible copy keeps the natural aspect ratio for layout */}
      <img className="logo__image" src={wordmark} alt="" width="88" height="30" />
    </span>
  )

  if (href) {
    return (
      <a className={classes} href={href} aria-label="SALEZ — Home" onClick={onClick}>
        {mark}
      </a>
    )
  }

  return (
    <span className={classes} aria-hidden="true">
      {mark}
    </span>
  )
}