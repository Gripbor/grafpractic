from django.shortcuts import render


def index(request):
    return render(request, 'main/index.html')


def cotalog(request):
    return render(request, 'main/cotalog.html')


def color(request):
    return render(request, 'main/color.html')


def info(request):
    return render(request, 'main/info.html')
