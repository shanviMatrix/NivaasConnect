// Table definitions and sample rows for each admin section.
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
  PartyPopper
} from 'lucide-react'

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
