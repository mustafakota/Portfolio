export const contactData = {
  email: 'mustafakota88@gmail.com',
  subject: 'Project Inquiry',
  heading: 'Got something tangled?',
  prompt: 'Pick what it is, and I’ll start the message for you.',
  ctaLabel: 'Contact me',
  chat: 'Hi Mustafa, I found your website and have a project in mind.',
  /** Picking one fills in the visitor's email or WhatsApp message. Nothing is sent or saved by the site. */
  tangles: [
    {
      name: 'My website',
      reply: 'Good place to start. Send me the link and what feels wrong.',
      ctaLabel: 'Email me about it',
      subject: 'My website is tangled',
      chat: 'my website is tangled.',
      lines: ['My website:', 'What feels wrong:', 'What I want visitors to do:']
    },
    {
      name: 'My app or software',
      reply: 'Tell me who uses it and where they get stuck.',
      ctaLabel: 'Email me about it',
      subject: 'My app is tangled',
      chat: 'my app is tangled.',
      lines: ['What it does:', 'Who uses it:', 'Where they get stuck:']
    },
    {
      name: 'A new idea',
      reply: 'It doesn’t need to be clear yet. That’s the part I help with.',
      ctaLabel: 'Email me the idea',
      subject: 'I have an idea',
      chat: 'I have an idea.',
      lines: ['The idea, in a sentence or two:', 'Who it is for:', 'What I have so far:']
    },
    {
      name: 'I’m not sure',
      reply: 'That’s fine. Describe the problem in your own words.',
      ctaLabel: 'Email me anyway',
      subject: 'Something is tangled',
      chat: 'something is tangled.',
      lines: ['What is bothering me:']
    }
  ]
}
