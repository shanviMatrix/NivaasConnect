from psycopg.rows import dict_row


async def get_admin_dashboard(pool):
    query = """
        SELECT
            (SELECT COUNT(*) FROM apartments) AS total_apartments,
            (SELECT COUNT(*) FROM residents) AS total_residents,
            (SELECT COUNT(DISTINCT apartment_id) FROM residents)
                AS occupied_apartments,
            (SELECT COUNT(*) FROM security_guards
             WHERE is_active = TRUE) AS active_guards,

            (SELECT COUNT(*) FROM v_bill_financials) AS total_bills,
            (SELECT COALESCE(SUM(billed_amount), 0)
             FROM v_bill_financials) AS total_billed,
            (SELECT COALESCE(SUM(paid_amount), 0)
             FROM v_bill_financials) AS total_collected,
            (SELECT COALESCE(SUM(outstanding_amount), 0)
             FROM v_bill_financials) AS total_outstanding,
            (SELECT COUNT(*) FROM v_bill_financials
             WHERE is_overdue) AS overdue_bills,

            (SELECT COUNT(*) FROM complaints
             WHERE complaint_status IN ('Open', 'Assigned', 'In Progress'))
                AS active_complaints,
            (SELECT COUNT(*) FROM complaints
             WHERE complaint_status = 'Resolved') AS resolved_complaints,

            (SELECT COUNT(*) FROM visitor_logs
             WHERE approval_status = 'Pending') AS pending_visitors,
            (SELECT COUNT(*) FROM visitor_logs
             WHERE approval_status = 'Approved'
               AND exit_time IS NULL) AS visitors_inside,
            (SELECT COUNT(*) FROM visitor_logs
             WHERE entry_time >= CURRENT_DATE
               AND entry_time < CURRENT_DATE + INTERVAL '1 day')
                AS visitors_today,

            (SELECT COUNT(*) FROM facility_bookings
             WHERE booking_status = 'Pending') AS pending_bookings,
            (SELECT COUNT(*) FROM society_events
             WHERE start_time >= CURRENT_TIMESTAMP
               AND event_status IN ('Planned', 'Ongoing'))
                AS upcoming_events
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query)
            return await cur.fetchone()


async def get_resident_dashboard(pool, resident_id: int):
    profile_query = """
        SELECT
            r.resident_id,
            r.full_name,
            r.email,
            r.phone,
            a.apartment_id,
            a.building_name,
            a.flat_number,
            a.floor_number
        FROM residents r
        JOIN apartments a ON a.apartment_id = r.apartment_id
        WHERE r.resident_id = %s
    """

    financial_query = """
        SELECT
            COUNT(*) AS total_bills,
            COALESCE(SUM(billed_amount), 0) AS total_billed,
            COALESCE(SUM(paid_amount), 0) AS total_paid,
            COALESCE(SUM(outstanding_amount), 0) AS total_outstanding,
            COUNT(*) FILTER (WHERE is_overdue) AS overdue_bills
        FROM v_bill_financials
        WHERE apartment_id = %s
    """

    complaint_query = """
        SELECT
            COUNT(*) AS total_complaints,
            COUNT(*) FILTER (
                WHERE complaint_status IN ('Open', 'Assigned', 'In Progress')
            ) AS active_complaints,
            COUNT(*) FILTER (
                WHERE complaint_status = 'Resolved'
            ) AS resolved_complaints
        FROM complaints
        WHERE resident_id = %s
    """

    payments_query = """
        SELECT
            p.payment_id,
            p.amount,
            p.payment_date,
            p.payment_method,
            p.payment_status,
            b.billing_month
        FROM payments p
        JOIN maintenance_bills b ON b.bill_id = p.bill_id
        WHERE b.apartment_id = (
            SELECT apartment_id FROM residents WHERE resident_id = %s
        )
        ORDER BY p.payment_date DESC, p.payment_id DESC
        LIMIT 5
    """

    events_query = """
        SELECT event_id, event_title, venue, start_time, end_time
        FROM society_events
        WHERE start_time >= CURRENT_TIMESTAMP
          AND event_status IN ('Planned', 'Ongoing')
        ORDER BY start_time
        LIMIT 5
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(profile_query, (resident_id,))
            profile = await cur.fetchone()

            if profile is None:
                return None

            apartment_id = profile["apartment_id"]

            await cur.execute(financial_query, (apartment_id,))
            financials = await cur.fetchone()

            await cur.execute(complaint_query, (resident_id,))
            complaints = await cur.fetchone()

            await cur.execute(payments_query, (resident_id,))
            recent_payments = await cur.fetchall()

            await cur.execute(events_query)
            upcoming_events = await cur.fetchall()

    return {
        "resident": profile,
        "financials": financials,
        "complaints": complaints,
        "recent_payments": recent_payments,
        "upcoming_events": upcoming_events,
    }


async def get_security_dashboard(pool, guard_id: int):
    guard_query = """
        SELECT guard_id, full_name, phone, shift_name, is_active
        FROM security_guards
        WHERE guard_id = %s
    """

    statistics_query = """
        SELECT
            COUNT(*) FILTER (
                WHERE entry_time >= CURRENT_DATE
                  AND entry_time < CURRENT_DATE + INTERVAL '1 day'
            ) AS visitors_today,
            COUNT(*) FILTER (
                WHERE approval_status = 'Pending'
            ) AS pending_approvals,
            COUNT(*) FILTER (
                WHERE approval_status = 'Approved'
                  AND exit_time IS NULL
            ) AS visitors_inside,
            COUNT(*) FILTER (
                WHERE approval_status = 'Denied'
                  AND entry_time >= CURRENT_DATE
                  AND entry_time < CURRENT_DATE + INTERVAL '1 day'
            ) AS denied_today
        FROM visitor_logs
        WHERE guard_id = %s
    """

    recent_visitors_query = """
        SELECT
            v.visitor_id,
            v.visitor_name,
            v.visitor_phone,
            v.purpose,
            v.entry_time,
            v.exit_time,
            v.approval_status,
            r.full_name AS resident_name,
            a.building_name,
            a.flat_number
        FROM visitor_logs v
        JOIN residents r ON r.resident_id = v.resident_id
        JOIN apartments a ON a.apartment_id = r.apartment_id
        WHERE v.guard_id = %s
        ORDER BY v.entry_time DESC, v.visitor_id DESC
        LIMIT 10
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(guard_query, (guard_id,))
            guard = await cur.fetchone()

            if guard is None:
                return None

            await cur.execute(statistics_query, (guard_id,))
            statistics = await cur.fetchone()

            await cur.execute(recent_visitors_query, (guard_id,))
            recent_visitors = await cur.fetchall()

    return {
        "guard": guard,
        "statistics": statistics,
        "recent_visitors": recent_visitors,
    }
