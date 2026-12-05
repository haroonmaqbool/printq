# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Shop side: print queue, status changes, prices and stats.

from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from notifications.notify import notify
from orders.models import Order, orders_for, shop_of
from orders.serializers import OrderSerializer

from .models import PriceSetting
from .serializers import PriceSettingSerializer, StatusSerializer

# the only allowed move for each status
NEXT_STATUS = {"pending": "printing", "printing": "ready", "ready": "collected"}


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def locations(request):
    return Response([{"code": code, "name": name} for code, name in Order.SHOP_CHOICES])


@api_view(["GET"])
@permission_classes([IsAdminUser])
def queue(request):
    orders = orders_for(request.user, Order.objects).filter(status__in=["pending", "printing"]).order_by("need_by", "created_at")
    return Response(OrderSerializer(orders, many=True).data)


@api_view(["PATCH"])
@permission_classes([IsAdminUser])
def change_status(request, pk):
    authorized_orders = orders_for(request.user, Order.objects.select_related("student"))
    order = get_object_or_404(authorized_orders, pk=pk)
    serializer = StatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    new_status = serializer.validated_data["status"]

    # orders only move one step: pending -> printing -> ready -> collected
    if NEXT_STATUS.get(order.status) != new_status:
        return Response({"detail": "Status can only move forward one step."}, status=status.HTTP_400_BAD_REQUEST)

    now = timezone.now()
    updates = {"status": new_status, "updated_at": now}
    if new_status == "printing":
        updates["printing_started_at"] = now
    elif new_status == "ready":
        updates["ready_at"] = now
    elif new_status == "collected":
        updates["is_paid"] = True  # cash is paid when the student collects

    with transaction.atomic():
        updated = authorized_orders.filter(pk=pk, status=order.status, pickup_shop=order.pickup_shop).update(**updates)
        if not updated:
            return Response({"detail": "This order has changed. Refresh the queue."}, status=status.HTTP_409_CONFLICT)
        order.refresh_from_db()
        if new_status == "printing":
            notify(order.student, f"{order} is being printed.", order)
        elif new_status == "ready":
            notify(order.student, f"{order} is ready for pickup at {order.get_pickup_shop_display()}.", order)
    return Response(OrderSerializer(order).data)


@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def prices(request):
    price_setting = PriceSetting.get_prices()
    if request.method == "GET":
        return Response(PriceSettingSerializer(price_setting).data)

    # students may read the prices, only the shop may change them
    if not (request.user.is_superuser or shop_of(request.user)):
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
