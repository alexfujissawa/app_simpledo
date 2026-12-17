import asyncio
import json
import re
import edge_tts

TEXT = """No princípio criou Deus os céus e a terra.
Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.
Disse Deus: "Haja luz", e houve luz.
Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.
Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia."""

VOICE = "pt-BR-AntonioNeural"
OUTPUT_FILE = "assets/genesis_1_narrated.mp3"
ALIGNMENT_FILE = "assets/genesis_1_alignment.json"

async def main():
    communicate = edge_tts.Communicate(TEXT, VOICE, rate="-5%")
    words_alignment = []
    
    with open(OUTPUT_FILE, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                # offset and duration in 100ns (ticks)
                start_sec = round(chunk["offset"] / 10_000_000, 2)
                end_sec = round((chunk["offset"] + chunk["duration"]) / 10_000_000, 2)
                word = chunk["text"]
                words_alignment.append({
                    "word": word,
                    "startTime": start_sec,
                    "endTime": end_sec
                })

    with open(ALIGNMENT_FILE, "w", encoding="utf-8") as f:
        json.dump(words_alignment, f, ensure_ascii=False, indent=2)

    print(f"Gerado {OUTPUT_FILE} com {len(words_alignment)} palavras alinhadas.")

if __name__ == "__main__":
    asyncio.run(main())
