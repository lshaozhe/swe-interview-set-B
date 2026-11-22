import { config } from './config'
import { initDb } from './db/client'
import { seedDemo } from './db/seed'
import { createApp } from './index'

await initDb()
await seedDemo()

createApp().listen(config.port, () => {
  console.log(`SlotBook API listening on http://localhost:${config.port}`)
})
