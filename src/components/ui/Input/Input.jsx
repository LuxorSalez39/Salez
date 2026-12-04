import { useId } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import './Input.css'

function FieldMessage({ id, error, hint }) {
  if (error) {
    return (
      <p className="field__message field__message--error" id={id} role="alert">
        {error}
      </p>
    )
  }

  if (hint) {
    return (
      <p className="field__message" id={id}>
        {hint}
      </p>
    )
  }

  return null
}

/**
 * Standard text input with label, hint and error states.
 */
export default function Input({
  label,
  hint,
  error,
  id,
  icon = null,
  variant = 'default',
  className = '',
  ...props
}) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error || hint

  const classes = [
    'field',
    `field--${variant}`,
    error ? 'field--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {label ? (
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <div
        className={[
          'field__control',
          icon ? 'field__control--with-icon' : '',
          variant === 'search' ? 'field__control--search' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon ? (
          <span className="field__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}

        <input
          id={inputId}
          className={[
            'input',
            variant === 'search' ? 'input--search' : '',
            error ? 'input--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? messageId : undefined}
          {...props}
        />
      </div>

      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  )
}

/**
 * Search field using the same accessible field shell.
 */
export function SearchInput({ label = 'Search', hint, id, ...props }) {
  return (
    <Input
      label={label}
      hint={hint}
      id={id}
      variant="search"
      icon={<Search size={18} strokeWidth={1.8} />}
      type="search"
      {...props}
    />
  )
}

/**
 * Native select styled to match the input system.
 */
export function Select({
  label,
  hint,
  error,
  id,
  options = [],
  placeholder,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const messageId = `${selectId}-message`
  const message = error || hint

  const classes = ['field', error ? 'field--error' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      {label ? (
        <label className="field__label" htmlFor={selectId}>
          {label}
        </label>
      ) : null}

      <div className="field__control field__control--select">
        <select
          id={selectId}
          className={['input', 'select', error ? 'input--error' : ''].filter(Boolean).join(' ')}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? messageId : undefined}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {children ??
            options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
        </select>
        <span className="field__icon field__icon--end" aria-hidden="true">
          <ChevronDown size={18} strokeWidth={1.8} />
        </span>
      </div>

      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  )
}
