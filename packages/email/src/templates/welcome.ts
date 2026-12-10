type WelcomeEmailProps = {
    name: string;
    dashboardUrl?: string;
  };
  
  export const getWelcomeEmailHtml = ({
  name,
  dashboardUrl = process.env.NEXT_PUBLIC_APP_URL ? `${process.env.NEXT_PUBLIC_APP_URL}/dashboard` : "https://rivenforms.in/dashboard",
}: WelcomeEmailProps) => {
    return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to the Platform</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
    
    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f4f4f5; padding: 40px 10px;">
      <tr>
        <td align="center">
          
          <!-- Main Card Container -->
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e4e4e7;">
            
            <!-- Header Banner / Logo -->
            <tr>
              <td style="padding: 32px 32px 24px 32px; border-bottom: 1px solid #f4f4f5;">
                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                  <tr>
                    <td>
                      <!-- App Logo Icon -->
                      <div style="display: inline-block; width: 40px; height: 40px; background-color: #09090b; border-radius: 8px; text-align: center; line-height: 40px; color: #ffffff; font-weight: bold; font-size: 20px;">
                        ✳
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
  
            <!-- Content Body -->
            <tr>
              <td style="padding: 32px;">
                <h1 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 700; color: #09090b; letter-spacing: -0.5px;">
                  Welcome aboard, ${name}! 🎉
                </h1>
                
                <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 24px; color: #71717a;">
                  We're super excited to have you join us! Your account is officially ready, and you now have full access to your workspace.
                </p>
  
                <p style="margin: 0 0 28px 0; font-size: 15px; line-height: 24px; color: #71717a;">
                  Dive into your dashboard to set up your account, explore the tools, and get started on your journey.
                </p>
  
                <!-- Call To Action Button -->
                <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 32px;">
                  <tr>
                    <td align="center" style="border-radius: 8px; background-color: #09090b;">
                      <a href="${dashboardUrl}" target="_blank" style="display: inline-block; padding: 12px 28px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px; background-color: #09090b;">
                        Go to Dashboard &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
  
                <!-- Divider -->
                <div style="height: 1px; background-color: #f4f4f5; margin-bottom: 24px;"></div>
  
                <p style="margin: 0; font-size: 14px; line-height: 20px; color: #a1a1aa;">
                  If you have any questions or need a hand getting started, simply reply to this email. Our support team is always here to help.
                </p>
              </td>
            </tr>
  
            <!-- Footer -->
            <tr>
              <td style="padding: 24px 32px; background-color: #fafafa; border-top: 1px solid #f4f4f5; text-align: center;">
                <p style="margin: 0; font-size: 13px; color: #a1a1aa;">
                  © ${new Date().getFullYear()} Riven Forms. All rights reserved.
                </p>
              </td>
            </tr>
  
          </table>
  
        </td>
      </tr>
    </table>
  
  </body>
  </html>
    `;
  };