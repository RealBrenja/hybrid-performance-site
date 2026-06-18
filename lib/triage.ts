import Anthropic from '@anthropic-ai/sdk'

export type LeadInput = {
  naam: string
  email: string
  bericht: string
}

export type LeadTriage = {
  categorie:
    | 'Nieuwe lead'
    | 'Bestaande klant'
    | 'Samenwerking/zakelijk'
    | 'Sollicitatie'
    | 'Spam'
    | 'Overig'
  dienst:
    | 'Personal training'
    | 'Online coaching'
    | 'Groepstraining'
    | 'Voedingsadvies'
    | 'Onbekend'
  urgentie: 'Hoog' | 'Middel' | 'Laag'
  samenvatting: string
  aanbevolen_actie: string
}

// JSON schema for structured outputs — keeps the model's response parseable.
const triageSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    categorie: {
      type: 'string',
      enum: [
        'Nieuwe lead',
        'Bestaande klant',
        'Samenwerking/zakelijk',
        'Sollicitatie',
        'Spam',
        'Overig',
      ],
    },
    dienst: {
      type: 'string',
      enum: [
        'Personal training',
        'Online coaching',
        'Groepstraining',
        'Voedingsadvies',
        'Onbekend',
      ],
    },
    urgentie: { type: 'string', enum: ['Hoog', 'Middel', 'Laag'] },
    samenvatting: { type: 'string' },
    aanbevolen_actie: { type: 'string' },
  },
  required: ['categorie', 'dienst', 'urgentie', 'samenvatting', 'aanbevolen_actie'],
} as const

const systemPrompt = `Je bent de assistent van Brendon, personal trainer en eigenaar van Hybrid Performance in Obdam (regio Alkmaar / Heerhugowaard).
Je taak is om inkomende berichten via het contactformulier te triageren zodat Brendon in één oogopslag ziet wat er speelt.

Diensten van Hybrid Performance: personal training (1-op-1), online coaching, groepstraining en voedingsadvies.

Beoordeel het bericht en bepaal:
- categorie: wat voor soort bericht dit is.
- dienst: in welke dienst de afzender geïnteresseerd lijkt (kies "Onbekend" als het niet duidelijk is).
- urgentie: "Hoog" voor een concrete koop-/proefles-intentie of een klacht, "Middel" voor een serieuze vraag, "Laag" voor algemene of vrijblijvende berichten.
- samenvatting: één bondige zin in het Nederlands.
- aanbevolen_actie: een korte, concrete vervolgactie voor Brendon in het Nederlands.

Schrijf samenvatting en aanbevolen_actie altijd in het Nederlands.`

/**
 * Classifies an incoming contact-form lead. Returns null when triage is
 * unavailable (no API key) or fails — the caller falls back to the plain email
 * so the contact form never breaks because of the AI layer.
 */
export async function triageLead(input: LeadInput): Promise<LeadTriage | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null

  try {
    const client = new Anthropic()

    const response = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      output_config: {
        effort: 'low',
        format: { type: 'json_schema', schema: triageSchema },
      },
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Naam: ${input.naam}\nE-mail: ${input.email}\n\nBericht:\n${input.bericht}`,
        },
      ],
    })

    const textBlock = response.content.find((block) => block.type === 'text')
    if (!textBlock || textBlock.type !== 'text') return null

    return JSON.parse(textBlock.text) as LeadTriage
  } catch (err) {
    console.error('Lead triage failed:', err)
    return null
  }
}
