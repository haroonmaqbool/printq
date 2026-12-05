# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Small helpers the other apps call when something happens to an order.

from django.contrib.auth.models import User
from django.db.models import Q

from orders.models import SHOP_LOGINS

from .models import Notification


def notify(user, message, order=None):
    Notification.objects.create(user=user, message=message, order=order)


def notify_shop(message, order, *, reassigned=False):
    usernames = [username for username, shop in SHOP_LOGINS.items() if shop == order.pickup_shop]
    recipients = Q(username__in=usernames, is_superuser=False)
    if reassigned:
        Notification.objects.filter(order=order, user__is_staff=True, user__is_superuser=False).delete()
    else:
        recipients |= Q(is_superuser=True)

    for user in User.objects.filter(recipients, is_staff=True, is_active=True):
        notify(user, message, order)
