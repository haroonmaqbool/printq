# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# A user can only see and update their own notifications.

from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response

from orders.models import Order, orders_for

from .models import Notification
from .serializers import NotificationSerializer


def visible_notifications(user):
    orders = orders_for(user, Order.objects)
    return Notification.objects.filter(Q(order__isnull=True) | Q(order__in=orders), user=user)


@api_view(["GET"])
def notification_list(request):
    notifications = visible_notifications(request.user)
    if request.query_params.get("unread") == "true":
        notifications = notifications.filter(is_read=False)
    return Response(NotificationSerializer(notifications, many=True).data)


@api_view(["PATCH"])
def mark_read(request, pk):
    notification = get_object_or_404(visible_notifications(request.user), pk=pk)
    notification.is_read = True
    notification.save()
    return Response(NotificationSerializer(notification).data)
