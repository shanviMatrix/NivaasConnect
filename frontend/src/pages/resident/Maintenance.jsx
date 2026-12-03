
import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  Download,
  CreditCard,
  CalendarDays,
  Receipt,
  CircleCheck,
  Clock3,
  ShieldCheck,
  Wallet,
  Building2,
  FileText,
  Info
} from 'lucide-react'
import './Maintenance.css'

function Maintenance({ onBack }) {
  const [message, setMessage] = useState('')

  const handlePayment = () => {
    setMessage('Payment gateway will be connected with the backend.')
  }

  const paymentHistory = [
    {
      invoice: 'NC-MNT-2026-010',
      month: 'October 2026',
      date: '05 Oct 2026',
      amount: '₹2,500',
      status: 'Paid'
    },
    {
      invoice: 'NC-MNT-2026-009',
      month: 'September 2026',
      date: '07 Sep 2026',
      amount: '₹2,500',
      status: 'Paid'
    },
    {
      invoice: 'NC-MNT-2026-008',
      month: 'August 2026',
      date: '06 Aug 2026',
      amount: '₹2,400',
      status: 'Paid'
    }
  ]

  const monthlyPayments = [
    { month: 'Jun', amount: 75 },
    { month: 'Jul', amount: 85 },
    { month: 'Aug', amount: 72 },
    { month: 'Sep', amount: 90 },
    { month: 'Oct', amount: 90 },
    { month: 'Nov', amount: 15 }
  ]

  return (
    <div className="maintenance-page">
      <header className="maintenance-header">
        <div>
          <div className="maintenance-breadcrumb">
            <span>NivaasConnect</span>
            <span>/</span>
            <span>Resident</span>
            <span>/</span>
            <strong>Payments</strong>
          </div>

          <h1>Payments & Maintenance</h1>
          <p className="maintenance-subtitle">
            Keep track of your society bills, payments and monthly statements.
          </p>
        </div>

        <button className="maintenance-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </header>

      <section className="maintenance-welcome">
        <div className="maintenance-welcome-content">
          <span className="maintenance-eyebrow">
            <Wallet size={15} /> MY FINANCES
          </span>
          <h2>Your society payments, all in one place.</h2>
          <p>
            View your current maintenance bill and stay updated with your
            payment history.
          </p>
        </div>

        <div className="maintenance-welcome-icon">
          <Building2 size={76} strokeWidth={1.2} />
        </div>
      </section>

      <section className="maintenance-summary">
        <article className="maintenance-summary-card outstanding-card">
          <div className="maintenance-card-top">
            <span>Outstanding Amount</span>
            <div className="maintenance-icon-box amber-icon">
              <Wallet size={20} />
            </div>
          </div>
          <h2>₹2,500</h2>
          <small>
            <Clock3 size={13} /> November 2026 bill
          </small>
        </article>

        <article className="maintenance-summary-card">
          <div className="maintenance-card-top">
            <span>Last Payment</span>
            <div className="maintenance-icon-box green-icon">
              <CircleCheck size={20} />
            </div>
          </div>
          <h2>₹2,500</h2>
          <small>
            <CalendarDays size={13} /> Paid on 05 October 2026
          </small>
        </article>

        <article className="maintenance-summary-card">
          <div className="maintenance-card-top">
            <span>Payment Status</span>
            <div className="maintenance-icon-box brown-icon">
              <Receipt size={20} />
            </div>
          </div>
          <h2 className="maintenance-pending">Pending</h2>
          <small>
            <Info size={13} /> Current month's payment
          </small>
        </article>
      </section>

      <div className="maintenance-content-grid">
        <section className="maintenance-current-bill">
          <div className="maintenance-section-heading">
            <div>
              <span className="maintenance-section-label">CURRENT INVOICE</span>
              <h2>November 2026 Bill</h2>
              <p>Your monthly society maintenance statement</p>
            </div>
            <span className="maintenance-status">
              <Clock3 size={13} /> Pending
            </span>
          </div>

          <div className="maintenance-invoice-meta">
            <div>
              <small>Invoice Number</small>
              <strong>NC-MNT-2026-011</strong>
            </div>
            <div>
              <small>Flat Number</small>
              <strong>A-204</strong>
            </div>
            <div>
              <small>Due Date</small>
              <strong>10 Nov 2026</strong>
            </div>
          </div>

          <div className="maintenance-charge-heading">
            <h3>Bill Breakdown</h3>
            <span>Amount</span>
          </div>

          <div className="maintenance-charge-row">
            <span>Monthly Maintenance</span>
            <strong>₹2,000</strong>
          </div>
          <div className="maintenance-charge-row">
            <span>Common Area & Security</span>
            <strong>₹300</strong>
          </div>
          <div className="maintenance-charge-row">
            <span>Water & Utility Charges</span>
            <strong>₹200</strong>
          </div>

          <div className="maintenance-total">
            <span>Total Amount Due</span>
            <strong>₹2,500</strong>
          </div>

          <div className="maintenance-payment-action">
            <div>
              <small>Total Payable</small>
              <h2>₹2,500</h2>
            </div>
            <button onClick={handlePayment}>
              <CreditCard size={17} />
              Proceed to Payment
              <ArrowRight size={16} />
            </button>
          </div>

          {message && (
            <div className="maintenance-message">
              <Info size={16} />
              {message}
            </div>
          )}

          <div className="maintenance-secure-note">
            <ShieldCheck size={16} />
            Secure payment processing will be available after gateway integration.
          </div>
        </section>

        <aside className="maintenance-side-column">
          <section className="maintenance-due-card">
            <div className="maintenance-due-icon">
              <CalendarDays size={22} />
            </div>
            <span>PAYMENT DEADLINE</span>
            <h2>10 November</h2>
            <p>Kindly clear your November maintenance bill before the due date.</p>
            <div className="maintenance-due-line">
              <span>November 2026</span>
              <strong>₹2,500</strong>
            </div>
          </section>

          <section className="maintenance-chart-card">
            <div className="maintenance-section-heading">
              <div>
                <span className="maintenance-section-label">OVERVIEW</span>
                <h2>Payment Activity</h2>
              </div>
              <span className="maintenance-chart-period">6 months</span>
            </div>

            <div className="maintenance-chart">
              {monthlyPayments.map((item) => (
                <div className="maintenance-chart-column" key={item.month}>
                  <div className="maintenance-bar-track">
                    <div
                      className={`maintenance-bar ${item.month === 'Nov' ? 'current-month-bar' : ''}`}
                      style={{ height: `${item.amount}%` }}
                    />
                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>

            <div className="maintenance-chart-legend">
              <span />
              <small>Payment activity (illustrative)</small>
            </div>
          </section>
        </aside>
      </div>

      <section className="maintenance-history">
        <div className="maintenance-section-heading">
          <div>
            <span className="maintenance-section-label">TRANSACTION RECORDS</span>
            <h2>Payment History</h2>
            <p>Your previous maintenance payment records</p>
          </div>

          <button className="maintenance-download" onClick={() => window.print()}>
            <Download size={16} />
            Print Statement
          </button>
        </div>

        <div className="maintenance-table-wrapper">
          <table className="maintenance-table">
            <thead>
              <tr>
                <th>Invoice Details</th>
                <th>Billing Month</th>
                <th>Payment Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paymentHistory.map((payment) => (
                <tr key={payment.invoice}>
                  <td>
                    <div className="maintenance-invoice-cell">
                      <div className="maintenance-invoice-icon">
                        <FileText size={17} />
                      </div>
                      <strong>{payment.invoice}</strong>
                    </div>
                  </td>
                  <td>{payment.month}</td>
                  <td>{payment.date}</td>
                  <td className="maintenance-amount">{payment.amount}</td>
                  <td>
                    <span className="paid-status">
                      <CircleCheck size={13} /> {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="maintenance-footer">
        <span>© 2026 NivaasConnect</span>
        <span>Community • Care • Together.</span>
      </footer>
    </div>
  )
}

export default Maintenance
