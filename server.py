import json
import os
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "ks_interiors.db"
HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8000"))

BUSINESS_CONFIG = {
    "businessName": "KS Interiors & Carpenter Work",
    "phoneDisplay": "089195 97299",
    "phoneHref": "+918919597299",
    "whatsappNumber": "918919597299",
    "gmail": "ksinteriors045@gmail.com",
    "mapsUrl": "https://maps.app.goo.gl/qkCp33ZiQGq6FK1n6",
    "reviewUrl": "https://g.page/r/CTR3WvU5brIYEAI/review",
}

PROJECTS = [
    {
        "category": "Living Area",
        "title": "Sculpted Cove Living Room",
        "image": "Living area.png",
        "description": (
            "A warm contemporary living space anchored by a multi-layered false ceiling "
            "with recessed LED coves, walnut timber trim, and a backlit marble media wall."
        ),
        "specs": [
            "Layered POP & walnut false ceiling with warm cove lighting",
            "Bookmatched marble TV backdrop with floating console",
            "Full-height sheer & blackout drapery with wall sconces",
        ],
        "inquiryType": "Living Area & False Ceiling",
    },
    {
        "category": "Modular Kitchen",
        "title": "Island Modular Kitchen",
        "image": "Kitchen.png",
        "description": (
            "Sleek handleless cabinetry paired with a waterfall quartz island, "
            "pendant task lighting, and warm under-cabinet LED strips."
        ),
        "specs": [
            "Matte taupe & high-gloss ivory handleless shutters",
            "Center island with breakfast seating and ambient plinth glow",
            "Integrated oven tower, chimney hood, and fluted wood niche",
        ],
        "inquiryType": "Modular Kitchen",
    },
    {
        "category": "Master Bedroom",
        "title": "Warm Walnut Master Suite",
        "image": "MBR.png",
        "description": (
            "Restful neutral palette combining vertical fluted wood paneling, an upholstered "
            "headboard with linear backlighting, and a floor-to-ceiling wardrobe."
        ),
        "specs": [
            "Full-height fluted timber wall with concealed LED wash",
            "Custom upholstered bed frame & floating side tables",
            "Glossy built-in wardrobe with open illuminated display bay",
        ],
        "inquiryType": "Master Bedroom",
    },
    {
        "category": "Children's Bedroom",
        "title": "Starry Sky Kids Bedroom",
        "image": "CBR.png",
        "description": (
            "A playful yet functional children's room featuring a backlit moon-and-clouds "
            "feature wall, ergonomic study desk, and generous storage."
        ),
        "specs": [
            "Backlit moon, stars, and cloud wall accents on navy backdrop",
            "Built-in window study desk with illuminated toy & book niches",
            "Two-tone navy and cream wardrobe with rounded safety edges",
        ],
        "inquiryType": "Children's Bedroom",
    },
    {
        "category": "Custom Wardrobe",
        "title": "Floor-to-Ceiling Custom Wardrobe",
        "image": "Wardrobe.png",
        "description": (
            "Clean architectural storage wall in matte cashmere with slim black handles, "
            "an open walnut hanging bay, and illuminated display shelves."
        ),
        "specs": [
            "Loft-to-floor storage maximizing vertical bedroom height",
            "Recessed walnut hanging section with 3 deep soft-close drawers",
            "Warm LED-lit corner display shelving",
        ],
        "inquiryType": "Wardrobe & Walk-In Closet",
    },
    {
        "category": "Walk-In Closet",
        "title": "Boutique Walk-In Closet",
        "image": "closet.png",
        "description": (
            "A dressing room crafted like a private boutique with tinted glass-front "
            "wardrobes, a glass-top center island, and a backlit vanity mirror."
        ),
        "specs": [
            "Tinted glass aluminum-frame shutters with internal sensor lighting",
            "Center island dresser with compartmentalized glass display top",
            "Fluted wood vanity station with halo-lit mirror and ottoman",
        ],
        "inquiryType": "Wardrobe & Walk-In Closet",
    },
]


def init_db() -> None:
    """Initialize SQLite database for storing consultation inquiries."""
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT NOT NULL,
                space_type TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


class KSInteriorsHandler(SimpleHTTPRequestHandler):
    """Serves static frontend assets and JSON API routes for KS Interiors."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _send_json(self, payload: dict | list, status: HTTPStatus = HTTPStatus.OK) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        path = urlparse(self.path).path

        if path == "/api/health":
            self._send_json({"status": "ok", "service": BUSINESS_CONFIG["businessName"]})
            return

        if path == "/api/config":
            self._send_json(BUSINESS_CONFIG)
            return

        if path == "/api/projects":
            self._send_json(PROJECTS)
            return

        if path == "/api/inquiries":
            with sqlite3.connect(DB_PATH) as conn:
                conn.row_factory = sqlite3.Row
                rows = conn.execute(
                    "SELECT id, name, phone, space_type, message, created_at "
                    "FROM inquiries ORDER BY id DESC LIMIT 50"
                ).fetchall()
            self._send_json([dict(r) for r in rows])
            return

        super().do_GET()

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        if path != "/api/inquiries":
            self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            data = json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            self._send_json({"error": "Invalid JSON payload"}, HTTPStatus.BAD_REQUEST)
            return

        name = str(data.get("name", "")).strip()
        phone = str(data.get("phone", "")).strip()
        space_type = str(data.get("spaceType", "Full Home Interiors")).strip() or "Full Home Interiors"
        message = str(data.get("message", "")).strip()

        if not name or not phone:
            self._send_json(
                {"error": "Name and phone number are required."},
                HTTPStatus.BAD_REQUEST,
            )
            return

        created_at = datetime.now(timezone.utc).isoformat()
        with sqlite3.connect(DB_PATH) as conn:
            cursor = conn.execute(
                "INSERT INTO inquiries (name, phone, space_type, message, created_at) "
                "VALUES (?, ?, ?, ?, ?)",
                (name, phone, space_type, message, created_at),
            )
            inquiry_id = cursor.lastrowid
            conn.commit()

        self._send_json(
            {
                "id": inquiry_id,
                "name": name,
                "phone": phone,
                "spaceType": space_type,
                "message": message,
                "createdAt": created_at,
            },
            HTTPStatus.CREATED,
        )


def run_server() -> None:
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), KSInteriorsHandler)
    print(f"KS Interiors server running at http://{HOST}:{PORT}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    run_server()
