import React, { useState } from 'react'
import logo from '../images/spotify.png'
import { Eye, EyeClosed } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import googleLogo from '../images/google.jpeg'
import facebookLogo from '../images/facebookLogo.jpeg'
import appleLogo from '../images/apple.jpeg'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getPasswordError, isValidEmail, isValidPhone } from '../utils/validators'

const Register = () => {
  const navigate = useNavigate()
  const { signup } = useAuth() // signup() saves the new account (see AuthContext.jsx)
  const toast = useToast()

  // one object holds all four fields, so we don't need four separate useState lines
  const [form, setForm] = useState({ email: '', phone: '', password: '', confirm: '' })
  const [touched, setTouched] = useState({ email: false, phone: false, password: false, confirm: false })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // handleChange works for every input: the input's name ("email", "phone"...) says which part of the form to update
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }))

  /* ----------------------------- validation ----------------------------- */
  // '' means no error
  const errors = {
    email: !form.email.trim() ? 'Enter your email' : !isValidEmail(form.email) ? 'Enter a valid email address' : '',
    phone: !form.phone.trim() ? 'Enter your phone number' : !isValidPhone(form.phone) ? 'Enter a valid phone number (10 to 15 digits)' : '',
    password: getPasswordError(form.password),
    confirm: !form.confirm ? 'Confirm your password' : form.confirm !== form.password ? 'The passwords do not match' : '',
  }

  // the register button is only active when every field has no error
  const formValid = Object.values(errors).every((message) => message === '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, phone: true, password: true, confirm: true })
    if (!formValid || submitting) return

    setSubmitting(true)
    const result = await signup({ email: form.email, phone: form.phone, password: form.password })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.message)
      return
    }
    // account saved: next step in the flow is the login page
    toast.success('Account created! Please log in.')
    navigate('/login', { replace: true })
  }

  const socialClicked = () => toast.info('Social sign up is not available yet. Use your email and phone number.')

  // a small line of red text under an input, shown only after you touched it
  const fieldError = (name) =>
    touched[name] && errors[name] ? <p className="px-[10px] text-[12px] text-red-200">{errors[name]}</p> : null

  return (
    <div className='bg-linear-to-b from-green-600 to-black min-h-screen w-full px-[10px]'>

      {/* register container*/}
      <div className="min-h-screen flex flex-col px-[20px] pb-[40px] pt-[30px] items-center">
        {/* logo and write up*/}
        <div className="flex flex-col justify-center items-center gap-[10px]">
          <div className="h-[70px] w-[70px] rounded-full overflow-hidden">
            <img src={logo} alt="" className="h-full w-full object-cover" />
          </div>
          <h3 className="text-gray-100 max-w-[270px] text-center text-[28px] leading-[35px] font-semibold">Your number one music platform.</h3>
        </div>

        {/* register form*/}
        <form onSubmit={handleSubmit} noValidate className='flex flex-col justify-center max-w-[400px] w-[90%] mt-[50px] gap-[20px] '>

          {/* each input*/}
          <div className="flex flex-col gap-[4px]">
            <label htmlFor="email" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>email</label>
            <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} onBlur={handleBlur}
              className='w-full py-[9px] px-[20px] bg-white rounded-[30px] outline-none text-gray-900 text-[14px]' placeholder='example@gmail.com' />
            {fieldError('email')}
          </div>

          <div className="flex flex-col gap-[4px]">
            <label htmlFor="phone" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>Phone Number</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} onBlur={handleBlur}
              className='w-full py-[9px] px-[20px] bg-white rounded-[30px] outline-none text-gray-900 text-[14px]' placeholder='0902-389-9735' />
            {fieldError('phone')}
          </div>

          <div className="flex flex-col gap-[5px]">
            <label htmlFor="password" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>password</label>

            <div className="flex justify-between w-full items-center bg-white rounded-[30px] px-[20px]">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={handleChange} onBlur={handleBlur}
                className='w-[80%] py-[10px] outline-none text-gray-900 text-[14px]' placeholder='*********' />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="cursor-pointer">
                {showPassword ? <Eye size={18} color='gray' /> : <EyeClosed size={18} color='gray' />}
              </button>
            </div>
            {fieldError('password')}
          </div>
          <div className="flex flex-col gap-[5px]">
            <label htmlFor="confirm" className='text-gray-100 capitalize font-semibold text-[14px] max-md:text-[12px]'>confirm password</label>

            <div className="flex justify-between w-full items-center bg-white rounded-[30px] px-[20px]">
              <input id="confirm" name="confirm" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={handleChange} onBlur={handleBlur}
                className='w-[80%] py-[10px] outline-none text-gray-900 text-[14px]' placeholder='*********' />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label={showConfirm ? 'Hide password' : 'Show password'} className="cursor-pointer">
                {showConfirm ? <Eye size={18} color='gray' /> : <EyeClosed size={18} color='gray' />}
              </button>
            </div>
            {fieldError('confirm')}
          </div>


          {/* register button */}
          {/* disabled until every field is valid */}
          <button
            type="submit"
            disabled={!formValid || submitting}
            className="max-md:text-[13px] mt-[25px] bg-green-500 w-full max-w-[300px] mx-auto py-[10px] rounded-[35px] text-[15px] font-semibold capitalize transition-all duration-500 ease-in-out enabled:cursor-pointer enabled:hover:text-white enabled:hover:bg-green-400 enabled:hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
            {submitting ? 'creating account...' : 'register'}
          </button>

          <div className="flex flex-col items-center justify-center gap-[10px]">
            <p className="text-green-400 text-[13px] ">or Continue with</p>
            <div className="flex items-center gap-[12px]">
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
              <p className="text-[14px] text-gray-100">Have an account? <Link to='/login' className='text-green-300 hover:text-green-200'>Login</Link></p>

            </div>
          </div>


        </form>

      </div>
    </div>
  )
}

export default Register