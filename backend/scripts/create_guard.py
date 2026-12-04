from getpass import getpass

import psycopg
from psycopg.errors import UniqueViolation

from app.core.config import settings
from app.core.security import hash_password


SHIFTS = ("Morning", "Evening", "Night", "Rotational")


def list_guards_without_login(cursor):
    cursor.execute(
        """
        SELECT g.guard_id, g.full_name, g.phone, g.shift_name
        FROM security_guards g
        LEFT JOIN user_accounts a ON a.guard_id = g.guard_id
        WHERE g.is_active = TRUE AND a.account_id IS NULL
        ORDER BY g.guard_id
        """
    )
    return cursor.fetchall()


def ask_new_guard():
    full_name = input("Guard full name: ").strip()
    phone = input("Guard phone (max 15 chars): ").strip()
    shift = input(f"Shift {SHIFTS}: ").strip().capitalize()

    if not full_name or len(full_name) > 100:
        print("Full name must contain between 1 and 100 characters.")
        return None
    if not phone or len(phone) > 15:
        print("Phone must contain between 1 and 15 characters.")
        return None
    if shift not in SHIFTS:
        print(f"Shift must be one of: {', '.join(SHIFTS)}.")
        return None

    return full_name, phone, shift


def ask_credentials():
    username = input("Login username for the guard: ").strip()
    if len(username) < 3 or len(username) > 80:
        print("Username must contain between 3 and 80 characters.")
        return None

    password = getpass("Guard password (minimum 12 characters): ")
    confirm_password = getpass("Confirm guard password: ")

    if len(password) < 12:
        print("Password must be at least 12 characters long.")
        return None
    if password != confirm_password:
        print("Passwords do not match.")
        return None

    return username, hash_password(password)


def main():
    try:
        # One transaction: a new guard row is only kept if its login is created too.
        with psycopg.connect(settings.database_conninfo) as connection:
            with connection.cursor() as cursor:
                guards = list_guards_without_login(cursor)

                if guards:
                    print("\nActive guards without a login:")
                    for guard_id, full_name, phone, shift in guards:
                        print(f"  [{guard_id}] {full_name} - {phone} ({shift})")
                else:
                    print("\nEvery active guard already has a login.")

                choice = input(
                    "\nEnter a guard ID from the list, or N to add a new guard: "
                ).strip()

                if choice.upper() == "N":
                    new_guard = ask_new_guard()
                    if new_guard is None:
                        return
                    guard_id = None
                elif choice.isdigit() and int(choice) in {g[0] for g in guards}:
                    new_guard = None
                    guard_id = int(choice)
                else:
                    print("Not a guard ID from the list.")
                    return

                credentials = ask_credentials()
                if credentials is None:
                    return
                username, password_hash = credentials

                if new_guard is not None:
                    cursor.execute(
                        """
                        INSERT INTO security_guards (full_name, phone, shift_name)
                        VALUES (%s, %s, %s)
                        RETURNING guard_id
                        """,
                        new_guard,
                    )
                    guard_id = cursor.fetchone()[0]

                cursor.execute(
                    """
                    INSERT INTO user_accounts (
                        username,
                        password_hash,
                        role,
                        guard_id
                    )
                    VALUES (%s, %s, 'Security', %s)
                    RETURNING account_id
                    """,
                    (username, password_hash, guard_id),
                )
                account_id = cursor.fetchone()[0]

        print(
            f"Security login created. Account ID: {account_id}, "
            f"Guard ID: {guard_id}, Username: {username}"
        )

    except UniqueViolation as error:
        constraint = error.diag.constraint_name or ""
        if "phone" in constraint:
            print("A security guard with this phone number already exists.")
        elif "guard_id" in constraint:
            print("This guard already has a login.")
        else:
            print("This username already exists.")


if __name__ == "__main__":
    main()
