# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Checks order forms and works out the price on the server.

from datetime import time

from django.utils import timezone
from rest_framework import serializers

from . import ready_time
from .models import Order
from .pdf import count_pdf_pages
from .pricing import calculate_price, next_token


class OrderSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True, required=False)
    copies = serializers.IntegerField(min_value=1, max_value=50, required=False)

    student = serializers.CharField(source="student.username", read_only=True)
    student_name = serializers.CharField(source="student.get_full_name", read_only=True)
    file_name = serializers.CharField(source="file.name", read_only=True)
    handout_title = serializers.CharField(source="handout.title", default=None, read_only=True)
    handout_course = serializers.CharField(source="handout.course_code", default=None, read_only=True)
    pickup_shop_name = serializers.CharField(source="get_pickup_shop_display", read_only=True)
    estimated_ready_at = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id", "student", "student_name", "file", "file_name", "handout", "handout_title", "handout_course",
            "total_pages", "page_from", "page_to", "copies", "color", "double_sided", "binding",
            "need_by", "pickup_shop", "pickup_shop_name", "price", "token", "status", "is_paid",
            "printing_started_at", "ready_at", "estimated_ready_at", "created_at", "updated_at",
        ]
        read_only_fields = [
            "total_pages", "price", "token", "status", "is_paid",
            "printing_started_at", "ready_at", "created_at", "updated_at",
        ]

    def get_estimated_ready_at(self, order):
        # work out the whole queue once per request, not once per order
        if "estimates" not in self.context:
            self.context["estimates"] = ready_time.queue_estimates()
        return self.context["estimates"].get(order.id)

    def validate_need_by(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("The need-by time must be in the future.")
        # the print shops are open from 8:00 am to 5:00 pm (campus time)
        campus_time = timezone.localtime(value).time()
        if campus_time < time(8, 0) or campus_time > time(17, 0):
            raise serializers.ValidationError("Choose a time between 8:00 am and 5:00 pm, when the shops are open.")
        return value

    def validate(self, data):
        file = data.get("file")
        handout = data.get("handout")

        if self.instance is None and "pickup_shop" not in data:
            raise serializers.ValidationError({"pickup_shop": "Choose a pickup shop."})

        if self.instance:
            # when editing, the file or handout stays the same
            if "file" in data or "handout" in data:
                raise serializers.ValidationError("You can't change the file of an existing order.")
            # DRF treats absent multipart checkboxes as false. An edit may omit them.
            for option in ("color", "double_sided"):
                if option not in self.initial_data:
                    data.pop(option, None)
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
        data["total_pages"] = total_pages
        copies = data.get("copies", getattr(self.instance, "copies", 1))
        color = data.get("color", getattr(self.instance, "color", False))
        binding = data.get("binding", getattr(self.instance, "binding", "none"))
        price = calculate_price(pages, copies, color, binding)
        if price >= 10 ** 12:
            raise serializers.ValidationError("The total is too high. Reduce the page range or number of copies.")
        data["price"] = price
        return data

    def create(self, data):
        data["student"] = self.context["request"].user
        data["created_at"] = timezone.now()
        data["token"] = next_token(timezone.localdate(data["created_at"]))
        return super().create(data)


class PdfCheckSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate(self, data):
        try:
            data["total_pages"] = count_pdf_pages(data["file"])
        except serializers.ValidationError as error:
            raise serializers.ValidationError({"file": error.detail}) from error
        return data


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
