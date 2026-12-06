from datetime import timedelta
from decimal import Decimal
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from pypdf import PdfWriter
from rest_framework.test import APITestCase

from handouts.models import Handout
from notifications.models import Notification
from shop.models import PriceSetting

from .models import Order
from .pdf import MAX_PDF_SIZE


def tomorrow_10am():
    return timezone.localtime().replace(hour=10, minute=0, second=0, microsecond=0) + timedelta(days=1)


class PdfCheckTests(APITestCase):
    url = "/api/orders/check-pdf/"

    def setUp(self):
        media = TemporaryDirectory()
        self.addCleanup(media.cleanup)
        self.media = Path(media.name)
        settings = override_settings(MEDIA_ROOT=self.media)
        settings.enable()
        self.addCleanup(settings.disable)
        self.student = User.objects.create_user(username="pdf_student")
        self.staff = User.objects.create_user(username="pdf_staff", is_staff=True)

    def upload(self, data):
        return self.client.post(
            self.url,
            {"file": SimpleUploadedFile("course.pdf", data, content_type="application/pdf")},
            format="multipart",
        )

    def test_counts_pdf_without_creating_order_or_storing_file(self):
        self.client.force_authenticate(self.student)
        writer = PdfWriter()
        for _ in range(3):
            writer.add_blank_page(width=72, height=72)
        content = BytesIO()
        writer.write(content)
        response = self.upload(content.getvalue())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"total_pages": 3})
        self.assertFalse(Order.objects.exists())
        self.assertEqual(list(self.media.iterdir()), [])

    def test_invalid_oversized_and_missing_files_return_field_errors(self):
        self.client.force_authenticate(self.student)
        for data in (b"not a PDF", b"x" * (MAX_PDF_SIZE + 1)):
            with self.subTest(size=len(data)):
                response = self.upload(data)
                self.assertEqual(response.status_code, 400)
                self.assertIn("file", response.json())
        missing = self.client.post(self.url, {}, format="multipart")
        self.assertEqual(missing.status_code, 400)
        self.assertIn("file", missing.json())

    def test_requires_student_authentication(self):
        self.assertEqual(self.client.post(self.url).status_code, 401)
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.post(self.url).status_code, 403)


