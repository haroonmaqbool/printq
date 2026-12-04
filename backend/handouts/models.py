# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.contrib.auth.models import User
from django.db import models


class Handout(models.Model):
    # a class handout (e.g. a lab manual) uploaded once, ordered by many students
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name="handouts")
    course_code = models.CharField(max_length=20)  # saved in uppercase, e.g. CS-301
    title = models.CharField(max_length=100)
    file = models.FileField(upload_to="handouts/")
    total_pages = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.course_code} - {self.title}"
