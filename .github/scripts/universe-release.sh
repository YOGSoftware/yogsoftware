#!/usr/bin/env bash
# Publish and verify the exact downloadable archive before Pages points visitors at it.
set -euo pipefail

fail() { echo "$*" >&2; exit 1; }
[[ ${GITHUB_REF:?} == refs/heads/main ]] || fail 'Releases are published from main.'
repo=${GITHUB_REPOSITORY:?}
api="repos/$repo/releases"
bundle=universe/YOG-Universe.zip
checksum="$bundle.sha256"
digest=$(sha256sum "$bundle" | cut -d ' ' -f 1)
# Verify the filename as well as the digest. Package checksums use this canonical format.
printf '%s  YOG-Universe.zip\n' "$digest" | cmp - "$checksum"
tag="yog-universe-$digest"
title="YOG Universe ${digest:0:12}"

# The authenticated list includes drafts left by interrupted uploads. A failed
# request is an error, so it can never be mistaken for a missing release.
release=$(gh api --paginate "$api?per_page=100" | jq -cs --arg tag "$tag" '
  [.[][] | select(.tag_name == $tag)] |
  if length <= 1 then .[0] else error("Duplicate release tags") end')
if [[ $release == null ]]; then
    refs=$(gh api "repos/$repo/git/matching-refs/tags/$tag")
    jq -e --arg ref "refs/tags/$tag" 'all(.[]; .ref != $ref)' <<< "$refs" >/dev/null || fail 'The release tag is already reserved.'
    release=$(gh api --method POST "$api" -f tag_name="$tag" -f name="$title" \
        -f target_commitish="${GITHUB_SHA:?}" -F draft=true -f make_latest=false \
        -f body="Desktop learning library. Verify the ZIP with its SHA-256 checksum before extraction.")
fi
jq -e --arg title "$title" --arg tag "$tag" \
    '.name == $title and .tag_name == $tag and .prerelease == false' <<< "$release" >/dev/null || fail 'Conflicting release metadata.'
id=$(jq -er '.id | numbers' <<< "$release")
draft=$(jq -r '.draft' <<< "$release")

for path in "$bundle" "$checksum"; do
    name=${path##*/}
    asset=$(jq -c --arg name "$name" '[.assets[] | select(.name == $name)] | .[0]' <<< "$release")
    if [[ $asset == null ]]; then
        [[ $draft == true ]] || fail "Published release is missing $name."
        # GitHub rejects duplicate names. Never delete or overwrite an asset,
        # even if the previous request failed after the upload completed.
        asset=$(curl --fail --silent --show-error \
            -H "Authorization: Bearer ${GH_TOKEN:?}" -H 'Content-Type: application/octet-stream' \
            --data-binary "@$path" "https://uploads.github.com/repos/$repo/releases/$id/assets?name=$name")
    fi
    asset_hash=$(sha256sum "$path" | cut -d ' ' -f 1)
    size=$(wc -c < "$path" | tr -d '[:space:]')
    jq -e --arg name "$name" --arg hash "sha256:$asset_hash" --argjson size "$size" \
        '.state == "uploaded" and .name == $name and .digest == $hash and .size == $size' \
        <<< "$asset" >/dev/null || fail "Asset verification failed for $name."
done

if [[ $draft == true ]]; then
    gh api --method PATCH "$api/$id" -F draft=false -f make_latest=false --silent
fi
echo "Verified release $tag"
