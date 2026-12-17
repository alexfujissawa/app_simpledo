import urllib.request
import re
import json

req = urllib.request.Request(
    'https://gemini.google.com/share/79bc7366bbb0',
    headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
)

with urllib.request.urlopen(req) as response:
    html = response.read().decode('utf-8')

with open('gemini_shared.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Saved gemini_shared.html, size:", len(html))

# Procurar callbacks AF_initDataCallback
callbacks = re.findall(r'AF_initDataCallback\(\{key:\s*\'([^\']+)\'.*?data:\s*(.*?)\}\);</script>', html, re.DOTALL)
print("Callbacks found:", len(callbacks))
for key, data_str in callbacks:
    print("Key:", key, "Length:", len(data_str))
    if len(data_str) > 1000:
        with open(f'data_{key}.txt', 'w', encoding='utf-8') as f_out:
            f_out.write(data_str)
        print(f"Wrote data_{key}.txt")
