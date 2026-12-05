# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Shop side: print queue, handout batches, status changes, prices and stats.

from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from notifications.notify import notify
from orders.models import Order, orders_for
from orders.serializers import OrderSerializer

from .models import PriceSetting
from .serializers import PriceSettingSerializer, StatusSerializer

# the only allowed move for each status
NEXT_STATUS = {"pending": "printing", "printing": "ready", "ready": "collected"}


@api_view(["GET"])
@permission_classes([IsAdminUser])
def queue(request):
    orders = orders_for(request.user, Order.objects).filter(status__in=["pending", "printing"]).order_by("need_by", "created_at")
    return Response(OrderSerializer(orders, many=True).data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def batches(request):
    # pending handout orders grouped by handout (like GROUP BY in SQL),
    # so the shop can print them together
    batches = (
        orders_for(request.user, Order.objects).filter(status="pending", handout__isnull=False)
        .values("handout", "handout__course_code", "handout__title")
        .annotate(orders=Count("id"), total_copies=Sum("copies"))
    )
    return Response(list(batches))


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def change_status(request, pk):
    order = get_object_or_404(orders_for(request.user, Order.objects), pk=pk)
    serializer = StatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    new_status = serializer.validated_data["status"]

    now = timezone.now()
    changes = {"status": new_status, "updated_at": now}
    message = None
    if new_status == "printing":
        changes["printing_started_at"] = now
        message = f"{order} is being printed."
    elif new_status == "ready":
        changes["ready_at"] = now
        message = f"{order} is ready for pickup at {order.get_pickup_shop_display()}."
    elif new_status == "collected":
        changes["is_paid"] = True

    with transaction.atomic():
        if NEXT_STATUS.get(order.status) != new_status or not Order.objects.filter(
            pk=pk, status=order.status,
        ).update(**changes):
            return Response({"detail": "Status can only move forward one step."}, status=status.HTTP_400_BAD_REQUEST)
        order.refresh_from_db()
        if message:
            notify(order.student, message, order)
    return Response(OrderSerializer(order).data)


@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def prices(request):
    price_setting = PriceSetting.get_prices()
    if request.method == "GET":
        return Response(PriceSettingSerializer(price_setting).data)

    # students may read the prices, only the shop may change them
    if not request.user.is_staff:
        raise PermissionDenied("Only the shop can change prices.")
    serializer = PriceSettingSerializer(price_setting, data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def stats(request):
    today = timezone.localdate()
    data = []
    for i in range(7):
        day = today - timedelta(days=6 - i)  # oldest day first
        day_orders = orders_for(request.user, Order.objects).filter(created_at__date=day)
        revenue = day_orders.filter(is_paid=True).aggregate(total=Sum("price"))["total"] or Decimal("0")
        data.append(
            {
                "date": day.isoformat(),
                "orders": day_orders.count(),
                "revenue": f"{revenue:.2f}",
            }
        )
    return Response(data)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def shop_totals(request):
    # only the admin sees every shop side by side, a shop only sees its own stats
    if not request.user.is_superuser:
        raise PermissionDenied("Only the admin can see every shop.")
    data = []
    for code, name in Order.SHOP_CHOICES:
        shop_orders = Order.objects.filter(pickup_shop=code)
        revenue = shop_orders.filter(is_paid=True).aggregate(total=Sum("price"))["total"] or Decimal("0")
        data.append({"shop": name, "orders": shop_orders.count(), "revenue": f"{revenue:.2f}"})
    return Response(data)
