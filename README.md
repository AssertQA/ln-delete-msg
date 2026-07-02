# ln-delete-msg

Cypress automation that bulk-deletes **all conversations from your LinkedIn messaging inbox**.

LinkedIn has no built-in "delete all messages" feature — cleaning up an inbox means hovering each conversation, opening its menu, clicking *Delete conversation*, and confirming the modal, one by one. This project automates that loop until the inbox is empty.

## How it works

- `cypress/e2e/linkedin-messaging-delete-conversations.cy.js` — the spec. It visits `/messaging/`, then recursively deletes the first conversation in the list until no `.msg-conversation-listitem` remains, and finally asserts the inbox is empty.
- `cypress/support/commands.js` — a custom `cy.deleteFirstConversation()` command that hovers the first conversation, opens its three-dot menu, clicks *Delete conversation*, and confirms the modal.

### Login is manual (by design)

The spec calls `cy.pause()` after visiting the messaging page. Automated logins routinely trip LinkedIn's bot detection (captcha / verification challenges), so instead:

1. The test opens `linkedin.com/messaging/` and pauses.
2. You log in manually in the Cypress-controlled browser.
3. Once your messaging inbox is visible, click **Resume** (▶) in the Cypress runner.
4. The test takes over and deletes every conversation.

No credentials are stored anywhere in this repo.

## Usage

```bash
npm install
npx cypress open
```

Then pick **E2E Testing**, choose a browser, and run `linkedin-messaging-delete-conversations.cy.js`. Headless `cypress run` is not practical here because of the manual-login pause.

## Implementation notes

- **Rate limiting** — LinkedIn returns HTTP 429 if conversations are deleted too quickly. The command waits 1 second between deletions, and the spec swallows the `deleteConversationAPI` uncaught exception that LinkedIn's own client throws when it does get throttled, so a 429 inside LinkedIn's app code doesn't fail the run.
- **Selectors** — LinkedIn is a third-party site, so there are no `data-cy`/`data-testid` hooks; the test relies on LinkedIn's CSS classes (`.msg-conversation-listitem`, `.msg-thread-actions__dropdown`, `.artdeco-modal`). If LinkedIn changes its markup, update `MESSAGING_SELECTORS` in `cypress/support/commands.js` — fallback selector ideas are documented there.
- **Forced clicks** — the conversation toolbar is only fully visible on a real `:hover`, which Cypress's synthetic events don't hold, so the dropdown click uses `{ force: true }`.

## ⚠️ Disclaimer

- **Deletion is permanent.** This removes every conversation from *your* side of the inbox with no undo. Make sure that's what you want before clicking Resume.
- Automating interactions with LinkedIn may conflict with LinkedIn's User Agreement. Use at your own risk, on your own account.

## Requirements

- Node.js 18+
- [Cypress](https://www.cypress.io/) 15 (installed via `npm install`)
