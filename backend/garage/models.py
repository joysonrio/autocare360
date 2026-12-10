from django.conf import settings
from django.db import models


class Vehicle(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    name = models.CharField(max_length=120)
    number = models.CharField(max_length=32)
    year = models.PositiveSmallIntegerField()
    fuel = models.CharField(max_length=12, choices=[(kind, kind) for kind in (
        "Petrol", "Diesel", "Electric", "Hybrid", "CNG",
    )])
    mileage = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["owner", "number"], name="unique_owner_vehicle_number"),
        ]
        ordering = ["id"]


class Maintenance(models.Model):
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE)
    service = models.CharField(max_length=120)
    date = models.DateField()
    next_date = models.DateField(null=True, blank=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=9, choices=[
        ("Pending", "Pending"), ("Completed", "Completed"),
    ], default="Pending")

    class Meta:
        ordering = ["id"]


class ModuleRecord(models.Model):
    class Module(models.TextChoices):
        PLATES = "plates", "Number Plate Recognition"
        RENTAL = "rental", "Car Rental"
        EMERGENCY = "emergency", "Emergency Alerts"
        TWIN = "twin", "Vehicle Digital Twin"
        INVOICE = "invoice", "Service Invoice Analyzer"

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE)
    module = models.CharField(max_length=12, choices=Module.choices)
    inputs = models.JSONField()
    result = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-id"]
