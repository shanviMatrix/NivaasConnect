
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
  Wrench,
  ShieldCheck
} from 'lucide-react'
import './ResidentNotices.css'

function ResidentNotices({ onBack }) {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const notices = [
    {
      id: 1,
      category: 'Meeting',
      title: 'Monthly Society Meeting',
      description:
        'All residents are invited to attend the monthly society meeting. Important community updates, maintenance planning and resident suggestions will be discussed.',
      date: 'November 27, 2026',
      time: '06:00 PM',
      author: 'Society Management',
      pinned: true,
      icon: PartyPopper,
      color: 'amber'
    },
    {
      id: 2,
      category: 'Maintenance',
      title: 'Scheduled Water Tank Cleaning',
      description:
        'Water tank cleaning and maintenance work is scheduled. Residents are requested to store sufficient water in advance.',
      date: 'November 25, 2026',
      time: '09:00 AM',
      author: 'Maintenance Team',
      pinned: false,
      icon: Wrench,
      color: 'blue'
    },
    {
      id: 3,
      category: 'Security',
      title: 'Visitor Entry Guidelines',
      description:
        'Residents are requested to share visitor details in advance and cooperate with security staff during entry verification.',
      date: 'November 22, 2026',
      time: '11:30 AM',
      author: 'Security Management',
      pinned: false,
      icon: ShieldCheck,
      color: 'green'
    },
    {
      id: 4,
      category: 'General',
      title: 'Community Guidelines Reminder',
      description:
        'Please maintain cleanliness in common areas and follow society rules to ensure a safe and comfortable environment for everyone.',
      date: 'November 18, 2026',
      time: '10:00 AM',
      author: 'Society Management',
      pinned: false,
      icon: Info,
      color: 'terracotta'
    }
  ]

  const filters = ['All', 'Meeting', 'Maintenance', 'Security', 'General']

  const filteredNotices = notices.filter((notice) => {
    const matchesFilter =
      activeFilter === 'All' || notice.category === activeFilter

    const matchesSearch =
      notice.title.toLowerCase().includes(search.toLowerCase()) ||
      notice.description.toLowerCase().includes(search.toLowerCase())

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
            <span>Total Notices</span>
            <strong>{notices.length}</strong>
          </div>
          <div className="rn-summary-card">
            <span>Categories</span>
            <strong>05</strong>
          </div>
          <div className="rn-summary-card">
            <span>Pinned Notices</span>
            <strong>{notices.filter(n => n.pinned).length}</strong>
          </div>
        </section>

        <section className="rn-notice-section">

          <div className="rn-section-heading">
            <div>
              <h2>Latest Announcements</h2>
              <p>Updates shared by your society management</p>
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
            {filteredNotices.length > 0 ? (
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
                          {notice.category}
                        </span>
                        {notice.pinned && (
                          <span className="rn-pinned">
                            <Pin size={13} /> Pinned
                          </span>
                        )}
                      </div>

                      <h3>{notice.title}</h3>
                      <p>{notice.description}</p>

                      <div className="rn-notice-footer">
                        <span><CalendarDays size={14} /> {notice.date}</span>
                        <span>{notice.time}</span>
                        <span>{notice.author}</span>
                      </div>
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="rn-empty">
                <Megaphone size={30} />
                <h3>No notices found</h3>
                <p>Try changing your search or category filter.</p>
              </div>
            )}
          </div>

        </section>

        <footer className="rn-footer">
          <span>© 2026 NivaasConnect</span>
          <span>Community · Care · Together</span>
        </footer>

      </main>
    </div>
  )
}

export default ResidentNotices
