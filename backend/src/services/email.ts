import nodemailer from 'nodemailer';

// Configuration pour MailDev (ou console en développement)
let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;
  
  const smtpHost = process.env.SMTP_HOST || 'localhost';
  const smtpPort = parseInt(process.env.SMTP_PORT || '1025');
  
  // Tester si MailDev est disponible
  try {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: false,
    });
    await transporter.verify();
    console.log('📧 Connected to SMTP server');
  } catch {
    // Fallback: utiliser un transporteur console (log seulement)
    console.log('⚠️ SMTP not available, emails will be logged to console');
    transporter = {
      sendMail: async (options: any) => {
        console.log('\n📧 EMAIL SENT (simulated):');
        console.log(`   To: ${options.to}`);
        console.log(`   Subject: ${options.subject}`);
        console.log('----------------------------\n');
        return { messageId: 'simulated' };
      },
    } as any;
  }
  
  return transporter;
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    const transport = await getTransporter();
    await transport.sendMail({
      from: '"ReserveApp" <noreply@reserveapp.com>',
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    console.log(`📧 Email envoyé à ${options.to}: ${options.subject}`);
    return true;
  } catch (error) {
    console.error('Erreur envoi email:', error);
    // L'échec d'email ne doit pas bloquer la réservation
    return false;
  }
}

// Templates d'emails
export const emailTemplates = {
  reservationCreated: (data: {
    userName: string;
    resourceName: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => ({
    subject: `✅ Réservation confirmée - ${data.resourceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Réservation confirmée !</h1>
        <p>Bonjour ${data.userName},</p>
        <p>Votre réservation a été confirmée avec succès.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Ressource :</strong> ${data.resourceName}</p>
          <p><strong>Date :</strong> ${data.date}</p>
          <p><strong>Horaire :</strong> ${data.startTime} - ${data.endTime}</p>
        </div>
        <p>À bientôt sur ReserveApp !</p>
      </div>
    `,
  }),

  reservationModified: (data: {
    userName: string;
    resourceName: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => ({
    subject: `📝 Réservation modifiée - ${data.resourceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #f59e0b;">Réservation modifiée</h1>
        <p>Bonjour ${data.userName},</p>
        <p>Votre réservation a été modifiée.</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Ressource :</strong> ${data.resourceName}</p>
          <p><strong>Nouvelle date :</strong> ${data.date}</p>
          <p><strong>Nouvel horaire :</strong> ${data.startTime} - ${data.endTime}</p>
        </div>
        <p>À bientôt sur ReserveApp !</p>
      </div>
    `,
  }),

  reservationCancelled: (data: {
    userName: string;
    resourceName: string;
    date: string;
  }) => ({
    subject: `❌ Réservation annulée - ${data.resourceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ef4444;">Réservation annulée</h1>
        <p>Bonjour ${data.userName},</p>
        <p>Votre réservation du <strong>${data.date}</strong> pour <strong>${data.resourceName}</strong> a été annulée.</p>
        <p>Vous pouvez effectuer une nouvelle réservation à tout moment.</p>
        <p>À bientôt sur ReserveApp !</p>
      </div>
    `,
  }),

  adminNewReservation: (data: {
    userName: string;
    userEmail: string;
    resourceName: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => ({
    subject: `🆕 Nouvelle réservation - ${data.resourceName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #6366f1;">Nouvelle réservation</h1>
        <p>Une nouvelle réservation a été effectuée :</p>
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Utilisateur :</strong> ${data.userName} (${data.userEmail})</p>
          <p><strong>Ressource :</strong> ${data.resourceName}</p>
          <p><strong>Date :</strong> ${data.date}</p>
          <p><strong>Horaire :</strong> ${data.startTime} - ${data.endTime}</p>
        </div>
      </div>
    `,
  }),
};
