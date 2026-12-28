import { createApp } from './app.js'
import { config } from './config.js'

createApp(config.frontendOrigin).listen(config.port, (error) => {
  if (error) {
    throw error
  }

  console.log(`API: http://localhost:${config.port}`)
})
