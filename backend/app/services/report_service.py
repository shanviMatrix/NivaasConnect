from psycopg.rows import dict_row


async def get_financial_summary(pool):
    query = """
        SELECT
            COUNT(*) AS total_bills,
            COALESCE(SUM(billed_amount), 0) AS total_billed,
            COALESCE(SUM(paid_amount), 0) AS total_collected,
            COALESCE(SUM(outstanding_amount), 0) AS total_outstanding,
            COUNT(*) FILTER (WHERE is_overdue) AS overdue_bills,
            COALESCE(
                ROUND(
                    100.0 * SUM(paid_amount)
                    / NULLIF(SUM(billed_amount), 0),
                    2
                ),
                0
            ) AS collection_percentage
        FROM v_bill_financials
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query)
            return await cur.fetchone()


async def get_monthly_collections(pool, months: int):
    query = """
        WITH billed AS (
            SELECT
                date_trunc('month', billing_month)::date AS month,
                COUNT(*) AS bills_issued,
                SUM(billed_amount) AS billed_amount
            FROM v_bill_financials
            WHERE billing_month >=
                date_trunc('month', CURRENT_DATE)
                - (%s - 1) * INTERVAL '1 month'
            GROUP BY 1
        ),
        collected AS (
            SELECT
                date_trunc('month', payment_date)::date AS month,
                COUNT(*) AS completed_payments,
                SUM(amount) AS collected_amount
            FROM payments
            WHERE payment_status = 'Completed'
              AND payment_date >=
                date_trunc('month', CURRENT_DATE)
                - (%s - 1) * INTERVAL '1 month'
            GROUP BY 1
        )
        SELECT
            COALESCE(b.month, c.month) AS month,
            COALESCE(b.bills_issued, 0) AS bills_issued,
            COALESCE(b.billed_amount, 0) AS billed_amount,
            COALESCE(c.completed_payments, 0) AS completed_payments,
            COALESCE(c.collected_amount, 0) AS collected_amount
        FROM billed b
        FULL OUTER JOIN collected c ON c.month = b.month
        ORDER BY month
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query, (months, months))
            return await cur.fetchall()


async def get_outstanding_dues(pool, limit: int, offset: int):
    query = """
        SELECT
            bill_id,
            apartment_id,
            building_name,
            flat_number,
            billing_month,
            billed_amount,
            paid_amount,
            outstanding_amount,
            due_date,
            is_overdue
        FROM v_bill_financials
        WHERE outstanding_amount > 0
        ORDER BY is_overdue DESC, due_date ASC, outstanding_amount DESC
        LIMIT %s OFFSET %s
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query, (limit, offset))
            return await cur.fetchall()


async def get_payment_method_summary(pool):
    query = """
        SELECT
            payment_method,
            COUNT(*) AS payment_count,
            COALESCE(SUM(amount), 0) AS total_collected
        FROM payments
        WHERE payment_status = 'Completed'
        GROUP BY payment_method
        ORDER BY total_collected DESC, payment_method
    """

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(query)
            return await cur.fetchall()
