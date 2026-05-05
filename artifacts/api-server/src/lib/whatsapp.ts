import twilio from "twilio";
import { logger } from "./logger";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM;
const adminNumber = process.env.ADMIN_WHATSAPP_TO;

export async function sendOrderNotification(orderDetails: {
  orderId: string;
  customerName: string;
  address: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
}): Promise<void> {
  if (!accountSid || !authToken || !fromNumber || !adminNumber) {
    logger.warn("WhatsApp credentials not configured, skipping notification");
    return;
  }

  const client = twilio(accountSid, authToken);

  const itemsList = orderDetails.items
    .map((item) => `  - ${item.name} x${item.quantity} = Rs.${item.price * item.quantity}`)
    .join("\n");

  const message = `*New Order Alert - Kamla Poojan Bhandar*\n\nOrder ID: ${orderDetails.orderId}\nCustomer: ${orderDetails.customerName}\nAddress: ${orderDetails.address}\n\nItems:\n${itemsList}\n\n*Total: Rs.${orderDetails.total}*`;

  try {
    await client.messages.create({
      body: message,
      from: fromNumber,
      to: adminNumber,
    });
    logger.info({ orderId: orderDetails.orderId }, "WhatsApp notification sent to admin");
  } catch (err) {
    logger.error({ err, orderId: orderDetails.orderId }, "Failed to send WhatsApp notification");
  }
}