class OrderSyncTests(APITestCase):
    def test_quote_and_order_updates_are_visible_to_the_correct_role(self):
        student = User.objects.create_user(username="sync-student")
        staff = User.objects.create_user(username="sblock", is_staff=True)
        handout = Handout.objects.create(
            uploaded_by=student, course_code="CS-301", title="Lab manual",
            file="handouts/lab.pdf", total_pages=3,
        )
        options = {"page_from": 1, "page_to": 1, "copies": 1, "color": False, "binding": "none"}
        self.client.force_authenticate(student)
        quote = self.client.post("/api/orders/quote/", options)
        self.assertEqual(quote.json(), {"price": "10.00"})
        created = self.client.post("/api/orders/", {
            **options, "handout": handout.pk, "need_by": tomorrow_10am(), "pickup_shop": "s_block",
        })
        self.assertEqual(created.status_code, 201)
        order_id = created.json()["id"]
        order_path = f"/api/orders/{order_id}/"
        transition_path = f"/api/shop/orders/{order_id}/status/"
        self.assertEqual(self.client.patch(transition_path, {"status": "printing"}).status_code, 403)

        self.client.force_authenticate(staff)
        self.assertEqual(self.client.get("/api/shop/queue/").json()[0]["id"], order_id)
        self.assertEqual(self.client.get("/api/notifications/?unread=true").json()[0]["order"], order_id)
        self.assertEqual(self.client.patch(transition_path, {"status": "printing"}).status_code, 200)
        self.assertEqual(self.client.patch(transition_path, {"status": "printing"}).status_code, 400)
        self.assertEqual(Notification.objects.filter(order_id=order_id, user=student).count(), 1)
        PriceSetting.objects.filter(pk=1).update(bw_per_page="12.00")

        self.client.force_authenticate(student)
        self.assertEqual(self.client.get(order_path).json()["status"], "printing")
        self.assertEqual(self.client.delete(order_path).status_code, 400)
        self.assertEqual(self.client.post("/api/orders/quote/", options).json()["price"], "12.00")

        self.client.force_authenticate(staff)
        self.assertEqual(self.client.patch(transition_path, {"status": "ready"}).status_code, 200)
        self.assertEqual(self.client.get("/api/shop/queue/").json(), [])
        self.assertEqual(self.client.patch(transition_path, {"status": "collected"}).status_code, 200)

        self.client.force_authenticate(student)
        collected = self.client.get("/api/orders/").json()[0]
        self.assertEqual(collected["status"], "collected")
        self.assertTrue(collected["is_paid"])
        self.assertEqual(collected["price"], "10.00")
        self.assertEqual(len(self.client.get("/api/notifications/?unread=true").json()), 2)

    def test_pending_edit_and_cancel_update_the_shop_queue(self):
        student = User.objects.create_user(username="editing-student")
        staff = User.objects.create_user(username="sblock", is_staff=True)
        handout = Handout.objects.create(
            uploaded_by=student, course_code="CS-301", title="Lab manual",
            file="handouts/lab.pdf", total_pages=3,
        )
        options = {"page_from": 1, "page_to": 1, "copies": 1, "need_by": tomorrow_10am()}
        self.client.force_authenticate(student)
        initial = {**options, "handout": handout.pk, "pickup_shop": "s_block", "color": True, "binding": "staple"}
        created = self.client.post("/api/orders/", initial)
        self.assertEqual(created.status_code, 201)
        path = f"/api/orders/{created.json()['id']}/"
        edited = self.client.put(path, {**options, "copies": 2})
        self.assertEqual(edited.status_code, 200)
        self.assertEqual(edited.json()["price"], "60.00")
        self.assertEqual(edited.json()["color"], True)
        self.assertEqual(edited.json()["binding"], "staple")
        self.assertEqual(edited.json()["pickup_shop"], "s_block")

        self.client.force_authenticate(staff)
        self.assertEqual(self.client.get("/api/shop/queue/").json()[0]["copies"], 2)
        self.client.force_authenticate(student)
        self.assertEqual(self.client.delete(path).status_code, 204)
        self.client.force_authenticate(staff)
        self.assertEqual(self.client.get("/api/shop/queue/").json(), [])
        self.assertTrue(Handout.objects.filter(pk=handout.pk).exists())

        self.client.force_authenticate(student)
        replacement = self.client.post("/api/orders/", initial)
        self.assertEqual(replacement.status_code, 201)
        self.assertGreater(replacement.json()["token"], created.json()["token"])
        self.assertEqual(self.client.delete(f"/api/handouts/{handout.pk}/").status_code, 400)

    def test_largest_quotable_total_can_be_saved_and_read(self):
        student = User.objects.create_user(username="large-order-student")
        handout = Handout.objects.create(
            uploaded_by=student, course_code="CS-301", title="Long manual",
            file="handouts/long.pdf", total_pages=5000,
        )
        PriceSetting.get_prices()
        PriceSetting.objects.update(color_per_page="999999.99", spiral_price="999999.99")
        self.client.force_authenticate(student)
        options = {"page_from": 1, "page_to": 5000, "copies": 50, "color": True, "binding": "spiral"}
        quote = self.client.post("/api/orders/quote/", options)
        created = self.client.post("/api/orders/", {
            **options, "handout": handout.pk, "need_by": tomorrow_10am(), "pickup_shop": "sinclair",
        })
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()["price"], quote.json()["price"])
        self.assertEqual(Order.objects.get(pk=created.json()["id"]).price, Decimal(quote.json()["price"]))

    def test_need_by_must_be_in_shop_hours(self):
        student = User.objects.create_user(username="late-student")
        handout = Handout.objects.create(
            uploaded_by=student, course_code="CS-301", title="Lab manual",
            file="handouts/lab.pdf", total_pages=3,
        )
        self.client.force_authenticate(student)
        late = tomorrow_10am().replace(hour=20)  # 8:00 pm, the shops are closed
        response = self.client.post("/api/orders/", {
            "page_from": 1, "page_to": 1, "copies": 1, "handout": handout.pk, "need_by": late,
            "pickup_shop": "s_block",
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn("need_by", response.json())
