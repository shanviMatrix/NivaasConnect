import { useEffect, useState } from 'react'
import {
  fetchRegistrationApartments,
  submitRegistrationRequest,
} from '../../api/registration'

const EMPTY_REGISTRATION = {
  full_name: '', email: '', phone: '', apartment_id: '',
  username: '', password: ''
}

function RegistrationForm({ onSubmitted }) {
  const [apartments, setApartments] = useState([])
  const [registration, setRegistration] = useState(EMPTY_REGISTRATION)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Loaded only when the form is opened, so a failure here never shows up
  // on the sign-in form.
  useEffect(() => {
    fetchRegistrationApartments()
      .then(setApartments)
      .catch(err => setError(err.message))
  }, [])

  const updateField = (field, value) =>
    setRegistration(current => ({ ...current, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    setError('')
    setIsSubmitting(true)
    try {
      await submitRegistrationRequest({
        ...registration,
        apartment_id: Number(registration.apartment_id),
        phone: registration.phone || null
      })
      setRegistration(EMPTY_REGISTRATION)
      onSubmitted()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 20, display: 'grid', gap: 10 }}>
      <h3>Resident Registration</h3>
      <input required placeholder="Full name" value={registration.full_name}
        onChange={e => updateField('full_name', e.target.value)} />
      <input required type="email" placeholder="Email address" value={registration.email}
        onChange={e => updateField('email', e.target.value)} />
      <input
        type="tel"
        inputMode="numeric"
        placeholder="10-digit phone number"
        value={registration.phone}
        maxLength={10}
        pattern="[0-9]{10}"
        title="Enter exactly 10 digits"
        onChange={e => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
      />
      <select required value={registration.apartment_id}
        onChange={e => updateField('apartment_id', e.target.value)}>
        <option value="">Select apartment</option>
        {apartments.map(a => (
          <option key={a.apartment_id} value={a.apartment_id}>
            {a.building_name} - {a.flat_number}
          </option>
        ))}
      </select>
      <input required minLength="3" placeholder="Choose username" value={registration.username}
        onChange={e => updateField('username', e.target.value)} />
      <input required minLength="12" maxLength="128" type="password"
        placeholder="Create password (minimum 12 characters)" value={registration.password}
        onChange={e => updateField('password', e.target.value)} />
      <button className="login-submit-btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Submit Registration'}
      </button>
      {error && <p className="login-message">{error}</p>}
    </form>
  )
}

export default RegistrationForm
