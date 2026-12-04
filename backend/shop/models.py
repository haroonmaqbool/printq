# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models

positive = [MinValueValidator(Decimal("0.01"))]


class PriceSetting(models.Model):
    # there is only one row (pk = 1), the shop edits it from the prices page
    bw_per_page = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("10.00"), validators=positive)
    color_per_page = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("20.00"), validators=positive)
    staple_price = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("10.00"), validators=positive)
    spiral_price = models.DecimalField(max_digits=8, decimal_places=2, default=Decimal("60.00"), validators=positive)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return "Shop prices"

    @classmethod
    def get_prices(cls):
        prices, _ = cls.objects.get_or_create(pk=1)
        return prices
