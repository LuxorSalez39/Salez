import './Button.css'

/**
 * Shared button / link-button styles.
 *
 * Use `as="a"` for navigational actions, and the modifier props for the
 * variants described in the design system.
 *
 * `loading` keeps the button the same size, swaps the label for three pulsing
 * dots, disables clicks and sets aria-busy.
 */
export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'medium',
  block = false,
  loading = false,
  disabled = false,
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
    loading ? 'button--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const blocked = disabled || loading
  const componentProps =
    Component === 'button'
      ? { type: type ?? 'button', disabled: blocked }
      : blocked
        ? { 'aria-disabled': 'true' }
        : {}

  return (
    <Component className={classes} aria-busy={loading || undefined} {...componentProps} {...props}>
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
      {loading ? (
        <span className="button__dots" aria-hidden="true">
          <i /><i /><i />
        </span>
      ) : null}
    </Component>
  )
}
