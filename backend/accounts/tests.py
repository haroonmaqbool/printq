# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from secrets import token_urlsafe

from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APITestCase


class RegisterTests(APITestCase):
    def setUp(self):
        self.password = token_urlsafe(24)

    def register(self, **changes):
        data = {"full_name": "Ali Raza Khan", "username": "271000999", "email": "ali@example.com",
                "password": self.password, "confirm_password": self.password, **changes}
        return self.client.post("/api/auth/register/", data)

    def test_full_name_is_saved_and_account_waits_for_email(self):
        response = self.register()
        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username="271000999")
        self.assertEqual(user.first_name, "Ali")
        self.assertEqual(user.last_name, "Raza Khan")
        self.assertFalse(user.is_active)

    def test_full_name_is_required(self):
        response = self.register(full_name="  ")
        self.assertEqual(response.status_code, 400)
        self.assertIn("full_name", response.json())
        self.assertFalse(User.objects.exists())

    def test_email_verification_and_token_logout(self):
        password = f" {self.password} "
        self.assertEqual(self.register(password=password, confirm_password=password).status_code, 201)
        credentials = {"username": "271000999", "password": password}
        self.assertEqual(self.client.post("/api/auth/login/", credentials).status_code, 403)
        link = next(line for line in mail.outbox[0].body.splitlines() if "/verify/" in line)
        path = "/api/auth/verify/" + link.split("/verify/", 1)[1] + "/"
        self.assertEqual(self.client.get(path).status_code, 200)
        self.assertEqual(self.client.get(path).status_code, 200)
        login = self.client.post("/api/auth/login/", credentials)
        self.assertEqual(login.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION="Token " + login.json()["token"])
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)
        self.assertEqual(self.client.post("/api/auth/logout/").status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        self.assertEqual(self.client.get(path).json()["message"], "Already verified, you can log in.")
        User.objects.filter(username="271000999").update(is_active=False)
        self.assertEqual(self.client.get(path).status_code, 400)

    def test_staff_cannot_be_reactivated_by_email_verification(self):
        staff = User.objects.create_user("sblock", email="shop@example.com", is_staff=True, is_active=False)
        uid = urlsafe_base64_encode(str(staff.pk).encode())
        token = default_token_generator.make_token(staff)
        self.assertEqual(self.client.get(f"/api/auth/verify/{uid}/{token}/").status_code, 400)
        self.client.post("/api/auth/resend-verification/", {"email": staff.email})
        self.assertEqual(len(mail.outbox), 0)
        staff.refresh_from_db()
        self.assertFalse(staff.is_active)
