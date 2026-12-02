# Security policy

This project runs a tool in people's browsers and, when server features are on, processes what
they send on a server. We take reports about anything that could expose that data, or the people
who use the tool, seriously.

## Supported versions

Only the latest release and the `develop` branch receive security fixes.

## Reporting a vulnerability

Please do **not** open a public issue. Report it privately through GitHub (**Security →
Report a vulnerability** on this repository), or by e-mail to the contact address shown on the
site's legal notice.

Include what you found, the steps or a proof of concept to reproduce it, and the impact you
expect.

What happens next:

- you get an answer within 3 working days;
- we confirm the problem, agree with you on a fix and a disclosure date, and keep you informed;
- once the fix is released, the advisory is published and you are credited if you wish.

## Scope

In scope: the web app, the API, the Docker image and this repository's code and CI.
Particularly welcome: ways to read another person's data, to bypass the deletion of server
results, to make the server exhaust its resources with a single request, or to get past the
content security policy.

Out of scope: denial of service by sheer volume of requests, missing best practices without a
practical impact, reports produced only by automated scanners, and social engineering.

## Safe harbor

Good-faith research that respects this policy, avoids privacy violations and service disruption,
and only uses your own data is welcome; we will not take legal action against it.
