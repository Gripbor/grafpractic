import re

from django.shortcuts import redirect, render

from .models import ColorPalette

HEX_COLOR_PATTERN = re.compile(r'^#[0-9a-fA-F]{6}$')
DEFAULT_PALETTE_COLORS = ['#f2f2f2', '#bfbfbf', '#8c8c8c', '#595959', '#262626']


def index(request):
    return render(request, 'main/index.html')


def cotalog(request):
    palettes = ColorPalette.objects.all()
    return render(request, 'main/cotalog.html', {'palettes': palettes})


def cotalogchange(request):
    error = ''
    colors = DEFAULT_PALETTE_COLORS
    if request.method == 'POST':
        posted = {}
        for key, value in request.POST.items():
            if key.startswith('color') and key[5:].isdigit():
                posted[int(key[5:])] = value
        colors = [posted[i] for i in sorted(posted)]

        if not colors:
            error = 'Добавьте хотя бы один цвет.'
        elif len(colors) > 10:
            error = 'В палитре может быть не больше 10 цветов.'
        elif not all(HEX_COLOR_PATTERN.match(color) for color in colors):
            error = 'Каждый цвет должен быть в формате #RRGGBB.'
        else:
            ColorPalette.objects.create(colors=colors)
            return redirect('cotalog')

    return render(request, 'main/cotalogchange.html', {
        'error': error,
        'colors': colors,
    })


def cotalograndom(request):
    palettes = ColorPalette.objects.order_by('?')[:4]
    return render(request, 'main/cotalograndom.html', {'palettes': palettes})


def color(request):
    return render(request, 'main/color.html')


def info(request):
    return render(request, 'main/info.html')
