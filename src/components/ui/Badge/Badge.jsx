import './Badge.css'

/**
 * Compact editorial badge. Variants communicate the deal status with both
 * colour and text, never colour alone.
 */
export default function Badge({ variant = 'neutral', className = '', children, ...props }) {
  const classes = ['badge', `badge--${variant}`, className].filter(Boolean).join(' ')

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  )
}
