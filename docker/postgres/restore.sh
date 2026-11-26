#!/bin/bash

set -e

echo "======================================="
echo "Restoring Task Manager database..."
echo "======================================="

pg_restore \
    --username="$POSTGRES_USER" \
    --dbname="$POSTGRES_DB" \
    --no-owner \
    --no-acl \
    --exit-on-error \
    /backup/task_manager_backup.dump

echo "======================================="
echo "Database restored successfully."
echo "======================================="