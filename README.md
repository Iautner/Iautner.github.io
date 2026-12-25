# Lautner.co

The personal website and installable creator hub for LautnerGames. Jekyll renders the site from Markdown, Liquid, and local data. [Production](https://lautner.co/) · [Public beta](https://beta.lautner.co/)

## Development

Branch from dev and open pull requests against dev. Cloudflare Pages builds dev at https://beta.lautner.co/ using _config-beta.yml. The final legacy build is tagged archive/legacy-beta. Keep generated output out of the source checkout.

Use Ruby 3.1 and the committed bundle. Build both installations locally with the commands below.

```sh
bundle install
bundle exec jekyll build --destination /tmp/lautner-review/root
bundle exec jekyll build --config _config.yml,_config-beta.yml --destination /tmp/lautner-review/beta
```

## Credits

The original project uses The Unlicense. Bootstrap social icons retain their upstream MIT license. The creator artwork and video thumbnail have individual sources in the content guide. [Project license](LICENSE) · [Bootstrap Icons license](https://github.com/twbs/icons/blob/main/LICENSE.md)
