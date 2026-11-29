# Vault Run

A four-mission maze arcade for the EUonAIR financial resilience project. Players dodge patrol bots, piece together evidence and make a money decision at each vault.

## Play or publish

**On a computer.** Extract the ZIP and double-click `index.html`. Keep the files and the `assets` folder together. The HTML, CSS, JavaScript, pixel art and synthesized arcade sounds run offline in a modern browser.

```html
<a href="./vault-run/">Play Vault Run</a>
```

## Playing the arcade

Use the **arrow keys** or **WASD** to steer. On touch screens, swipe across the maze or tap the direction buttons. Press **P** or **Escape** to pause. Open the **Clue log** to reread evidence.

Collect three intel chips to unlock the vault. Each chip earns **100 points**, and each optional credit earns **10**. A shield absorbs one bot hit. Solve the vault on your first attempt for **150 points**, or after a retry for **75**. The game saves completed missions and their best scores in the current browser. **Best score** shows the highest score earned in any one mission.

Open **How to play** for **Relaxed play**, where bots are harmless. From the title screen, **How to play → Case practice** lets students read the clues and tackle all four cases as text. Arcade scores come from maze missions.

## Teaching with Vault Run

The four scenarios are designed for students aged 16–20.

| Mission | Intended learning outcome |
| --- | --- |
| First Payday | Calculate what remains after essentials, a surprise repair and a cash buffer. |
| Phantom Offer | Choose an independent contact to verify a festival job offer that requests a fee. |
| Split Decision | Compare a payment plan with the cash price and check the amount due today. |
| Echo Vault | Verify an urgent voice request through a trusted contact, even when a detector gives a high score. |

## Editing a mission

Open `cases.js` in a text editor to change the mission title, objective, clues, boss question, answer feedback or takeaway. Keep three clues and three choices per mission, with exactly one choice marked `correct: true`. If a price changes, update the linked clue, choices and feedback together.

## Educator reading

- Ireland's Competition and Consumer Protection Commission. [How to make a budget](https://www.ccpc.ie/manage-your-money/day-to-day-finances/budgeting-resources/building-your-personal-budget-plan) · [Buy now, pay later](https://www.ccpc.ie/manage-your-money/borrowing-money/buy-now-pay-later)
- US Federal Trade Commission. [Check an unexpected job offer](https://consumer.ftc.gov/consumer-alerts/2024/11/random-text-offering-you-job-its-probably-scam) · [Verify a family emergency call involving a cloned voice](https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes)
