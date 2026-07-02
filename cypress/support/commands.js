// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// LinkedIn is a third-party site we don't control, so no data-cy/data-testid
// attributes are available - CSS class/attribute selectors are the only
// stable option here.
// Fallbacks worth trying if LinkedIn changes this markup:
// - three-dot menu button: '.msg-conversation-card__inbox-shortcuts button'
// - delete option: 'button[data-control-name="delete_conversation"]'
const MESSAGING_SELECTORS = {
  conversationItem: ".msg-conversation-listitem",
  dropdownMenu: ".msg-thread-actions__dropdown.artdeco-dropdown--is-open",
  confirmDialog: ".artdeco-modal",
};

// Deletes the first conversation in the LinkedIn messaging inbox, including
// confirming the deletion in the modal. Assumes the messaging inbox is
// already visible on screen.
Cypress.Commands.add("deleteFirstConversation", () => {
  cy.get(MESSAGING_SELECTORS.conversationItem).first().trigger("mouseover");
  cy.get(MESSAGING_SELECTORS.conversationItem).first().find("button").last().click();

  // The dropdown's ancestor toolbar is only opacity:1 on real :hover, which
  // Cypress's synthetic mouseover doesn't reliably hold - so we only assert
  // the dropdown exists (not that it's visible) and force the click.
  cy.get(MESSAGING_SELECTORS.dropdownMenu)
    .should("exist")
    .within(() => {
      cy.contains("Delete conversation").scrollIntoView().click({ force: true });
    });

  cy.get(MESSAGING_SELECTORS.confirmDialog)
    .should("be.visible")
    .within(() => {
      cy.contains("button", "Delete").should("be.visible").click();
    });

  cy.get(MESSAGING_SELECTORS.confirmDialog).should("not.exist");

  // Throttle to avoid LinkedIn's delete-conversation rate limit (HTTP 429).
  cy.wait(1000);
});
