// How each admin section maps onto its backend resource: which endpoint to
// read, which columns to show, which form fields to send, and which status
// changes and extra actions the API supports.
// Kept separate from AdminPages.jsx so that file only exports a component.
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
  Check,
  X,
  LogOut,
  KeyRound
} from 'lucide-react'
import { apiPost, apiPut } from '../../api/resources'
import {
  flatLabel,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatMonth,
  formatTime
} from '../../utils/format'

// Lists other sections need for names and drop-downs.
export const LOOKUPS = {
  apartments: { path: '/apartments', idKey: 'apartment_id' },
  residents: { path: '/residents', idKey: 'resident_id' },
  guards: { path: '/security-guards', idKey: 'guard_id' },
  vendors: { path: '/vendors', idKey: 'vendor_id' },
  facilities: { path: '/facilities', idKey: 'facility_id' },
  bills: { path: '/maintenance-bills', idKey: 'bill_id' }
}

const options = (values) => values.map(value => ({ value, label: value }))

const ACTIVE_FIELD = {
  name: 'is_active',
  label: 'Status',
  type: 'boolean',
  labels: ['Active', 'Inactive']
}

const residentName = (ctx, id) => {
  const resident = ctx.residents.byId[id]
  return resident ? `${resident.full_name} (${flatLabel(resident)})` : `Resident #${id}`
}

const apartmentName = (ctx, id) => {
  const apartment = ctx.apartments.byId[id]
  return apartment ? flatLabel(apartment) : `Apartment #${id}`
}

const residentOptions = ctx =>
  ctx.residents.list.map(r => ({ value: r.resident_id, label: `${r.full_name} (${flatLabel(r)})` }))

const apartmentOptions = ctx =>
  ctx.apartments.list.map(a => ({ value: a.apartment_id, label: flatLabel(a) }))

const activeStatus = {
  value: row => (row.is_active ? 'Active' : 'Inactive'),
  options: ['Active', 'Inactive'],
  // PUT replaces the whole record, so send every field back unchanged.
  update: (resource, row, value) =>
    apiPut(`${resource.path}/${row[resource.idKey]}`, {
      ...resource.rowPayload(row),
      is_active: value === 'Active'
    })
}

const countWhere = (rows, test) => rows.filter(test).length

const sum = (rows, key) => rows.reduce((total, row) => total + Number(row[key] || 0), 0)

// Visitor log rows carry an approval status and an exit time.
export const visitStatus = row => {
  if (row.approval_status === 'Denied') return 'Denied'
  if (row.approval_status === 'Pending') return 'Pending'
  return row.exit_time ? 'Exited' : 'Inside'
}

const createLoginAction = role => ({
  icon: KeyRound,
  title: 'Create login',
  login: role
})

