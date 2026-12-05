# Manage local users

For managing local user accounts, you can use the `bin/manage_users` script.
However, it does not manage accounts from external login providers like OAuth2 or LDAP.

Run the commands from the HedgeDoc installation directory with the same database configuration as the server.
Ensure that the `NODE_ENV` matches the one of your HedgeDoc instance. So for a production installation, set `NODE_ENV=production`.

```shell
# Add an account for user@example.com
NODE_ENV=production bin/manage_users --add user@example.com

# Reset the password for user@example.com
NODE_ENV=production bin/manage_users --reset user@example.com

# Delete user@example.com and all owned notes
NODE_ENV=production bin/manage_users --del user@example.com
```

You can pass `--pass PASSWORD` instead of using the interactive prompt, but this can expose the password in shell history or process listings.

For the Docker Compose setup, run the command inside the running `app` container. For example:

```shell
docker-compose exec -e NODE_ENV=production -w /hedgedoc app bin/manage_users --add user@example.com
```

The CLI can create accounts even when email registration is disabled. Email login must be enabled for these accounts to be able to sign in.
