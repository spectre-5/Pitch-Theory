"""Turn the Markdown articles in content/ into data/articles.json for the site.

  python3 tools/build_articles.py

content/managers/<id>.md   the "In depth" article on each manager's profile
content/concepts/<id>.md   the "Tactics explained" pages

Format: a front-matter block between --- lines (key: value; lists comma-separated; fig is one line of JSON),
then sections that start with "## Heading". Blank lines separate paragraphs; a block of "- " lines is a list.
Inline: **bold**, *italic*, [[concept-id|text]] links to a concept page, [[m:manager-id|text]] to a profile.
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..')
LISTS = {'who', 'see'}


def parse(path):
    raw = open(path, encoding='utf-8').read()
    m = re.match(r'---\n(.*?)\n---\n(.*)', raw, re.S)
    if not m:
        sys.exit(f'{path}: missing front matter')
    meta = {}
    for line in m.group(1).splitlines():
        if not line.strip():
            continue
        k, v = line.split(':', 1)
        k, v = k.strip(), v.strip()
        meta[k] = json.loads(v) if k == 'fig' else [x.strip() for x in v.split(',') if x.strip()] if k in LISTS else v
    secs = []
    for chunk in re.split(r'^## ', m.group(2).strip(), flags=re.M):
        if not chunk.strip():
            continue
        head, _, body = chunk.partition('\n')
        blocks = []
        for b in re.split(r'\n\s*\n', body.strip()):
            lines = [l.rstrip() for l in b.strip().splitlines()]
            if lines and all(l.startswith('- ') for l in lines):
                blocks.append({'ul': [l[2:] for l in lines]})
            elif lines:
                blocks.append({'p': ' '.join(lines)})
        secs.append({'h': head.strip(), 'b': blocks})
    words = sum(len(re.sub(r'\[\[[^|\]]*\|', '', json.dumps(s, ensure_ascii=False)).split()) for s in secs)
    return meta, secs, words


def main():
    site = json.load(open(os.path.join(ROOT, 'data', 'site.json'), encoding='utf-8'))
    ids = {m['id'] for m in site['M']}
    out = {'M': {}, 'C': {}}
    cdir, mdir = os.path.join(ROOT, 'content', 'concepts'), os.path.join(ROOT, 'content', 'managers')
    for f in sorted(os.listdir(cdir)):
        if f.endswith('.md'):
            meta, secs, words = parse(os.path.join(cdir, f))
            out['C'][meta['id']] = {'name': meta['name'], 'cat': meta['cat'], 'sum': meta['sum'], 'tag': meta.get('tag', ''), 'who': meta.get('who', []),
                                    'see': meta.get('see', []), 'fig': meta.get('fig'), 'secs': secs, 'words': words}
    for f in sorted(os.listdir(mdir)):
        if f.endswith('.md'):
            meta, secs, words = parse(os.path.join(mdir, f))
            out['M'][meta['id']] = {'dek': meta.get('dek', ''), 'secs': secs, 'words': words}
    # check every link points somewhere real
    bad = []
    for kind, items in out.items():
        for k, a in items.items():
            text = json.dumps(a['secs'], ensure_ascii=False)
            for ref in re.findall(r'\[\[([^|\]]+)\|', text):
                if ref.startswith('m:'):
                    if ref[2:] not in ids:
                        bad.append(f'{kind}/{k}: unknown manager {ref}')
                elif ref not in out['C']:
                    bad.append(f'{kind}/{k}: no concept page yet for {ref} (shown as plain text)')
            for ref in a.get('who', []):
                if ref not in ids:
                    bad.append(f'{kind}/{k}: unknown manager in who: {ref}')
            for ref in a.get('see', []):
                if ref not in out['C']:
                    bad.append(f'{kind}/{k}: see-also {ref} has no page yet')
    json.dump(out, open(os.path.join(ROOT, 'data', 'articles.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    import subprocess, sys; subprocess.run([sys.executable, os.path.join(ROOT, "tools", "split_articles.py")], check=True)
    for b in bad:
        print('note:', b)
    print(f"articles: {len(out['M'])} managers, {len(out['C'])} concepts, "
          f"{sum(a['words'] for a in out['M'].values()) + sum(a['words'] for a in out['C'].values())} words")


if __name__ == '__main__':
    main()
