import { createContext, useContext, useMemo } from 'react'
import { restaurantInfo } from '../data/restaurantInfo'
import { useAsyncData } from '../hooks/useAsyncData'
import { getSettings } from '../services/settingsService'

// ========== Restaurant info for the whole site ==========
// Starts with the static defaults, then switches to the values saved in the backend.
// Things the backend doesn't store (slogan, tagline, socials) stay from restaurantInfo.

const RestaurantContext = createContext(restaurantInfo)

export function RestaurantProvider({ children }) {
  const { data: settings } = useAsyncData(getSettings)

  const value = useMemo(() => {
    if (!settings) return restaurantInfo

    return {
      ...restaurantInfo,
      name: settings.name,
      description: settings.description,
      email: settings.email,
      address: { ...restaurantInfo.address, ...settings.address },
      phone: settings.phone,
      openingHours: settings.openingHours,
      openingHoursSummary: settings.openingHoursSummary,
    }
  }, [settings])

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>
}

export function useRestaurant() {
  return useContext(RestaurantContext)
}
