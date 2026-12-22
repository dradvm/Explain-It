---
summary: The same code runs in development, preview and production with different settings. Server variables are read when the app runs, but front-end variables such as VITE_ ones are written into the bundle at build time and are public.
prerequisites: configuration-options
related: deploy-fullstack, github-actions, cookies-vs-tokens
---

# Lesson

### Why several environments

| Environment | Purpose | Data |
|---|---|---|
| Development | Your laptop | Fake or seeded |
| Preview or staging | Check a change before release | Separate database, never real customers |
| Production | Real users | Real |

The rule: **same code, different configuration**. If you need to edit code to deploy, a setting is in the wrong place.

### On real platforms

- **Vercel** has Production, Preview and Development, and each variable can have a different value in each. Every pushed branch gets a preview deployment.
- **Railway** has environments inside a project. You can copy one to create staging, and it can create a temporary environment for each pull request.
- **Render** keeps variables per service, and environment groups share them between services.

On AWS or Azure you would use a service such as Secrets Manager or Key Vault for the same job.

### Runtime vs build time

This difference causes many deployment bugs.

- **Server code reads variables when it runs.** `ConnectionStrings__Shop` is read when the API starts, so the same Docker image works in staging and production.
- **A Vite app has no server.** `import.meta.env.VITE_API_URL` is replaced with its value *during the build*. Changing it later does nothing until you build again.

```ts
const api = import.meta.env.VITE_API_URL;   // written into the JavaScript at build time
```

Vercel deployments also keep the values they were created with, so after changing a variable you must **redeploy**.

### Public vs secret

Everything in the browser's JavaScript is public. The `VITE_` prefix (or `NEXT_PUBLIC_` in Next.js) means "show this to everyone". An API address is fine there. A payment secret key or a database password is not: keep it on the server, and let the browser call your API.

### Looking after secrets

- Never commit them. Commit a `.env.example` with names only.
- Use different secrets in each environment, so a leak in staging does not open production.
- **If one leaks, rotate it first**: create a new value, deploy it, disable the old one. Removing it from Git history does not make it safe again.
- Check required settings at startup, so a missing variable stops the deploy instead of the first customer.

# Common mistakes

- Putting a secret in a `VITE_` variable.
- Changing a variable in the dashboard and expecting the live site to change without a redeploy.
- Connecting preview deployments to the production database.
- Printing all environment variables in a log while debugging.

# In practice

When something works locally but not after deployment, compare the configuration before the code: is the variable set, in the right environment, with the exact name, and was the app redeployed afterwards?

# Question: env-build-runtime
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
You change `VITE_API_URL` in the Vercel dashboard, but the live site still calls the old address. The API on Render picked up its changed variable after a restart. Why do they behave differently?

## Answer
The React app is static files. Vite replaces `import.meta.env.VITE_API_URL` with the actual value during the build, so the old address is written into the JavaScript that is already deployed. There is no server process to read the new value, so I have to redeploy, which builds again. The API is a running process that reads environment variables when it starts, so a restart is enough. This is also why one Docker image can serve staging and production, while a Vite app normally needs a separate build for each.

## Key points
- Vite variables are written in at build time
- Static files cannot read a new value: redeploy
- Server variables are read at startup
- One image, many environments for the API

## Why it matters
Tests whether you understand what a front-end build really produces.

# Question: env-public-secret
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
Which of these is safe to store in a `VITE_` variable?

## Choices
- [ ] The database password, because Vercel encrypts variables :: It is encrypted in the dashboard, but `VITE_` values used by the app end up in JavaScript anyone can read.
- [ ] The payment provider's secret key, if the repository is private :: The repository is private, but the built site is not.
- [x] The public address of your API :: Right. Users can see it in the Network tab anyway.

## Answer
A `VITE_` value used by your code becomes part of the browser bundle, so treat it as published. Only values you are happy to show everyone belong there. Secrets stay on the server, and the browser reaches the feature through your API.

## Key points
- VITE_ values are public
- A private repository does not protect the bundle
- Secrets stay on the server

## Why it matters
Leaked keys in front-end code are a common and expensive beginner mistake.

# Question: env-leak
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
You notice that you pushed a real API key to a public GitHub repository an hour ago. What do you do, and in what order?

## Answer
First I rotate the key: create a new one, put it in the platform's environment variables, redeploy, and revoke the old one. If the key is dangerous, such as a payment key, I revoke it immediately and accept a short outage. I assume it was already copied, because bots scan public repositories. Then I tell my team lead and check the provider's logs for use I do not recognise. After that I remove the key from the code, read it from configuration and add the file to `.gitignore`. Cleaning the Git history is optional tidying, not the fix, because clones and caches may still have it. To prevent it happening again I would turn on secret scanning with push protection.

## Key points
- Rotate or revoke first
- Assume it was already copied
- Tell the team and check for misuse
- Deleting it from Git is not enough
- Prevent it: configuration, gitignore, secret scanning

## Why it matters
Interviewers want to hear the right order and that you would report it, not hide it.
