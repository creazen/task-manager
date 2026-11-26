from django.db import models
from django.contrib.auth.models import User

# Create your models here.
from django.conf import settings



class Profile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )

    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)

    cover = models.ImageField(upload_to="cover/",blank=True,null=True)



class UserSettings(models.Model):

    user = models.OneToOneField(User,on_delete=models.CASCADE,related_name="settings")


    dark_mode = models.BooleanField(default=False)

    theme = models.CharField(max_length=30,default="light")

    custom_background = models.FileField(upload_to="background/",blank=True,null=True)

    in_app_notifications = models.BooleanField(default=True)

    browser_notifications = models.BooleanField(default=False)

    email_notifications = models.BooleanField(default=True) 

    def __str__(self):
        return f"{self.user.username}'s Profile"

