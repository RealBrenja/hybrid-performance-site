import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { triageLead, type LeadTriage } from '@/lib/triage'

const urgencyColors: Record<LeadTriage['urgentie'], string> = {
  Hoog: '#fb4c2f',
  Middel: '#ffad47',
  Laag: '#16a766',
}

// Renders the AI triage as a summary box at the top of the notification email.
function triageBlock(triage: LeadTriage): string {
  return `
    <div style="border-left:4px solid ${urgencyColors[triage.urgentie]};background:#f6f6f6;padding:12px 16px;margin-bottom:16px;border-radius:4px;font-family:sans-serif">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#888">AI-triage</p>
      <p style="margin:0 0 4px"><strong>Categorie:</strong> ${triage.categorie}</p>
      <p style="margin:0 0 4px"><strong>Dienst:</strong> ${triage.dienst}</p>
      <p style="margin:0 0 4px"><strong>Urgentie:</strong> <span style="color:${urgencyColors[triage.urgentie]};font-weight:bold">${triage.urgentie}</span></p>
      <p style="margin:0 0 4px"><strong>Samenvatting:</strong> ${triage.samenvatting}</p>
      <p style="margin:0"><strong>Aanbevolen actie:</strong> ${triage.aanbevolen_actie}</p>
    </div>`
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { naam, email, bericht } = body

    if (!naam || !email || !bericht) {
      return NextResponse.json({ error: 'Velden ontbreken' }, { status: 400 })
    }

    // AI triage runs best-effort: a null result falls back to the plain email.
    const triage = await triageLead({ naam, email, bericht })

    const subject = triage
      ? `[${triage.categorie} · ${triage.urgentie}] Contactformulier van ${naam}`
      : `Nieuw contactformulier van ${naam}`

    // Instantiate inside handler so build doesn't fail without API key
    const resend = new Resend(process.env.RESEND_API_KEY)

    await resend.emails.send({
      from: 'website@hybrid-performance.nl',
      to: process.env.CONTACT_EMAIL ?? 'info@hybrid-performance.nl',
      subject,
      html: `
        ${triage ? triageBlock(triage) : ''}
        <p><strong>Naam:</strong> ${naam}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <p><strong>Bericht:</strong></p>
        <p>${bericht.replace(/\n/g, '<br/>')}</p>
      `,
    })

    return NextResponse.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('Contact form error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
