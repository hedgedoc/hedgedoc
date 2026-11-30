# Release Checklist:

To copy this checklist please go to [this link](https://github.com/hedgedoc/hedgedoc/raw/refs/heads/master/docs/content/dev/release_checklist.md).

## Preparations:

- [ ] Create release PR(s)
  - [ ] Release PR in <https://github.com/hedgedoc/container>
    - [ ] Update version in `.github/workflows/release.yml`
    - [ ] Update version in `docker-compose.yml`
  - [ ] Release PR in <https://github.com/hedgedoc/social-media>
- [ ] Create a local `release/1.X.Y` branch from current `master` and merge/change the following things in it
- [ ] Security fixes (make sure all available undisclosed security fixes are merged)
- [ ] Bump the version
  - [ ] docs/content/dev/openapi.yml
    - version number image
  - [ ] docs/content/setup/manual-setup.md
    - `git clone` branch
    - `git checkout` branch
  - [ ] package.json
    - `version`
  - [ ] docs/content/setup/docker.md
    - Update docker-compose in the docs
- [ ] Make sure `yarn.lock` is up to date
- [ ] Make sure translations are up to date
  - We use [poeditor_pull](https://github.com/costales/poeditor_pull) to download all language files from POEditor.

  1. change the following line in the script
  ```python
  -      r_lang = requests.post('https://api.poeditor.com/v2/projects/export', dict(api_token=project_api, id=project_id, language=lang['code'], type="po"))
  +      r_lang = requests.post('https://api.poeditor.com/v2/projects/export', dict(api_token=project_api, id=project_id, language=lang['code'], type="key_value_json"))
  ```
  2. run the script.
  3. update the json files in the `locales` directory.
    - any languages with 0% translations should not be included
  4. If any languages are new, they need to be added to `locales/_supported.json`
- [ ] Write release notes (`public/docs/release-notes.md`)
  - [ ] Update date
  - [ ] General description
  - [ ] Things requiring special action beside updating the software
  - [ ] New features
  - [ ] Bug fixes
  - [ ] Enhancements
  - [ ] Add all contributors
    - sort alphabetically
      - [ ] Update `AUTHORS` file

## Final Testing:

- [ ] Push the `release/1.X.Y` branch to GitHub
- [ ] Create pre-release tar ball for that branch

```bash
mkdir /tmp/hedgedoc && cd /tmp/hedgedoc
git clone -b release/1.X.Y https://github.com/hedgedoc/hedgedoc.git .
yarn install
yarn build:ot
yarn build
cd ..
tar cvzf hedgedoc-1.X.Y-test.tar.gz --sort=name --exclude hedgedoc/node_modules --exclude hedgedoc/.git --exclude hedgedoc/.github --exclude hedgedoc/.yarn/cache hedgedoc
```

Use this tar ball to test the following things:

### bin/scripts

- [ ] `bin/setup`
- [ ] `bin/cleanup`
- [ ] `bin/manage_users`
  - [ ] `bin/manage_users --add test@example.com`
  - [ ] `bin/manage_users --reset test@example.com`
  - [ ] `bin/manage_users --del test@example.com`
- [ ] `bin/migrate_from_fs_to_minio`
  1. Clear the uploads directory.
  2. Start HedgeDoc 1 with filesystem uploads and a Postgres DB locally.
  3. Create a new note and upload an image. The image should be now in the uploads directory.
  4. Stop HedgeDoc. Update the config to configure a Minio instance (minio and s3bucket keys in config.json). Ensure the config on the Minio instance is existing (valid access key and secret, bucket existing and empty).
  5. Run `bin/migrate_fs_to_minio`.
  6. Start the HedgeDoc again. The note with the previously uploaded image should now contain the new image URL. The image should load.
  7. Check that the bucket in Minio contains the uploaded image.

### Config

- [ ] Setting `"allowAnonymous": false` disables guest note creation
  - [ ] "New guest note" button is missing
  - [ ] http://localhost:3000/new does not work
- [ ] Setting `"enableStatsApi": false` disables /metrics and /status endpoint
  - [ ] http://localhost:3000/status redirects to the homepage
  - [ ] http://localhost:3000/metrics shows a 404 page

### Version

- [ ] Release notes include the right entries (<http://localhost:3000/s/release-notes>)
- [ ] Source code link in intro footer points to right commit

### Account system

- [ ] User registration works
  - [ ] Registering a user with a test email address works
  - [ ] Registering a second user with another email address works as well
  - [ ] Registering a user with an already existing email address fails (uniqueness check)
- [ ] User login works
  - [ ] Setting a `sessionSecret` keeps the session alive even after restarting the app
- [ ] User data export works
- [ ] User self-deletion works (notes are deleted as well)
- [ ] Rate-limiting for basic user/password (`watch -n 1 curl -sSD - -o /dev/null -X POST --data email=test@example.com%40password=123456 http://localhost:3000/login`)

### Notes

- [ ] Create new note works
- [ ] Create new note with custom alias works when FreeURL-mode is enabled
- [ ] Create new note with custom alias fails when FreeURL-mode is disabled
- [ ] New note keeps content (visit, write something, leave, visit again after a minute)
- [ ] API `POST /new` works
  - `curl -i -d '# hello world' -H "Content-Type: text/markdown" http://localhost:3000/new`
- [ ] API `POST /new/some-test-note` works when FreeURL-mode is enabled
- [ ] API `POST /new/some-test-note` fails when FreeURL-mode is disabled
- [ ] Working with 2 (or more) devices on a page works and results in the same document
- [ ] Uploads work for
  - [ ] .svg file
  - [ ] .png / .jpeg / .webm file
- [ ] Uploads fail for other data (e.g. binaries)
- [ ] Opening uploads in new tab downloads them instead of displaying

### Permissions

- [ ] A `freely` note is editable from a non logged-in tab as well
- [ ] An `editable` note is readable from a non logged-in tab, but not editable
- [ ] An `editable` note is editable by another logged-in user
- [ ] A `limited` note is not readable by non logged-in users
- [ ] A `limited` note is editable by another logged-in user
- [ ] A `locked` note is readable by non logged-in users, but not editable
- [ ] A `locked` note is readable by another logged-in user, but not editable
- [ ] A `limited` note is not readable by non-logged-in users
- [ ] A `limited` note is not readable by another logged-in user
- [ ] A `protected` note is not readable by another user

### Database

#### Sqlite

- [ ] Sqlite works
- [ ] Keeps content of already existing SQLite file from older version

#### Postgres

- [ ] Postgres works

Run `docker run -d --name=hd1-pg -p 5432:5432 -e POSTGRES_USER=hd1db -e POSTGRES_PASSWORD=hd1db -e POSTGRES_DB=hd1db --rm postgres:latest`
and put this into your config:
```
"db": {
  "username": "hd1db",
  "password": "hd1db",
  "database": "hd1db",
  "host": "localhost",
  "port": "5432",
  "dialect": "postgres"
},
```
#### MariaDB

- [ ] MariaDB works

Run `docker run --name=hd1-mysql -p 3306:3306 -e MARIADB_USER=hd1db --env MARIADB_PASSWORD=hd1db --env MARIADB_DATABASE=hd1db -e MARIADB_RANDOM_ROOT_PASSWORD=true --rm -d mariadb:latest`
and put this into your config:
```
"db": {
  "username": "hd1db",
  "password": "hd1db",
  "database": "hd1db",
  "host": "localhost",
  "port": "3306",
  "dialect": "mariadb"
},
```

### Features page

- [ ] Loading `/features` results in no browser console errors (they may appear for iframed code)
- [ ] Codeblocks areas are highlighted and have line numbers in front.
- [ ] Diagrams render without error
- [ ] MathJAX rendering works for multi-line (see features page)
- [ ] MathJAX rendering works for inline `$x = {-b \pm \sqrt{b^2-4ac} \over 2a}.$`

### Table of content (TOC) tests

- [ ] TOC renders in the document as content
- [ ] TOC renders in the lower right corner of the document in `both`-view
- [ ] TOC renders besides the document in the `view`-view
- [ ] TOC renders besides the document in `published`-view
- [ ] Interactive TOC follows the header while scrolling in `both`-view
- [ ] Interactive TOC follows the header while scrolling in `view`-view
- [ ] Interactive TOC follows the header while scrolling in `published`-view

### Embeddings

Click in them an try to play around with them. Don't just check they exist and show up.

- [ ] Youtube embedding works
- [ ] Vimeo embedding works
- [ ] Gist embedding works

### Working YAML-Meta

- [ ] Testing each option if it works

```
---
title: yaml metadata testing
description: This is a test description
tags: features, cool, updated
robots: noindex, nofollow
lang: en-US
dir: rtl
breaks: false
type: slide
slideOptions:
  transition: fade
  theme: white
opengraph:
  title: Special title for OpenGraph protocol
  image: https://dummyimage.com/600x600/000/fff
  image:type: image/png
---
```

### Slides

<http://localhost:3000/slide-example>

- [ ] Make sure the slide mode works as intended
- [ ] Speaker view is toggled by `S`

### Auth

- [ ] SAML
  - Download certificate from Authentik Admin -> Certificates -> auth.hedgedoc.cloud to `/tmp/auth.hedgedoc.cloud.pem`
  - add to config.json:
```
"saml": {
  "idpSsoUrl": "https://auth.hedgedoc.cloud/application/saml/test-hd1-saml/sso/binding/redirect/",
  "idpCert": "/tmp/auth.hedgedoc.cloud.pem",
  "identifierFormat": "urn:oasis:names:tc:SAML:2.0:nameid-format:persistent",
  "attribute": {
    "id": "http://schemas.goauthentik.io/2021/02/saml/uid",
    "username": "http://schemas.goauthentik.io/2021/02/saml/username",
    "email": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
  }
}
```
- [ ] LDAP
  - docker image: `docker run --rm -p 10389:10389 -p 10636:10636 -d ghcr.io/rroemhild/docker-test-openldap:master`
  - config
```
"ldap": {
  "url": "ldap://localhost:10389",
  "bindDn": "cn=admin,dc=planetexpress,dc=com",
  "bindCredentials": "GoodNewsEveryone",
  "searchBase": "ou=people,dc=planetexpress,dc=com",
  "searchFilter": "(&(uid={{username}})(objectClass=inetOrgPerson))",
  "searchAttributes": ["uid", "cn"],
  "usernameField": "cn",
  "useridField": "uid",
  "tlsOptions": {}
}
```
- [ ] OAuth2
  - add to config.json and replace `REDACTED` with the proper client ID and secret
```
"oauth2": {
  "baseURL": "https://auth.hedgedoc.cloud/application/o/test-hd1-oauth2/",
  "userProfileURL": "https://auth.hedgedoc.cloud/application/o/userinfo/",
  "tokenURL": "https://auth.hedgedoc.cloud/application/o/token/",
  "authorizationURL": "https://auth.hedgedoc.cloud/application/o/authorize/",
  "clientID": "REDACTED",
  "clientSecret": "REDACTED",
  "scope": "openid profile user",
  "userProfileUsernameAttr": "preferred_username",
  "userProfileEmailAttr": "email",
  "userProfileDisplayNameAttr": "name",
  "pkce": true
}
```
- [ ] GitHub
```
"github": {
"clientID": "CHANGE_THIS",
"clientSecret": "CHANGE_THIS"
}
```
- [ ] GitLab
```
"gitlab": {
    "baseURL": "https://gitlab.fachschaften.org",
    "clientID": "CHANGE_THIS",
    "clientSecret": "CHANGE_THIS",
    "scope": "read_user"
}
```

### Docker images

1. You should push the release branch to Github
2. You need to clone the [container repo](https://github.com/hedgedoc/container) and use the commands in the root there.
3. Edit `debian/Dockerfile` and `alpine/Dockerfile` to use the release branch instead of the `master` branch for building

- [ ] debian
```
docker buildx build -f debian/Dockerfile -t hedgedoc-local:1.x.y-debian .
docker run --rm -p 3000:3000 -e CMD_DOMAIN="localhost" -e CMD_URL_ADDPORT=true -e "CMD_DB_URL=sqlite://:memory:" hedgedoc-local:1.x.y-debian
```
The server is then accessable via <http://localhost:3000>. The log should inlcude a line like

```
127.0.0.1 - - [06/Dec/2025:16:17:51 +0000] "GET /_health HTTP/1.1" 200 14 "-" "hedgedoc-container-healthcheck/1.2"
```

You should also check `docker ps` for

```
hedgedoc-local:1.x.y-debian                     "/usr/local/bin/dock…"   29 seconds ago   Up 28 seconds (healthy)
```
- [ ] alpine
```
docker buildx build -f alpine/Dockerfile -t hedgedoc-local:1.x.y-alpine .
docker run --rm -p 3000:3000 -e CMD_DOMAIN="localhost" -e CMD_URL_ADDPORT=true -e "CMD_DB_URL=sqlite://:memory:" hedgedoc-local:1.x.y-alpine
```
The server is then accessable via <http://localhost:3000>. The log should inlcude a line like

```
127.0.0.1 - - [06/Dec/2025:16:17:51 +0000] "GET /_health HTTP/1.1" 200 14 "-" "hedgedoc-container-healthcheck/1.2"
```

You should also check `docker ps` for

```
hedgedoc-local:1.x.y-alpine                     "/usr/local/bin/dock…"   29 seconds ago   Up 28 seconds (healthy)
```


## Release:

- [ ] Open PR for merging `release/1.X.Y` into `master` and merge it after CI passes
- [ ] Pull `master`, tag the last commit with `git tag 1.x.y` and push it
- [ ] Create fresh release tar ball from `master`
```bash
rm -rf /tmp/hedgedoc
mkdir /tmp/hedgedoc && cd /tmp/hedgedoc
git clone -b master https://github.com/hedgedoc/hedgedoc.git .
yarn install
yarn build:ot
yarn build
cd ..
tar cvzf hedgedoc-1.X.Y.tar.gz --sort=name --exclude hedgedoc/node_modules --exclude hedgedoc/.git --exclude hedgedoc/.github --exclude hedgedoc/.yarn/cache hedgedoc
```
- [ ] Create release in GitHub and upload tar ball to GitHub
- [ ] Update placeholders in Security Advisories (if they exist)
- [ ] Publish Security Advisories (if they exist)
- [ ] Merge Release PR in <https://github.com/hedgedoc/container>
  -  Wait for the images to be available at <https://quay.io/repository/hedgedoc/hedgedoc?tab=tags>
- [ ] Update website by running the ["deploy" workflow](https://github.com/hedgedoc/hedgedoc.github.io/actions/workflows/deploy.yml) in hedgedoc/hedgedoc.github.io
- [ ] Update docs.hedgedoc.org by running the ["build" workflow](https://github.com/hedgedoc/docs.hedgedoc.org/actions/workflows/build.yml)
- [ ] Merge Release PR in <https://github.com/hedgedoc/social-media>
  - (optional) All people doing the release boost the post
- [ ] Share the good news in the Matrix-Chatroom
- [ ] Request CVEs (if applicable)
- [ ] Change this release checklist if necessary
