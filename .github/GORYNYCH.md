# Gorynych releases

The default branch owns the workflow and the ordered list in `patches.json`.
Its application source is historical. Build from the upstream stable tag every time.
Pushes to `gorynych`, manual dispatch and a four-hour poll run the same workflow.

Keep each patch as one reviewed commit on a branch in the fork. For a multi-commit
PR, prepare a squashed port first. Push the branch before updating its full SHA
in the list and keep the commit reachable. The name identifies the patch in logs,
the PR link records provenance, and only the pinned SHA selects code.
The steering patch is a port of #1682, not the original PR head.

The composer applies each commit relative to its own parent. Conflicts and empty
changes stop the run. Check whether upstream shipped the change, then remove the
entry or update the port. Never fix a generated release in place.

## Local check

Use a full clone with release tags, Git with `merge-tree --merge-base`, Node 24
and a configured Git identity. Run from the fork root in Bash.

```bash
node --test .github/compose.test.mjs
tmp=$(mktemp -d)
tag=v0.119.0
git fetch --no-tags https://github.com/agentclientprotocol/claude-agent-acp.git "refs/tags/$tag"
node .github/compose.mjs "$tag" "$(git rev-parse 'FETCH_HEAD^{commit}')" "$tmp/recipe"
source "$tmp/recipe"
git worktree add --detach "$tmp/source" "$target"
cd "$tmp/source"
npm ci --ignore-scripts && npm run check && npm run build && npm run test:run
```

The generated commit has one parent, the upstream release. Its message records
the recipe. Only `.github/workflows` comes from the fork checkout at HEAD.
This keeps the release token from publishing changes to CI definitions.
All other files come from the upstream release with the pinned patches.
Tags use `vX.Y.Z-gorynych.N` starting at 1 per upstream version.
An unchanged recipe and tree reuse the latest numeric revision. Legacy hash tags
remain untouched. Package version stamping happens after tests, before the final
build and npm pack. GitHub Releases hosts the tarball and SHA256SUMS.
The workflow never advances the default branch or publishes to npm.
