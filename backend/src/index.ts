import { createApp } from './app.js'
import { readConfig } from './config.js'

const config = readConfig()

createApp(config).listen(config.port, (error) => {
  if (error) {
    throw error
  }

  console.log(`API: http://localhost:${config.port}`)
})
