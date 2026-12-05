# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Each print shop only sees and changes the orders collected from it.

from datetime import timedelta

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from rest_framework.test import APITestCase

from orders.models import Order


class ShopLoginTests(APITestCase):
    def setUp(self):
        student = User.objects.create_user("271000101")
        self.sblock = User.objects.create_user("sblock", is_staff=True)
        self.sinclair = User.objects.create_user("sinclair", is_staff=True)
        self.order = Order.objects.create(
            student=student, file=SimpleUploadedFile("notes.pdf", b"%PDF-1.4"), total_pages=2,
            page_from=1, page_to=2, need_by=timezone.now() + timedelta(hours=3),
            pickup_shop="sinclair", price=20, token=1,
        )

    def tearDown(self):
        self.order.file.delete(save=False)

    def test_shop_only_sees_its_own_orders(self):
        self.client.force_authenticate(self.sinclair)
        self.assertEqual(len(self.client.get("/api/shop/queue/").data), 1)
        self.client.force_authenticate(self.sblock)
        self.assertEqual(len(self.client.get("/api/shop/queue/").data), 0)

    def test_other_shop_cannot_change_status(self):
        self.client.force_authenticate(self.sblock)
        response = self.client.patch(f"/api/shop/orders/{self.order.id}/status/", {"status": "printing"})
        self.assertEqual(response.status_code, 404)
        self.client.force_authenticate(self.sinclair)
        response = self.client.patch(f"/api/shop/orders/{self.order.id}/status/", {"status": "printing"})
        self.assertEqual(response.status_code, 200)

    def test_only_admin_sees_totals_for_every_shop(self):
        self.client.force_authenticate(self.sblock)
        self.assertEqual(self.client.get("/api/shop/totals/").status_code, 403)
        admin = User.objects.create_user("admin", is_staff=True, is_superuser=True)
        self.client.force_authenticate(admin)
        totals = {row["shop"]: row["orders"] for row in self.client.get("/api/shop/totals/").data}
        self.assertEqual(totals["Sinclair"], 1)
        self.assertEqual(totals["S Block"], 0)
