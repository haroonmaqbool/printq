# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Serializers for the prices page and the status change.

from rest_framework import serializers

from orders.models import Order

from .models import PriceSetting


class PriceSettingSerializer(serializers.ModelSerializer):
    # the model validators reject 0 and negative prices
    class Meta:
        model = PriceSetting
        fields = ["bw_per_page", "color_per_page", "staple_price", "spiral_price", "updated_at"]
        read_only_fields = ["updated_at"]
        # the shop sends all four prices every time it saves
        extra_kwargs = {
            "bw_per_page": {"required": True},
            "color_per_page": {"required": True},
            "staple_price": {"required": True},
            "spiral_price": {"required": True},
        }


class StatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.STATUS_CHOICES)
