from django.contrib import admin

from .models import ColorPalette


@admin.register(ColorPalette)
class ColorPaletteAdmin(admin.ModelAdmin):
    list_display = ('id', 'colors_count', 'created_at')
    ordering = ('-created_at',)

    @admin.display(description='Количество цветов')
    def colors_count(self, obj):
        return len(obj.colors or [])
