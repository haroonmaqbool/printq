from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import migrations, models
from django.utils import timezone


def update_standard_price(apps, schema_editor):
    prices = apps.get_model("shop", "PriceSetting")
    prices.objects.using(schema_editor.connection.alias).filter(
        pk=1, bw_per_page=Decimal("5.00"),
    ).update(bw_per_page=Decimal("10.00"), updated_at=timezone.now())


class Migration(migrations.Migration):
    dependencies = [("shop", "0001_initial")]

    operations = [
        migrations.AlterField(
            model_name="pricesetting",
            name="bw_per_page",
            field=models.DecimalField(
                decimal_places=2, default=Decimal("10.00"), max_digits=8,
                validators=[MinValueValidator(Decimal("0.01"))],
            ),
        ),
        # Reversing the schema default should leave the shop's current rate intact.
        migrations.RunPython(update_standard_price, migrations.RunPython.noop),
    ]
