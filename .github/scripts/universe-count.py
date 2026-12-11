"""Render the current release link and a GitHub download-count snapshot into Pages."""

import hashlib
import json
import os
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

RELEASE_TAG = re.compile(r"yog-universe-([0-9a-f]{64})")
ARCHIVE = "YOG-Universe.zip"
SITE = Path("universe")


def download_snapshot(pages, repository, current_digest):
    total = 0
    current_url = None
    for page in pages:
        for release in page:
            match = RELEASE_TAG.fullmatch(release['tag_name'])
            if not match or release['draft'] or release['prerelease']:
                continue
            assets = [a for a in release['assets'] if a['name'] == ARCHIVE and a['state'] == 'uploaded']
            if len(assets) != 1 or assets[0]['digest'] != 'sha256:' + match[1]:
                raise ValueError(f"Check ZIP integrity on release {release['tag_name']}")
            asset = assets[0]
            count = asset['download_count']
            if type(count) is not int or count < 0:
                raise ValueError('GitHub returned an invalid asset download count')
            total += count
            if match[1] == current_digest:
                expected_url = f"https://github.com/{repository}/releases/download/{release['tag_name']}/{ARCHIVE}"
                if asset['browser_download_url'] != expected_url:
                    raise ValueError('Unexpected ZIP download URL')
                current_url = expected_url
    if current_url is None:
        raise ValueError('The current ZIP has no matching published GitHub release')
    return total, current_url


def render(index, total, url, timestamp):
    marker = '<!-- release-download-count -->'
    local_link = 'download href="YOG-Universe.zip"'
    if index.count(marker) != 1 or index.count(local_link) != 1:
        raise ValueError('The download page needs exactly one ZIP link and one counter marker')
    unit = 'download' if total == 1 else 'downloads'
    snapshot = (f'<p id="download-count" class="requires"><strong>{total:,} ZIP {unit}</strong> via GitHub Releases'
                f' · Updated <time datetime="{timestamp:%Y-%m-%dT%H:%MZ}">{timestamp:%Y-%m-%d %H:%M UTC}</time></p>')
    return index.replace(local_link, f'href="{url}"').replace(marker, snapshot)


if __name__ == '__main__':
    repository = os.environ['GITHUB_REPOSITORY']
    response = subprocess.check_output(['gh', 'api', '--paginate', '--slurp',
                                        f'repos/{repository}/releases?per_page=100'], text=True)
    digest = hashlib.sha256((SITE / ARCHIVE).read_bytes()).hexdigest()
    total, url = download_snapshot(json.loads(response), repository, digest)
    path = SITE / 'index.html'
    path.write_text(render(path.read_text(encoding='utf-8'), total, url, datetime.now(timezone.utc)), encoding='utf-8')
    print(f'Published snapshot prepared: {total} ZIP download(s)')
