import { useState, useEffect } from 'react'
import { getUserReturnRequests, getReturnRequest } from '../firebase/returnsService'

export const useUserReturns = (userId) => {
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUserReturns = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const userReturns = await getUserReturnRequests(userId)
      setReturns(userReturns)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching user returns:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserReturns()
  }, [userId])

  const refreshReturns = () => {
    fetchUserReturns()
  }

  return {
    returns,
    loading,
    error,
    refreshReturns,
  }
}

export const useReturnDetails = (returnId) => {
  const [returnData, setReturnData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchReturnDetails = async () => {
      if (!returnId) return

      setLoading(true)
      setError(null)

      try {
        const data = await getReturnRequest(returnId)
        setReturnData(data)
      } catch (err) {
        setError(err.message)
        console.error('Error fetching return details:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchReturnDetails()
  }, [returnId])

  return {
    returnData,
    loading,
    error,
  }
}