This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Omgevingsvariabelen

| Variabele | Verplicht | Doel |
| --- | --- | --- |
| `RESEND_API_KEY` | Ja | Versturen van de notificatie-mail van het contactformulier via Resend. |
| `CONTACT_EMAIL` | Nee | Ontvanger van contactformulier-mails (standaard `info@hybrid-performance.nl`). |
| `ANTHROPIC_API_KEY` | Nee | Schakelt de AI-triage van inkomende leads in (`lib/triage.ts`). Zonder deze sleutel wordt het contactformulier gewoon zonder triage verstuurd. |

### AI-triage van contactformulier-leads

Elke inzending via het contactformulier wordt door een AI-agent geclassificeerd
(`lib/triage.ts`, model `claude-opus-4-8`). De notificatie-mail naar de eigenaar
krijgt bovenaan een triage-blok (categorie, dienst, urgentie, samenvatting en een
aanbevolen vervolgactie) en het onderwerp wordt voorzien van categorie + urgentie.
De agent leest en sorteert alleen — er gaat nooit automatisch een antwoord naar de
afzender. Faalt de triage of ontbreekt de API-sleutel, dan valt de route terug op
de gewone notificatie-mail.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
