from django.db import models


class ColorPalette(models.Model):
    name = models.CharField(max_length=100, blank=True, default='')
    colors = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Палитра {self.pk}'
