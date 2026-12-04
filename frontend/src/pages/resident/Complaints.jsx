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
  FileText,
  Car,
  Building2
} from 'lucide-react'
import { apiPost, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import { formatDate } from '../../utils/format'
import './Complaints.css'

// Must match the CHECK constraints on the complaints table.
const CATEGORIES = [
  'Plumbing', 'Electrical', 'Cleaning', 'Lift',
  'Parking', 'Security', 'Common Area', 'Other'
]
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

const CATEGORY_ICONS = {
  Plumbing: Droplets,
  Electrical: Zap,
  Cleaning: Sparkles,
  Lift: Wrench,
  Parking: Car,
  Security: ShieldCheck,
  'Common Area': Building2,
  Other: MessageSquare
}

// The five database statuses shown as three stages.
const STAGE = {
  Open: 'pending',
  Assigned: 'pending',
  'In Progress': 'in-progress',
  Resolved: 'resolved',
  Closed: 'resolved'
}

const loadComplaints = () => fetchAll('/complaints')

function Complaints({ onBack }) {
  const [category, setCategory] = useState(CATEGORIES[0])
  const [priority, setPriority] = useState('Medium')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { data, error, loading, reload } = useApiData(loadComplaints)

  const complaints = data || []
  const countStage = stage => complaints.filter(c => STAGE[c.complaint_status] === stage).length
  const pendingCount = countStage('pending')
  const progressCount = countStage('in-progress')
  const resolvedCount = countStage('resolved')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!title.trim() || !description.trim()) {
      setMessage({ type: 'error', text: 'Please add a short title and describe your issue.' })
      return
    }

    setIsSubmitting(true)
    try {
      await apiPost('/complaints', {
        title: title.trim(),
        description: description.trim(),
        category,
        priority
      })
      setTitle('')
      setDescription('')
      setPriority('Medium')
      setMessage({ type: 'success', text: 'Your complaint has been submitted successfully.' })
      await reload()
    } catch (submitError) {
      setMessage({ type: 'error', text: submitError.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getCategoryIcon = (name) => {
    const Icon = CATEGORY_ICONS[name] || MessageSquare
    return <Icon size={17} />
  }

  const getStatusIcon = (status) => {
    if (STAGE[status] === 'resolved') return <CircleCheck size={13} />
    if (STAGE[status] === 'in-progress') return <Clock3 size={13} />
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
            <span>Open</span>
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
            <label htmlFor="complaint-title">Title</label>
            <div className="complaint-select-wrap">
              <span><FileText size={17} /></span>
              <input
                id="complaint-title"
                className="complaint-title-input"
                type="text"
                maxLength={150}
                placeholder="e.g. Water leakage in kitchen"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setMessage(null)
                }}
                required
              />
            </div>

            <label htmlFor="complaint-category">Select a category</label>

            <div className="complaint-select-wrap">
              <span>{getCategoryIcon(category)}</span>
              <select
                id="complaint-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map(item => <option key={item}>{item}</option>)}
              </select>
            </div>

            <label htmlFor="complaint-priority">Priority</label>

            <div className="complaint-select-wrap">
              <span><CircleAlert size={17} /></span>
              <select
                id="complaint-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {PRIORITIES.map(item => <option key={item}>{item}</option>)}
              </select>
            </div>

            <label htmlFor="complaint-description">Describe your issue</label>
            <textarea
              id="complaint-description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                setMessage(null)
              }}
              placeholder="Please provide details about the issue and its location..."
              rows="6"
              required
            />

            <div className="complaint-character-count">
              <span>Be clear and specific for faster assistance.</span>
              <span>{description.length} characters</span>
            </div>

            <button type="submit" className="complaint-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit Complaint'}
              <ArrowRight size={17} />
            </button>

            {message && (
              <div className={`complaint-feedback ${message.type === 'success' ? 'feedback-success' : 'feedback-error'}`}>
                {message.type === 'success'
                  ? <CircleCheck size={16} />
                  : <CircleAlert size={16} />}
                {message.text}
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
            {error && (
              <div className="complaint-feedback feedback-error" role="alert">
                <CircleAlert size={16} /> {error}
              </div>
            )}

            {loading && <p>Loading your complaints…</p>}

            {complaints.map((complaint) => (
              <article className="complaint-item" key={complaint.complaint_id}>
                <div className="complaint-item-top">
                  <div className="complaint-item-category">
                    <span className="complaint-category-icon">
                      {getCategoryIcon(complaint.category)}
                    </span>
                    <span>{complaint.category}</span>
                  </div>

                  <span className={`complaint-status ${STAGE[complaint.complaint_status] || 'pending'}`}>
                    {getStatusIcon(complaint.complaint_status)}
                    {complaint.complaint_status}
                  </span>
                </div>

                <h3>{complaint.title}</h3>
                <p className="complaint-description">{complaint.description}</p>

                <div className="complaint-meta">
                  <span>
                    <FileText size={13} />
                    #{complaint.complaint_id} · {complaint.priority} priority
                  </span>
                  <span>
                    <CalendarDays size={13} />
                    {formatDate(complaint.created_at)}
                  </span>
                </div>
              </article>
            ))}

            {!loading && !error && complaints.length === 0 && (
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
        <span>© {new Date().getFullYear()} NivaasConnect</span>
        <span>Community • Care • Together.</span>
      </footer>
    </div>
  )
}

export default Complaints
