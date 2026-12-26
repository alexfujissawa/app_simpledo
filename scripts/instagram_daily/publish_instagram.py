#!/usr/bin/env python3
"""Publica a imagem e legenda geradas no Instagram via Meta Graph API (v21.0)."""

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
REPO_ROOT = BASE_DIR.parent.parent
CAPTION_PATH = REPO_ROOT / "public" / "ig-daily" / "latest_caption.txt"
GRAPH_BASE = "https://graph.facebook.com/v21.0"


def resolve_image_url() -> str:
    """Resolve a URL pública HTTPS da imagem para a Meta baixar."""
    explicit = os.getenv("PUBLIC_IMAGE_URL", "").strip()
    if explicit:
        return explicit

    repo = os.getenv("GITHUB_REPOSITORY", "").strip()
    branch = os.getenv("GITHUB_REF_NAME", "main").strip() or "main"
    if repo:
        ts = int(time.time())
        return f"https://raw.githubusercontent.com/{repo}/{branch}/public/ig-daily/latest.jpg?t={ts}"

    raise ValueError(
        "Defina PUBLIC_IMAGE_URL (ex: https://seu-dominio/ig-daily/latest.jpg) "
        "ou execute dentro do GitHub Actions com repositório público."
    )


def graph_request(endpoint: str, params: dict, method: str = "GET") -> dict:
    """Executa requisição GET ou POST para a Meta Graph API usando stdlib."""
    encoded = urllib.parse.urlencode(params)
    url = f"{GRAPH_BASE}/{endpoint}"
    if method == "GET":
        req = urllib.request.Request(f"{url}?{encoded}", method="GET")
    else:
        req = urllib.request.Request(url, data=encoded.encode("utf-8"), method="POST")

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Meta API HTTP {err.code} em {endpoint}: {body}") from err


def wait_for_container(creation_id: str, access_token: str, timeout_s: int = 60) -> None:
    """Aguarda o processamento da mídia pela Meta antes de publicar."""
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        data = graph_request(
            creation_id,
            {"fields": "status_code", "access_token": access_token},
            method="GET",
        )
        status = data.get("status_code")
        if status == "FINISHED":
            return
        if status in {"ERROR", "EXPIRED"}:
            raise RuntimeError(f"Erro ao processar mídia na Meta: {data}")
        time.sleep(3)
    raise TimeoutError("Tempo limite aguardando processamento da mídia na Meta.")


def publish(dry_run: bool = False) -> None:
    if not CAPTION_PATH.exists():
        raise FileNotFoundError(f"Legenda não encontrada em {CAPTION_PATH}. Rode generate_post.py antes.")

    caption = CAPTION_PATH.read_text(encoding="utf-8").strip()
    image_url = resolve_image_url()

    if dry_run:
        print("[dry-run] IMAGE_URL:", image_url)
        print("[dry-run] CAPTION:\n" + caption)
        return

    access_token = os.getenv("IG_ACCESS_TOKEN", "").strip()
    ig_user_id = os.getenv("IG_USER_ID", "").strip()
    if not access_token or not ig_user_id:
        raise ValueError("Defina as variáveis de ambiente IG_ACCESS_TOKEN e IG_USER_ID.")

    create_data = graph_request(
        f"{ig_user_id}/media",
        {"image_url": image_url, "caption": caption, "access_token": access_token},
        method="POST",
    )
    if "id" not in create_data:
        raise RuntimeError(f"Falha ao criar container: {create_data}")

    creation_id = create_data["id"]
    print(f"[ok] Container criado: {creation_id}")

    wait_for_container(creation_id, access_token)

    pub_data = graph_request(
        f"{ig_user_id}/media_publish",
        {"creation_id": creation_id, "access_token": access_token},
        method="POST",
    )
    if "id" not in pub_data:
        raise RuntimeError(f"Falha ao publicar post: {pub_data}")

    print(f"[ok] Post publicado no Instagram! ID: {pub_data['id']}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Apenas exibe URL e legenda sem publicar.")
    args = parser.parse_args()
    try:
        publish(dry_run=args.dry_run)
    except Exception as exc:
        print(f"[erro] {exc}", file=sys.stderr)
        sys.exit(1)
