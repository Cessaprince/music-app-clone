import React, { useState } from 'react'
import logo from '../images/spotify.png'
import { Eye, EyeClosed } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import googleLogo from '../images/google.jpeg'
import facebookLogo from '../images/facebookLogo.jpeg'
import appleLogo from '../images/apple.jpeg'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { isValidEmail, isValidPhone } from '../utils/validators'

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth() // login() checks the saved accounts (see AuthContext.jsx)
  const toast = useToast()

  // 'email' or 'phone': your "Login with phone number" link switches between them
  const [mode, setMode] = useState('email')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  // an error only shows after you have touched (clicked in and out of) that field, so the form doesn't start red
  const [touched, setTouched] = useState({ identifier: false, password: false })
  const [submitting, setSubmitting] = useState(false)

  /* ----------------------------- validation ----------------------------- */
  // These are worked out again on every render from what is typed, so they are always up to date.
  // An empty string '' means "no error".
  let identifierError = ''
  if (!identifier.trim()) {
    identifierError = mode === 'email' ? 'Enter your email' : 'Enter your phone number'
  } else if (mode === 'email' && !isValidEmail(identifier)) {
    identifierError = 'Enter a valid email address'
  } else if (mode === 'phone' && !isValidPhone(identifier)) {
    identifierError = 'Enter a valid phone number (10 to 15 digits)'
  }
  const passwordError = password ? '' : 'Enter your password'

  // the login button is only active when there is no error at all
  const formValid = !identifierError && !passwordError

  const switchMode = () => {
    setMode(mode === 'email' ? 'phone' : 'email')
    setIdentifier('')
    setTouched((t) => ({ ...t, identifier: false }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // stops the browser from reloading the page
    setTouched({ identifier: true, password: true })
    if (!formValid || submitting) return

    setSubmitting(true)
    const result = await login({ identifier, password })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.message)
      return
    }
    toast.success('Welcome back!')
    navigate('/', { replace: true }) // replace: true = the back button won't return to the login page
  }

  // the google / apple / facebook buttons are only pictures for now
  const socialClicked = () => toast.info('Social login is not available yet. Use your email or phone number.')

  return (
    <div className='bg-linear-to-b from-green-600 to-black min-h-screen w-full px-[10px]'>
      {/* login container */}
      <div className="min-h-screen flex flex-col px-[20px] pb-[40px] pt-[30px] items-center">

        {/* logo and write up*/}
        <div className="flex-1 flex flex-col justify-center items-center gap-[10px]">
          <div className="h-[70px] w-[70px] rounded-full overflow-hidden">
            <img src={logo} alt="" className="h-full w-full object-cover" />
          </div>
          <h3 className="text-gray-100 max-w-[270px] text-center text-[28px] leading-[35px] font-semibold">Never run out of stuffs to listen.</h3>
        </div>

        {/* login form*/}
        {/* noValidate: we show our own messages instead of the browser's default ones */}
        <form onSubmit={handleSubmit} noValidate className='flex flex-col justify-center max-w-[450px] w-[90%] mt-[25px] gap-[25px]'>

          {/* each input*/}
          <div className="flex flex-col gap-[4px]">
            <div className="flex justify-between w-full items-center">
              <label htmlFor="identifier" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>
                {mode === 'email' ? 'email' : 'phone number'}
              </label>
              <button
                type="button"
                onClick={switchMode}
                className="text-[12px] text-gray-300 hover:text-white font-semibold cursor-pointer border-b hover:scale-95 transition-all max-md:text-[9px]">
                {mode === 'email' ? 'Login with phone number' : 'Login with email'}
              </button>
            </div>
            <input
              id="identifier"
              type={mode === 'email' ? 'email' : 'tel'}
              autoComplete={mode === 'email' ? 'email' : 'tel'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, identifier: true }))}
              className='w-full py-[10px] px-[20px] bg-white rounded-[30px] outline-none text-gray-900 text-[14px]'
              placeholder={mode === 'email' ? 'example@gmail.com' : '0902-389-9735'} />
            {touched.identifier && identifierError && (
              <p className="px-[10px] text-[12px] text-red-200">{identifierError}</p>
            )}
          </div>

          <div className="flex flex-col gap-[5px]">
            <label htmlFor="password" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>password</label>
            <div className="flex flex-col gap-[5px]">
              <div className="flex justify-between w-full items-center bg-white rounded-[30px] px-[20px]">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  className='w-[80%] py-[12px] outline-none text-gray-900 text-[14px]'
                  placeholder='*********' />
                {/* the eye shows or hides the password */}
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="cursor-pointer">
                  {showPassword ? <Eye size={18} color='gray' /> : <EyeClosed size={18} color='gray' />}
                </button>
              </div>
              {touched.password && passwordError && (
                <p className="px-[10px] text-[12px] text-red-200">{passwordError}</p>
              )}
              {/* there is no reset email yet, so we say so instead of a dead link */}
              <button
                type="button"
                onClick={() => toast.info('Password reset is not available yet')}
                className='text-green-600 flex justify-end capitalize text-[12px] hover:text-green-400 cursor-pointer'>
                forgot password?
              </button>
            </div>

          </div>
          {/* login button */}
          {/* disabled until the form is valid. enabled: and disabled: only apply in that state */}
          <button
            type="submit"
            disabled={!formValid || submitting}
            className="max-md:text-[13px] bg-green-500 w-full max-w-[350px] mx-auto py-[10px] rounded-[35px] text-[16px] font-semibold capitalize transition-all duration-500 ease-in-out enabled:cursor-pointer enabled:hover:text-white enabled:hover:bg-green-400 enabled:hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? 'logging in...' : 'login'}
          </button>

          <div className="flex flex-col items-center justify-center gap-[10px]">
            <p className="text-green-400 text-[13px] ">or Continue with</p>
            <div className="flex items-center gap-[10px]">
              {/* google, facebook and apple*/}
              <div onClick={socialClicked} className="group hover:scale-95 cursor-pointer h-[40px] w-[40px] overflow-hidden rounded-full">
                <img src={googleLogo} alt="" className='w-full h-full object-cover' />
              </div>
              <div onClick={socialClicked} className="group hover:scale-95 cursor-pointer h-[40px] w-[40px] overflow-hidden rounded-full">
                <img src={appleLogo} alt="" className='w-full h-full object-cover' />
              </div>
              <div onClick={socialClicked} className="group hover:scale-95 cursor-pointer h-[40px] w-[40px] overflow-hidden rounded-full">
                <img src={facebookLogo} alt="" className='w-full h-full object-cover' />
              </div>


            </div>

            <div className="mt-[15px] text-center">
              <p className="text-[14px] text-gray-100">Don't have an account? <Link to='/register' className='text-green-300 hover:text-green-200'>Create one here</Link></p>

            </div>
          </div>


        </form>

      </div>
    </div>
  )
}

export default Login