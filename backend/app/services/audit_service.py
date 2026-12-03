from psycopg.rows import dict_row


async def get_audit_logs(
    pool,
    limit: int,
    offset: int,
    table_name: str | None = None,
    operation: str | None = None,
):
    conditions = []
    params = []

    if table_name:
        conditions.append("table_name = %s")
        params.append(table_name)

    if operation:
        conditions.append("operation = %s")
        params.append(operation)

    where_clause = (
        "WHERE " + " AND ".join(conditions)
        if conditions
        else ""
    )

    async with pool.connection() as conn:
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute(
                f"""
                SELECT COUNT(*) AS total
                FROM audit_logs
                {where_clause}
                """,
                params,
            )
            total = (await cur.fetchone())["total"]

            await cur.execute(
                f"""
                SELECT
                    audit_id,
                    table_name,
                    record_id,
                    operation,
                    actor_account_id,
                    database_user,
                    old_data,
                    new_data,
                    transaction_id,
                    created_at
                FROM audit_logs
                {where_clause}
                ORDER BY created_at DESC, audit_id DESC
                LIMIT %s OFFSET %s
                """,
                [*params, limit, offset],
            )
            items = await cur.fetchall()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": items,
    }
