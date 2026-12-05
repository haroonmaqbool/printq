from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("orders", "0003_pickup_shop"),
    ]

    operations = [
        migrations.AlterField(
            model_name="order",
            name="pickup_shop",
            field=models.CharField(
                choices=[("sinclair", "Sinclair"), ("s_block", "S Block"), ("cafe_store", "Cafe Shop")],
                default="s_block",
                max_length=20,
            ),
        ),
    ]
