import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import './SelectMenu.css'

export default function SelectMenu({ value, options, onChange, ariaLabel, className = '' }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const current = options.find((option) => option.value === value) || options[0]

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const select = (next) => {
    onChange(next)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const onTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen((prev) => !prev)
    }
  }

  return (
    <div ref={rootRef} className={`select-menu${open ? ' select-menu--open' : ''}${className ? ` ${className}` : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className="select-menu__trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="select-menu__value">{current?.label}</span>
        <ChevronDown className="select-menu__chevron icon icon--directional" size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>

      {open ? (
        <div className="select-menu__menu" role="listbox" aria-label={ariaLabel}>
          {options.map((option) => {
            const active = option.value === current?.value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                className={`select-menu__option${active ? ' select-menu__option--active' : ''}`}
                onClick={() => select(option.value)}
              >
                <span>{option.label}</span>
                {active ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
