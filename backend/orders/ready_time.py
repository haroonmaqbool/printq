# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Predicts when an order will be ready, using a straight line learned from past orders.

from datetime import timedelta

from django.utils import timezone

from .models import Order


def sheets(order):
    # x = pages to print, counting every copy
    return (order.page_to - order.page_from + 1) * order.copies


def fit_line(pickup_shop):
    # Least squares: find the line y = a + b*x that is closest to the past orders.
    # x = pages * copies, y = minutes the shop actually took.
    done = Order.objects.filter(
        pickup_shop=pickup_shop, printing_started_at__isnull=False, ready_at__isnull=False,
    )
    xs = []
    ys = []
    for order in done:
        xs.append(sheets(order))
        ys.append((order.ready_at - order.printing_started_at).total_seconds() / 60)

    # not enough data yet, or all x values are equal (no slope): use a default line
    if len(xs) < 5 or min(xs) == max(xs):
        return 1, 0.05

    x_mean = sum(xs) / len(xs)
    y_mean = sum(ys) / len(ys)

    # b = sum((x - x_mean)(y - y_mean)) / sum((x - x_mean)^2)
    top = 0
    bottom = 0
    for i in range(len(xs)):
        top += (xs[i] - x_mean) * (ys[i] - y_mean)
        bottom += (xs[i] - x_mean) ** 2
    b = top / bottom
    a = y_mean - b * x_mean
    return a, b


def predict_minutes(order, a, b):
    # never less than 1 minute
    return max(1, a + b * sheets(order))


def queue_estimates():
    # Orders wait behind jobs at their own pickup shop.
    queue = Order.objects.filter(status__in=["pending", "printing"]).order_by("need_by", "created_at")

    estimates = {}
    lines = {}
    totals = {}
    now = timezone.now()
    for order in queue:
        shop = order.pickup_shop
        if shop not in lines:
            lines[shop] = fit_line(shop)
            totals[shop] = 0
        totals[shop] += predict_minutes(order, *lines[shop])
        estimates[order.id] = now + timedelta(minutes=totals[shop])
    return estimates
