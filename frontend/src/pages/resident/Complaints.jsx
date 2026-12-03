
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Clock3,
  CircleCheck,
  CircleAlert,
  MessageSquare,
  Send,
  Wrench,
  Droplets,
  Zap,
  ShieldCheck,
  Sparkles,
  Headphones,
  CalendarDays,
  FileText
} from 'lucide-react'
import './Complaints.css'

function Complaints({ onBack }) {
  const [category, setCategory] = useState('Maintenance')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')

  const [complaints, setComplaints] = useState([
    {
      id: 'CMP-1024',
      title: 'Water leakage in kitchen',
      category: 'Plumbing',
      date: '02 Nov 2026',
      status: 'In Progress'
    },
    {
      id: 'CMP-1018',
      title: 'Lift not working properly',
      category: 'Electrical',
      date: '28 Oct 2026',
      status: 'Resolved'
    }
  ])

  const pendingCount = complaints.filter(c => c.status === 'Pending').length
  const progressCount = complaints.filter(c => c.status === 'In Progress').length
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!description.trim()) {
      setMessage('Please describe your issue before submitting.')
      return
    }

    const newComplaint = {
      id: `CMP-${Date.now().toString().slice(-5)}`,
      title: description.trim(),
      category,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      status: 'Pending'
    }

    setComplaints(prev => [newComplaint, ...prev])
    setDescription('')
    setMessage('Your complaint has been submitted successfully.')
  }

  const getCategoryIcon = (name) => {
    const icons = {
      Maintenance: <Wrench size={17} />,
      Plumbing: <Droplets size={17} />,
      Electrical: <Zap size={17} />,
      Security: <ShieldCheck size={17} />,
      Cleanliness: <Sparkles size={17} />,
      Other: <MessageSquare size={17} />
    }

    return icons[name] || <MessageSquare size={17} />
  }

  const getStatusIcon = (status) => {
    if (status === 'Resolved') return <CircleCheck size={13} />
    if (status === 'In Progress') return <Clock3 size={13} />
    return <CircleAlert size={13} />
  }

  return (
    <div className="complaints-page">
      <header className="complaints-header">
        <div>
          <div className="complaints-breadcrumb">
            <span>NivaasConnect</span>
            <span>/</span>
            <span>Resident</span>
            <span>/</span>
            <strong>Help & Support</strong>
          </div>

          <p className="complaints-eyebrow">RESIDENT SUPPORT CENTRE</p>
          <h1>Complaints & Requests</h1>
          <p className="complaints-header-description">
            We're here to help make your community a better place to live.
          </p>
        </div>

        <button className="complaints-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </header>

      <section className="complaints-hero">
        <div className="complaints-hero-content">
          <span className="complaints-hero-label">
            <Headphones size={15} /> COMMUNITY CARE
          </span>
          <h2>Every concern deserves attention.</h2>
          <p>
            Report an issue, follow its progress and stay connected with your
            society management team.
          </p>
        </div>

        <div className="complaints-hero-art">
          <div className="complaints-art-circle">
            <MessageSquare size={47} strokeWidth={1.5} />
          </div>
          <span className="complaints-art-dot dot-one" />
          <span className="complaints-art-dot dot-two" />
        </div>
      </section>

      <section className="complaints-summary">
        <article className="complaint-stat">
          <div className="complaint-stat-icon stat-total-icon">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Total Complaints</span>
            <strong>{complaints.length.toString().padStart(2, '0')}</strong>
            <small>All submitted requests</small>
          </div>
        </article>

        <article className="complaint-stat">
          <div className="complaint-stat-icon stat-pending-icon">
            <CircleAlert size={20} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount.toString().padStart(2, '0')}</strong>
            <small>Awaiting attention</small>
          </div>
        </article>

        <article className="complaint-stat">
          <div className="complaint-stat-icon stat-progress-icon">
            <Clock3 size={20} />
          </div>
          <div>
            <span>In Progress</span>
            <strong>{progressCount.toString().padStart(2, '0')}</strong>
            <small>Currently being handled</small>
          </div>
        </article>

        <article className="complaint-stat">
          <div className="complaint-stat-icon stat-resolved-icon">
            <CircleCheck size={20} />
          </div>
          <div>
            <span>Resolved</span>
            <strong>{resolvedCount.toString().padStart(2, '0')}</strong>
            <small>Successfully completed</small>
          </div>
        </article>
      </section>

      <div className="complaints-content">
        <section className="complaint-form-card">
          <div className="complaint-card-heading">
            <div className="complaint-heading-icon">
              <Send size={19} />
            </div>
            <div>
              <span className="complaint-section-label">NEW REQUEST</span>
              <h2>Raise a Complaint</h2>
              <p>Tell us what needs attention.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="complaint-category">Select a category</label>

            <div className="complaint-select-wrap">
              <span>{getCategoryIcon(category)}</span>
              <select
                id="complaint-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Maintenance</option>
                <option>Plumbing</option>
                <option>Electrical</option>
                <option>Security</option>
                <option>Cleanliness</option>
                <option>Other</option>
              </select>
            </div>

            <label htmlFor="complaint-description">Describe your issue</label>
            <textarea
              id="complaint-description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                setMessage('')
              }}
              placeholder="Please provide details about the issue and its location..."
              rows="6"
              required
            />

            <div className="complaint-character-count">
              <span>Be clear and specific for faster assistance.</span>
              <span>{description.length} characters</span>
            </div>

            <button type="submit" className="complaint-submit">
              Submit Complaint
              <ArrowRight size={17} />
            </button>

            {message && (
              <div className={`complaint-feedback ${message.includes('successfully') ? 'feedback-success' : 'feedback-error'}`}>
                {message.includes('successfully')
                  ? <CircleCheck size={16} />
                  : <CircleAlert size={16} />}
                {message}
              </div>
            )}
          </form>

          <div className="complaint-form-note">
            <ShieldCheck size={17} />
            <p>Your complaint details are intended for society management.</p>
          </div>
        </section>

        <section className="complaint-list-card">
          <div className="complaint-list-heading">
            <div>
              <span className="complaint-section-label">YOUR ACTIVITY</span>
              <h2>My Complaints</h2>
              <p>Keep track of your submitted requests.</p>
            </div>
            <span className="complaint-record-count">
              {complaints.length} Records
            </span>
          </div>

          <div className="complaint-list">
            {complaints.map((complaint) => (
              <article className="complaint-item" key={complaint.id}>
                <div className="complaint-item-top">
                  <div className="complaint-item-category">
                    <span className="complaint-category-icon">
                      {getCategoryIcon(complaint.category)}
                    </span>
                    <span>{complaint.category}</span>
                  </div>

                  <span className={`complaint-status ${complaint.status.toLowerCase().replace(' ', '-')}`}>
                    {getStatusIcon(complaint.status)}
                    {complaint.status}
                  </span>
                </div>

                <h3>{complaint.title}</h3>

                <div className="complaint-meta">
                  <span>
                    <FileText size={13} />
                    {complaint.id}
                  </span>
                  <span>
                    <CalendarDays size={13} />
                    {complaint.date}
                  </span>
                </div>
              </article>
            ))}

            {complaints.length === 0 && (
              <div className="complaint-empty">
                <ClipboardList size={32} />
                <h3>No complaints yet</h3>
                <p>Your submitted requests will appear here.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <footer className="complaints-footer">
        <span>© 2026 NivaasConnect</span>
        <span>Community • Care • Together.</span>
      </footer>
    </div>
  )
}

export default Complaints
