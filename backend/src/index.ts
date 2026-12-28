import { createApp } from './app.js'
import { readConfig } from './config.js'

const config = readConfig()

createApp(config).listen(config.port, config.host, (error) => {
  if (error) {
    throw error
  }

  console.log(`API слушает ${config.host}:${config.port}`)
})
