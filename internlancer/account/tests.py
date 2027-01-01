import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

PASSWORD = "a-long-test-pass-9"


def sign_up_data(**overrides):
    return {
        "first_name": "Chitra",
        "last_name": "Test",
        "email": "Chitra@Example.com",
        "password": PASSWORD,
        **overrides,
    }


class AccountTests(APITestCase):
    def log_in(self, email="chitra@example.com", password=PASSWORD):
        response = self.client.post("/api/token", {"username": email, "password": password})
        if response.status_code == 200:
            self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        return response

    def test_register_then_log_in_with_any_email_case(self):
        response = self.client.post("/api/register", sign_up_data())
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)
        self.assertEqual(self.log_in("CHITRA@example.com").status_code, 200)
        self.assertEqual(self.client.get("/api/me").data["email"], "chitra@example.com")

    def test_register_reports_bad_input_as_an_error(self):
        self.client.post("/api/register", sign_up_data())
        for data, field in (
            (sign_up_data(email="chitra@example.com"), "email"),
            (sign_up_data(email="new@example.com", password="12345678"), "password"),
            (sign_up_data(email="new@example.com", first_name=""), "first_name"),
        ):
            response = self.client.post("/api/register", data)
            self.assertEqual(response.status_code, 400)
            self.assertIn(field, response.data["fields"])

    def test_register_cannot_create_an_admin(self):
        self.client.post("/api/register", sign_up_data(is_staff=True, is_superuser=True))
        self.assertFalse(User.objects.get().is_staff)

    def test_wrong_password_is_rejected(self):
        self.client.post("/api/register", sign_up_data())
        self.assertEqual(self.log_in(password="wrong").status_code, 401)

    def test_profile_email_must_stay_unique(self):
        User.objects.create_user("taken@example.com", "taken@example.com", PASSWORD)
        self.client.post("/api/register", sign_up_data())
        self.log_in()
        response = self.client.put("/api/me", sign_up_data(email="Taken@example.com"))
        self.assertIn("email", response.data["fields"])

    def test_blank_password_keeps_it_and_a_new_one_ends_old_sessions(self):
        self.client.post("/api/register", sign_up_data())
        self.log_in()
        self.client.put("/api/me", sign_up_data(password="", first_name="New"))
        self.assertEqual(self.client.get("/api/me").data["first_name"], "New")
        self.client.put("/api/me", sign_up_data(password="another-long-pass-4"))
        self.assertEqual(self.client.get("/api/me").status_code, 401)


class ResumeTests(APITestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        override = override_settings(MEDIA_ROOT=folder.name)
        override.enable()
        self.addCleanup(override.disable)
        self.user = User.objects.create_user("c@example.com", "c@example.com", PASSWORD)
        self.client.force_authenticate(self.user)

    def upload(self, name, content):
        file = SimpleUploadedFile(name, content)
        return self.client.put("/api/me/resume", {"resume": file}, format="multipart")

    def test_upload_and_download(self):
        self.assertEqual(self.client.get("/api/me/resume").status_code, 404)
        self.assertEqual(self.upload("cv.pdf", b"%PDF-1.4 test").status_code, 204)
        response = self.client.get("/api/me/resume")
        self.assertEqual(b"".join(response.streaming_content), b"%PDF-1.4 test")
        self.assertTrue(self.client.get("/api/me").data["hasResume"])

    def test_other_files_are_rejected(self):
        for name, content in (("cv.html", b"%PDF-"), ("cv.pdf", b"<script>"), ("cv.pdf", b"")):
            self.assertEqual(self.upload(name, content).status_code, 400)
        empty = self.client.put("/api/me/resume", {}, format="multipart")
        self.assertEqual(empty.status_code, 400)
