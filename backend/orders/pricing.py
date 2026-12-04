# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Price and daily token helpers for orders.

from decimal import Decimal

from django.db.models import Max
from django.utils import timezone

from shop.models import PriceSetting

from .models import Order


def calculate_price(pages, copies, color, binding):
    prices = PriceSetting.get_prices()
    rate = prices.color_per_page if color else prices.bw_per_page

    if binding == "staple":
        binding_cost = prices.staple_price
    elif binding == "spiral":
        binding_cost = prices.spiral_price
    else:
        binding_cost = Decimal("0")

    return pages * copies * rate + binding_cost * copies


def next_token():
    # tokens restart from 1 every day
    today = timezone.localdate()
    last = Order.objects.filter(created_at__date=today).aggregate(Max("token"))["token__max"]
    if last is None:
        last = 0
    return last + 1
