const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const emailService = {
  async send(to: string, subject: string, _body: string) {
    await sleep(20)
    if (to.includes('+fail')) throw new Error('SMTP connection refused')
    console.log(`email -> ${to}: ${subject}`)
  }
}
