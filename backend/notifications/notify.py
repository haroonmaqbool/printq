# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Small helpers the other apps call when something happens to an order.

from django.contrib.auth.models import User

from .models import Notification


def notify(user, message, order=None):
    Notification.objects.create(user=user, message=message, order=order)


def notify_shop(message, order=None):
    for shop_user in User.objects.filter(is_staff=True):
        notify(shop_user, message, order)
