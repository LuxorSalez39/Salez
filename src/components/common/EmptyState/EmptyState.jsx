import { SearchX } from 'lucide-react'
import Button from '../../ui/Button/Button'
import './EmptyState.css'

export default function EmptyState({ icon: Icon = SearchX, title, text, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Icon size={28} strokeWidth={1.5} /></div>
      {title ? <h3 className="empty-state__title">{title}</h3> : null}
      {text ? <p className="empty-state__text">{text}</p> : null}
      {actionLabel ? <Button variant="secondary" onClick={onAction}>{actionLabel}</Button> : null}
    </div>
  )
}
