import { useEffect, useState } from 'react'
import { apiRequest } from './api'

export default function RegistrationRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadRequests = async () => {
    try {
      setRequests(await apiRequest('/registration/requests'))
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRequests() }, [])

  const review = async (id, action) => {
    try {
      await apiRequest(`/registration/requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action }),
      })
      setMessage(`Request ${action.toLowerCase()} successfully.`)
      await loadRequests()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section style={{ padding: 28 }}>
      <h2>Resident Registration Requests</h2>
      <p>Review and approve residents requesting access to NivaasConnect.</p>
      {message && <p>{message}</p>}
      {loading ? <p>Loading requests...</p> : requests.length === 0 ?
        <p>No registration requests found.</p> :
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Phone</th>
                <th>Apartment</th><th>Username</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(item => (
                <tr key={item.request_id}>
                  <td>{item.full_name}</td>
                  <td>{item.email}</td>
                  <td>{item.phone || '-'}</td>
                  <td>{item.building_name} - {item.flat_number}</td>
                  <td>{item.username}</td>
                  <td>{item.status}</td>
                  <td>
                    {item.status === 'Pending' ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => review(item.request_id, 'Approved')}>Approve</button>
                        <button onClick={() => review(item.request_id, 'Rejected')}>Reject</button>
                      </div>
                    ) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    </section>
  )
}