export const pageData = {
  Apartments: {
    icon: Building2,
    entity: 'Apartment',
    subtitle: 'Manage apartment units and occupancy information.',
    path: '/apartments',
    idKey: 'apartment_id',
    lookups: ['residents'],
    columns: [
      { label: 'Building', value: row => row.building_name },
      { label: 'Flat Number', value: row => row.flat_number },
      { label: 'Floor', value: row => row.floor_number ?? '—' },
      {
        label: 'Residents',
        value: (row, ctx) =>
          ctx.residents.list
            .filter(r => r.apartment_id === row.apartment_id)
            .map(r => r.full_name)
            .join(', ') || '—'
      }
    ],
    status: {
      value: (row, ctx) =>
        ctx.residents.list.some(r => r.apartment_id === row.apartment_id)
          ? 'Occupied'
          : 'Vacant'
    },
    fields: [
      { name: 'building_name', label: 'Building', required: true, maxLength: 100 },
      { name: 'flat_number', label: 'Flat Number', required: true, maxLength: 20 },
      { name: 'floor_number', label: 'Floor', type: 'number', min: 0 }
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: (rows, ctx) => {
      const occupied = new Set(ctx.residents.list.map(r => r.apartment_id))
      const occupiedCount = countWhere(rows, row => occupied.has(row.apartment_id))
      return [
        ['Total Flats', rows.length, 'Registered apartment units'],
        ['Occupied', occupiedCount, 'Flats with at least one resident'],
        ['Vacant', rows.length - occupiedCount, 'Flats with no resident']
      ]
    }
  },

  Residents: {
    icon: Users,
    entity: 'Resident',
    subtitle: 'View and manage registered society residents.',
    path: '/residents',
    idKey: 'resident_id',
    lookups: ['apartments'],
    columns: [
      { label: 'Resident Name', value: row => row.full_name },
      { label: 'Flat', value: row => flatLabel(row) },
      { label: 'Phone', value: row => row.phone || '—' },
      { label: 'Email', value: row => row.email }
    ],
    fields: [
      { name: 'full_name', label: 'Full Name', required: true, maxLength: 100 },
      { name: 'email', label: 'Email', type: 'email', required: true, maxLength: 150 },
      { name: 'phone', label: 'Phone', type: 'tel', maxLength: 15 },
      {
        name: 'apartment_id',
        label: 'Apartment',
        type: 'select',
        numeric: true,
        required: true,
        options: apartmentOptions
      }
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    actions: [createLoginAction('Resident')],
    stats: rows => [
      ['Total Residents', rows.length, 'Registered residents'],
      [
        'Occupied Flats',
        new Set(rows.map(r => r.apartment_id)).size,
        'Flats with a resident'
      ],
      ['Buildings', new Set(rows.map(r => r.building_name)).size, 'With residents']
    ]
  },

  Vendors: {
    icon: Store,
    entity: 'Vendor',
    subtitle: 'Manage service providers and vendor information.',
    path: '/vendors',
    idKey: 'vendor_id',
    columns: [
      { label: 'Vendor Name', value: row => row.vendor_name },
      { label: 'Category', value: row => row.service_category },
      { label: 'Phone', value: row => row.phone || '—' },
      { label: 'Email', value: row => row.email || '—' }
    ],
    status: activeStatus,
    fields: [
      { name: 'vendor_name', label: 'Vendor Name', required: true, maxLength: 120 },
      { name: 'service_category', label: 'Service Category', required: true, maxLength: 80 },
      { name: 'phone', label: 'Phone', type: 'tel', maxLength: 15 },
      { name: 'email', label: 'Email', type: 'email', maxLength: 150 },
      ACTIVE_FIELD
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: rows => [
      ['Total Vendors', rows.length, 'Registered service providers'],
      ['Active', countWhere(rows, r => r.is_active), 'Currently active vendors'],
      ['Inactive', countWhere(rows, r => !r.is_active), 'Inactive vendors']
    ]
  },

  'Security Guards': {
    icon: ShieldCheck,
    entity: 'Security Guard',
    subtitle: 'Manage security personnel, shifts and their logins.',
    path: '/security-guards',
    idKey: 'guard_id',
    columns: [
      { label: 'Guard Name', value: row => row.full_name },
      { label: 'Phone', value: row => row.phone },
      { label: 'Shift', value: row => row.shift_name },
      { label: 'Joined', value: row => formatDate(row.created_at) }
    ],
    status: activeStatus,
    fields: [
      { name: 'full_name', label: 'Full Name', required: true, maxLength: 100 },
      { name: 'phone', label: 'Phone', type: 'tel', required: true, maxLength: 15 },
      {
        name: 'shift_name',
        label: 'Shift',
        type: 'select',
        required: true,
        options: () => options(['Morning', 'Evening', 'Night', 'Rotational'])
      },
      ACTIVE_FIELD
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    actions: [createLoginAction('Security')],
    stats: rows => [
      ['Total Guards', rows.length, 'Registered security staff'],
      ['Active', countWhere(rows, r => r.is_active), 'Can be given a login'],
      ['Inactive', countWhere(rows, r => !r.is_active), 'Not on duty']
    ]
  },

  'Maintenance Bills': {
    icon: FileText,
    entity: 'Maintenance Bill',
    subtitle: 'Monitor monthly maintenance bills and outstanding dues.',
    path: '/maintenance-bills',
    idKey: 'bill_id',
    lookups: ['apartments'],
    columns: [
      { label: 'Bill', value: row => `#${row.bill_id}` },
      { label: 'Flat', value: (row, ctx) => apartmentName(ctx, row.apartment_id) },
      { label: 'Month', value: row => formatMonth(row.billing_month) },
      { label: 'Amount', value: row => formatCurrency(row.amount) },
      { label: 'Outstanding', value: row => formatCurrency(row.outstanding_amount) },
      { label: 'Due Date', value: row => formatDate(row.due_date) }
    ],
    // Set by the database from the payments recorded against the bill.
    status: { value: row => row.bill_status },
    fields: [
      {
        name: 'apartment_id',
        label: 'Apartment',
        type: 'select',
        numeric: true,
        required: true,
        options: apartmentOptions
      },
      { name: 'billing_month', label: 'Billing Month', type: 'month', required: true },
      { name: 'amount', label: 'Amount (₹)', type: 'number', min: 0.01, step: 0.01, required: true },
      { name: 'due_date', label: 'Due Date', type: 'date', required: true }
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: rows => [
      ['Total Bills', rows.length, formatCurrency(sum(rows, 'amount')) + ' billed'],
      ['Paid', countWhere(rows, r => r.bill_status === 'Paid'), 'Fully paid bills'],
      [
        'Outstanding',
        formatCurrency(sum(rows, 'outstanding_amount')),
        `${countWhere(rows, r => r.bill_status === 'Overdue')} overdue bills`
      ]
    ]
  },

  Payments: {
    icon: Wallet,
    entity: 'Payment',
    subtitle: 'Record and track maintenance payments.',
    path: '/payments',
    idKey: 'payment_id',
    lookups: ['bills', 'apartments'],
    columns: [
      { label: 'Payment', value: row => `#${row.payment_id}` },
      {
        label: 'Flat / Bill',
        value: (row, ctx) => {
          const bill = ctx.bills.byId[row.bill_id]
          return bill
            ? `${apartmentName(ctx, bill.apartment_id)} · ${formatMonth(bill.billing_month)}`
            : `Bill #${row.bill_id}`
        }
      },
      { label: 'Amount', value: row => formatCurrency(row.amount) },
      { label: 'Date', value: row => formatDate(row.payment_date) },
      { label: 'Method', value: row => row.payment_method },
      { label: 'Reference', value: row => row.transaction_reference || '—' }
    ],
    status: { value: row => row.payment_status },
    fields: [
      {
        name: 'bill_id',
        label: 'Bill',
        type: 'select',
        numeric: true,
        required: true,
        options: ctx =>
          ctx.bills.list
            .filter(b => Number(b.outstanding_amount) > 0)
            .map(b => ({
              value: b.bill_id,
              label: `${apartmentName(ctx, b.apartment_id)} · ${formatMonth(b.billing_month)} · ${formatCurrency(b.outstanding_amount)} due`
            }))
      },
      { name: 'amount', label: 'Amount (₹)', type: 'number', min: 0.01, step: 0.01, required: true },
      {
        name: 'payment_method',
        label: 'Method',
        type: 'select',
        required: true,
        options: () => options(['Cash', 'UPI', 'Card', 'Bank Transfer'])
      },
      { name: 'transaction_reference', label: 'Transaction Reference', maxLength: 100 },
      {
        name: 'payment_status',
        label: 'Status',
        type: 'select',
        required: true,
        defaultValue: 'Completed',
        options: () => options(['Completed', 'Pending', 'Failed'])
      }
    ],
    // The API records payments but does not edit or delete them.
    canCreate: true,
    stats: rows => [
      ['Total Transactions', rows.length, 'Recorded payments'],
      [
        'Collected',
        formatCurrency(sum(rows.filter(r => r.payment_status === 'Completed'), 'amount')),
        'Completed payments'
      ],
      ['Pending', countWhere(rows, r => r.payment_status === 'Pending'), 'Awaiting confirmation']
    ]
  },

  Complaints: {
    icon: MessageSquare,
    entity: 'Complaint',
    subtitle: 'Review complaints and monitor their resolution.',
    path: '/complaints',
    idKey: 'complaint_id',
    lookups: ['residents', 'vendors'],
    columns: [
      { label: 'Complaint', value: row => `#${row.complaint_id} · ${row.title}` },
      { label: 'Resident', value: (row, ctx) => residentName(ctx, row.resident_id) },
      { label: 'Category', value: row => row.category },
      { label: 'Priority', value: row => row.priority },
      {
        label: 'Assigned To',
        value: (row, ctx) => ctx.vendors.byId[row.vendor_id]?.vendor_name || '—'
      },
      { label: 'Raised', value: row => formatDate(row.created_at) }
    ],
    details: [
      { label: 'Description', value: row => row.description },
      { label: 'Resolved', value: row => formatDateTime(row.resolved_at) }
    ],
    status: {
      value: row => row.complaint_status,
      options: ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'],
      update: (resource, row, value) =>
        apiPut(`/complaints/${row.complaint_id}`, {
          ...resource.rowPayload(row),
          complaint_status: value
        })
    },
    fields: [
      {
        name: 'resident_id',
        label: 'Resident',
        type: 'select',
        numeric: true,
        required: true,
        options: residentOptions
      },
      { name: 'title', label: 'Title', required: true, maxLength: 150 },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        required: true,
        options: () =>
          options(['Plumbing', 'Electrical', 'Cleaning', 'Lift', 'Parking', 'Security', 'Common Area', 'Other'])
      },
      {
        name: 'priority',
        label: 'Priority',
        type: 'select',
        required: true,
        defaultValue: 'Medium',
        options: () => options(['Low', 'Medium', 'High', 'Urgent'])
      },
      {
        name: 'vendor_id',
        label: 'Assign Vendor',
        type: 'select',
        numeric: true,
        options: ctx =>
          ctx.vendors.list
            .filter(v => v.is_active)
            .map(v => ({ value: v.vendor_id, label: `${v.vendor_name} (${v.service_category})` }))
      },
      {
        name: 'complaint_status',
        label: 'Status',
        type: 'select',
        only: 'edit',
        required: true,
        options: () => options(['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'])
      },
      { name: 'description', label: 'Description', type: 'textarea', required: true, wide: true }
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: rows => [
      ['Total Complaints', rows.length, 'Registered complaints'],
      [
        'Open',
        countWhere(rows, r => ['Open', 'Assigned', 'In Progress'].includes(r.complaint_status)),
        'Requiring attention'
      ],
      [
        'Resolved',
        countWhere(rows, r => ['Resolved', 'Closed'].includes(r.complaint_status)),
        'Resolved or closed'
      ]
    ]
  },

  'Visitor Logs': {
    icon: Car,
    entity: 'Visitor Entry',
    subtitle: 'Monitor visitor entries and exits across society gates.',
    path: '/visitors',
    idKey: 'visitor_id',
    lookups: ['residents', 'guards'],
    columns: [
      { label: 'Visitor', value: row => row.visitor_name },
      { label: 'Phone', value: row => row.visitor_phone || '—' },
      { label: 'Visiting', value: (row, ctx) => residentName(ctx, row.resident_id) },
      { label: 'Purpose', value: row => row.purpose },
      {
        label: 'Logged By',
        value: (row, ctx) => ctx.guards.byId[row.guard_id]?.full_name || `Guard #${row.guard_id}`
      },
      { label: 'Entry', value: row => formatDateTime(row.entry_time) },
      { label: 'Exit', value: row => (row.exit_time ? formatTime(row.exit_time) : '—') }
    ],
    status: { value: visitStatus },
    fields: [
      {
        name: 'resident_id',
        label: 'Visiting Resident',
        type: 'select',
        numeric: true,
        required: true,
        options: residentOptions
      },
      {
        name: 'guard_id',
        label: 'Logged By Guard',
        type: 'select',
        numeric: true,
        required: true,
        options: ctx =>
          ctx.guards.list
            .filter(g => g.is_active)
            .map(g => ({ value: g.guard_id, label: `${g.full_name} (${g.shift_name})` }))
      },
      { name: 'visitor_name', label: 'Visitor Name', required: true, maxLength: 100 },
      { name: 'visitor_phone', label: 'Visitor Phone', type: 'tel', maxLength: 15 },
      { name: 'purpose', label: 'Purpose', required: true, maxLength: 200 }
    ],
    canCreate: true,
    actions: [
      {
        icon: Check,
        title: 'Approve entry',
        show: row => visitStatus(row) === 'Pending',
        run: row => apiPut(`/visitors/${row.visitor_id}/approval`, { approval_status: 'Approved' })
      },
      {
        icon: X,
        title: 'Deny entry',
        show: row => visitStatus(row) === 'Pending',
        run: row => apiPut(`/visitors/${row.visitor_id}/approval`, { approval_status: 'Denied' })
      },
      {
        icon: LogOut,
        title: 'Mark exit',
        show: row => visitStatus(row) === 'Inside',
        run: row => apiPost(`/visitors/${row.visitor_id}/checkout`)
      }
    ],
    stats: rows => [
      ['Total Visitors', rows.length, 'Recorded visitor entries'],
      ['Currently Inside', countWhere(rows, r => visitStatus(r) === 'Inside'), 'Approved, not exited'],
      ['Pending', countWhere(rows, r => visitStatus(r) === 'Pending'), 'Awaiting approval']
    ]
  },

  Facilities: {
    icon: Dumbbell,
    entity: 'Facility',
    subtitle: 'Manage society amenities and facility availability.',
    path: '/facilities',
    idKey: 'facility_id',
    columns: [
      { label: 'Facility Name', value: row => row.facility_name },
      { label: 'Location', value: row => row.location_description || '—' },
      { label: 'Capacity', value: row => (row.capacity ? `${row.capacity} people` : '—') },
      {
        label: 'Booking Fee',
        value: row => (Number(row.booking_fee) > 0 ? formatCurrency(row.booking_fee) : 'Free')
      }
    ],
    status: activeStatus,
    fields: [
      { name: 'facility_name', label: 'Facility Name', required: true, maxLength: 100 },
      { name: 'location_description', label: 'Location', maxLength: 150 },
      { name: 'capacity', label: 'Capacity', type: 'number', min: 1 },
      { name: 'booking_fee', label: 'Booking Fee (₹)', type: 'number', min: 0, step: 0.01, defaultValue: '0' },
      ACTIVE_FIELD
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: rows => [
      ['Total Facilities', rows.length, 'Society amenities'],
      ['Active', countWhere(rows, r => r.is_active), 'Open for booking'],
      ['Inactive', countWhere(rows, r => !r.is_active), 'Closed for booking']
    ]
  },

  'Facility Bookings': {
    icon: CalendarDays,
    entity: 'Facility Booking',
    subtitle: 'View and manage resident facility reservations.',
    path: '/facility-bookings',
    idKey: 'booking_id',
    lookups: ['facilities', 'residents'],
    columns: [
      { label: 'Booking', value: row => `#${row.booking_id}` },
      { label: 'Resident', value: (row, ctx) => residentName(ctx, row.resident_id) },
      {
        label: 'Facility',
        value: (row, ctx) => ctx.facilities.byId[row.facility_id]?.facility_name || `Facility #${row.facility_id}`
      },
      { label: 'Date', value: row => formatDate(row.start_time) },
      { label: 'Time Slot', value: row => `${formatTime(row.start_time)} – ${formatTime(row.end_time)}` }
    ],
    status: {
      value: row => row.booking_status,
      options: ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'],
      update: (resource, row, value) =>
        apiPut(`/facility-bookings/${row.booking_id}/status`, { booking_status: value })
    },
    fields: [
      {
        name: 'facility_id',
        label: 'Facility',
        type: 'select',
        numeric: true,
        required: true,
        options: ctx =>
          ctx.facilities.list
            .filter(f => f.is_active)
            .map(f => ({ value: f.facility_id, label: f.facility_name }))
      },
      {
        name: 'resident_id',
        label: 'Resident',
        type: 'select',
        numeric: true,
        required: true,
        options: residentOptions
      },
      { name: 'start_time', label: 'Starts', type: 'datetime-local', required: true },
      { name: 'end_time', label: 'Ends', type: 'datetime-local', required: true }
    ],
    canCreate: true,
    stats: rows => [
      ['Total Bookings', rows.length, 'Resident reservations'],
      ['Approved', countWhere(rows, r => r.booking_status === 'Approved'), 'Approved reservations'],
      ['Pending', countWhere(rows, r => r.booking_status === 'Pending'), 'Awaiting approval']
    ]
  },

  'Society Events': {
    icon: PartyPopper,
    entity: 'Society Event',
    subtitle: 'Organise and manage upcoming community events.',
    path: '/society-events',
    idKey: 'event_id',
    columns: [
      { label: 'Event Name', value: row => row.event_title },
      { label: 'Starts', value: row => formatDateTime(row.start_time) },
      { label: 'Ends', value: row => formatDateTime(row.end_time) },
      { label: 'Venue', value: row => row.venue }
    ],
    details: [{ label: 'Description', value: row => row.description || '—' }],
    status: {
      value: row => row.event_status,
      options: ['Planned', 'Ongoing', 'Completed', 'Cancelled'],
      update: (resource, row, value) =>
        apiPut(`/society-events/${row.event_id}`, {
          ...resource.rowPayload(row),
          event_status: value
        })
    },
    fields: [
      { name: 'event_title', label: 'Event Name', required: true, maxLength: 150 },
      { name: 'venue', label: 'Venue', required: true, maxLength: 150 },
      { name: 'start_time', label: 'Starts', type: 'datetime-local', required: true },
      { name: 'end_time', label: 'Ends', type: 'datetime-local', required: true },
      {
        name: 'event_status',
        label: 'Status',
        type: 'select',
        only: 'edit',
        required: true,
        options: () => options(['Planned', 'Ongoing', 'Completed', 'Cancelled'])
      },
      { name: 'description', label: 'Description', type: 'textarea', wide: true }
    ],
    canCreate: true,
    canEdit: true,
    canDelete: true,
    stats: rows => [
      ['Total Events', rows.length, 'Society event records'],
      [
        'Upcoming',
        countWhere(
          rows,
          r => ['Planned', 'Ongoing'].includes(r.event_status) && new Date(r.end_time) >= new Date()
        ),
        'Planned or ongoing'
      ],
      ['Completed', countWhere(rows, r => r.event_status === 'Completed'), 'Already held']
    ]
  }
}

// ---- Form <-> API conversion -------------------------------------------

const pad = n => String(n).padStart(2, '0')

// ISO time from the API -> value for <input type="datetime-local"> (local time).
const toLocalInput = value => {
  if (!value) return ''
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const fieldsFor = (resource, mode) =>
  resource.fields.filter(field => !field.only || field.only === mode)

export function formValues(resource, row, mode) {
  return Object.fromEntries(
    fieldsFor(resource, mode).map(field => {
      const value = row ? row[field.name] : field.defaultValue
      if (value === null || value === undefined) {
        return [field.name, field.type === 'boolean' ? 'true' : '']
      }
      switch (field.type) {
        case 'boolean':
          return [field.name, String(Boolean(value))]
        case 'month':
          return [field.name, String(value).slice(0, 7)]
        case 'datetime-local':
          return [field.name, toLocalInput(value)]
        default:
          return [field.name, String(value)]
      }
    })
  )
}

export function payloadFrom(resource, values, mode) {
  return Object.fromEntries(
    fieldsFor(resource, mode).map(field => {
      const raw = values[field.name]
      const text = typeof raw === 'string' ? raw.trim() : raw

      if (field.type === 'boolean') return [field.name, raw === 'true']
      if (text === '' || text === undefined) return [field.name, null]
      if (field.type === 'number' || field.numeric) return [field.name, Number(text)]
      if (field.type === 'month') return [field.name, `${text}-01`]
      if (field.type === 'datetime-local') return [field.name, new Date(text).toISOString()]
      return [field.name, text]
    })
  )
}

// Give every resource a helper that rebuilds the full PUT body from a row,
// used when only the status changes.
for (const resource of Object.values(pageData)) {
  resource.rowPayload = row => payloadFrom(resource, formValues(resource, row, 'edit'), 'edit')
}
