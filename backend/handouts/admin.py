# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib import admin

from .models import Handout


@admin.register(Handout)
class HandoutAdmin(admin.ModelAdmin):
    list_display = ["id", "course_code", "title", "total_pages", "uploaded_by", "created_at"]
    search_fields = ["course_code", "title"]
