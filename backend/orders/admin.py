# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib import admin

from config.admin import SuperuserModelAdmin

from .models import Order


@admin.register(Order)
class OrderAdmin(SuperuserModelAdmin):
    list_display = ["id", "token", "student", "pickup_shop", "status", "is_paid", "price", "need_by"]
    list_filter = ["pickup_shop", "status", "is_paid"]
    search_fields = ["student__username", "student__first_name", "student__last_name"]
