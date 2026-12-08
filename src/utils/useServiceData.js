import { useEffect, useState } from 'react'

// Services publish this event after mutations so mounted views can refresh without owning persistence.
export function useServiceData(getAll) {
  const [items, setItems] = useState(() => getAll())

  useEffect(() => {
    const refresh = () => setItems(getAll())
    window.addEventListener('agencyops:data-change', refresh)
    return () => window.removeEventListener('agencyops:data-change', refresh)
  }, [getAll])

  return items
}
