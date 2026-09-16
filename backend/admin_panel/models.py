from django.db import models
from authentication.models import User


class AuditLog(models.Model):
    ACTIONS = [
        ('approve_property', 'Approve Property'),
        ('reject_property', 'Reject Property'),
        ('approve_document', 'Approve Document'),
        ('reject_document', 'Reject Document'),
        ('ban_user', 'Ban User'),
    ]

    admin = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=50, choices=ACTIONS)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.admin.username} - {self.action}"