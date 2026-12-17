import asyncio
import json
import base64
import edge_tts

# Versículos com pontuação natural para dicção bíblica solene
VERSES_TEXT = [
    "No princípio, criou Deus os céus e a terra.",
    "Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.",
    "Disse Deus: \"Haja luz\", e houve luz.",
    "Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.",
    "Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia."
]

# Palavras originais correspondentes que o componente React Native renderiza (76 palavras)
DISPLAY_VERSES = [
    "No princípio criou Deus os céus e a terra.",
    "Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.",
    "Disse Deus: \"Haja luz\", e houve luz.",
    "Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.",
    "Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia."
]

FULL_AUDIO_TEXT = " ".join(VERSES_TEXT)

async def generate():
    # Taxa ligeiramente mais pausada (-8%) para dicção límpida e majestosa
    communicate = edge_tts.Communicate(FULL_AUDIO_TEXT, "pt-BR-AntonioNeural", rate="-8%")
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

    print(f"Detectadas {len(sentence_boundaries)} sentenças.")
    
    # Mapear as 76 palavras exatas do display
    all_display_words = []
    for v in DISPLAY_VERSES:
        for w in v.split():
            if w.strip():
                all_display_words.append(w.strip())

    # Calibração proporcional de cada sentença
    word_alignments = []
    word_idx = 0

    for s_idx, sentence in enumerate(sentence_boundaries):
        st_start = sentence["offset"]
        st_dur = sentence["duration"]
        # Quantidade de palavras na sentença falada
        s_words = [w for w in sentence["text"].split() if w.strip()]
        
        # Pesos fonéticos (vogais longas e pontuação recebem tempo extra)
        def word_weight(word):
            w_clean = word.rstrip('.,;:"')
            base = len(w_clean)
            if word.endswith(','):
                base += 3
            elif word.endswith(('.', ';', ':')):
                base += 5
            return max(base, 2)

        total_weight = sum(word_weight(w) for w in s_words)
        curr_time = st_start

        for w_spoken in s_words:
            if word_idx >= len(all_display_words):
                break
            
            disp_word = all_display_words[word_idx]
            weight = word_weight(w_spoken)
            w_dur = (weight / total_weight) * st_dur
            
            w_start = round(curr_time, 2)
            w_end = round(curr_time + w_dur, 2)
            
            word_alignments.append({
                "word": disp_word,
                "startTime": w_start,
                "endTime": w_end
            })
            
            curr_time += w_dur
            word_idx += 1

    total_duration = sentence_boundaries[-1]["offset"] + sentence_boundaries[-1]["duration"] if sentence_boundaries else 32.0

    # Salvar JSON de alinhamento
    with open("assets/genesis_1_alignment.json", "w", encoding="utf-8") as f:
        json.dump(word_alignments, f, ensure_ascii=False, indent=2)

    # Gerar Base64 para src/data/narratedAudio.js
    with open("assets/genesis_1_narrated.mp3", "rb") as f:
        b64 = base64.b64encode(f.read()).decode("utf-8")

    js_content = f"""// Narração Neural Oficial em Português de Gênesis 1:1-5
export const NARRATED_AUDIO_URI = 'data:audio/mp3;base64,{b64}';
export const NARRATED_AUDIO_DURATION = {round(total_duration, 1)};
export const NARRATED_ALIGNMENT = {json.dumps(word_alignments, ensure_ascii=False, indent=2)};
"""

    with open("src/data/narratedAudio.js", "w", encoding="utf-8") as f:
        f.write(js_content)

    print(f"Sucesso Total! Duração: {total_duration:.2f}s | Palavras: {len(word_alignments)}/{len(all_display_words)}")

if __name__ == "__main__":
    asyncio.run(generate())
