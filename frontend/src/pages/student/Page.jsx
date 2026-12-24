import Topbar from './Topbar'
import Icon from './Icons'
import './Dashboard.css'
import './Pages.css'

export function Jam() {
  return (
    <svg className="sd-jam" viewBox="0 0 130 70" aria-hidden="true">
      <path d="M5 66a60 60 0 01120 0M65 22v44l30-17" />
    </svg>
  )
}

export default function Page({ judul, children }) {
  return (
    <div className="sd">
      <Topbar judul={judul} />
      <header className="sd-banner sd-banner-page">
        <h1>{judul}</h1>
        <Jam />
      </header>
      {children}
    </div>
  )
}

export function Card({ judul, icon, aksi, className = '', children }) {
  return (
    <section className={`sd-card ${className}`}>
      <div className="sd-head">
        <h2>{icon && <Icon name={icon} size={24} />}{judul}</h2>
        {aksi}
      </div>
      {children}
    </section>
  )
}

export function Rows({ data }) {
  return data.map(([label, nilai]) => (
    <div className="sd-row" key={label}>
      <span>{label}</span>
      <b>{nilai}</b>
    </div>
  ))
}
