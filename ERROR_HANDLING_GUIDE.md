# Error Handling Guide - AI Integration

## ✅ Improvements Made

### Backend Error Handling

#### 1. AiCoachService.java
**Added comprehensive error handling:**

- ✅ **Input Validation**
  - Check for null/empty inputs
  - Throw `IllegalArgumentException` with clear messages

- ✅ **API Key Validation**
  - Check if API key is configured
  - Throw `IllegalStateException` if missing

- ✅ **HTTP Error Handling**
  - 400: Bad Request - Invalid input
  - 401/403: Authentication failed - Check API key
  - 429: Rate limit exceeded - Try again later
  - 500: Server error - Gemini API issues
  - Timeout: Request timed out (30 seconds)

- ✅ **Network Error Handling**
  - IOException: Network connectivity issues
  - InterruptedException: Request interrupted
  - HttpTimeoutException: Request timeout

- ✅ **Logging**
  - SLF4J logger for all operations
  - Debug logs for request/response
  - Error logs with stack traces

**Example Error Messages:**
```
"Current skills cannot be empty"
"Gemini API key is not configured"
"Gemini API authentication failed. Please check your API key."
"Gemini API rate limit exceeded. Please try again later."
"Request to Gemini API timed out. Please try again."
"Network error connecting to Gemini API. Please check your internet connection."
```

#### 2. AiCoachController.java
**Added structured error responses:**

- ✅ **Request Validation**
  - Check for required fields in request body
  - Return 400 Bad Request with clear message

- ✅ **Skills Validation**
  - Check if user has added skills
  - Return 412 Precondition Failed if no skills

- ✅ **HTTP Status Codes**
  - 200: Success
  - 400: Bad Request (invalid input)
  - 412: Precondition Failed (no skills)
  - 500: Internal Server Error
  - 503: Service Unavailable (API key not configured)

- ✅ **Logging**
  - Info logs for successful operations
  - Warn logs for validation errors
  - Error logs for exceptions

**Example Responses:**
```json
// Success
{
  "message": "AI suggestions generated successfully",
  "data": "..."
}

// Missing skills
{
  "message": "Please add your skills first before getting AI suggestions",
  "data": null
}

// Invalid input
{
  "message": "Desired goal cannot be empty",
  "data": null
}

// API error
{
  "message": "Failed to generate AI suggestions: Gemini API rate limit exceeded",
  "data": null
}
```

### Frontend Error Handling

#### 1. aiHelper.js Utility
**Created centralized error handling:**

- ✅ **parseAiResponse()**
  - Parse Gemini API nested JSON structure
  - Extract JSON from markdown code blocks
  - Handle array and object responses
  - Throw clear error if parsing fails

- ✅ **handleApiError()**
  - Network errors: "Please check your internet connection"
  - Timeout errors: "Request timed out"
  - HTTP errors: Status-specific messages
  - Backend errors: Use server message if available

- ✅ **callAiApi()**
  - Unified API call function
  - 30-second timeout by default (configurable)
  - Automatic error handling
  - Automatic response parsing

**Usage Example:**
```javascript
import { callAiApi } from '../utils/aiHelper'

try {
  const suggestions = await callAiApi(
    'suggest-goals',
    user.id,
    user.accessToken,
    { desiredGoal: 'Become a senior developer' },
    45000 // 45 second timeout
  )
  
  // suggestions is already parsed and ready to use
  setAiSuggestions(suggestions)
  
} catch (error) {
  // error.message contains user-friendly message
  setAiError(error.message)
}
```

#### 2. Updated Components
**SMARTGoals.jsx & ActionPlan.jsx:**

- ✅ Replaced manual fetch + parse with `callAiApi()`
- ✅ Cleaner error handling
- ✅ Better timeout handling (45 seconds for AI)
- ✅ User-friendly error messages

---

## 🎯 Error Scenarios & Messages

### 1. No Skills Added
**Scenario:** User tries to use AI without adding skills

**Backend Response:**
```json
{
  "message": "Please add your skills first before getting AI suggestions",
  "data": null
}
```

**Frontend Display:**
```
⚠️ Please add your skills first before getting AI suggestions
```

**Solution:** Navigate to Skills page and add at least one skill

---

### 2. Empty Input
**Scenario:** User submits empty goal/title

**Backend Response:**
```json
{
  "message": "Desired goal cannot be empty",
  "data": null
}
```

**Frontend Display:**
```
⚠️ Please enter what you want to achieve
```

**Solution:** Fill in the required field

---

### 3. API Key Not Configured
**Scenario:** Gemini API key is missing or invalid

