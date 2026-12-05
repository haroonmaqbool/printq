from django.db import migrations, models
from django.db.models import F, Value
from django.db.models.functions import Replace


SHOP_RENAMES = [
    ("sinclair", "Sinclair", "E Block"),
    ("cafe_store", "Cafe Store", "Cafe Shop"),
]


def rename_ready_notices(apps, schema_editor, *, reverse=False):
    notifications = apps.get_model("notifications", "Notification").objects.using(schema_editor.connection.alias)
    for shop, old, new in SHOP_RENAMES:
        if reverse:
            old, new = new, old
        old_suffix = f" is ready for pickup at {old}."
        new_suffix = f" is ready for pickup at {new}."
        notifications.filter(
            order__pickup_shop=shop, user_id=F("order__student_id"), message__endswith=old_suffix,
        ).update(message=Replace("message", Value(old_suffix), Value(new_suffix)))


def restore_ready_notices(apps, schema_editor):
    rename_ready_notices(apps, schema_editor, reverse=True)


class Migration(migrations.Migration):
    dependencies = [
        ("orders", "0003_pickup_shop"),
        ("notifications", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="order",
            name="pickup_shop",
            field=models.CharField(
                choices=[("sinclair", "E Block"), ("s_block", "S Block"), ("cafe_store", "Cafe Shop")],
                default="s_block",
                max_length=20,
            ),
        ),
        migrations.RunPython(rename_ready_notices, restore_ready_notices),
    ]
