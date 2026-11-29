<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/content/images/hedgedoc_logo_white.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/content/images/hedgedoc_logo_black.svg">
    <img alt="Hedgedoc Logo" src="docs/content/images/hedgedoc_logo_white.svg">
  </picture>
</p>

# HedgeDoc

[![#HedgeDoc on matrix.org][matrix.org-image]][matrix.org-url]
[![version][github-version-badge]][github-release-page]
[![POEditor][poeditor-image]][poeditor-url]
[![Mastodon][social-mastodon-image]][social-mastodon]

HedgeDoc lets you create real-time collaborative markdown notes. You can test-drive
it by visiting our [HedgeDoc demo server][hedgedoc-demo].

It is inspired by Hackpad, Etherpad and similar collaborative editors. This
project originated with the team at [HackMD](https://hackmd.io), forked
into its own organisation, and was formerly known as CodiMD. [A longer writeup can be read in the history][history].

[![HedgeDoc 1.7.0 with its feature demonstration page open](public/screenshot.png)][hedgedoc-demo-features]

## State of the project

HedgeDoc 1.x is stable and used around the world, but the codebase has [grown over time](https://hedgedoc.org/history/),
making it hard to add new features.  
We are currently working on HedgeDoc 2, a complete rewrite of HedgeDoc. Please note the following:

- This branch contains the 1.x source code.
  **If you are looking for the more modern rewrite, have a look at the [`develop` branch](https://github.com/hedgedoc/hedgedoc/tree/develop).**
- The 1.x release is maintenance-only. We do not accept feature requests or PRs for this release anymore and may choose
  to close non-critical bug reports, if the bug will be non-existent in 2.0.

## Installation, Upgrading, Configuration, Backups

Please refer to our documentation to get information about how to install, upgrade, configure or backup your instance.
The following pages might be of special interest:

- [Installing HedgeDoc](https://docs.hedgedoc.org/setup/getting-started/)
- [Configuration](https://docs.hedgedoc.org/configuration/)
- [Making your instance production ready](https://docs.hedgedoc.org/guides/production-ready/)
- [Developer information](https://docs.hedgedoc.org/dev/getting-started/)
- [FAQ](https://docs.hedgedoc.org/faq/)

In case of problems, it might be an idea to check out the [community forum][hedgedoc-community] or the [matrix chat room][matrix.org-url].

## Contributions

We welcome contributions!  
Please have a look at the section about the [state of the project](#state-of-the-project) above as well as our
[contribution docs](https://github.com/hedgedoc/hedgedoc/blob/develop/CONTRIBUTING.md) to find out how you can help.
If you want to contribute to HedgeDoc 2, please join our [development chat][matrix.org-dev-url].

## Related Tools

Our community has created related tools, we'd like to highlight [hedgedoc-cli](https://github.com/hedgedoc/cli)
which lets you use HedgeDoc from the comfort of your command line.

## License

Licensed under AGPLv3. For our list of contributors, see [AUTHORS](AUTHORS).

The license does not include the HedgeDoc logo, whose terms of usage can be found in the separate [GitHub repository for the logo](https://github.com/hedgedoc/hedgedoc-logo).

[history]: https://docs.hedgedoc.org/history/
[matrix.org-image]: https://img.shields.io/matrix/hedgedoc:matrix.org?logo=matrix&server_fqdn=matrix.org
[matrix.org-url]: https://chat.hedgedoc.org
[matrix.org-dev-url]: https://chat.hedgedoc.org/dev
[github-version-badge]: https://img.shields.io/github/release/hedgedoc/hedgedoc.svg
[github-release-page]: https://github.com/hedgedoc/hedgedoc/releases
[poeditor-image]: https://img.shields.io/badge/POEditor-translate-blue.svg
[poeditor-url]: https://poeditor.com/join/project/1OpGjF2Jir
[hedgedoc-demo]: https://demo.hedgedoc.org
[hedgedoc-demo-features]: https://demo.hedgedoc.org/features
[hedgedoc-community]: https://community.hedgedoc.org
[social-mastodon]: https://social.hedgedoc.org/mastodon
[social-mastodon-image]: https://img.shields.io/mastodon/follow/109259563190314667?domain=https%3A%2F%2Ffosstodon.org&style=social
