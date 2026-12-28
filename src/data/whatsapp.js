/** Country code first, digits only, like 919876543210. While it's empty, no WhatsApp link is shown anywhere. */
export const whatsappNumber = '917977311285'

/** Opens a chat with the message already typed. The visitor still sends it themselves. */
export const whatsappLink = (message) =>
  whatsappNumber && `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
