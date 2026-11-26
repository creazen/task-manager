from django.shortcuts import render
from django.contrib.auth.decorators import login_required


def login_page(request):
    return render(request, "login.html")


def dashboard_page(request):
    return render(request, "dashboard.html")



def create_task_page(request):
    return render(request, "create_task.html")

def edit_task_page(request):
    return render(request, "edit_task.html")

def register_page(request):

    return render(request, "register.html")

def profile_page(request):
    return render(request,"profile.html")


def settings_page(request):
    return render(request,"settings.html")

def meditation_page(request):
    return render(request,"meditation.html")

def mythanks_page(request):
    return render(request,"mythanks.html")

def bonus_page(request):
    return render(request,"bonus.html")


def visitor_wall(request):
    return render(request,"visitor_wall.html")

def final_thanks(request):
    return render(request,"final_thanks.html")


def forgot_password_page(request):
    return render(
        request,
        "auth/forgot_password.html",
    )




def error_400(request, exception):
    return render(request, "errors/400.html", status=400)


def error_403(request, exception):
    return render(request, "errors/403.html", status=403)


def error_404(request, exception):
    return render(request, "errors/404.html", status=404)


def error_500(request):
    return render(request, "errors/500.html", status=500)
