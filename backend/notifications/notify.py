# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Small helpers the other apps call when something happens to an order.

from django.contrib.auth.models import User

from orders.models import shop_of

from .models import Notification


def notify(user, message, order=None):
    Notification.objects.create(user=user, message=message, order=order)


def notify_shop(message, order):
    # tell the staff of the order's pickup shop, and the admin
    for user in User.objects.filter(is_staff=True, is_active=True):
        if user.is_superuser or shop_of(user) == order.pickup_shop:
            notify(user, message, order)
