
import { useState } from 'react'
import {
  Building2,
  Users,
  Store,
  ShieldCheck,
  FileText,
  Wallet,
  MessageSquare,
  Car,
  Dumbbell,
  CalendarDays,
  PartyPopper,
  Search,
  Plus,
  Download,
  Eye,
  CheckCircle2,
  Pencil,
  Trash2
} from 'lucide-react'

import './AdminPages.css'

export const pageData = {
  Apartments: {
    icon: Building2,
    subtitle: 'Manage apartment units and occupancy information.',
    columns: ['Flat Number', 'Block', 'Floor', 'Type', 'Resident', 'Status'],
    rows: [
      ['A-204', 'A', '2', '2 BHK', 'Preksha Sharma', 'Occupied'],
      ['A-205', 'A', '2', '3 BHK', 'Rahul Verma', 'Occupied'],
      ['B-103', 'B', '1', '2 BHK', 'Amit Kumar', 'Occupied'],
      ['C-301', 'C', '3', '3 BHK', 'Available', 'Vacant']
    ]
  },

  Residents: {
    icon: Users,
    subtitle: 'View and manage registered society residents.',
    columns: ['Resident Name', 'Flat Number', 'Phone', 'Email', 'Status'],
    rows: [
      ['Preksha Sharma', 'A-204', '9876543210', 'preksha@email.com', 'Active'],
      ['Rahul Verma', 'A-205', '9876543211', 'rahul@email.com', 'Active'],
      ['Amit Kumar', 'B-103', '9876543212', 'amit@email.com', 'Active'],
      ['Neha Singh', 'C-301', '9876543213', 'neha@email.com', 'Active']
    ]
  },

  Vendors: {
    icon: Store,
    subtitle: 'Manage service providers and vendor information.',
    columns: ['Vendor Name', 'Category', 'Contact', 'Email', 'Status'],
    rows: [
      ['Aqua Services', 'Plumbing', '9876500011', 'aqua@email.com', 'Active'],
      ['Bright Electric', 'Electrical', '9876500012', 'bright@email.com', 'Active'],
      ['CleanCare', 'Housekeeping', '9876500013', 'clean@email.com', 'Active'],
      ['Green Gardens', 'Gardening', '9876500014', 'green@email.com', 'Inactive']
    ]
  },

  'Security Guards': {
    icon: ShieldCheck,
    subtitle: 'Manage security personnel, shifts and gate assignments.',
    columns: ['Guard Name', 'Phone', 'Shift', 'Gate', 'Status'],
    rows: [
      ['Rajesh Kumar', '9876511111', 'Morning', 'Gate 01', 'Active'],
      ['Suresh Singh', '9876511112', 'Evening', 'Gate 02', 'Active'],
      ['Vikram Das', '9876511113', 'Night', 'Gate 01', 'Active'],
      ['Manoj Sharma', '9876511114', 'Morning', 'Gate 02', 'On Leave']
    ]
  },

  'Maintenance Bills': {
    icon: FileText,
    subtitle: 'Monitor monthly maintenance bills and outstanding dues.',
    columns: ['Invoice ID', 'Flat Number', 'Month', 'Amount', 'Due Date', 'Status'],
    rows: [
      ['NC-101', 'A-204', 'November', '₹2,500', '15 Nov 2026', 'Paid'],
      ['NC-102', 'A-205', 'November', '₹2,500', '15 Nov 2026', 'Pending'],
      ['NC-103', 'B-103', 'November', '₹2,500', '15 Nov 2026', 'Paid'],
      ['NC-104', 'C-301', 'November', '₹2,500', '15 Nov 2026', 'Overdue']
    ]
  },

  Payments: {
    icon: Wallet,
    subtitle: 'Track resident transactions and payment records.',
    columns: ['Transaction ID', 'Resident', 'Amount', 'Payment Date', 'Method', 'Status'],
    rows: [
      ['TXN-1001', 'Preksha Sharma', '₹2,500', '10 Nov 2026', 'UPI', 'Success'],
      ['TXN-1002', 'Rahul Verma', '₹2,500', '11 Nov 2026', 'Card', 'Success'],
      ['TXN-1003', 'Amit Kumar', '₹2,500', '12 Nov 2026', 'UPI', 'Pending'],
      ['TXN-1004', 'Neha Singh', '₹2,500', '13 Nov 2026', 'Bank', 'Success']
    ]
  },

  Complaints: {
    icon: MessageSquare,
    subtitle: 'Review complaints and monitor their resolution.',
    columns: ['Complaint ID', 'Resident', 'Category', 'Description', 'Assigned To', 'Status'],
    rows: [
      ['CMP-1024', 'Preksha Sharma', 'Plumbing', 'Water leakage', 'Maintenance', 'Pending'],
      ['CMP-1023', 'Rahul Verma', 'Electrical', 'Lift maintenance', 'Electrician', 'In Progress'],
      ['CMP-1022', 'Amit Kumar', 'Security', 'Parking issue', 'Security Team', 'Resolved'],
      ['CMP-1021', 'Neha Singh', 'Cleanliness', 'Waste collection', 'Housekeeping', 'Pending']
    ]
  },

  'Visitor Logs': {
    icon: Car,
    subtitle: 'Monitor visitor entries and exits across society gates.',
    columns: ['Visitor Name', 'Flat Number', 'Purpose', 'Entry Time', 'Exit Time', 'Status'],
    rows: [
      ['Rohit Mehta', 'A-204', 'Personal Visit', '09:30 AM', '10:30 AM', 'Exited'],
      ['Ankit Sharma', 'B-103', 'Delivery', '10:15 AM', '--', 'Inside'],
      ['Priya Verma', 'A-205', 'Guest', '11:00 AM', '12:00 PM', 'Exited'],
      ['Mohit Kumar', 'C-301', 'Service', '12:15 PM', '--', 'Inside']
    ]
  },

  Facilities: {
    icon: Dumbbell,
    subtitle: 'Manage society amenities and facility availability.',
    columns: ['Facility Name', 'Capacity', 'Operating Hours', 'Availability', 'Status'],
    rows: [
      ['Swimming Pool', '30 People', '6 AM - 8 PM', 'Available', 'Active'],
      ['Gymnasium', '25 People', '5 AM - 10 PM', 'Available', 'Active'],
      ['Community Hall', '100 People', '9 AM - 10 PM', 'Booked', 'Active'],
      ['Sports Court', '20 People', '6 AM - 9 PM', 'Available', 'Active']
    ]
  },

  'Facility Bookings': {
    icon: CalendarDays,
    subtitle: 'View and manage resident facility reservations.',
    columns: ['Booking ID', 'Resident', 'Facility', 'Date', 'Time Slot', 'Status'],
    rows: [
      ['BK-101', 'Preksha Sharma', 'Community Hall', '15 Nov 2026', '4 PM - 6 PM', 'Approved'],
      ['BK-102', 'Rahul Verma', 'Swimming Pool', '16 Nov 2026', '10 AM - 11 AM', 'Pending'],
      ['BK-103', 'Amit Kumar', 'Sports Court', '17 Nov 2026', '5 PM - 6 PM', 'Approved'],
      ['BK-104', 'Neha Singh', 'Gymnasium', '18 Nov 2026', '7 AM - 8 AM', 'Cancelled']
    ]
  },

  'Society Events': {
    icon: PartyPopper,
    subtitle: 'Organise and manage upcoming community events.',
    columns: ['Event Name', 'Date', 'Time', 'Venue', 'Description', 'Status'],
    rows: [
      ['Diwali Celebration', '20 Nov 2026', '6 PM', 'Main Lawn', 'Community celebration', 'Upcoming'],
      ['Yoga Session', '22 Nov 2026', '7 AM', 'Garden', 'Morning wellness', 'Upcoming'],
      ['Sports Day', '25 Nov 2026', '9 AM', 'Sports Ground', 'Annual sports event', 'Upcoming'],
      ['Community Meeting', '28 Nov 2026', '5 PM', 'Hall', 'Monthly meeting', 'Upcoming']
    ]
  }
}

