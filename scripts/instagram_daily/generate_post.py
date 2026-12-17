#!/usr/bin/env python3
"""Gera o post diário (imagem 4:5 1080x1350 + legenda) para o @simpledobiblia."""

import json
import os
import sys
import textwrap
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BASE_DIR = Path(__file__).resolve().parent
REPO_ROOT = BASE_DIR.parent.parent
OUTPUT_DIR = REPO_ROOT / "public" / "ig-daily"
BANK_PATH = BASE_DIR / "posts_bank.json"

# Paletas minimalistas de alto contraste (rotativas por dia)
PALETTES = [
    {"name": "Dark Charcoal", "bg": "#141414", "accent": "#D4AF37", "hook": "#FFFFFF", "verse": "#E5E5E5", "muted": "#9CA3AF"},
    {"name": "Warm Paper",    "bg": "#F5F0E6", "accent": "#8B5E3C", "hook": "#1F1B18", "verse": "#3B332D", "muted": "#786B61"},
    {"name": "Deep Sage",     "bg": "#1B2620", "accent": "#A3B18A", "hook": "#F8F9FA", "verse": "#DCE3DC", "muted": "#8C9A8E"},
    {"name": "Midnight Navy", "bg": "#0F172A", "accent": "#E2C07D", "hook": "#F8FAFC", "verse": "#CBD5E1", "muted": "#64748B"},
]

DAYS_PT = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"]


def get_brazil_now() -> datetime:
    """Retorna data/hora atual no fuso America/Sao_Paulo (UTC-3)."""
    brt = timezone(timedelta(hours=-3))
    return datetime.now(brt)


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Carrega fonte TrueType disponível no Linux (GitHub Actions) ou Windows."""
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "C:/Windows/Fonts/segoeuib.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
            "C:/Windows/Fonts/georgia.ttf",
            "C:/Windows/Fonts/arial.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def generate_with_gemini(day_name: str, api_key: str) -> dict | None:
    """Opcional: gera post inédito usando Gemini API (tier gratuito) se GEMINI_API_KEY existir."""
    prompt = f"""Você é um Estrategista de Conteúdo Cristão para Instagram (@simpledobiblia).
Gere UM post de foto única + versículo para {day_name}-feira, em português do Brasil.
Regras:
- Nunca comece pelo versículo; comece por um gancho emocional curto (máx 12 palavras) que desperte identificação e compartilhamento.
- Use versículo bíblico fiel (NVI, NVT ou ARA), curto (máx 28 palavras) para caber bem em imagem 4:5.
- Retorne APENAS JSON válido com as chaves exatas:
  "theme", "hook", "verse", "reference", "caption_open", "caption_body", "prayer", "cta", "hashtags"."""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }).encode("utf-8")

    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        post = json.loads(text)
        required = {"theme", "hook", "verse", "reference", "caption_open", "caption_body", "prayer", "cta", "hashtags"}
        if required.issubset(post.keys()):
            return post
    except Exception as exc:
        print(f"[warn] Gemini fallback para banco local: {exc}", file=sys.stderr)
    return None


def pick_post(now: datetime) -> dict:
    """Escolhe post via Gemini (se configurado) ou rotaciona o banco curado."""
    day_name = DAYS_PT[now.weekday()]
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if api_key:
        generated = generate_with_gemini(day_name, api_key)
        if generated:
            return generated

    with open(BANK_PATH, "r", encoding="utf-8") as f:
        bank = json.load(f)

    day_posts = [p for p in bank if p.get("day") == day_name] or bank
    week_index = now.isocalendar().week
    return day_posts[week_index % len(day_posts)]


def render_image(post: dict, palette: dict, output_path: Path) -> None:
    """Renderiza imagem 1080x1350 (4:5) otimizada para Feed e repost em Stories."""
    width, height = 1080, 1350
    img = Image.new("RGB", (width, height), color=palette["bg"])
    draw = ImageDraw.Draw(img)

    font_tag = load_font(26, bold=True)
    font_hook = load_font(54, bold=True)
    font_verse = load_font(44, bold=False)
    font_ref = load_font(32, bold=True)
    font_handle = load_font(28, bold=False)

    # Moldura sutil interna (margem segura para Stories)
    margin = 72
    draw.rectangle(
        [margin, margin, width - margin, height - margin],
        outline=palette["accent"],
        width=2,
    )

    hook_lines = textwrap.wrap(post["hook"], width=26)
    verse_lines = textwrap.wrap(post["verse"], width=32)

    # Calcula altura total do bloco central para centralizar verticalmente
    line_h_hook = 68
    line_h_verse = 58
    block_height = (
        50  # tag
        + len(hook_lines) * line_h_hook
        + 60  # divisor
        + len(verse_lines) * line_h_verse
        + 50  # referencia
    )
    y = (height - block_height) // 2 - 20

    # Tag do tema no topo do bloco
    tag_text = post["theme"].upper()
    draw.text((width // 2, y), tag_text, fill=palette["accent"], font=font_tag, anchor="mm")
    y += 65

    # Gancho emocional
    for line in hook_lines:
        draw.text((width // 2, y), line, fill=palette["hook"], font=font_hook, anchor="mm")
        y += line_h_hook

    # Linha divisória
    y += 15
    draw.line([(width // 2 - 90, y), (width // 2 + 90, y)], fill=palette["accent"], width=3)
    y += 55

    # Versículo
    for line in verse_lines:
        draw.text((width // 2, y), line, fill=palette["verse"], font=font_verse, anchor="mm")
        y += line_h_verse

    # Referência bíblica
    y += 30
    draw.text((width // 2, y), post["reference"], fill=palette["accent"], font=font_ref, anchor="mm")

    # Handle no rodapé
    draw.text((width // 2, height - 125), "@simpledobiblia", fill=palette["muted"], font=font_handle, anchor="mm")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(output_path, format="JPEG", quality=95)


def format_caption(post: dict) -> str:
    """Monta a legenda devocional seguindo a estrutura da Skill + CTA do App."""
    return (
        f"{post['caption_open']}\n\n"
        f"{post['caption_body']}\n\n"
        f"🙏 Oração: {post['prayer']}\n\n"
        f"{post['cta']}\n\n"
        f"🎧 Leia e ouça a Bíblia narrada em tempo real no link da bio → @simpledobiblia\n\n"
        f"{post['hashtags']}"
    )


def main() -> None:
    now = get_brazil_now()
    post = pick_post(now)
    palette = PALETTES[now.timetuple().tm_yday % len(PALETTES)]

    img_path = OUTPUT_DIR / "latest.jpg"
    caption_path = OUTPUT_DIR / "latest_caption.txt"

    render_image(post, palette, img_path)
    caption_path.write_text(format_caption(post), encoding="utf-8")

    print(f"[ok] Imagem gerada: {img_path} (Paleta: {palette['name']})")
    print(f"[ok] Tema: {post['theme']} | Ref: {post['reference']}")


if __name__ == "__main__":
    main()
