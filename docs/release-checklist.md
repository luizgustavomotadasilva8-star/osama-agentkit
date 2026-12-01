# v0.2.0 prerelease gates

- [ ] Maintainer reviews implementation and licensing.
- [ ] CI on Linux and Windows verified for exact candidate revision.
- [ ] Local demo verified for exact candidate revision.
- [ ] Document runtime compatibility as unverified unless evidence exists.
- [ ] Review installation failure behavior and known limitations.
- [ ] Verify dependency resolution; generate and review a lockfile before claiming reproducible installs.
- [ ] Merge only after review, then verify main.
- [ ] Create a GitHub prerelease with accurate release notes.

Do not publish to npm yet: package is private, the CLI expects the catalog in the current working directory, and distributable packaging is not validated. No adoption metrics or real-agent benchmark results are established. Invite honest feedback; never solicit artificial stars or contributions.
