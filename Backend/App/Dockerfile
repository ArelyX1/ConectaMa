# Imagen del backend ConectaMa.
# Compila rust_services (Argon2id + AES-256-GCM) y lo instala como modulo Python.

FROM rust:1.95-slim AS rust-builder
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3-dev \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /build
COPY rust_services/Cargo.toml ./Cargo.toml
COPY rust_services/Cargo.lock ./Cargo.lock
COPY rust_services/src ./src
RUN cargo build --release


FROM python:3.13-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq5 curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Modulo Rust compartido.
COPY --from=rust-builder /build/target/release/librust_services.so \
    /usr/local/lib/python3.13/site-packages/rust_services.so

COPY . .
RUN useradd --create-home --uid 10001 app \
    && chown -R app:app /app
USER app

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl -fsS http://127.0.0.1:8000/health/live || exit 1

CMD ["uvicorn", "gateway.app:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
