import React from 'react'
import { VersionContextProvider } from '../stores/VersionContext'
import { OptimizelyInitializer } from '../components/OptimizelyInitializer'
import { DatadogInitializer } from "../components/DatadogInitializer";

// Default implementation, that you can customize
function Root({children}) {
  return (
    <VersionContextProvider>
      <OptimizelyInitializer />
      <DatadogInitializer />
      {children}
    </VersionContextProvider>
  )
}

export default Root
