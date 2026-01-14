import emailjs from '@emailjs/browser';

// EmailJS Configuration - Replace with your own keys
// Get your Service ID from: https://dashboard.emailjs.com/admin
const EMAILJS_SERVICE_ID = 'YOUR_EMAILJS_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_EMAILJS_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_EMAILJS_PUBLIC_KEY';

emailjs.init(EMAILJS_PUBLIC_KEY);

export interface FallAlertParams {
  to_email: string;
  time: string;
  confidence: number;
}

export const sendFallAlert = async (params: FallAlertParams): Promise<boolean> => {
  try {
    const templateParams = {
      to_email: params.to_email,
      time: params.time,
      confidence: params.confidence.toFixed(1),
    };

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('Email sent successfully:', response);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
};

export const testEmailAlert = async (email: string): Promise<boolean> => {
  return sendFallAlert({
    to_email: email,
    time: new Date().toLocaleString(),
    confidence: 98.5,
  });
};
