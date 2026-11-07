BEGIN;

CREATE OR REPLACE VIEW v_bill_financials AS
SELECT
    b.bill_id,
    b.apartment_id,
    a.building_name,
    a.flat_number,
    b.billing_month,
    b.amount AS billed_amount,
    b.due_date,
    b.bill_status,
    b.created_at,
    COALESCE(
        SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
        0
    ) AS paid_amount,
    GREATEST(
        b.amount - COALESCE(
            SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
            0
        ),
        0
    ) AS outstanding_amount,
    (
        b.due_date < CURRENT_DATE
        AND b.amount > COALESCE(
            SUM(p.amount) FILTER (WHERE p.payment_status = 'Completed'),
            0
        )
    ) AS is_overdue
FROM maintenance_bills AS b
JOIN apartments AS a
    ON a.apartment_id = b.apartment_id
LEFT JOIN payments AS p
    ON p.bill_id = b.bill_id
GROUP BY
    b.bill_id,
    a.apartment_id,
    a.building_name,
    a.flat_number;

COMMIT;
