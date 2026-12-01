# Security

gr8 health has no server, no accounts and no database. Your files are read inside your browser and are not sent anywhere, and a Content-Security-Policy in the page blocks outside connections.

## Reporting a vulnerability

Please report it privately, not in a public issue:

- Use GitHub's "Report a vulnerability" button on the Security tab of this repository, or
- Use the "Test it and tell us what breaks" section on https://health.gr8.pub/#/help to find the contact address.

Please include what you found, how to reproduce it and what you think the impact is. Do not include anyone's real health data. We will acknowledge your report as soon as we can, but this is a volunteer project and we cannot promise a time. Good-faith research that avoids other people's data is welcome. We cannot offer payment.

## What matters most

- Anything that makes the page send data out, or load code from elsewhere.
- Ways to run script through file names, column names or file contents (cross-site scripting).
- Anything that would let someone change the published code without access, such as through the repository, the domain or the hosting.
