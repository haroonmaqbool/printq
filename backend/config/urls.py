# PrintQ - Web Application Development course project
# Team: Haroon Maqbool, Muhammad
# Written by: Haroon Maqbool
#
# Main URL file. Each app adds its own urls under /api/ as we build it.

from django.contrib import admin
from django.urls import path

urlpatterns = [
    path("admin/", admin.site.urls),
]
