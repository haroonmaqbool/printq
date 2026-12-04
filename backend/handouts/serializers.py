# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Validates handout uploads and shapes the handout JSON.

import re

from rest_framework import serializers

from orders.pdf import count_pdf_pages

from .models import Handout


class HandoutSerializer(serializers.ModelSerializer):
    uploaded_by = serializers.CharField(source="uploaded_by.username", read_only=True)
    is_mine = serializers.SerializerMethodField()
    file = serializers.FileField(write_only=True)

    class Meta:
        model = Handout
        fields = ["id", "course_code", "title", "file", "total_pages", "uploaded_by", "created_at", "is_mine"]
        read_only_fields = ["id", "total_pages", "created_at"]

    def get_is_mine(self, handout):
        return handout.uploaded_by == self.context["request"].user

    def validate_course_code(self, value):
        value = value.strip().upper()
        if not re.match(r"^[A-Z]+-\d+$", value):
            raise serializers.ValidationError("Course code must look like CS-301.")
        return value

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Title cannot be blank.")
        return value

    def validate(self, data):
        # also checks it is a real PDF under 10 MB
        data["total_pages"] = count_pdf_pages(data["file"])
        return data
