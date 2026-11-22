// INTERVIEWER-ANNOTATION-START
// [CL-07 · T2 · observability] Unstructured console logging only: no request ids, metrics, traces or alarms; a failing webhook would be invisible.
//     Look near: console.log(`email -> ${to}: ${subject}`)
// INTERVIEWER-ANNOTATION-END
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const emailService = {
  async send(to: string, subject: string, _body: string) {
    await sleep(20)
    if (to.includes('+fail')) throw new Error('SMTP connection refused')
    console.log(`email -> ${to}: ${subject}`)
  }
}