const getPageStats = (activePage, rows) => {
  const count = (columnIndex, values) =>
    rows.filter(row =>
      values.includes(String(row[columnIndex]).toLowerCase())
    ).length

  const stats = {
    Apartments: [
      ['Total Flats', rows.length, 'Registered apartment units'],
      ['Occupied', count(5, ['occupied']), 'Currently occupied flats'],
      ['Vacant', count(5, ['vacant']), 'Available apartment units']
    ],
    Residents: [
      ['Total Residents', rows.length, 'Registered residents'],
      ['Active', count(4, ['active']), 'Currently active residents'],
      ['Inactive', count(4, ['inactive']), 'Inactive resident accounts']
    ],
    Vendors: [
      ['Total Vendors', rows.length, 'Registered service providers'],
      ['Active', count(4, ['active']), 'Currently active vendors'],
      ['Inactive', count(4, ['inactive']), 'Inactive vendors']
    ],
    'Security Guards': [
      ['Total Guards', rows.length, 'Registered security staff'],
      ['Active', count(4, ['active']), 'Currently active guards'],
      ['On Leave', count(4, ['on leave']), 'Guards currently on leave']
    ],
    'Maintenance Bills': [
      ['Total Bills', rows.length, 'Generated maintenance bills'],
      ['Paid', count(5, ['paid']), 'Successfully paid bills'],
      ['Outstanding', count(5, ['pending', 'overdue']), 'Pending or overdue bills']
    ],
    Payments: [
      ['Total Transactions', rows.length, 'Recorded transactions'],
      ['Successful', count(5, ['success']), 'Completed payments'],
      ['Pending', count(5, ['pending']), 'Awaiting confirmation']
    ],
    Complaints: [
      ['Total Complaints', rows.length, 'Registered complaints'],
      ['Open', count(5, ['pending', 'in progress']), 'Requiring attention'],
      ['Resolved', count(5, ['resolved']), 'Successfully resolved']
    ],
    'Visitor Logs': [
      ['Total Visitors', rows.length, 'Recorded visitor entries'],
      ['Currently Inside', count(5, ['inside']), 'Visitors inside society'],
      ['Exited', count(5, ['exited']), 'Visitors who have left']
    ],
    Facilities: [
      ['Total Facilities', rows.length, 'Society amenities'],
      ['Available', count(3, ['available']), 'Facilities available'],
      ['Booked', count(3, ['booked']), 'Currently booked facilities']
    ],
    'Facility Bookings': [
      ['Total Bookings', rows.length, 'Resident reservations'],
      ['Approved', count(5, ['approved']), 'Approved reservations'],
      ['Pending', count(5, ['pending']), 'Awaiting approval']
    ],
    'Society Events': [
      ['Total Events', rows.length, 'Society event records'],
      ['Upcoming', count(5, ['upcoming']), 'Events scheduled ahead'],
      ['Completed', count(5, ['completed']), 'Events already completed']
    ]
  }

  return stats[activePage] || [
    ['Total Records', rows.length, 'Available records'],
    ['Matching Results', rows.length, 'Current records'],
    ['Last Updated', 'Today', 'Demo information']
  ]
}

