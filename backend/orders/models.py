# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib.auth.models import User
from django.db import models


class Order(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("printing", "Printing"),
        ("ready", "Ready"),
        ("collected", "Collected"),
    ]
    BINDING_CHOICES = [
        ("none", "No binding"),
        ("staple", "Staple"),
        ("spiral", "Spiral"),
    ]
    PAYMENT_CHOICES = [
        ("cash", "Cash at pickup"),
        ("online", "Pay online"),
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

    price = models.DecimalField(max_digits=12, decimal_places=2)  # always calculated on the server
    token = models.PositiveIntegerField()  # restarts from 1 every day
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")

    payment_method = models.CharField(max_length=10, choices=PAYMENT_CHOICES, default="cash")
    is_paid = models.BooleanField(default=False)
    payment_ref = models.CharField(max_length=255, blank=True)  # Stripe session id

    # filled in when the shop changes the status, used by the ready time prediction
    printing_started_at = models.DateTimeField(null=True, blank=True)
    ready_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.id} (token {self.token})"

    def is_printable(self):
        # unpaid online orders wait until the student pays
        return self.payment_method == "cash" or self.is_paid
