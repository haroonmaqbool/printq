# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib import admin

from config.admin import SuperuserModelAdmin

from .models import Notification


@admin.register(Notification)
class NotificationAdmin(SuperuserModelAdmin):
    list_display = ["id", "user", "message", "is_read", "created_at"]
