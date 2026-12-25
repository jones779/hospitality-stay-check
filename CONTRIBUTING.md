# Contributing

This is a small early-stage hospitality inquiry preflight library. Feedback by
hotel, villa, venue and property software developers is welcome.

- Open an issue describing your actual integration problem and a minimal synthetic
  example. Do not include names, addresses, credentials, calendar feed URLs or
  other guest information.
- Propose a change with a reproducing test, run `npm test`, and keep the library
  free of runtime dependencies, network calls and automatic booking behavior.
- For calendar changes, include coverage and freshness cases. Never interpret
  unknown data as confirmed availability.
- For event changes, include explicit false, true and unknown rule tests.

Good first tasks: documentation examples for timezone/overnight boundaries;
schema validation; language-independent error-code explanations; and fictional
fixtures from different types of hospitality operations.

Treat other contributors respectfully. Review third-party code and licensing
before adding it; contributions are made under this repository's MIT license.
