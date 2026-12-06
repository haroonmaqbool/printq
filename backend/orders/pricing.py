# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Price and daily token helpers for orders.

from decimal import Decimal

from django.db.models import Max

from shop.models import PriceSetting

from .models import DailyPickupSequence, Order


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


def next_token(day):
    # Called inside the order creation transaction. Existing orders include
    # orders placed before the sequence was introduced and orders entered in admin.
    sequence, _ = DailyPickupSequence.objects.get_or_create(day=day, defaults={"last_token": 0})
    last_order_token = Order.objects.filter(created_at__date=day).aggregate(Max("token"))["token__max"] or 0
    sequence.last_token = max(sequence.last_token, last_order_token) + 1
    sequence.save(update_fields=["last_token"])
    return sequence.last_token
