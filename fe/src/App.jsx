import { useEffect, useMemo, useState, useRef } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import ReCAPTCHA from "react-google-recaptcha";
import './App.css'


const SIGN_IN = 'signin'
const SIGN_UP = 'signup'


function App() {
 const recaptchaRef = useRef(null);
 const [mode, setMode] = useState(SIGN_IN)
 const [loading, setLoading] = useState(false)
 const [showSignInSuccessToast, setShowSignInSuccessToast] = useState(false)
 const [serverMessage, setServerMessage] = useState('')
 const [serverError, setServerError] = useState('')
 const [captchaToken, setCaptchaToken] = useState(null);




 useEffect(() => {
   setCaptchaToken(null);
   setServerError('');
   setServerMessage('');
   recaptchaRef.current?.reset();
 }, [mode]);




 const [signInValues, setSignInValues] = useState({
   email: '',
   password: '',
   remember: false,
 })
 const [signUpValues, setSignUpValues] = useState({
   fullName: '',
   email: '',
   password: '',
   confirmPassword: '',
   agree: false,
 })


 const signInErrors = useMemo(() => {
   const errors = {}


   if (!signInValues.email.trim()) {
     errors.email = 'Please enter your email.'
   } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signInValues.email)) {
     errors.email = 'Email format is invalid.'
   }


   if (!signInValues.password) {
     errors.password = 'Please enter your password.'
   }


   return errors
 }, [signInValues])


 const signUpErrors = useMemo(() => {
   const errors = {}
   const passwordRule = /^(?=.*[A-Z])(?=.*\d).{8,}$/


   if (!signUpValues.fullName.trim()) {
     errors.fullName = 'Please enter your full name.'
   }


   if (!signUpValues.email.trim()) {
     errors.email = 'Please enter your email.'
   } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpValues.email)) {
     errors.email = 'Email format is invalid.'
   }


   if (!signUpValues.password) {
     errors.password = 'Please create a password.'
   } else if (!passwordRule.test(signUpValues.password)) {
     errors.password = 'Password does not match required rules.'
   }


   if (!signUpValues.confirmPassword) {
     errors.confirmPassword = 'Please confirm your password.'
   } else if (signUpValues.confirmPassword !== signUpValues.password) {
     errors.confirmPassword = 'Passwords do not match.'
   }


   if (!signUpValues.agree) {
     errors.agree = 'You need to accept Terms and Privacy Policy.'
   }


   return errors
 }, [signUpValues])


 const onSignInChange = (event) => {
   setServerError('')
   setServerMessage('')
   const { name, type, checked, value } = event.target
   setSignInValues((prev) => ({
     ...prev,
     [name]: type === 'checkbox' ? checked : value,
   }))
 }


 const onSignUpChange = (event) => {
   setServerError('')
   setServerMessage('')
   const { name, type, checked, value } = event.target
   setSignUpValues((prev) => ({
     ...prev,
     [name]: type === 'checkbox' ? checked : value,
   }))
 }


 const onSignInSubmit = async (event) => {
   event.preventDefault()
   if (Object.keys(signInErrors).length > 0) {
     return
   }
   if (!captchaToken) {
     setServerError("Vui lòng xác nhận bạn không phải là người máy.");
     return;
   }


   setLoading(true)
   setServerError('')
   setServerMessage('')


   try {
     const response = await fetch('/api/v1/auth/sign-in', {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
       },
       body: JSON.stringify({
         email: signInValues.email,
         password: signInValues.password,
       }),
     })


     const payload = await response.json()


     if (!response.ok) {
       setServerError(payload?.message || 'Sign in failed. Please try again.')
       recaptchaRef.current.reset();
       return
     }
     setCaptchaToken(null);


     setServerMessage(payload?.message || 'Sign in successful.')
     setShowSignInSuccessToast(true)
   } catch {
     setServerError('Cannot connect to backend. Please check server status.')
   } finally {
     setLoading(false)
   }
 }


 useEffect(() => {
   if (!showSignInSuccessToast) {
     return undefined
   }


   const timer = window.setTimeout(() => {
     setShowSignInSuccessToast(false)
   }, 3200)


   return () => window.clearTimeout(timer)
 }, [showSignInSuccessToast])


 const onSignUpSubmit = async (event) => {
   event.preventDefault()
   if (Object.keys(signUpErrors).length > 0) {
     return
   }
   if (!captchaToken) {
     setServerError("Please verify captcha");
     return;
   }


   setLoading(true)
   setServerError('')
   setServerMessage('')


   try {
     const response = await fetch('/api/v1/auth/sign-up', {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
       },
       body: JSON.stringify({
         fullName: signUpValues.fullName,
         email: signUpValues.email,
         password: signUpValues.password,
         captchaToken: captchaToken
       }),
     })


     const payload = await response.json()


     if (!response.ok) {
       setServerError(payload?.message || 'Sign up failed. Please try again.')
       recaptchaRef.current.reset();
       setCaptchaToken(null);
       return
     }


     setServerMessage(payload?.message || 'Account created successfully.')
     setMode(SIGN_IN)
     setSignInValues((prev) => ({
       ...prev,
       email: signUpValues.email,
     }))
   } catch {
     setServerError('Cannot connect to backend. Please check server status.')
   } finally {
     setLoading(false)
   }
 }


 return (
   <main className="auth-shell">
     {showSignInSuccessToast ? (
       <aside className="signin-success-toast" role="status" aria-live="polite">
         <FontAwesomeIcon icon={faCircleCheck} aria-hidden="true" />
         <span>Dang nhap thanh cong</span>
       </aside>
     ) : null}


     <section className="auth-brand">
       <p className="eyebrow">AI Coach Vision</p>
       <h1>Build your skill momentum every day</h1>
       <p className="brand-copy">
         Personalized coaching, focus rituals, and progress loops in one calm
         space.
       </p>
     </section>


     <section className="auth-card" aria-live="polite">
       <div className="mode-switch" role="tablist" aria-label="Authentication">
         <button
           type="button"
           className={mode === SIGN_IN ? 'is-active' : ''}
           onClick={() => setMode(SIGN_IN)}
         >
           Sign In
         </button>
         <button
           type="button"
           className={mode === SIGN_UP ? 'is-active' : ''}
           onClick={() => setMode(SIGN_UP)}
         >
           Create Account
         </button>
       </div>


       {mode === SIGN_IN ? (
         <form className="auth-form" onSubmit={onSignInSubmit} noValidate>
           <h2>Welcome back</h2>


           {serverError ? <p className="field-error">{serverError}</p> : null}
           {serverMessage ? <p className="field-helper">{serverMessage}</p> : null}


           <label htmlFor="signin-email">Email Address</label>
           <input
             id="signin-email"
             name="email"
             type="email"
             value={signInValues.email}
             onChange={onSignInChange}
             placeholder="you@example.com"
             autoComplete="email"
             aria-invalid={Boolean(signInErrors.email)}
           />
           {signInErrors.email ? (
             <p className="field-error">{signInErrors.email}</p>
           ) : null}


           <label htmlFor="signin-password">Password</label>
           <input
             id="signin-password"
             name="password"
             type="password"
             value={signInValues.password}
             onChange={onSignInChange}
             placeholder="Enter your password"
             autoComplete="current-password"
             aria-invalid={Boolean(signInErrors.password)}
           />
           {signInErrors.password ? (
             <p className="field-error">{signInErrors.password}</p>
           ) : (
             <p className="field-helper">Use at least 8 characters.</p>
           )}


           <div className="row-between">
             <label className="checkbox-label" htmlFor="signin-remember">
               <input
                 id="signin-remember"
                 name="remember"
                 type="checkbox"
                 checked={signInValues.remember}
                 onChange={onSignInChange}
               />
               Remember me
             </label>
             <a href="#">Forgot password?</a>
           </div>
           <div style={{ margin: '15px 0' }}>
             <ReCAPTCHA
               key={`signin-captcha`}
               ref={recaptchaRef}
               sitekey="6LfEO6QsAAAAAAsj0JHkIxydhIMxldXLIjF-OvPV"
               onChange={(token) => setCaptchaToken(token)}
             />
           </div>
           <button type="submit" className="primary-btn" disabled={loading|| !captchaToken}>
             {loading ? 'Signing in...' : 'Sign In'}
           </button>


           <p className="switch-copy">
             Don&apos;t have an account?{' '}
             <button
               className="inline-switch"
               type="button"
               onClick={() => setMode(SIGN_UP)}
             >
               Create one
             </button>
           </p>
         </form>
       ) : (
         <form className="auth-form" onSubmit={onSignUpSubmit} noValidate>
           <h2>Create your account</h2>


           {serverError ? <p className="field-error">{serverError}</p> : null}
           {serverMessage ? <p className="field-helper">{serverMessage}</p> : null}


           <label htmlFor="signup-fullName">Full Name</label>
           <input
             id="signup-fullName"
             name="fullName"
             type="text"
             value={signUpValues.fullName}
             onChange={onSignUpChange}
             placeholder="Your full name"
             autoComplete="name"
             aria-invalid={Boolean(signUpErrors.fullName)}
           />
           {signUpErrors.fullName ? (
             <p className="field-error">{signUpErrors.fullName}</p>
           ) : null}


           <label htmlFor="signup-email">Email Address</label>
           <input
             id="signup-email"
             name="email"
             type="email"
             value={signUpValues.email}
             onChange={onSignUpChange}
             placeholder="you@example.com"
             autoComplete="email"
             aria-invalid={Boolean(signUpErrors.email)}
           />
           {signUpErrors.email ? (
             <p className="field-error">{signUpErrors.email}</p>
           ) : null}


           <label htmlFor="signup-password">Password</label>
           <input
             id="signup-password"
             name="password"
             type="password"
             value={signUpValues.password}
             onChange={onSignUpChange}
             placeholder="Create a password"
             autoComplete="new-password"
             aria-invalid={Boolean(signUpErrors.password)}
           />
           {signUpErrors.password ? (
             <p className="field-error">{signUpErrors.password}</p>
           ) : (
             <p className="field-helper">
               At least 8 characters, 1 uppercase letter, and 1 number.
             </p>
           )}


           <label htmlFor="signup-confirmPassword">Confirm Password</label>
           <input
             id="signup-confirmPassword"
             name="confirmPassword"
             type="password"
             value={signUpValues.confirmPassword}
             onChange={onSignUpChange}
             placeholder="Repeat your password"
             autoComplete="new-password"
             aria-invalid={Boolean(signUpErrors.confirmPassword)}
           />
           {signUpErrors.confirmPassword ? (
             <p className="field-error">{signUpErrors.confirmPassword}</p>
           ) : null}


           <label className="checkbox-label" htmlFor="signup-agree">
             <input
               id="signup-agree"
               name="agree"
               type="checkbox"
               checked={signUpValues.agree}
               onChange={onSignUpChange}
             />
             I agree to the Terms of Service and Privacy Policy
           </label>
           {signUpErrors.agree ? (
             <p className="field-error">{signUpErrors.agree}</p>
           ) : null}
           <div style={{ border: '2px solid red', minHeight: '80px', display: 'block' }}>
 <ReCAPTCHA
   key={mode}
   ref={recaptchaRef}
   sitekey="6LfEO6QsAAAAAAsj0JHkIxydhIMxldXLIjF-OvPV"
   onChange={(token) => setCaptchaToken(token)}
 />
</div>
      




           <button type="submit" className="primary-btn" disabled={loading|| !captchaToken}>
             {loading ? 'Creating account...' : 'Create Account'}
           </button>


           <p className="switch-copy">
             Already have an account?{' '}
             <button
               className="inline-switch"
               type="button"
               onClick={() => setMode(SIGN_IN)}
             >
               Sign In
             </button>
           </p>
         </form>
       )}
     </section>
   </main>
 )
}


export default App



