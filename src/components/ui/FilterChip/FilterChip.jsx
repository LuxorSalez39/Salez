import './FilterChip.css'

/**
 * Filter chip / active filter chip. Uses aria-pressed so the active state is
 * exposed to assistive technology instead of relying on colour alone.
 */
export default function FilterChip({
  active = false,
  count,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  const classes = ['chip', active ? 'chip--active' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classes} aria-pressed={active} {...props}>
      <span className="chip__label">{children}</span>
      {count !== undefined ? <span className="chip__count">{count}</span> : null}
    </button>
  )
}
