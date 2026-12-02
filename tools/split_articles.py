"""Split data/articles.json into the pieces the site fetches on demand:
  data/concepts.json   every concept page (small: shared by the tactics pages and manager pages)
  data/m/<id>.json     one manager's long article, fetched only on that manager's page
data/articles.json stays as the single source that tools/build_pages.mjs reads.
  python3 tools/split_articles.py
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = json.load(open(os.path.join(ROOT, 'data', 'articles.json'), encoding='utf-8'))
dump = lambda o, p: json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
os.makedirs(os.path.join(ROOT, 'data', 'm'), exist_ok=True)
dump(a['C'], os.path.join(ROOT, 'data', 'concepts.json'))
for k, v in a['M'].items():
    dump(v, os.path.join(ROOT, 'data', 'm', k + '.json'))
print(f"split: {len(a['C'])} concepts, {len(a['M'])} manager articles")
