# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib import admin

from .models import Order


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "token", "student", "status", "payment_method", "is_paid", "price", "need_by"]
    list_filter = ["status", "payment_method", "is_paid"]