function AdminPages({ activePage, records, setRecords }) {
  const page = pageData[activePage]

  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newRecord, setNewRecord] = useState({})
  const [editingIndex, setEditingIndex] = useState(null)
  const [selectedRecordIndex, setSelectedRecordIndex] = useState(null)

  if (!page) return null

  const rows = records[activePage] || page.rows

  const entityName = {
    Apartments: 'Apartment',
    Residents: 'Resident',
    Vendors: 'Vendor',
    'Security Guards': 'Security Guard',
    'Maintenance Bills': 'Maintenance Bill',
    Payments: 'Payment',
    Complaints: 'Complaint',
    'Visitor Logs': 'Visitor Entry',
    Facilities: 'Facility',
    'Facility Bookings': 'Facility Booking',
    'Society Events': 'Society Event'
  }[activePage] || 'Record'

  const getDefaultStatus = (pageName) => {
    const defaults = {
      Apartments: 'Vacant',
      Residents: 'Active',
      Vendors: 'Active',
      'Security Guards': 'Active',
      'Maintenance Bills': 'Pending',
      Payments: 'Pending',
      Complaints: 'Pending',
      'Visitor Logs': 'Inside',
      Facilities: 'Active',
      'Facility Bookings': 'Pending',
      'Society Events': 'Upcoming'
    }

    return defaults[pageName] || ''
  }

  const getStatusOptions = () => {
    const options = {
      Apartments: ['Occupied', 'Vacant'],
      Residents: ['Active', 'Inactive'],
      Vendors: ['Active', 'Inactive'],
      'Security Guards': ['Active', 'On Leave', 'Inactive'],
      'Maintenance Bills': ['Paid', 'Pending', 'Overdue'],
      Payments: ['Success', 'Pending'],
      Complaints: ['Pending', 'In Progress', 'Resolved'],
      'Visitor Logs': ['Inside', 'Exited'],
      Facilities: ['Active', 'Inactive'],
      'Facility Bookings': ['Approved', 'Pending', 'Cancelled'],
      'Society Events': ['Upcoming', 'Completed']
    }

    return options[activePage] || ['Active', 'Inactive']
  }

  const openAddForm = () => {
    setNewRecord({})
    setEditingIndex(null)
    setShowAddForm(true)
  }

  const openEditForm = (rowIndex) => {
    const selectedRow = rows[rowIndex]

    const recordData = Object.fromEntries(
      page.columns.map((column, index) => [
        column,
        selectedRow[index]
      ])
    )

    setNewRecord(recordData)
    setEditingIndex(rowIndex)
    setShowAddForm(true)
  }

  const closeForm = () => {
    setShowAddForm(false)
    setNewRecord({})
    setEditingIndex(null)
  }

  const handleAddRecord = (e) => {
    e.preventDefault()

    const newRow = page.columns.map((column) => {
      if (column === 'Status') {
        return newRecord[column] || getDefaultStatus(activePage)
      }

      if (column === 'Availability') {
        return newRecord[column] || 'Available'
      }

      return newRecord[column]?.trim() || '—'
    })

    const updatedRows = [...rows]

    if (editingIndex !== null) {
      updatedRows[editingIndex] = newRow
    } else {
      updatedRows.push(newRow)
    }

    setRecords(prev => ({
      ...prev,
      [activePage]: updatedRows
    }))

    closeForm()
    setSearch('')
  }

  const filteredRows = rows.filter(row =>
    row.some(value =>
      String(value).toLowerCase().includes(search.toLowerCase())
    )
  )

  const Icon = page.icon


