# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.db import transaction
from django.http import FileResponse, Http404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from handouts.models import Handout
from notifications.notify import notify_shop

from .models import Order, orders_for
from .pricing import calculate_price
from .serializers import OrderSerializer, PdfCheckSerializer, QuoteSerializer


class OrderViewSet(ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_queryset(self):
        orders = Order.objects.select_related("student", "handout")
        if self.action == "list" and self.request.query_params.get("status"):
            orders = orders.filter(status=self.request.query_params["status"])
        return orders_for(self.request.user, orders)

    def create(self, request, *args, **kwargs):
        if request.user.is_staff or request.user.is_superuser:
            raise PermissionDenied("Only students can place orders.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = None
        try:
            with transaction.atomic():
                handout = serializer.validated_data.get("handout")
                if handout and not Handout.objects.filter(pk=handout.pk).exists():
                    raise ValidationError({"handout": "This handout is no longer available."})
                order = serializer.save()
                notify_shop(f"New order #{order.id} (token {order.token})", order)
        except Exception:
            if order and order.file:
                order.file.delete(save=False)
            raise
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def get_changeable_order(self):
        order = self.get_object()
        if self.request.user.is_staff or self.request.user.is_superuser:
            raise PermissionDenied("Only the student who placed the order can change it.")
        if order.status != "pending":
            raise ValidationError({"detail": "You can only change an order while it is pending."})
        return order

    def update(self, request, *args, **kwargs):
        data = request.data
        with transaction.atomic():
            order = self.get_changeable_order()
            previous_shop = order.pickup_shop
            serializer = self.get_serializer(order, data=data)
            serializer.is_valid(raise_exception=True)
            saved = serializer.save()
            if saved.pickup_shop != previous_shop:
                notify_shop(f"{saved} was moved to your shop.", saved)
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        with transaction.atomic():
            order = self.get_changeable_order()
            order.delete()
            if order.file:
                storage, name = order.file.storage, order.file.name
                transaction.on_commit(lambda: storage.delete(name), robust=True)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get"])
    def file(self, request, pk=None):
        order = self.get_object()
        stored_file = order.file
        if not stored_file and order.handout:
            stored_file = order.handout.file
        if not stored_file:
            raise Http404("This order has no file.")
        try:
            file = stored_file.open("rb")
        except FileNotFoundError:
            raise Http404("This order has no file.")
        return FileResponse(file, as_attachment=True, filename=stored_file.name.split("/")[-1])

    @action(detail=False, methods=["post"], url_path="check-pdf")
    def check_pdf(self, request):
        if request.user.is_staff:
            raise PermissionDenied("Only students can check a PDF for ordering.")
        serializer = PdfCheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response({"total_pages": serializer.validated_data["total_pages"]})

    @action(detail=False, methods=["post"])
    def quote(self, request):
        serializer = QuoteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        price = calculate_price(
            data["page_to"] - data["page_from"] + 1, data["copies"], data["color"], data["binding"]
        )
        return Response({"price": str(price)})
