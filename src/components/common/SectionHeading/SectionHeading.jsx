import './SectionHeading.css'

export default function SectionHeading({ eyebrow, title, subtitle, align = 'start', actions }) {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <div className="section-heading__content">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        {title ? <h2 className="section-heading__title">{title}</h2> : null}
        {subtitle ? <p className="section-heading__subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="section-heading__actions">{actions}</div> : null}
    </div>
  )
}
