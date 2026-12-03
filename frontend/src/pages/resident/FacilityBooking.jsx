
import { useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Dumbbell,
  Waves,
  PartyPopper,
  Building2,
  CheckCircle2,
  CircleAlert,
  XCircle
} from 'lucide-react'
import './FacilityBooking.css'

function FacilityBooking({ onBack }) {
  const [facility, setFacility] = useState('Community Hall')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [purpose, setPurpose] = useState('')
  const [message, setMessage] = useState('')

  const [bookings, setBookings] = useState([
    {
      id: 'FB-1021',
      facility: 'Gym',
      date: '2026-11-28',
      time: '07:00 AM',
      status: 'Confirmed'
    },
    {
      id: 'FB-1018',
      facility: 'Community Hall',
      date: '2026-11-20',
      time: '05:00 PM',
      status: 'Pending'
    }
  ])

  const facilities = [
    { name: 'Gym', icon: Dumbbell, description: 'Fitness and workout area' },
    { name: 'Swimming Pool', icon: Waves, description: 'Swimming and recreation' },
    { name: 'Community Hall', icon: Building2, description: 'Events and celebrations' },
    { name: 'Club House', icon: PartyPopper, description: 'Community gatherings' }
  ]

  const timeSlots = [
    '07:00 AM',
    '09:00 AM',
    '11:00 AM',
    '01:00 PM',
    '03:00 PM',
    '05:00 PM',
    '07:00 PM'
  ]

  const today = new Date().toLocaleDateString('en-CA')

  const handleBooking = (e) => {
    e.preventDefault()

    if (!facility || !date || !time) {
      setMessage('Please select facility, date and time.')
      return
    }

    if (date < today) {
      setMessage('Please select a future date.')
      return
    }

    const newBooking = {
      id: `FB-${Date.now().toString().slice(-5)}`,
      facility,
      date,
      time,
      status: 'Pending'
    }

    setBookings(prev => [newBooking, ...prev])
    setMessage('Booking request submitted successfully!')
    setDate('')
    setTime('')
    setPurpose('')
  }

  const cancelBooking = (id) => {
    setBookings(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status: 'Cancelled' } : item
      )
    )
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
          <small>{facilities.length} Facilities</small>
        </div>

        <div className="fb-facility-grid">
          {facilities.map(item => {
            const Icon = item.icon

            return (
              <button
                type="button"
                key={item.name}
                className={`fb-facility-card ${
                  facility === item.name ? 'selected' : ''
                }`}
                onClick={() => {
                  setFacility(item.name)
                  setMessage('')
                }}
              >
                <div className="fb-facility-icon">
                  <Icon size={23} />
                </div>
                <strong>{item.name}</strong>
                <span>{item.description}</span>
                {facility === item.name && (
                  <CheckCircle2 className="fb-selected-icon" size={18} />
                )}
              </button>
            )
          })}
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
            <label>Selected Facility</label>
            <input value={facility} readOnly />

            <label htmlFor="fb-date">Booking Date</label>
            <input
              id="fb-date"
              type="date"
              min={today}
              value={date}
              onChange={e => {
                setDate(e.target.value)
                setMessage('')
              }}
              required
            />

            <label>Available Time Slots</label>
            <div className="fb-time-slots">
              {timeSlots.map(slot => (
                <button
                  type="button"
                  key={slot}
                  className={time === slot ? 'active' : ''}
                  onClick={() => {
                    setTime(slot)
                    setMessage('')
                  }}
                >
                  <Clock3 size={13} />
                  {slot}
                </button>
              ))}
            </div>

            <label htmlFor="fb-purpose">Purpose (Optional)</label>
            <textarea
              id="fb-purpose"
              rows="3"
              placeholder="Tell us briefly about your booking..."
              value={purpose}
              onChange={e => setPurpose(e.target.value)}
            />

            <button type="submit" className="fb-submit-button">
              Submit Booking Request
            </button>

            {message && (
              <div className={`fb-message ${
                message.includes('successfully') ? 'success' : 'error'
              }`}>
                {message.includes('successfully')
                  ? <CheckCircle2 size={17} />
                  : <CircleAlert size={17} />}
                {message}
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
          </div>
        </aside>
      </div>

      <section className="fb-history-card">
        <div className="fb-section-heading">
          <div>
            <span>YOUR ACTIVITY</span>
            <h2>My Bookings</h2>
            <p>View and manage your facility reservations.</p>
          </div>
          <span className="fb-record-count">{bookings.length} Records</span>
        </div>

        <div className="fb-booking-list">
          {bookings.map(item => (
            <article className="fb-booking-item" key={item.id}>
              <div className="fb-booking-icon">
                <CalendarDays size={21} />
              </div>

              <div className="fb-booking-details">
                <strong>{item.facility}</strong>
                <span>{item.id}</span>
                <small>{item.date} · {item.time}</small>
              </div>

              <span className={`fb-status ${item.status.toLowerCase()}`}>
                {item.status}
              </span>

              {item.status !== 'Cancelled' && (
                <button
                  className="fb-cancel-button"
                  onClick={() => cancelBooking(item.id)}
                  title="Cancel booking"
                >
                  <XCircle size={17} />
                </button>
              )}
            </article>
          ))}

          {bookings.length === 0 && (
            <p className="fb-empty">No bookings available yet.</p>
          )}
        </div>
      </section>

      <footer className="fb-footer">
        © 2026 NivaasConnect · Community · Care · Together
      </footer>

    </div>
  )
}

export default FacilityBooking
