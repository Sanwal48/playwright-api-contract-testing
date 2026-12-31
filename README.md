# Playwright API Contract Testing

![CI](https://github.com/Sanwal48/playwright-api-contract-testing/actions/workflows/ci.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-API%20Testing-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

API contract tests built with **Playwright's `request` fixture** and TypeScript, validating the public [JSONPlaceholder](https://jsonplaceholder.typicode.com) REST API: response contracts, pagination, filtering, CRUD behaviour, error handling, and negative cases.

## What is covered

| Area | Scenarios |
| --- | --- |
| Contract | Posts, comments, users, and todos match their expected shape and field types |
| Pagination | `_page` / `_limit` return the right page size, expose `X-Total-Count`, and pages do not overlap |
| Filtering | `userId` and `postId` filters only return matching records |
| CRUD | Create (201), replace (PUT), partial update (PATCH), delete (200) |
| Negative | Unknown ids and routes return 404 |

## Architecture

```
playwright-api-contract-testing/
├── playwright.config.ts          # API baseURL and JSON headers
├── tests/
│   ├── contracts.ts              # reusable contract (schema) assertions
│   └── api-contract.spec.ts      # contract, pagination, CRUD, negative specs
├── package.json
├── tsconfig.json
└── .github/workflows/ci.yml
```

## Getting started

```bash
npm install
npm test          # run the API suite (no browser download needed)
npm run report    # open the HTML report
```

## CI

GitHub Actions installs dependencies and runs the API suite on every push and pull request, then uploads the HTML report.

## Author

**Sanwal Farooq** — Lead SQA Engineer (Manual & Automation, AI-Powered QA)

- Portfolio: [sanwal48.github.io/qa-portfolio](https://sanwal48.github.io/qa-portfolio/)
- LinkedIn: [linkedin.com/in/sanwalfarooq](https://www.linkedin.com/in/sanwalfarooq/)
- GitHub: [github.com/Sanwal48](https://github.com/Sanwal48)

> Portfolio demo project built with public demo targets only. No company or client data is included.
