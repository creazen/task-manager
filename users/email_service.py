from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string




def send_email(
    subject,
    recipient,
    text_template,
    html_template=None,
    context=None,
):

    if context is None:
        context = {}

    text_content = render_to_string(
        text_template,
        context,
    )

    email = EmailMultiAlternatives(
        subject=subject,
        body=text_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[recipient],
    )

    if html_template:

        html_content = render_to_string(
            html_template,
            context,
        )

        email.attach_alternative(
            html_content,
            "text/html",
        )

    return email.send()


def send_welcome_email(user):

    context = {
        "username": user.username,
        "login_url": "http://127.0.0.1:8000/",
    }

    return send_email(
        subject="Welcome to Task Manager",
        recipient=user.email,
        text_template="emails/welcome.txt",
        html_template="emails/welcome.html",
        context=context,
    )




