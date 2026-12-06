# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone

# each print shop signs in with its own account, the username tells us which shop it is
SHOP_LOGINS = {"sblock": "s_block", "sinclair": "sinclair", "cafestore": "cafe_store"}


def shop_of(user):
    # The shop code for a mapped staff account.
    return SHOP_LOGINS.get(user.username) if user.is_staff else None


def orders_for(user, orders):
    if user.is_superuser:
        return orders.all()
    if not user.is_staff:
        return orders.filter(student=user)
    shop = shop_of(user)
    return orders.filter(pickup_shop=shop) if shop else orders.none()


class DailyPickupSequence(models.Model):
    day = models.DateField(primary_key=True)
    last_token = models.PositiveIntegerField()


class Order(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("printing", "Printing"),
        ("ready", "Ready"),
        ("collected", "Collected"),
    ]
    # the print shops on the FCCU campus, the student picks where to collect
    SHOP_CHOICES = [
        ("sinclair", "Sinclair"),
        ("s_block", "S Block"),
        ("cafe_store", "Cafe Shop"),
    ]
    BINDING_CHOICES = [
        ("none", "No binding"),
        ("staple", "Staple"),
        ("spiral", "Spiral"),
    ]

    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")

    # an order prints either its own uploaded file or a shared handout
    file = models.FileField(upload_to="orders/", blank=True)
    handout = models.ForeignKey(
        "handouts.Handout", on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    total_pages = models.PositiveIntegerField()

    page_from = models.PositiveIntegerField()
    page_to = models.PositiveIntegerField()
    copies = models.PositiveIntegerField(default=1)
    color = models.BooleanField(default=False)
    double_sided = models.BooleanField(default=False)
    binding = models.CharField(max_length=10, choices=BINDING_CHOICES, default="none")
    need_by = models.DateTimeField()
    pickup_shop = models.CharField(max_length=20, choices=SHOP_CHOICES, default="s_block")

    price = models.DecimalField(max_digits=14, decimal_places=2)  # always calculated on the server
    token = models.PositiveIntegerField()  # restarts from 1 every day
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")

    is_paid = models.BooleanField(default=False)  # cash, paid when the student collects

    # filled in when the shop changes the status, used by the ready time prediction
    printing_started_at = models.DateTimeField(null=True, blank=True)
    ready_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.id} (token {self.token})"
