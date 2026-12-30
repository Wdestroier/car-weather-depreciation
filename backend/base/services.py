from django.db import DatabaseError, connection


def is_healthy() -> bool:
    """Tell whether the services required by the API are available."""

    # Checks the database. Other dependencies such as a cache or a message queue can be checked here.
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except DatabaseError:
        return False
    return True
