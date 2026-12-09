# Finance releases

Version 0.1.0 has already been published. Do not republish it.

Before the first automated release, configure a trusted publisher in the npm package settings for @clearmoneycalcs/finance:

- GitHub owner: Sksourav06
- Repository: MoneyCalcly
- Workflow filename: finance-publish.yml
- Environment: npm-release

Configure the matching GitHub environment with deployment branch restrictions for master and required reviewers where available. No long-lived npm token is needed. Use a supported npm CLI with trusted publishing support (11.5.1 or newer) on the GitHub-hosted runner.

For a new release, review changes, increment the package version in package.json, merge after CI passes, then manually dispatch Finance publish from master with the exact new version. Verify the registry version, integrity and provenance after publication. Never run publication for a version already present in npm.

The workflow is not a substitute for the npm account owner's trusted publisher configuration. No automatic publishing occurs on pushes or pull requests.
