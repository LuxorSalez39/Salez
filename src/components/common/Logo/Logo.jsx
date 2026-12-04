import wordmark from '../../../assets/salez-wordmark.png'
import inverseWordmark from '../../../assets/salez-wordmark-inverse.png'
import './Logo.css'

/**
 * The supplied SALEZ wordmark.
 *
 * `variant` lets the logo sit on a known surface:
 * - auto: follows the active theme (default)
 * - default: for light/ivory surfaces
 * - inverse: for espresso/dark surfaces
 *
 * The mark is never mirrored, cropped or distorted. Only the colour variant
 * changes so it stays legible on light and dark backgrounds.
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

  const images = (
    <>
      <img
        className="logo__image logo__image--default"
        src={wordmark}
        alt=""
        width="88"
        height="30"
      />
      <img
        className="logo__image logo__image--inverse"
        src={inverseWordmark}
        alt=""
        width="88"
        height="30"
      />
    </>
  )

  if (href) {
    return (
      <a className={classes} href={href} aria-label="SALEZ — Home" onClick={onClick}>
        {images}
      </a>
    )
  }

  return (
    <span className={classes} aria-hidden="true">
      {images}
    </span>
  )
}