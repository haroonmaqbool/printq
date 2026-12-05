# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class RegisterTests(APITestCase):
    def register(self, **changes):
        data = {"full_name": "Ali Raza Khan", "username": "271000999", "email": "ali@example.com",
                "password": "Printing-2026", "confirm_password": "Printing-2026", **changes}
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
