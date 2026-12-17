import json

VERSES = [
    'No princípio criou Deus os céus e a terra.',
    'Era a terra sem forma e vazia; trevas cobriam a face do abismo, e o Espírito de Deus se movia sobre as águas.',
    'Disse Deus: "Haja luz", e houve luz.',
    'Viu Deus que a luz era boa; e fez separação entre a luz e as trevas.',
    'Chamou Deus à luz Dia, e às trevas chamou Noite. Passaram-se a tarde e a manhã; esse foi o primeiro dia.'
]

verse_words = []
for v in VERSES:
    for w in v.split():
        if w.strip():
            verse_words.append(w.strip())

with open('assets/genesis_1_alignment.json', 'r', encoding='utf-8') as f:
    align = json.load(f)

print(f'Total verse words: {len(verse_words)}')
print(f'Total align words: {len(align)}')

for i in range(min(len(verse_words), len(align))):
    if verse_words[i] != align[i]['word']:
        print(f'DIFF at {i}: Verse="{verse_words[i]}" vs Align="{align[i]["word"]}"')
        break
else:
    print('ALL WORDS MATCH 100% PERFECTLY!')
