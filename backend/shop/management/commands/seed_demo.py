# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Run with: python manage.py seed_demo
# Fills the database with demo users, handouts and orders.

import io
import random
from datetime import timedelta
from pathlib import Path

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from pypdf import PdfWriter

from handouts.models import Handout
from notifications.notify import notify_shop
from orders.models import Order
from orders.pricing import calculate_price
from shop.models import PriceSetting


DEMO_MEDIA = Path(__file__).resolve().parents[3] / "demo_media"


def make_pdf(pages):
    writer = PdfWriter()
    for i in range(pages):
        writer.add_blank_page(width=595, height=842)
    buffer = io.BytesIO()
    writer.write(buffer)
    return buffer.getvalue()


def make_order(student, pages, copies, color, double_sided, binding, need_by, token, handout=None):
    order = Order(
        student=student,
        handout=handout,
        total_pages=pages,
        page_from=1,
        page_to=pages,
        copies=copies,
        color=color,
        double_sided=double_sided,
        binding=binding,
        need_by=need_by,
        price=calculate_price(pages, copies, color, binding),
        token=token,
    )
    if handout is None:
        # an own-file order keeps its own small PDF
        order.file.save("my_file.pdf", ContentFile(make_pdf(pages)), save=False)
    order.save()
    return order


class Command(BaseCommand):
    help = "Create demo users, handouts and orders"

    def handle(self, *args, **options):
        if User.objects.filter(username="shop").exists():
            self.stdout.write("Demo data already exists (user 'shop' found). Nothing done.")
            return

        random.seed(1)  # same data on every run

        # accounts
        User.objects.create_user("shop", "shop@printq.test", "shop12345", is_staff=True, is_superuser=True)
        students = {}
        for name in ["ali", "sara", "ahmed"]:
            students[name] = User.objects.create_user(name, name + "@student.test", "student123")

        PriceSetting.get_prices()

        # handouts
        lab = Handout(uploaded_by=students["ali"], course_code="CS-301", title="Lab Manual", total_pages=12)
        lab.file.save("lab_manual.pdf", ContentFile((DEMO_MEDIA / "lab_manual.pdf").read_bytes()))
        calculus = Handout(uploaded_by=students["sara"], course_code="MATH-201", title="Calculus Notes", total_pages=8)
        calculus.file.save("calculus_notes.pdf", ContentFile((DEMO_MEDIA / "calculus_notes.pdf").read_bytes()))
        handouts = [lab, calculus]

        # 20 collected orders over the 6 days before today
        now = timezone.localtime()  # Karachi time, so the days match the stats page
        student_list = list(students.values())
        tokens = {}  # day number -> last token used that day
        for i in range(20):
            days_ago = 1 + i % 6
            day = now - timedelta(days=days_ago)
            created = day.replace(hour=random.randint(9, 16), minute=random.randint(0, 59))
            tokens[days_ago] = tokens.get(days_ago, 0) + 1

            student = random.choice(student_list)
            copies = random.choice([1, 1, 2, 3, 5])
            color = random.random() < 0.3
            double_sided = random.random() < 0.5
            binding = random.choice(["none", "none", "staple", "spiral"])
            need_by = created + timedelta(hours=random.randint(3, 24))

            if i % 2 == 0:
                handout = random.choice(handouts)
                order = make_order(student, handout.total_pages, copies, color, double_sided, binding,
                                   need_by, tokens[days_ago], handout)
            else:
                order = make_order(student, random.randint(3, 40), copies, color, double_sided, binding,
                                   need_by, tokens[days_ago])

            # printing minutes: about 1 + 0.05 * pages * copies, plus a little noise
            minutes = 1 + 0.05 * order.total_pages * copies + random.uniform(-0.5, 0.5)
            started = created + timedelta(minutes=random.randint(10, 90))
            Order.objects.filter(pk=order.pk).update(
                status="collected",
                is_paid=True,
                printing_started_at=started,
                ready_at=started + timedelta(minutes=minutes),
                # auto_now_add ignores the date we pass, so we set it with update()
                created_at=created,
            )

        # pending orders for today: 3 students want the same handout (a batch) and 1 own file
        tomorrow = now + timedelta(days=1)
        pending = [
            make_order(students["ali"], 12, 1, False, True, "staple", now + timedelta(hours=5), 1, lab),
            make_order(students["sara"], 12, 2, False, False, "none", now + timedelta(hours=6), 2, lab),
            make_order(students["ahmed"], 12, 1, False, True, "spiral", tomorrow, 3, lab),
            make_order(students["sara"], 20, 1, True, True, "none", now + timedelta(hours=8), 4),
        ]
        for order in pending:
            notify_shop(f"New order #{order.id} (token {order.token})", order)

        self.stdout.write(self.style.SUCCESS("Demo data created."))
        self.stdout.write("Shop:     shop / shop12345  (admin at /admin/)")
        self.stdout.write("Students: ali, sara, ahmed / student123")
        self.stdout.write("2 handouts, 20 collected orders, 4 pending orders (tokens 1-4)")
