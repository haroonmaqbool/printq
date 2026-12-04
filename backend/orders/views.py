# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.conf import settings
from django.http import FileResponse, Http404
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from notifications.notify import notify_shop

from .models import Order
from .pricing import calculate_price
from .serializers import OrderSerializer, QuoteSerializer


class OrderViewSet(ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "put", "delete", "head", "options"]

    def get_queryset(self):
        orders = Order.objects.select_related("student", "handout")
        if self.request.user.is_staff:
            return orders
        return orders.filter(student=self.request.user)

    def create(self, request, *args, **kwargs):
        if request.user.is_staff:
            raise PermissionDenied("Only students can place orders.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        # unpaid online orders notify the shop later, after payment
        if order.is_printable():
            notify_shop(f"New order #{order.id} (token {order.token})", order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def get_changeable_order(self):
        order = self.get_object()
        if self.request.user.is_staff:
            raise PermissionDenied("Only the student who placed the order can change it.")
        if order.status != "pending" or order.is_paid:
            raise ValidationError({"detail": "You can only change an order while it is pending and unpaid."})
        return order

    def update(self, request, *args, **kwargs):
        order = self.get_changeable_order()
        was_printable = order.is_printable()
        serializer = self.get_serializer(order, data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        # switching from online to cash puts the order in the queue, so tell the shop
        if order.is_printable() and not was_printable:
            notify_shop(f"New order #{order.id} (token {order.token})", order)
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        order = self.get_changeable_order()
        if order.file:
            order.file.delete(save=False)  # only the order's own upload, never a handout file
        order.delete()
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

    @action(detail=False, methods=["post"])
    def quote(self, request):
        serializer = QuoteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        price = calculate_price(
            data["page_to"] - data["page_from"] + 1, data["copies"], data["color"], data["binding"]
        )
        return Response({"price": str(price), "min_online_payment": settings.MIN_ONLINE_PAYMENT})
