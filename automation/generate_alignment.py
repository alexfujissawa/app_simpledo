import asyncio
import json
import edge_tts

VERSES = [
    (1, 'No princípio criou Deus os céus e a terra.'),
    (2, 'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.'),
    (3, 'Disse Deus: "Haja luz", e houve luz.'),
    (4, 'Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.'),
    (5, 'Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia.')
]

FULL_TEXT = " ".join([v[1] for v in VERSES])

async def generate():
    communicate = edge_tts.Communicate(FULL_TEXT, "pt-BR-AntonioNeural", rate="-5%")
    sentence_boundaries = []
    
    with open("assets/genesis_1_narrated.mp3", "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "SentenceBoundary":
                sentence_boundaries.append({
                    "offset": chunk["offset"] / 10_000_000.0,
                    "duration": chunk["duration"] / 10_000_000.0,
                    "text": chunk["text"]
                })

    # Distribuir as marcas temporais proporcionalmente ao comprimento de cada palavra dentro de cada sentença
    word_alignments = []
    
    for sentence in sentence_boundaries:
        st_start = sentence["offset"]
        st_dur = sentence["duration"]
        st_text = sentence["text"]
        words = [w for w in st_text.split() if w.strip()]
        if not words:
            continue
            
        total_chars = sum(len(w) for w in words)
        current_time = st_start
        
        for w in words:
            # proporção de tempo baseada em caracteres
            w_dur = (len(w) / total_chars) * st_dur
            w_start = round(current_time, 2)
            w_end = round(current_time + w_dur, 2)
            word_alignments.append({
                "word": w,
                "startTime": w_start,
                "endTime": w_end
            })
            current_time += w_dur

    with open("assets/genesis_1_alignment.json", "w", encoding="utf-8") as f:
        json.dump(word_alignments, f, ensure_ascii=False, indent=2)

    total_duration = sentence_boundaries[-1]["offset"] + sentence_boundaries[-1]["duration"] if sentence_boundaries else 25.0
    print(f"Sucesso! Audio gerado ({total_duration:.2f}s) com {len(word_alignments)} palavras alinhadas.")

if __name__ == "__main__":
    asyncio.run(generate())
