/**
 * Parse Gemini API response and extract JSON data
 * @param {string} responseData - Raw response from backend
 * @returns {Array|Object} Parsed JSON data
 * @throws {Error} If parsing fails
 */
export function parseAiResponse(responseData) {
  try {
    if (!responseData) {
      throw new Error('Response data is empty')
    }

    // Parse the outer response
    let geminiData
    try {
      geminiData = JSON.parse(responseData)
    } catch (e) {
      console.error('Failed to parse outer JSON:', e)
      throw new Error('Invalid JSON response from server')
    }
    
    // Check if response has error
    if (geminiData.error) {
      const errorMsg = geminiData.error.message || 'AI API error'
      throw new Error(errorMsg)
    }

    // Extract text content from Gemini structure
    const candidates = geminiData.candidates
    if (!candidates || !Array.isArray(candidates) || candidates.length === 0) {
      console.error('No candidates in response:', geminiData)
      throw new Error('AI returned empty response')
    }

    const content = candidates[0]?.content
    if (!content) {
      console.error('No content in candidate:', candidates[0])
      throw new Error('AI returned empty content')
    }

    const parts = content.parts
    if (!parts || !Array.isArray(parts) || parts.length === 0) {
      console.error('No parts in content:', content)
      throw new Error('AI returned empty parts')
    }

    const textContent = parts[0]?.text
    if (!textContent || typeof textContent !== 'string') {
      console.error('No text in part:', parts[0])
      throw new Error('AI returned empty text')
    }

    console.log('AI text content:', textContent.substring(0, 200) + '...')

    // Try to extract JSON from markdown code blocks first
    const jsonCodeBlockMatch = textContent.match(/```json\s*([\s\S]*?)\s*```/)
    if (jsonCodeBlockMatch) {
      try {
        const parsed = JSON.parse(jsonCodeBlockMatch[1])
        console.log('Parsed from code block:', parsed)
        return parsed
      } catch (e) {
        console.error('Failed to parse JSON from code block:', e)
      }
    }

    // Try to extract JSON array
    const jsonArrayMatch = textContent.match(/\[[\s\S]*\]/)
    if (jsonArrayMatch) {
      try {
        const parsed = JSON.parse(jsonArrayMatch[0])
        console.log('Parsed from array:', parsed)
        return parsed
      } catch (e) {
        console.error('Failed to parse JSON array:', e)
      }
    }

    // Try to extract JSON object
    const jsonObjectMatch = textContent.match(/\{[\s\S]*\}/)
    if (jsonObjectMatch) {
      try {
        const parsed = JSON.parse(jsonObjectMatch[0])
        console.log('Parsed from object:', parsed)
        return parsed
      } catch (e) {
        console.error('Failed to parse JSON object:', e)
      }
    }

    // If no JSON found, log the content and throw error
    console.error('Could not find valid JSON in AI response. Full text:', textContent)
    throw new Error('AI response does not contain valid JSON. Please try again.')
    
  } catch (error) {
    if (error.message && error.message.includes('AI')) {
      // Re-throw AI-specific errors
      throw error
    }
    
    console.error('Error parsing AI response:', error)
    console.error('Raw response:', responseData)
    throw new Error('Failed to parse AI response: ' + error.message)
  }
}

/**
 * Handle API errors and return user-friendly messages
 * @param {Error} error - Error object
 * @param {Response} response - Fetch response object (optional)
 * @returns {string} User-friendly error message
 */
export async function handleApiError(error, response = null) {
  // Handle network errors
  if (error && error.name === 'TypeError' && error.message && error.message.includes('fetch')) {
    return 'Network error. Please check your internet connection.'
  }

  // Handle timeout errors
  if (error && error.name === 'AbortError') {
    return 'Request timed out. Please try again.'
  }

  // Handle HTTP errors
  if (response) {
    try {
      const result = await response.json()
      
      // Return backend error message if available
      if (result && result.message) {
        return result.message
      }
    } catch (parseError) {
      // If can't parse response, use status code
      if (response.status === 400) {
        return 'Invalid request. Please check your input.'
      } else if (response.status === 401 || response.status === 403) {
        return 'Authentication failed. Please log in again.'
      } else if (response.status === 404) {
        return 'Resource not found.'
      } else if (response.status === 412) {
        return 'Please add your skills first before using AI features.'
      } else if (response.status === 429) {
        return 'Too many requests. Please try again later.'
      } else if (response.status === 500) {
        return 'Server error. Please try again later.'
      } else if (response.status === 503) {
        return 'Service unavailable. Please check API configuration.'
      }
    }
  }

  // Default error message
  return (error && error.message) || 'An unexpected error occurred. Please try again.'
}

/**
 * Make AI API call with proper error handling
 * @param {string} endpoint - API endpoint (e.g., 'suggest-goals')
 * @param {number} userId - User ID
 * @param {string} accessToken - JWT access token
 * @param {Object} body - Request body
 * @param {number} timeout - Timeout in milliseconds (default: 30000)
 * @returns {Promise<Array|Object>} Parsed AI response
 */
export async function callAiApi(endpoint, userId, accessToken, body, timeout = 30000) {
  // Validate inputs
  if (!userId) {
    throw new Error('User ID is required. Please log in again.')
  }
  
  if (!accessToken) {
    throw new Error('Access token is missing. Please log in again.')
  }

  if (!body || typeof body !== 'object') {
    throw new Error('Invalid request body')
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(`/api/v1/ai/${endpoint}?userId=${userId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      const errorMessage = await handleApiError(null, response)
      throw new Error(errorMessage)
    }

    const result = await response.json()
    
    if (!result.data) {
      throw new Error('No data received from AI')
    }

    return parseAiResponse(result.data)
    
  } catch (error) {
    clearTimeout(timeoutId)
    
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. AI is taking too long to respond. Please try again.')
    }
    
    throw error
  }
}
