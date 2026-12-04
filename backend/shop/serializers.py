# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Prices serializer, used by the prices page.

from rest_framework import serializers

from .models import PriceSetting


class PriceSettingSerializer(serializers.ModelSerializer):
    # the model validators (minimum 0.01) are applied automatically, so 0 or negative gives 400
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
