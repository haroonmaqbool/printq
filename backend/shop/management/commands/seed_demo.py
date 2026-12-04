# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Run with: python manage.py seed_demo
# Fills the database with a week of demo data: students, class handouts,
# past orders for the charts and ML, and a live queue for today.

import random
from datetime import timedelta

from django.contrib.auth.models import User
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone

from handouts.models import Handout
from notifications.notify import notify, notify_shop
from orders.models import Order
from orders.pricing import calculate_price
from shop.models import PriceSetting

# username, first name, last name
STUDENTS = [
    ("ali", "Ali", "Raza"),
    ("sara", "Sara", "Khan"),
    ("ahmed", "Ahmed", "Sheikh"),
    ("ayesha", "Ayesha", "Malik"),
    ("hamza", "Hamza", "Qureshi"),
    ("fatima", "Fatima", "Butt"),
    ("bilal", "Bilal", "Chaudhry"),
    ("zainab", "Zainab", "Iqbal"),
    ("usman", "Usman", "Tariq"),
    ("maryam", "Maryam", "Javed"),
    ("hassan", "Hassan", "Mirza"),
    ("hira", "Hira", "Aslam"),
]

# uploader, course code, title, pages
HANDOUTS = [
    ("ali", "CS-301", "Database Systems Lab Manual", 24),
    ("sara", "MATH-201", "Calculus II Lecture Notes", 36),
    ("ayesha", "ENGL-101", "Academic Writing Course Reader", 48),
    ("hamza", "PHYS-101", "Physics Lab Worksheets", 16),
    ("fatima", "ECON-102", "Microeconomics Past Papers", 20),
    ("bilal", "STAT-201", "Probability Formula Sheet", 2),
    ("zainab", "BIOL-101", "Cell Biology Lecture Slides", 30),
    ("usman", "CS-211", "Data Structures Practice Problems", 12),
]

# files students upload themselves: name, pages
OWN_FILES = [
    ("assignment_2_linked_lists", 6),
    ("lab_report_week_5", 9),
    ("internship_cv", 2),
    ("term_paper_draft", 14),
    ("quiz_2_solutions", 4),
    ("project_proposal", 8),
    ("reading_notes_chapter_3", 18),
    ("presentation_slides", 22),
    ("fyp_report_final", 64),
    ("cover_letter", 1),
]

# how many orders on each of the last 6 days (6 days ago first), busier mid-week
ORDERS_PER_DAY = [9, 14, 11, 16, 12, 8]


def make_pdf(title, pages):
    # A very small PDF written by hand. Every page shows the title and its page number,
    # so the shop sees something real when it downloads a file.
    objects = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    kids = []
    for n in range(1, pages + 1):
        text = f"BT /F1 22 Tf 60 760 Td ({title}) Tj /F1 12 Tf 0 -30 Td (Page {n} of {pages}) Tj ET"
        objects.append(f"<< /Length {len(text)} >>\nstream\n{text}\nendstream")
        content = len(objects)
        objects.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents {content} 0 R "
                       f"/Resources << /Font << /F1 3 0 R >> >> >>")
        kids.append(f"{len(objects)} 0 R")
    objects[1] = f"<< /Type /Pages /Kids [{' '.join(kids)}] /Count {pages} >>"

    pdf = b"%PDF-1.4\n"
    offsets = []
    for number, body in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf += f"{number} 0 obj\n{body}\nendobj\n".encode()
    xref = len(pdf)
    pdf += f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode()
    for offset in offsets:
        pdf += f"{offset:010d} 00000 n \n".encode()
    pdf += f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return pdf


def to_half_hour(time):
    # students need prints before a class, so need-by times are on the hour or half hour
    time = time.replace(second=0, microsecond=0)
    if time.minute == 0 or time.minute == 30:
        return time
    if time.minute < 30:
        return time.replace(minute=30)
    return time.replace(minute=0) + timedelta(hours=1)


def print_options(pages):
    # copies, colour, double sided, binding, chosen the way students usually order
    copies = random.choice([1, 1, 1, 1, 2, 2, 3])
    color = random.random() < 0.15
    double_sided = pages >= 8 and random.random() < 0.7
    if pages <= 4:
        binding = "none"
    elif pages >= 30:
        binding = random.choice(["spiral", "spiral", "staple"])
    else:
        binding = random.choice(["staple", "staple", "none"])
    return copies, color, double_sided, binding


def new_order(student, created, token, handouts, handout=None):
    # about half the orders are class handouts, the rest are the student's own files
    if handout is None and random.random() < 0.55:
        handout = random.choice(handouts)
    if handout:
        pages = handout.total_pages
        own_file = None
    else:
        own_file, pages = random.choice(OWN_FILES)

    copies, color, double_sided, binding = print_options(pages)
    if own_file == "presentation_slides":
        color = True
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
        need_by=to_half_hour(created + timedelta(hours=random.choice([2, 3, 4, 6, 20, 24]))),
        price=calculate_price(pages, copies, color, binding),
        token=token,
    )
    if own_file:
        title = own_file.replace("_", " ").title()
        order.file.save(f"{student.username}_{own_file}.pdf", ContentFile(make_pdf(title, pages)), save=False)
    order.save()
    # auto_now_add ignores the date we pass, so we set it with update()
    Order.objects.filter(pk=order.pk).update(created_at=created, updated_at=created)
    return order


