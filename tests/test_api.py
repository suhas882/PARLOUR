import contextlib
import io
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

_tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_tmp.name, 'test.db').as_posix()}"
for _name in ("SMTP_USERNAME", "SMTP_PASSWORD", "GEMINI_API_KEY", "MAKE_WEBHOOK_URL"):
    os.environ.pop(_name, None)
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import httpx  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from api.database import SessionLocal, engine  # noqa: E402
from api.index import app  # noqa: E402
from api.models import Booking, Settings  # noqa: E402

BOOKING = {
    "name": "Test Client",
    "phone": "0000000000",
    "email": "",
    "service": "Bridal Makeup",
    "date": "2030-01-01",
    "time": "10:00",
    "notes": "note",
}


class ApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        engine.dispose()

    def test_booking_is_stored_and_forwarded(self):
        # Never contact the real Make.com webhook. TestClient subclasses httpx.Client, so it is
        # unaffected by replacing the name that the booking route looks up.
        url = "https://webhook.invalid/test"
        with (
            mock.patch.dict(os.environ, {"MAKE_WEBHOOK_URL": url}),
            mock.patch.object(httpx, "Client") as webhook,
        ):
            webhook.return_value.__enter__.return_value.post.return_value.is_error = False
            response = self.client.post("/api/bookings/", json=BOOKING)
        self.assertEqual(response.status_code, 200)
        with SessionLocal() as db:
            self.assertIsNotNone(db.get(Booking, response.json()["booking_id"]))
        post = webhook.return_value.__enter__.return_value.post
        post.assert_called_once()
        self.assertEqual(post.call_args.args, (url,))
        sent = post.call_args.kwargs["data"]
        self.assertEqual((sent["name"], sent["message"]), ("Test Client", "note"))

    def test_booking_succeeds_when_forwarding_is_unavailable(self):
        with mock.patch.object(httpx, "Client") as webhook:
            self.assertEqual(self.client.post("/api/bookings/", json=BOOKING).status_code, 200)
            webhook.assert_not_called()

            webhook.side_effect = httpx.ConnectError("down")
            with mock.patch.dict(os.environ, {"MAKE_WEBHOOK_URL": "https://webhook.invalid/test"}):
                response = self.client.post("/api/bookings/", json=BOOKING)
        self.assertEqual(response.status_code, 200)

    def test_errors_do_not_reveal_details(self):
        client = TestClient(app, raise_server_exceptions=False)
        failure = RuntimeError("private detail")
        with (
            mock.patch("api.routers.send_booking_email", side_effect=failure),
            contextlib.redirect_stderr(io.StringIO()) as log,
        ):
            response = client.post("/api/bookings/", json=BOOKING)
        self.assertIn("private detail", log.getvalue())
        self.assertEqual(response.status_code, 500)
        self.assertEqual(list(response.json()), ["detail"])
        self.assertNotIn("private detail", response.text)

        with (
            mock.patch.dict(os.environ, {"GEMINI_API_KEY": "secret-key"}),
            mock.patch.object(httpx.AsyncClient, "post", side_effect=RuntimeError("secret-key")),
        ):
            response = client.post("/api/ai/chat", json={"message": "hi"})
        self.assertEqual(response.status_code, 500)
        self.assertNotIn("secret-key", response.text)

    def test_bookings_cannot_be_read_or_changed(self):
        self.assertEqual(self.client.get("/api/bookings/").status_code, 405)
        self.assertIn(self.client.delete("/api/bookings/1").status_code, (404, 405))
        self.assertIn(self.client.put("/api/bookings/1/status", json={}).status_code, (404, 405))

    def test_login_and_admin_routes_are_gone(self):
        paths = self.client.get("/api/openapi.json").json()["paths"]
        self.assertFalse([path for path in paths if path.startswith("/api/auth")])
        writes = {
            (method, path)
            for path, methods in paths.items()
            for method in methods
            if method != "get"
        }
        self.assertEqual(
            writes,
            {
                ("post", "/api/bookings/"),
                ("post", "/api/analytics/track"),
                ("post", "/api/ai/chat"),
            },
        )

    def test_private_settings_are_not_returned(self):
        with SessionLocal() as db:
            db.query(Settings).filter(Settings.key == "gemini_api_key").update({"value": "secret"})
            db.commit()
        response = self.client.get("/api/settings/")
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("secret", response.text)
        self.assertNotIn("admin_email", response.json())
        self.assertIn("business_hours", response.json())

    def test_public_content_still_loads(self):
        for path in ("services/", "testimonials/", "blogs/", "media/list", "instagram/reels"):
            self.assertEqual(self.client.get(f"/api/{path}").status_code, 200, path)
        event = {"event_type": "booking_request"}
        self.assertEqual(self.client.post("/api/analytics/track", json=event).status_code, 200)


if __name__ == "__main__":
    unittest.main()
