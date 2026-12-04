import { useState } from 'react'
import {
  ArrowLeft,
  Megaphone,
  CalendarDays,
  Search,
  Pin,
  Bell,
  Info,
  PartyPopper,
  CircleAlert,
  MapPin
} from 'lucide-react'
import { fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import { formatDate, formatTime } from '../../utils/format'
import './ResidentNotices.css'

// There is no separate notices table: society events are what the admin
// publishes to residents, so they are shown here as notices.
const loadEvents = () => fetchAll('/society-events')

const isUpcoming = event =>
  ['Planned', 'Ongoing'].includes(event.event_status) && new Date(event.end_time) >= new Date()

function noticeGroup(event) {
  if (event.event_status === 'Cancelled') return 'Cancelled'
  return isUpcoming(event) ? 'Upcoming' : 'Past'
}

const GROUP_STYLE = {
  Upcoming: { icon: PartyPopper, color: 'amber' },
  Past: { icon: CalendarDays, color: 'blue' },
  Cancelled: { icon: Info, color: 'terracotta' }
}

function ResidentNotices({ onBack }) {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const { data, error, loading } = useApiData(loadEvents)

  // Upcoming events first (soonest at the top), then the rest newest first.
  const events = data || []
  const upcoming = events
    .filter(isUpcoming)
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
  const others = events.filter(event => !isUpcoming(event))
  const nextEventId = upcoming[0]?.event_id

  const notices = [...upcoming, ...others].map(event => {
    const category = noticeGroup(event)
    return {
      id: event.event_id,
      category,
      title: event.event_title,
      description: event.description || 'No further details shared.',
      date: formatDate(event.start_time),
      time: `${formatTime(event.start_time)} – ${formatTime(event.end_time)}`,
      author: event.venue,
      status: event.event_status,
      pinned: event.event_id === nextEventId,
      ...GROUP_STYLE[category]
    }
  })

  const filters = ['All', 'Upcoming', 'Past', 'Cancelled']

  const now = new Date()
  const thisMonthCount = events.filter(event => {
    const start = new Date(event.start_time)
    return start.getFullYear() === now.getFullYear() && start.getMonth() === now.getMonth()
  }).length

  const filteredNotices = notices.filter((notice) => {
    const matchesFilter =
      activeFilter === 'All' || notice.category === activeFilter

    const query = search.toLowerCase()
    const matchesSearch =
      notice.title.toLowerCase().includes(query) ||
      notice.description.toLowerCase().includes(query) ||
      notice.author.toLowerCase().includes(query)

    return matchesFilter && matchesSearch
  })

  return (
    <div className="resident-notices-page">

      
<header className="rn-header">
  <div className="rn-header-title">
    <div className="rn-header-icon">
      <Megaphone size={23} />
    </div>
    <div>
      <h1>Community Notices</h1>
      <p>Stay connected with your neighbourhood.</p>
    </div>
  </div>

  <button className="rn-back-button" onClick={onBack}>
    <ArrowLeft size={17} />
    <span>Back to Dashboard</span>
  </button>
</header>

      <main className="rn-content">

        <section className="rn-hero">
          <div>
            <span className="rn-eyebrow">COMMUNITY UPDATES</span>
            <h2>What's happening in your society?</h2>
            <p>
              Important announcements, events and updates
              from your society management.
            </p>
          </div>
          <div className="rn-hero-icon">
            <Bell size={42} />
          </div>
        </section>

        <section className="rn-summary">
          <div className="rn-summary-card">
            <span>Total Events</span>
            <strong>{loading ? '…' : notices.length}</strong>
          </div>
          <div className="rn-summary-card">
            <span>Upcoming</span>
            <strong>{loading ? '…' : upcoming.length}</strong>
          </div>
          <div className="rn-summary-card">
            <span>This Month</span>
            <strong>{loading ? '…' : thisMonthCount}</strong>
          </div>
        </section>

        <section className="rn-notice-section">

          <div className="rn-section-heading">
            <div>
              <h2>Society Events &amp; Announcements</h2>
              <p>Shared by your society management</p>
            </div>

            <div className="rn-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search notices..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="rn-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="rn-notice-list">
            {error && (
              <div className="rn-empty" role="alert">
                <CircleAlert size={30} />
                <h3>Could not load notices</h3>
                <p>{error}</p>
              </div>
            )}

            {loading ? (
              <div className="rn-empty">
                <Bell size={30} />
                <h3>Loading notices…</h3>
              </div>
            ) : error ? null : filteredNotices.length > 0 ? (
              filteredNotices.map((notice) => {
                const Icon = notice.icon

                return (
                  <article className="rn-notice-card" key={notice.id}>
                    <div className={`rn-notice-icon ${notice.color}`}>
                      <Icon size={22} />
                    </div>

                    <div className="rn-notice-details">
                      <div className="rn-notice-meta">
                        <span className={`rn-category ${notice.color}`}>
                          {notice.status}
                        </span>
                        {notice.pinned && (
                          <span className="rn-pinned">
                            <Pin size={13} /> Next up
                          </span>
                        )}
                      </div>

                      <h3>{notice.title}</h3>
                      <p>{notice.description}</p>

                      <div className="rn-notice-footer">
                        <span><CalendarDays size={14} /> {notice.date}</span>
                        <span>{notice.time}</span>
                        <span><MapPin size={14} /> {notice.author}</span>
                      </div>
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="rn-empty">
                <Megaphone size={30} />
                <h3>No notices found</h3>
                <p>
                  {notices.length === 0
                    ? 'Society events and announcements will appear here.'
                    : 'Try changing your search or category filter.'}
                </p>
              </div>
            )}
          </div>

        </section>

        <footer className="rn-footer">
          <span>© {new Date().getFullYear()} NivaasConnect</span>
          <span>Community · Care · Together</span>
        </footer>

      </main>
    </div>
  )
}

export default ResidentNotices