const updateStatus = (rowIndex) => {
  const statusFlows = {
    Apartments: ['Occupied', 'Vacant'],
    Residents: ['Active', 'Inactive'],
    Vendors: ['Active', 'Inactive'],
    'Security Guards': ['Active', 'On Leave', 'Inactive'],
    'Maintenance Bills': ['Pending', 'Overdue', 'Paid'],
    Payments: ['Pending', 'Success'],
    Complaints: ['Pending', 'In Progress', 'Resolved'],
    'Visitor Logs': ['Inside', 'Exited'],
    Facilities: ['Active', 'Inactive'],
    'Facility Bookings': ['Pending', 'Approved', 'Cancelled'],
    'Society Events': ['Upcoming', 'Completed']
  }

  const updatedRows = rows.map((row, index) => {
    if (index !== rowIndex) return row

    const updatedRow = [...row]
    const statusIndex = updatedRow.length - 1
    const currentStatus = updatedRow[statusIndex]

    const flow = statusFlows[activePage] || ['Active', 'Inactive']
    const currentIndex = flow.indexOf(currentStatus)

    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + 1) % flow.length

    updatedRow[statusIndex] = flow[nextIndex]

    return updatedRow
  })

  setRecords(prev => ({
    ...prev,
    [activePage]: updatedRows
  }))
}


  const deleteRecord = (rowIndex) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${entityName.toLowerCase()}? This action cannot be undone.`
    )

    if (!confirmed) return

    const updatedRows = rows.filter((_, index) => index !== rowIndex)

    setRecords(prev => ({
      ...prev,
      [activePage]: updatedRows
    }))

    setSelectedRecordIndex(null)
  }

  const getStatusClass = (status) => {
    const value = String(status).toLowerCase()

    if ([
      'paid',
      'success',
      'active',
      'occupied',
      'resolved',
      'approved',
      'exited',
      'available',
      'completed'
    ].includes(value)) {
      return 'success'
    }

    if ([
      'pending',
      'inside',
      'upcoming',
      'booked',
      'on leave'
    ].includes(value)) {
      return 'warning'
    }

    if ([
      'overdue',
      'inactive',
      'cancelled',
      'vacant'
    ].includes(value)) {
      return 'danger'
    }

    if (value === 'in progress') {
      return 'progress'
    }

    return ''
  }

  const selectedRecord =
    selectedRecordIndex !== null
      ? rows[selectedRecordIndex]
      : null

  return (
    <div className="admin-section-page">

      <div className="admin-section-header">
        <div>
          <span className="admin-section-eyebrow">
            NIVAASCONNECT / ADMINISTRATION
          </span>

          <div className="admin-section-title">
            <div className="admin-section-title-icon">
              <Icon size={25} />
            </div>

            <div>
              <h1>{activePage}</h1>
              <p>{page.subtitle}</p>
            </div>
          </div>
        </div>

        <button
          className="admin-section-export"
          onClick={() => window.print()}
        >
          <Download size={17} />
          Export / Print
        </button>
      </div>

      <div className="admin-section-stats">
        {getPageStats(activePage, rows).map((stat, index) => (
          <div className="admin-section-stat" key={index}>
            <span>{stat[0]}</span>
            <strong>{stat[1]}</strong>
            <small>{stat[2]}</small>
          </div>
        ))}
      </div>

      <div className="admin-section-table-card">

        {/* VIEW RECORD DETAILS MODAL */}
        {selectedRecord && (
          <div
            className="admin-add-overlay"
            onClick={() => setSelectedRecordIndex(null)}
          >
            <div
              className="admin-add-modal admin-view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-add-header">
                <div>
                  <span>NIVAASCONNECT / ADMINISTRATION</span>
                  <h2>{entityName} Details</h2>
                  <p>Complete information for this record.</p>
                </div>

                <button
                  type="button"
                  className="admin-add-close"
                  onClick={() => setSelectedRecordIndex(null)}
                >
                  ×
                </button>
              </div>

              <div className="admin-view-details">
                {page.columns.map((column, index) => (
                  <div
                    className="admin-view-detail-item"
                    key={column}
                  >
                    <span>{column}</span>

                    {column === 'Status' ? (
                      <strong
                        className={`admin-section-status ${getStatusClass(selectedRecord[index])}`}
                      >
                        {selectedRecord[index]}
                      </strong>
                    ) : (
                      <strong>{selectedRecord[index]}</strong>
                    )}
                  </div>
                ))}
              </div>

              <div className="admin-add-actions">
                <button
                  type="button"
                  onClick={() => setSelectedRecordIndex(null)}
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const rowIndex = selectedRecordIndex
                    setSelectedRecordIndex(null)
                    openEditForm(rowIndex)
                  }}
                >
                  <Pencil size={17} />
                  Edit Record
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ADD / EDIT RECORD MODAL */}
        {showAddForm && (
          <div className="admin-add-overlay">
            <div className="admin-add-modal">

              <div className="admin-add-header">
                <div>
                  <span>NIVAASCONNECT / ADMINISTRATION</span>

                  <h2>
                    {editingIndex !== null
                      ? `Edit ${entityName}`
                      : `Add New ${entityName}`}
                  </h2>

                  <p>
                    {editingIndex !== null
                      ? 'Update the information below and save your changes.'
                      : 'Enter the details below to create a new record.'}
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-add-close"
                  onClick={closeForm}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddRecord} className="admin-add-form">

                <div className="admin-add-fields">
                  {page.columns
                    .filter(column => column !== 'Status')
                    .map(column => (
                      <label key={column}>
                        {column}

                        <input
                          type="text"
                          placeholder={`Enter ${column.toLowerCase()}`}
                          value={newRecord[column] || ''}
                          onChange={(e) =>
                            setNewRecord(prev => ({
                              ...prev,
                              [column]: e.target.value
                            }))
                          }
                          required
                        />
                      </label>
                    ))}
                </div>

                <label className="admin-add-status">
                  Status

                  <select
                    value={newRecord.Status || getDefaultStatus(activePage)}
                    onChange={(e) =>
                      setNewRecord(prev => ({
                        ...prev,
                        Status: e.target.value
                      }))
                    }
                  >
                    {getStatusOptions().map(status => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="admin-add-actions">
                  <button
                    type="button"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button type="submit">
                    {editingIndex !== null
                      ? <Pencil size={17} />
                      : <Plus size={17} />}

                    {editingIndex !== null
                      ? 'Update Record'
                      : 'Save Record'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        <div className="admin-section-table-heading">
          <div>
            <h2>{activePage} Records</h2>
            <p>View and manage your society information.</p>
          </div>

          <button
            className="admin-section-add"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Add New
          </button>

          <div className="admin-section-search">
            <Search size={17} />

            <input
              type="text"
              placeholder={`Search ${activePage.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="admin-section-table-wrap">
          <table className="admin-section-table">

            <thead>
              <tr>
                {page.columns.map(column => (
                  <th key={column}>{column}</th>
                ))}
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((row) => {
                const rowIndex = rows.indexOf(row)

                return (
                  <tr key={`${activePage}-${rowIndex}`}>
                   {row.map((value, index) => (
  <td key={index}>
    {index === row.length - 1 ? (
      <select
        className={`admin-status-select ${getStatusClass(value)}`}
        value={value}
        onChange={(e) => {
          const updatedRows = rows.map((item, i) => {
            if (i !== rowIndex) return item

            const updatedItem = [...item]
            updatedItem[updatedItem.length - 1] = e.target.value
            return updatedItem
          })

          setRecords(prev => ({
            ...prev,
            [activePage]: updatedRows
          }))
        }}
      >
        {getStatusOptions().map(status => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    ) : (
      value
    )}
  </td>
))}

                    <td>
   

                      <button
                        className="admin-section-action"
                        title="Edit record"
                        onClick={() => openEditForm(rowIndex)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="admin-section-action admin-section-delete"
                        title="Delete record"
                        onClick={() => deleteRecord(rowIndex)}
                      >
                        <Trash2 size={17} />
                      </button>

                      <button
                        className="admin-section-action"
                        title="View record"
                        onClick={() => setSelectedRecordIndex(rowIndex)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                )
              })}

              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={page.columns.length + 1}>
                    <div className="admin-section-empty">
                      No matching records found.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        <div className="admin-section-table-footer">
          Showing {filteredRows.length} of {rows.length} records
        </div>

      </div>

      <div className="admin-section-note">
        <CheckCircle2 size={18} />

        <span>
          These are sample frontend records. Live database integration can be connected later without changing your existing backend structure.
        </span>
      </div>

    </div>
  )
}

export default AdminPages
