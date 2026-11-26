#!/bin/sh

set -e

echo "======================================="
echo "Running Django migrations..."
echo "======================================="

python manage.py migrate --noinput


echo "======================================="
echo "Collecting static files..."
echo "======================================="

python manage.py collectstatic --noinput


echo "======================================="
echo "Starting Gunicorn..."
echo "======================================="

exec gunicorn config.wsgi:application \
    --bind 0.0.0.0:${PORT:~8000} \
    --workers 3 \
    --timeout 120
