import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Dumbbell,
  Waves,
  PartyPopper,
  Building2,
  CheckCircle2,
  CircleAlert
} from 'lucide-react'
import { apiPost, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import {
  formatCurrency,
  formatDate,
  formatTime,
  indexBy,
  toIsoDateTime
} from '../../utils/format'
import './FacilityBooking.css'

// Start times offered for a booking, in 24-hour "HH:MM".
const TIME_SLOTS = ['07:00', '09:00', '11:00', '13:00', '15:00', '17:00', '19:00']
const DURATIONS = [1, 2, 3]

const slotLabel = slot => formatTime(`2000-01-01T${slot}:00`)

const facilityIcon = name => {
  const lower = name.toLowerCase()
  if (/gym|fitness/.test(lower)) return Dumbbell
  if (/pool|swim/.test(lower)) return Waves
  if (/hall|club|room/.test(lower)) return Building2
  return PartyPopper
}

const facilityDescription = facility =>
  [
    facility.location_description,
    facility.capacity ? `Up to ${facility.capacity} people` : null,
    Number(facility.booking_fee) > 0 ? `${formatCurrency(facility.booking_fee)} fee` : 'Free'
  ]
    .filter(Boolean)
    .join(' · ')

// Database booking status -> existing badge style.
const STATUS_CLASS = {
  Pending: 'pending',
  Approved: 'confirmed',
  Completed: 'confirmed',
  Rejected: 'cancelled',
  Cancelled: 'cancelled'
}

async function loadBookingData() {
  const [facilities, bookings] = await Promise.all([
    fetchAll('/facilities'),
    fetchAll('/facility-bookings')
  ])
  return { facilities, bookings }
}

function FacilityBooking({ onBack }) {
  const [facilityId, setFacilityId] = useState(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [duration, setDuration] = useState(1)
  const [message, setMessage] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { data, error, loading, reload } = useApiData(loadBookingData)

  const facilities = useMemo(
    () => (data?.facilities || []).filter(f => f.is_active),
    [data]
  )
  const facilitiesById = useMemo(() => indexBy(data?.facilities, 'facility_id'), [data])
  const bookings = data?.bookings || []
  const selectedFacility = facilitiesById[facilityId] || null

  const today = new Date().toLocaleDateString('en-CA')

  const handleBooking = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    if (!selectedFacility || !date || !time) {
      setMessage({ type: 'error', text: 'Please select facility, date and time.' })
      return
    }

    const start = new Date(`${date}T${time}:00`)
    if (start <= new Date()) {
      setMessage({ type: 'error', text: 'Please select a time in the future.' })
      return
    }
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000)

    setIsSubmitting(true)
    try {
      await apiPost('/facility-bookings', {
        facility_id: selectedFacility.facility_id,
        start_time: toIsoDateTime(date, time),
        end_time: end.toISOString()
      })
      setMessage({ type: 'success', text: 'Booking request submitted successfully!' })
      setDate('')
      setTime('')
      setDuration(1)
      await reload()
    } catch (bookingError) {
      setMessage({ type: 'error', text: bookingError.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="facility-booking-page">

      <header className="fb-header">
        <div>
          <div className="fb-breadcrumb">
            NivaasConnect / Resident / Facility Booking
          </div>
          <h1>Facility Booking</h1>
          <p>Reserve community spaces and enjoy your society facilities.</p>
        </div>

        <button className="fb-back-button" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </header>

      <section className="fb-hero">
        <div>
          <span className="fb-eyebrow">COMMUNITY FACILITIES</span>
          <h2>Make time for what matters.</h2>
          <p>Book your favourite society facilities with just a few steps.</p>
        </div>
        <CalendarDays size={65} strokeWidth={1.3} />
      </section>

      <section className="fb-facilities">
        <div className="fb-section-heading">
          <div>
            <span>EXPLORE</span>
            <h2>Available Facilities</h2>
          </div>
          <small>{loading ? 'Loading…' : `${facilities.length} Facilities`}</small>
        </div>

        {error && (
          <div className="fb-message error" role="alert">
            <CircleAlert size={17} /> {error}
          </div>
        )}

        <div className="fb-facility-grid">
          {facilities.map(item => {
            const Icon = facilityIcon(item.facility_name)
            const isSelected = facilityId === item.facility_id

            return (
              <button
                type="button"
                key={item.facility_id}
                className={`fb-facility-card ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setFacilityId(item.facility_id)
                  setMessage(null)
                }}
              >
                <div className="fb-facility-icon">
                  <Icon size={23} />
                </div>
                <strong>{item.facility_name}</strong>
                <span>{facilityDescription(item)}</span>
                {isSelected && (
                  <CheckCircle2 className="fb-selected-icon" size={18} />
                )}
              </button>
            )
          })}
          {!loading && !error && facilities.length === 0 && (
            <p className="fb-empty">No facilities are open for booking right now.</p>
          )}
        </div>
      </section>

      <div className="fb-content-grid">

        <section className="fb-form-card">
          <div className="fb-section-heading">
            <div>
              <span>NEW RESERVATION</span>
              <h2>Book a Facility</h2>
              <p>Choose your preferred date and time.</p>
            </div>
            <CalendarDays size={25} />
          </div>

          <form onSubmit={handleBooking}>
            <label htmlFor="fb-selected">Selected Facility</label>
            <input
              id="fb-selected"
              value={selectedFacility?.facility_name || 'Choose a facility above'}
              readOnly
            />

            <label htmlFor="fb-date">Booking Date</label>
            <input
              id="fb-date"
              type="date"
              min={today}
              value={date}
              onChange={e => {
                setDate(e.target.value)
                setMessage(null)
              }}
              required
            />

            <label>Start Time</label>
            <div className="fb-time-slots">
              {TIME_SLOTS.map(slot => (
                <button
                  type="button"
                  key={slot}
                  className={time === slot ? 'active' : ''}
                  onClick={() => {
                    setTime(slot)
                    setMessage(null)
                  }}
                >
                  <Clock3 size={13} />
                  {slotLabel(slot)}
                </button>
              ))}
            </div>

            <label>Duration</label>
            <div className="fb-time-slots">
              {DURATIONS.map(hours => (
                <button
                  type="button"
                  key={hours}
                  className={duration === hours ? 'active' : ''}
                  onClick={() => setDuration(hours)}
                >
                  {hours} {hours === 1 ? 'hour' : 'hours'}
                </button>
              ))}
            </div>

            <button type="submit" className="fb-submit-button" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit Booking Request'}
            </button>

            {message && (
              <div className={`fb-message ${message.type}`}>
                {message.type === 'success'
                  ? <CheckCircle2 size={17} />
                  : <CircleAlert size={17} />}
                {message.text}
              </div>
            )}
          </form>
        </section>

        <aside className="fb-info-card">
          <div className="fb-info-icon">
            <CalendarDays size={23} />
          </div>
          <span>BOOKING INFORMATION</span>
          <h3>Plan your visit</h3>
          <p>
            Submit your reservation request and wait for society management
            confirmation.
          </p>
          <div className="fb-info-point">
            <CheckCircle2 size={16} />
            Select your preferred facility
          </div>
          <div className="fb-info-point">
            <CheckCircle2 size={16} />
            Choose a date and time slot
          </div>
          <div className="fb-info-point">
            <CheckCircle2 size={16} />
            Track your booking status
          </div>
          <div className="fb-info-note">
            Booking requests remain pending until approved by society management.
            To cancel a booking, contact the society office.
          </div>
        </aside>
      </div>

      <section className="fb-history-card">
        <div className="fb-section-heading">
          <div>
            <span>YOUR ACTIVITY</span>
            <h2>My Bookings</h2>
            <p>Track the status of your facility reservations.</p>
          </div>
          <span className="fb-record-count">{bookings.length} Records</span>
        </div>

        <div className="fb-booking-list">
          {bookings.map(item => (
            <article className="fb-booking-item" key={item.booking_id}>
              <div className="fb-booking-icon">
                <CalendarDays size={21} />
              </div>

              <div className="fb-booking-details">
                <strong>
                  {facilitiesById[item.facility_id]?.facility_name || `Facility #${item.facility_id}`}
                </strong>
                <span>#{item.booking_id}</span>
                <small>
                  {formatDate(item.start_time)} · {formatTime(item.start_time)} – {formatTime(item.end_time)}
                </small>
              </div>

              <span className={`fb-status ${STATUS_CLASS[item.booking_status] || 'pending'}`}>
                {item.booking_status}
              </span>
            </article>
          ))}

          {!loading && bookings.length === 0 && (
            <p className="fb-empty">No bookings available yet.</p>
          )}
        </div>
      </section>

      <footer className="fb-footer">
        © {new Date().getFullYear()} NivaasConnect · Community · Care · Together
      </footer>

    </div>
  )
}

export default FacilityBooking
