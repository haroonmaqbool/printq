# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Checks order forms and works out the price on the server.

from django.conf import settings
from django.utils import timezone
from rest_framework import serializers

from .models import Order
from .pdf import count_pdf_pages
from .pricing import calculate_price, next_token


class OrderSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True, required=False)
    copies = serializers.IntegerField(min_value=1, max_value=50, default=1)

    student = serializers.CharField(source="student.username", read_only=True)
    file_name = serializers.CharField(source="file.name", read_only=True)
    handout_title = serializers.CharField(source="handout.title", default=None, read_only=True)
    handout_course = serializers.CharField(source="handout.course_code", default=None, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "student", "file", "file_name", "handout", "handout_title", "handout_course",
            "total_pages", "page_from", "page_to", "copies", "color", "double_sided", "binding",
            "need_by", "price", "token", "status", "payment_method", "is_paid",
            "printing_started_at", "ready_at", "created_at", "updated_at",
        ]
        read_only_fields = [
            "total_pages", "price", "token", "status", "is_paid",
            "printing_started_at", "ready_at", "created_at", "updated_at",
        ]

    def validate_need_by(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("The need-by time must be in the future.")
        return value

    def validate(self, data):
        file = data.get("file")
        handout = data.get("handout")

        if self.instance:
            # when editing, the file or handout stays the same
            if file or handout:
                raise serializers.ValidationError("You can't change the file of an existing order.")
            total_pages = self.instance.total_pages
        elif file and handout:
            raise serializers.ValidationError("Choose either your own file or a handout, not both.")
        elif file:
            total_pages = count_pdf_pages(file)
        elif handout:
            total_pages = handout.total_pages
        else:
            raise serializers.ValidationError("Upload a file or choose a handout.")

        page_from = data["page_from"]
        page_to = data["page_to"]
        if page_from < 1 or page_from > page_to or page_to > total_pages:
            raise serializers.ValidationError(f"Pages must be from 1 to {total_pages}, and 'from' can't be after 'to'.")

        pages = page_to - page_from + 1
        price = calculate_price(pages, data["copies"], data.get("color", False), data.get("binding", "none"))

        if data.get("payment_method") == "online" and price < settings.MIN_ONLINE_PAYMENT:
            raise serializers.ValidationError(
                f"Online payment needs at least Rs {settings.MIN_ONLINE_PAYMENT}. Choose cash instead."
            )

        data["total_pages"] = total_pages
        data["price"] = price
        return data

    def create(self, data):
        data["student"] = self.context["request"].user
        data["token"] = next_token()
        return super().create(data)


class QuoteSerializer(serializers.Serializer):
    # live price preview for the new order form
    page_from = serializers.IntegerField(min_value=1, max_value=5000)
    page_to = serializers.IntegerField(min_value=1, max_value=5000)
    copies = serializers.IntegerField(min_value=1, max_value=50, default=1)
    color = serializers.BooleanField(default=False)
    binding = serializers.ChoiceField(choices=Order.BINDING_CHOICES, default="none")

    def validate(self, data):
        if data["page_from"] > data["page_to"]:
            raise serializers.ValidationError("'From' page can't be after 'to' page.")
        return data
