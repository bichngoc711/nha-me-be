FROM postgres:16-alpine

ENV PGUSER="postgres"
ENV POSTGRES_USER="postgres"
ENV POSTGRES_PASSWORD="wms123"
ENV POSTGRES_DB="postgres"

EXPOSE 5432

COPY init.sql /docker-entrypoint-initdb.d/

# VOLUME /var/lib/postgresql/data