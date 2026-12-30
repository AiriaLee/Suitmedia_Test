import { useEffect, useState } from 'react'
import './App.css'

const API_PATH = import.meta.env.PROD
  ? 'https://suitmedia-backend.suitdev.com/api/ideas'
  : '/api/ideas'
const PAGE_SIZES = [10, 20, 50]

function readViewState() {
  const params = new URLSearchParams(window.location.search)
  const page = Number(params.get('page[number]')) || 1
  const pageSize = Number(params.get('page[size]'))

  return {
    page: Math.max(1, page),
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : 10,
    sort: params.get('sort') === 'published_at' ? 'published_at' : '-published_at',
  }
}

function formatDate(value) {
  if (!value) return 'Tanggal tidak tersedia'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value.replace(' ', 'T')))
}

function getImageUrl(idea) {
  const imageUrl = idea.medium_image?.[0]?.url || idea.small_image?.[0]?.url
  if (!imageUrl) return ''

  const url = new URL(imageUrl)
  if (url.hostname === 'assets.suitdev.com') url.hostname = 'suitmedia.static-assets.id'
  return url.toString()
}

function Pagination({ currentPage, lastPage, onChange }) {
  const pages = new Set([1, lastPage])
  for (let page = Math.max(1, currentPage - 2); page <= Math.min(lastPage, currentPage + 2); page += 1) {
    pages.add(page)
  }

  const pageList = [...pages].sort((first, second) => first - second)
  const items = []
  let previousPage = 0

  pageList.forEach((page) => {
    if (page - previousPage > 1) items.push('ellipsis-' + page)
    items.push(page)
    previousPage = page
  })

  return (
    <nav className="pagination" aria-label="Navigasi halaman">
      <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => onChange(currentPage - 1)}>
        <span aria-hidden="true">‹</span>
      </button>
      {items.map((item) => typeof item === 'string' ? (
        <span className="pagination-ellipsis" key={item}>…</span>
      ) : (
        <button
          type="button"
          className={item === currentPage ? 'is-current' : ''}
          aria-current={item === currentPage ? 'page' : undefined}
          key={item}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
      <button type="button" aria-label="Halaman berikutnya" disabled={currentPage >= lastPage} onClick={() => onChange(currentPage + 1)}>
        <span aria-hidden="true">›</span>
      </button>
    </nav>
  )
}

function App() {
  const [view, setView] = useState(readViewState)
  const [ideas, setIdeas] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, from: 0, to: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [headerVisible, setHeaderVisible] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    let previousY = window.scrollY
    const handleScroll = () => {
      const currentY = window.scrollY
      setScrolled(currentY > 24)
      setHeaderVisible(currentY < previousY || currentY < 80)
      setScrollY(currentY)
      previousY = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('page[number]', String(view.page))
    params.set('page[size]', String(view.pageSize))
    params.set('sort', view.sort)
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`)
  }, [view])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set('page[number]', String(view.page))
    params.set('page[size]', String(view.pageSize))
    params.append('append[]', 'small_image')
    params.append('append[]', 'medium_image')
    params.set('sort', view.sort)

    async function loadIdeas() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch(`${API_PATH}?${params.toString()}`, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`Permintaan gagal (${response.status}).`)
        const result = await response.json()
        setIdeas(result.data || [])
        setMeta(result.meta || { current_page: view.page, last_page: 1, from: 0, to: 0, total: 0 })
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Data belum dapat dimuat.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadIdeas()
    return () => controller.abort()
  }, [view])

  function updateView(changes) {
    setView((current) => ({ ...current, ...changes }))
  }

  return (
    <div className="site-shell">
      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''} ${headerVisible ? '' : 'site-header--hidden'}`}>
        <a className="brand" href="#home" aria-label="Suitmedia, ke beranda">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span className="brand-name">suit<span>media</span></span>
        </a>
        <nav className="main-nav" aria-label="Navigasi utama">
          <a href="#home">Home</a>
          <a href="#profile">Our Profile</a>
          <a href="#services">Services</a>
          <a className="nav-active" href="#ideas">Ideas</a>
          <a href="#careers">Careers</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="menu-toggle" type="button" aria-label="Buka menu" onClick={(event) => event.currentTarget.parentElement.classList.toggle('menu-open')}>
          <span /><span />
        </button>
      </header>

      <main id="home">
        <section className="hero-banner" aria-labelledby="hero-title">
          <div className="hero-image" style={{ transform: `translate3d(0, ${Math.min(scrollY * 0.18, 90)}px, 0)` }} />
          <div className="hero-shade" />
          <div className="hero-copy">
            <span className="hero-kicker">Stories, ideas &amp; inspiration</span>
            <h1 id="hero-title">Ideas</h1>
            <p>Temukan cerita dan perspektif baru dari kami</p>
          </div>
          <div className="hero-edge" />
        </section>

        <section className="ideas-section" id="ideas" aria-labelledby="ideas-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Jelajahi wawasan kami</p>
              <h2 id="ideas-heading">Semua Ide</h2>
            </div>
            <span className="heading-rule" aria-hidden="true" />
          </div>

          <div className="list-toolbar">
            <p className="result-count" aria-live="polite">
              {loading ? 'Memuat ide...' : meta.total ? `Menampilkan ${meta.from}–${meta.to} dari ${meta.total} ide` : 'Belum ada ide'}
            </p>
            <div className="list-controls">
              <label className="select-control">
                <span>Tampilkan</span>
                <select value={view.pageSize} onChange={(event) => updateView({ pageSize: Number(event.target.value), page: 1 })}>
                  {PAGE_SIZES.map((size) => <option value={size} key={size}>{size}</option>)}
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </label>
              <label className="select-control sort-control">
                <span>Urutkan</span>
                <select value={view.sort} onChange={(event) => updateView({ sort: event.target.value, page: 1 })}>
                  <option value="-published_at">Terbaru</option>
                  <option value="published_at">Terlama</option>
                </select>
                <span className="select-chevron" aria-hidden="true">⌄</span>
              </label>
            </div>
          </div>

          {error ? (
            <div className="request-message request-error" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setView((current) => ({ ...current }))}>Coba lagi</button>
            </div>
          ) : (
            <div className="ideas-grid" aria-busy={loading}>
              {loading
                ? Array.from({ length: Math.min(view.pageSize, 8) }, (_, index) => <div className="idea-skeleton" key={index} />)
                : ideas.map((idea) => (
                  <article className="idea-card" key={idea.id}>
                    <a className="idea-image-link" href={`https://suitmedia.com/ideas/${idea.slug}`} target="_blank" rel="noreferrer" aria-label={`Baca ${idea.title}`}>
                      {getImageUrl(idea) ? <img className="idea-image" src={getImageUrl(idea)} alt="" loading="lazy" /> : <div className="idea-image idea-image--empty" />}
                    </a>
                    <div className="idea-details">
                      <time dateTime={idea.published_at || idea.created_at}>{formatDate(idea.published_at || idea.created_at)}</time>
                      <h3><a href={`https://suitmedia.com/ideas/${idea.slug}`} target="_blank" rel="noreferrer">{idea.title}</a></h3>
                    </div>
                  </article>
                ))}
              {!loading && !error && ideas.length === 0 && <p className="empty-state">Belum ada ide untuk ditampilkan.</p>}
            </div>
          )}

          {!error && !loading && meta.last_page > 1 && (
            <Pagination currentPage={meta.current_page || view.page} lastPage={meta.last_page} onChange={(page) => updateView({ page })} />
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">suit<span>media</span></a>
        <p>Ideas for a better tomorrow.</p>
        <span>© Suitmedia</span>
      </footer>
    </div>
  )
}

export default App