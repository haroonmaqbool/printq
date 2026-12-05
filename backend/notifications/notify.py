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
    # tell the shop the order will be collected from (and the admin)
    for shop_user in User.objects.filter(is_staff=True):
        if shop_of(shop_user) in [None, order.pickup_shop]:
            notify(shop_user, message, order)
