import os
import requests

PHP_TEXT_SEARCH_URL = os.environ.get(
    "AIUCTION_TEXT_SEARCH_URL",
    "http://127.0.0.1/Aiuction/api/text_search.php"
)


def text_search(query):
    """
    Execute text search exclusively against the MySQL `aiuction_db` database
    via the PHP backend endpoint (never from CSV files).
    """
    query = (query or "").strip()
    if not query:
        return {
            "success": False,
            "status": "error",
            "message": "Query is required",
            "results": [],
            "auctions": []
        }

    try:
        resp = requests.post(
            PHP_TEXT_SEARCH_URL,
            json={"query": query},
            timeout=15
        )
        resp.raise_for_status()
        return resp.json()
    except Exception as e:
        return {
            "success": False,
            "status": "error",
            "message": f"Database text search error: {e}",
            "results": [],
            "auctions": []
        }
