export const EmailService = {
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const verificationUrl = `${process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    console.log('\n=========================================');
    console.log(`✉️ [MOCK EMAIL] Verification Email Sent!`);
    console.log(`To: ${email}`);
    console.log(`Subject: Verify your ClickAPI account`);
    console.log(`Link: ${verificationUrl}`);
    console.log('=========================================\n');
  },

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    console.log('\n=========================================');
    console.log(`✉️ [MOCK EMAIL] Password Reset Email Sent!`);
    console.log(`To: ${email}`);
    console.log(`Subject: Reset your ClickAPI password`);
    console.log(`Link: ${resetUrl}`);
    console.log('=========================================\n');
  },
};
