import './Button.css'

/**
 * Shared button / link-button styles.
 *
 * Use `as="a"` for navigational actions, and the modifier props for the
 * variants described in the design system.
 */
export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'medium',
  block = false,
  iconLeft = null,
  iconRight = null,
  className = '',
  children,
  type,
  ...props
}) {
  const classes = [
    'button',
    `button--${variant}`,
    size === 'small' ? 'button--small' : '',
    size === 'large' ? 'button--large' : '',
    block ? 'button--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const componentProps = Component === 'button' ? { type: type ?? 'button' } : {}

  return (
    <Component className={classes} {...componentProps} {...props}>
      {iconLeft ? (
        <span className="button__icon" aria-hidden="true">
          {iconLeft}
        </span>
      ) : null}
      <span className="button__label">{children}</span>
      {iconRight ? (
        <span className="button__icon" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </Component>
  )
}
