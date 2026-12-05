# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Each print shop only sees and changes the orders collected from it.

from datetime import timedelta
from io import BytesIO
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.contrib.auth.models import Permission, User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from pypdf import PdfWriter
from rest_framework.test import APITestCase

from notifications.models import Notification
from orders.models import Order
from orders.ready_time import queue_estimates

from .serializers import StatusSerializer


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


class PickupRoutingTests(APITestCase):
    def setUp(self):
        media = self.enterContext(TemporaryDirectory())
        self.enterContext(override_settings(MEDIA_ROOT=media))
        self.student = User.objects.create_user("271000101")
        self.other_student = User.objects.create_user("271000102")
        self.admin = User.objects.create_superuser("admin")
        self.unassigned_staff = User.objects.create_user("unassigned", is_staff=True)
        self.shops = {
            "sinclair": User.objects.create_user("sinclair", is_staff=True),
            "s_block": User.objects.create_user("sblock", is_staff=True),
            "cafe_store": User.objects.create_user("cafestore", is_staff=True),
        }
        self.need_by = (timezone.localtime() + timedelta(days=1)).replace(hour=10, minute=0)
        writer = PdfWriter()
        writer.add_blank_page(width=72, height=72)
        content = BytesIO()
        writer.write(content)
        self.pdf = content.getvalue()

    def create_order(self, **values):
        self.client.force_authenticate(self.student)
        return self.client.post("/api/orders/", {
            "file": SimpleUploadedFile("notes.pdf", self.pdf, content_type="application/pdf"),
            "need_by": self.need_by.isoformat(), "page_from": 1, "page_to": 1, **values,
        })

    def test_student_must_choose_one_of_the_three_pickup_locations(self):
        self.assertEqual(self.client.get("/api/shop/locations/").status_code, 401)
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.get("/api/shop/locations/").json(), [
            {"code": "sinclair", "name": "Sinclair"},
            {"code": "s_block", "name": "S Block"},
            {"code": "cafe_store", "name": "Cafe Shop"},
        ])
        for values in ({}, {"pickup_shop": "unknown"}):
            response = self.create_order(**values)
            self.assertEqual(response.status_code, 400)
            self.assertIn("pickup_shop", response.json())
        self.assertFalse(Order.objects.exists())

    def test_each_shop_can_only_work_with_orders_for_its_location(self):
        orders = {}
        for shop in self.shops:
            response = self.create_order(pickup_shop=shop)
            self.assertEqual(response.status_code, 201)
            orders[shop] = response.json()["id"]

        for shop, user in self.shops.items():
            with self.subTest(shop=shop):
                order_id = orders[shop]
                self.client.force_authenticate(user)
                self.assertEqual([row["id"] for row in self.client.get("/api/shop/queue/").json()], [order_id])
                self.assertEqual([row["order"] for row in self.client.get("/api/notifications/").json()], [order_id])
                self.assertEqual(sum(day["orders"] for day in self.client.get("/api/shop/stats/").json()), 1)

                for target in orders.values():
                    expected = 200 if target == order_id else 404
                    self.assertEqual(self.client.get(f"/api/orders/{target}/").status_code, expected)
                    download = self.client.get(f"/api/orders/{target}/file/")
                    self.assertEqual(download.status_code, expected)
                    if download.streaming:
                        self.assertEqual(b"".join(download.streaming_content), self.pdf)
                    transition = self.client.patch(f"/api/shop/orders/{target}/status/", {"status": "printing"})
                    self.assertEqual(transition.status_code, expected)

                response = self.client.patch(f"/api/shop/orders/{order_id}/status/", {"status": "ready"})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(self.client.get("/api/shop/queue/").json(), [])
                self.assertEqual([(row["id"], row["status"]) for row in self.client.get("/api/orders/").json()], [
                    (order_id, "ready"),
                ])

        # Previously generated staff alerts must obey the current order scope too.
        order_id = orders["sinclair"]
        stale = Notification.objects.create(user=self.unassigned_staff, order_id=order_id, message="Old alert")
        self.client.force_authenticate(self.unassigned_staff)
        for endpoint in ("/api/shop/queue/", "/api/orders/", "/api/notifications/"):
            self.assertEqual(self.client.get(endpoint).json(), [])
        self.assertEqual(self.client.patch(f"/api/notifications/{stale.id}/read/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/orders/{order_id}/file/").status_code, 404)
        self.assertEqual(sum(day["orders"] for day in self.client.get("/api/shop/stats/").json()), 0)
        self.client.force_authenticate(self.other_student)
        self.assertEqual(self.client.get(f"/api/orders/{order_id}/").status_code, 404)
        self.client.force_authenticate(self.admin)
        self.assertEqual({row["id"] for row in self.client.get("/api/orders/").json()}, set(orders.values()))
        self.assertEqual({row["order"] for row in self.client.get("/api/notifications/").json()}, set(orders.values()))

    def test_moving_a_pending_order_transfers_access_and_the_alert(self):
        order = self.create_order(pickup_shop="s_block").json()
        order_id = order["id"]
        path = f"/api/orders/{order_id}/"
        values = {"need_by": self.need_by.isoformat(), "page_from": 1, "page_to": 1, "pickup_shop": "cafe_store"}
        moved = self.client.put(path, values)
        self.assertEqual(moved.status_code, 200)
        self.assertEqual(moved.json()["token"], order["token"])
        self.assertEqual(moved.json()["pickup_shop_name"], "Cafe Shop")

        self.client.force_authenticate(self.shops["s_block"])
        self.assertEqual(self.client.get("/api/shop/queue/").json(), [])
        self.assertEqual(self.client.get("/api/notifications/").json(), [])
        self.assertEqual(self.client.get(path).status_code, 404)

        self.client.force_authenticate(self.shops["cafe_store"])
        self.assertEqual(self.client.get("/api/shop/queue/").json()[0]["id"], order_id)
        alerts = self.client.get("/api/notifications/").json()
        self.assertEqual([row["order"] for row in alerts], [order_id])
        response = self.client.patch(f"/api/shop/orders/{order_id}/status/", {"status": "printing"})
        self.assertEqual(response.status_code, 200)

        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.put(path, {**values, "pickup_shop": "sinclair"}).status_code, 400)
        self.assertEqual(self.client.get(path).json()["pickup_shop"], "cafe_store")

    def test_status_update_stops_if_the_order_moves_after_it_was_loaded(self):
        order_id = self.create_order(pickup_shop="s_block").json()["id"]
        self.client.force_authenticate(self.shops["s_block"])
        validate = StatusSerializer.is_valid

        def move_before_update(serializer, **kwargs):
            Order.objects.filter(pk=order_id).update(pickup_shop="sinclair")
            return validate(serializer, **kwargs)

        with patch.object(StatusSerializer, "is_valid", move_before_update):
            response = self.client.patch(f"/api/shop/orders/{order_id}/status/", {"status": "printing"})
        self.assertEqual(response.status_code, 409)
        self.assertEqual(Order.objects.get(pk=order_id).status, "pending")
        self.assertFalse(Notification.objects.filter(order_id=order_id, user=self.student).exists())

    def test_ready_estimates_only_count_jobs_in_the_same_queue(self):
        first = self.create_order(pickup_shop="s_block").json()["id"]
        other_shop = self.create_order(pickup_shop="sinclair").json()["id"]
        second = self.create_order(pickup_shop="s_block").json()["id"]

        estimates = queue_estimates()
        self.assertEqual(estimates[first], estimates[other_shop])
        self.assertGreater(estimates[second], estimates[first])

    def test_order_and_notification_admin_requires_a_superuser(self):
        shop = self.shops["s_block"]
        shop.user_permissions.add(*Permission.objects.filter(codename__in=["view_order", "view_notification"]))
        self.client.force_login(shop)
        for path in ("/admin/orders/order/", "/admin/notifications/notification/"):
            self.assertEqual(self.client.get(path).status_code, 403)

        self.client.force_login(self.admin)
        self.assertEqual(self.client.get("/admin/orders/order/").status_code, 200)
        self.assertEqual(self.client.get("/admin/notifications/notification/").status_code, 200)