def printing_minutes(order):
    # about 1 minute to set up plus 0.05 minutes per page, with a little noise (the ML learns this line)
    pages = (order.page_to - order.page_from + 1) * order.copies
    return 1 + 0.05 * pages + random.uniform(-0.6, 0.6)


class Command(BaseCommand):
    help = "Create demo users, handouts and orders"

    def handle(self, *args, **options):
        if User.objects.filter(username="shop").exists():
            self.stdout.write("Demo data already exists (user 'shop' found). Nothing done.")
            return

        random.seed(1)  # same data on every run
        now = timezone.localtime()  # Karachi time, so the days match the stats page

        # accounts
        User.objects.create_user("shop", "shop@printq.test", "shop12345", first_name="Print", last_name="Shop",
                                 is_staff=True, is_superuser=True)
        students = {}
        for username, first, last in STUDENTS:
            students[username] = User.objects.create_user(username, f"{username}@student.test", "student123",
                                                          first_name=first, last_name=last)
        student_list = list(students.values())

        PriceSetting.get_prices()

        # class handouts, shared over the last two weeks
        handouts = []
        for uploader, code, title, pages in HANDOUTS:
            handout = Handout(uploaded_by=students[uploader], course_code=code, title=title, total_pages=pages)
            handout.file.save(f"{code.lower()}_{title.lower().replace(' ', '_')}.pdf",
                              ContentFile(make_pdf(f"{code} {title}", pages)))
            Handout.objects.filter(pk=handout.pk).update(created_at=now - timedelta(days=random.randint(7, 14)))
            handouts.append(handout)

        # past week: every order was printed and collected
        past_orders = 0
        for days_ago, count in zip(range(6, 0, -1), ORDERS_PER_DAY):
            day = (now - timedelta(days=days_ago)).replace(hour=8, minute=30, second=0, microsecond=0)
            times = sorted(day + timedelta(minutes=random.randint(0, 510)) for _ in range(count))  # 8:30 to 17:00
            for token, created in enumerate(times, start=1):
                order = new_order(random.choice(student_list), created, token, handouts)
                started = created + timedelta(minutes=random.randint(5, 60))
                Order.objects.filter(pk=order.pk).update(
                    status="collected",
                    is_paid=True,
                    printing_started_at=started,
                    ready_at=started + timedelta(minutes=printing_minutes(order)),
                )
                past_orders += 1

        # today: some orders already collected, some ready, one printing, the rest waiting in the queue.
        # There is a CS-301 lab tomorrow, so 4 of the pending orders are the lab manual (one batch).
        statuses = ["collected"] * 3 + ["ready"] * 2 + ["printing"] + ["pending"] * 7
        lab_manual_tokens = [7, 9, 10, 12]
        # placed between 8:00 and now (from midnight if the seed runs before 8:30), so the tokens stay on today
        start = now.replace(hour=8, minute=0, second=0, microsecond=0)
        if now < start + timedelta(minutes=30):
            start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        minutes_open = max(int((now - start).total_seconds() // 60) - 15, 1)
        times = sorted(start + timedelta(minutes=random.randint(0, minutes_open)) for _ in statuses)
        for token, (created, status) in enumerate(zip(times, statuses), start=1):
            student = random.choice(student_list)
            lab_manual = handouts[0] if token in lab_manual_tokens else None
            order = new_order(student, created, token, handouts, lab_manual)
            if order.need_by <= now:
                Order.objects.filter(pk=order.pk).update(need_by=to_half_hour(now + timedelta(hours=2)))
            notify_shop(f"New order #{order.id} (token {token})", order)

            if status == "pending":
                continue
            if status == "printing":
                started = now - timedelta(minutes=2)
            else:
                started = min(created + timedelta(minutes=random.randint(3, 10)), now - timedelta(minutes=5))
            changes = {"status": status, "printing_started_at": started}
            notify(student, f"{order} is being printed.", order)
            if status in ["ready", "collected"]:
                changes["ready_at"] = min(started + timedelta(minutes=printing_minutes(order)), now)
                notify(student, f"{order} is ready for pickup.", order)
            if status == "collected":
                changes["is_paid"] = True
            Order.objects.filter(pk=order.pk).update(**changes)

        self.stdout.write(self.style.SUCCESS("Demo data created."))
        self.stdout.write("Shop:     shop / shop12345  (admin at /admin/)")
        self.stdout.write("Students: ali, sara, ahmed and 9 more / student123")
        self.stdout.write(f"{len(handouts)} handouts, {past_orders} past orders, {len(statuses)} orders today")
