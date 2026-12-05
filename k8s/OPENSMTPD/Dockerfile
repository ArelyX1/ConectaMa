# Imagen mínima de OpenSMTPD para relay de salida (Alpine ~10 MB comprimida).
# Construir desde este directorio:
#   docker build -t nervyai-smtpd:latest .
FROM alpine:3.21

RUN apk add --no-cache opensmtpd ca-certificates tzdata \
    && mkdir -p /etc/smtpd /var/empty

COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod 0755 /usr/local/bin/entrypoint.sh

EXPOSE 25 587
STOPSIGNAL SIGTERM

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