**Backend Response:**
```json
{
  "message": "Gemini API key is not configured. Please set GEMINI_API_KEY environment variable.",
  "data": null
}
```

**Frontend Display:**
```
⚠️ Service unavailable. Please check API configuration.
```

**Solution:** Set `GEMINI_API_KEY` in environment or `application.properties`

---

### 4. Rate Limit Exceeded
**Scenario:** Too many requests to Gemini API

**Backend Response:**
```json
{
  "message": "Failed to generate AI suggestions: Gemini API rate limit exceeded. Please try again later.",
  "data": null
}
```

**Frontend Display:**
```
⚠️ Too many requests. Please try again later.
```

**Solution:** Wait a few minutes before trying again

---

### 5. Network Error
**Scenario:** No internet connection or network issues

**Frontend Display:**
```
⚠️ Network error. Please check your internet connection.
```

**Solution:** Check internet connection and try again

---

### 6. Timeout
**Scenario:** AI takes too long to respond (>45 seconds)

**Frontend Display:**
```
⚠️ Request timed out. AI is taking too long to respond. Please try again.
```

**Solution:** Try again with simpler input or check API status

---

### 7. Invalid AI Response
**Scenario:** AI returns malformed JSON

**Frontend Display:**
```
⚠️ Failed to parse AI response. Please try again.
```

**Solution:** Try again or rephrase the input

---

### 8. Server Error
**Scenario:** Backend or Gemini API internal error

**Backend Response:**
```json
{
  "message": "Failed to generate AI suggestions: Gemini API is experiencing issues",
  "data": null
}
```

**Frontend Display:**
```
⚠️ Server error. Please try again later.
```

**Solution:** Wait and try again later

---

## 🧪 Testing Error Scenarios

### Test 1: No Skills
```bash
# Don't add any skills
# Navigate to SMART Goals
# Click "🤖 AI Suggest Goals"
# Expected: "Please add your skills first..."
```

### Test 2: Empty Input
```bash
# Click "🤖 AI Suggest Goals"
# Leave input empty
# Click "Generate"
# Expected: "Please enter what you want to achieve"
```

### Test 3: Invalid API Key
```bash
# Set invalid API key in application.properties
app.ai.gemini.api-key=invalid-key

# Try to use AI
# Expected: "Gemini API authentication failed"
```

### Test 4: Network Error
```bash
# Disconnect internet
# Try to use AI
# Expected: "Network error. Please check your internet connection."
```

### Test 5: Timeout
```bash
# Set very short timeout (1 second)
const suggestions = await callAiApi(..., 1000)

# Expected: "Request timed out"
```

---

## 📊 Error Logging

### Backend Logs
```
INFO  - AI suggest goals request for user: 1
DEBUG - User skills: React (Intermediate), Communication (Beginner)
DEBUG - Desired goal: Become a senior developer
DEBUG - Calling Gemini API with prompt length: 523
DEBUG - Gemini API response status: 200
DEBUG - Gemini API response received successfully
INFO  - AI suggestions generated successfully for user: 1
```

### Error Logs
```
ERROR - Gemini API authentication error: {"error": {"code": 401, "message": "Invalid API key"}}
ERROR - Error generating AI suggestions: Gemini API authentication failed
```

---

## 🔧 Configuration

### Backend (application.properties)
```properties
# AI settings
app.ai.gemini.api-key=${GEMINI_API_KEY:your-default-key}
```

### Environment Variable (Recommended)
```bash
# Linux/Mac
export GEMINI_API_KEY=your-actual-api-key

# Windows
set GEMINI_API_KEY=your-actual-api-key
```

---

## ✅ Best Practices

### Backend
1. ✅ Always validate inputs before calling external APIs
2. ✅ Use specific exception types (IllegalArgumentException, IllegalStateException)
3. ✅ Log all errors with context
4. ✅ Return user-friendly error messages
5. ✅ Use appropriate HTTP status codes

### Frontend
1. ✅ Use centralized error handling (aiHelper.js)
2. ✅ Set reasonable timeouts (45s for AI)
3. ✅ Display user-friendly error messages
4. ✅ Log errors to console for debugging
5. ✅ Provide clear next steps in error messages

---

## 🎉 Summary

### Before
- ❌ Generic error messages
- ❌ No input validation
- ❌ No timeout handling
- ❌ Poor error logging
- ❌ Duplicate error handling code

### After
- ✅ Specific, user-friendly error messages
- ✅ Comprehensive input validation
- ✅ Configurable timeouts
- ✅ Detailed error logging
- ✅ Centralized error handling
- ✅ HTTP status codes for different scenarios
- ✅ Network error detection
- ✅ API key validation
- ✅ Rate limit handling
