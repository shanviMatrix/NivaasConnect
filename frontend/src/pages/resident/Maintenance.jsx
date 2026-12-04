import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Download,
  CreditCard,
  CalendarDays,
  Receipt,
  CircleCheck,
  CircleAlert,
  Clock3,
  ShieldCheck,
  Wallet,
  Building2,
  FileText,
  Info
} from 'lucide-react'
import { apiGet, fetchAll } from '../../api/resources'
import { useApiData } from '../../api/useApiData'
import {
  flatLabel,
  formatCurrency,
  formatDate,
  formatMonth,
  formatShortMonth,
  indexBy,
  lastMonths
} from '../../utils/format'
import './Maintenance.css'

async function loadPayments() {
  const [overview, bills, payments] = await Promise.all([
    apiGet('/dashboards/resident'),
    fetchAll('/maintenance-bills'),
    fetchAll('/payments')
  ])
  return { overview, bills, payments }
}

const PAYMENT_STATUS_CLASS = {
  Completed: 'paid-status',
  Pending: 'paid-status pending-status',
  Failed: 'paid-status failed-status',
  Refunded: 'paid-status failed-status'
}

function Maintenance({ onBack }) {
  const [message, setMessage] = useState('')
  const { data, error, loading } = useApiData(loadPayments)

  const resident = data?.overview?.resident
  const financials = data?.overview?.financials
  // Bills arrive newest month first.
  const bills = data?.bills || []
  const payments = data?.payments || []
  const billsById = indexBy(bills, 'bill_id')

  const currentBill =
    bills.find(bill => Number(bill.outstanding_amount) > 0) || bills[0] || null
  const isSettled = currentBill && Number(currentBill.outstanding_amount) <= 0
  const lastPayment = payments.find(p => p.payment_status === 'Completed')

  const handlePayment = () => {
    setMessage(
      'Online payment is not available yet. Please pay at the society office; ' +
        'your payment will appear here once the admin records it.'
    )
  }

  // Share of each month's bill that has been paid.
  const billByMonth = Object.fromEntries(
    bills.map(bill => [String(bill.billing_month).slice(0, 7), bill])
  )
  const monthlyPayments = lastMonths(6).map(key => {
    const bill = billByMonth[key]
    const share = bill ? (Number(bill.paid_amount) / Number(bill.amount)) * 100 : 0
    return { key, month: formatShortMonth(`${key}-01`), share: Math.min(share, 100), bill }
  })

  const money = value => (loading ? '…' : formatCurrency(value))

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

      {error && (
        <div className="maintenance-message maintenance-error" role="alert">
          <CircleAlert size={16} />
          {error}
        </div>
      )}

      <section className="maintenance-summary">
        <article className="maintenance-summary-card outstanding-card">
          <div className="maintenance-card-top">
            <span>Outstanding Amount</span>
            <div className="maintenance-icon-box amber-icon">
              <Wallet size={20} />
            </div>
          </div>
          <h2>{money(financials?.total_outstanding)}</h2>
          <small>
            <Clock3 size={13} />
            {Number(financials?.overdue_bills ?? 0) > 0
              ? `${financials.overdue_bills} overdue bill(s)`
              : 'Across all your bills'}
          </small>
        </article>

        <article className="maintenance-summary-card">
          <div className="maintenance-card-top">
            <span>Last Payment</span>
            <div className="maintenance-icon-box green-icon">
              <CircleCheck size={20} />
            </div>
          </div>
          <h2>{lastPayment ? formatCurrency(lastPayment.amount) : loading ? '…' : '—'}</h2>
          <small>
            <CalendarDays size={13} />
            {lastPayment ? `Paid on ${formatDate(lastPayment.payment_date)}` : 'No payments yet'}
          </small>
        </article>

        <article className="maintenance-summary-card">
          <div className="maintenance-card-top">
            <span>Payment Status</span>
            <div className="maintenance-icon-box brown-icon">
              <Receipt size={20} />
            </div>
          </div>
          <h2 className={isSettled ? '' : 'maintenance-pending'}>
            {loading ? '…' : currentBill ? currentBill.bill_status : 'No bills'}
          </h2>
          <small>
            <Info size={13} />
            {currentBill ? `${formatMonth(currentBill.billing_month)} bill` : 'Nothing billed yet'}
          </small>
        </article>
      </section>

      <div className="maintenance-content-grid">
        <section className="maintenance-current-bill">
          {currentBill ? (
            <>
              <div className="maintenance-section-heading">
                <div>
                  <span className="maintenance-section-label">
                    {isSettled ? 'LATEST INVOICE' : 'CURRENT INVOICE'}
                  </span>
                  <h2>{formatMonth(currentBill.billing_month)} Bill</h2>
                  <p>Your monthly society maintenance statement</p>
                </div>
                <span className="maintenance-status">
                  {isSettled ? <CircleCheck size={13} /> : <Clock3 size={13} />}
                  {currentBill.bill_status}
                </span>
              </div>

              <div className="maintenance-invoice-meta">
                <div>
                  <small>Bill Number</small>
                  <strong>#{currentBill.bill_id}</strong>
                </div>
                <div>
                  <small>Flat Number</small>
                  <strong>{resident ? flatLabel(resident) : '—'}</strong>
                </div>
                <div>
                  <small>Due Date</small>
                  <strong>{formatDate(currentBill.due_date)}</strong>
                </div>
              </div>

              <div className="maintenance-charge-heading">
                <h3>Bill Summary</h3>
                <span>Amount</span>
              </div>

              <div className="maintenance-charge-row">
                <span>Monthly Maintenance</span>
                <strong>{formatCurrency(currentBill.amount)}</strong>
              </div>
              <div className="maintenance-charge-row">
                <span>Paid so far</span>
                <strong>− {formatCurrency(currentBill.paid_amount)}</strong>
              </div>

              <div className="maintenance-total">
                <span>Amount Due</span>
                <strong>{formatCurrency(currentBill.outstanding_amount)}</strong>
              </div>

              {!isSettled && (
                <div className="maintenance-payment-action">
                  <div>
                    <small>Total Payable</small>
                    <h2>{formatCurrency(currentBill.outstanding_amount)}</h2>
                  </div>
                  <button onClick={handlePayment}>
                    <CreditCard size={17} />
                    Proceed to Payment
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}

              {message && (
                <div className="maintenance-message">
                  <Info size={16} />
                  {message}
                </div>
              )}

              <div className="maintenance-secure-note">
                <ShieldCheck size={16} />
                Payments are recorded by your society admin.
              </div>
            </>
          ) : (
            <div className="maintenance-section-heading">
              <div>
                <span className="maintenance-section-label">CURRENT INVOICE</span>
                <h2>{loading ? 'Loading your bills…' : 'No bills yet'}</h2>
                <p>Your maintenance bills will appear here once issued.</p>
              </div>
            </div>
          )}
        </section>

        <aside className="maintenance-side-column">
          <section className="maintenance-due-card">
            <div className="maintenance-due-icon">
              <CalendarDays size={22} />
            </div>
            <span>PAYMENT DEADLINE</span>
            {currentBill && !isSettled ? (
              <>
                <h2>
                  {new Date(`${currentBill.due_date}T00:00:00`).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long'
                  })}
                </h2>
                <p>
                  Kindly clear your {formatMonth(currentBill.billing_month)} maintenance bill
                  before the due date.
                </p>
                <div className="maintenance-due-line">
                  <span>{formatMonth(currentBill.billing_month)}</span>
                  <strong>{formatCurrency(currentBill.outstanding_amount)}</strong>
                </div>
              </>
            ) : (
              <>
                <h2>All clear</h2>
                <p>You have no maintenance dues right now.</p>
              </>
            )}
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
              {monthlyPayments.map((item, index) => (
                <div
                  className="maintenance-chart-column"
                  key={item.key}
                  title={
                    item.bill
                      ? `${formatMonth(item.bill.billing_month)}: ${formatCurrency(item.bill.paid_amount)} of ${formatCurrency(item.bill.amount)} paid`
                      : 'No bill'
                  }
                >
                  <div className="maintenance-bar-track">
                    <div
                      className={`maintenance-bar ${index === monthlyPayments.length - 1 ? 'current-month-bar' : ''}`}
                      style={{ height: `${item.share}%` }}
                    />
                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>

            <div className="maintenance-chart-legend">
              <span />
              <small>Share of each month's bill paid</small>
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
                <th>Payment Details</th>
                <th>Billing Month</th>
                <th>Payment Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.payment_id}>
                  <td>
                    <div className="maintenance-invoice-cell">
                      <div className="maintenance-invoice-icon">
                        <FileText size={17} />
                      </div>
                      <div>
                        <strong>#{payment.payment_id}</strong>
                        <div className="maintenance-payment-method">
                          {payment.payment_method}
                          {payment.transaction_reference ? ` · ${payment.transaction_reference}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {billsById[payment.bill_id]
                      ? formatMonth(billsById[payment.bill_id].billing_month)
                      : `Bill #${payment.bill_id}`}
                  </td>
                  <td>{formatDate(payment.payment_date)}</td>
                  <td className="maintenance-amount">{formatCurrency(payment.amount)}</td>
                  <td>
                    <span className={PAYMENT_STATUS_CLASS[payment.payment_status] || 'paid-status'}>
                      {payment.payment_status === 'Completed'
                        ? <CircleCheck size={13} />
                        : <Clock3 size={13} />}{' '}
                      {payment.payment_status}
                    </span>
                  </td>
                </tr>
              ))}
              {!loading && payments.length === 0 && (
                <tr>
                  <td colSpan="5">No payments recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="maintenance-footer">
        <span>© {new Date().getFullYear()} NivaasConnect</span>
        <span>Community • Care • Together.</span>
      </footer>
    </div>
  )
}

export default Maintenance
