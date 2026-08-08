const fs = require('fs')

let code = fs.readFileSync('f:/Ezaz/Frontend/app/page.tsx', 'utf8')

const loginReplacement = `
  const handleLogin = async () => {
    if (loginForm.email && loginForm.password) {
      try {
        setAuthLoading(true)
        const res = await authApi.login(loginForm.email, loginForm.password)
        setToken(res.token)
        setIsLoggedIn(true)
        setUser(res.user)
        setUserProfile((prev) => ({ ...prev, ...res.user }))
        setShowLoginDialog(false)
        setLoginForm({ email: "", password: "" })
        await fetchCart() // Fetch the cart for the logged in user
        toast({
          title: language === "bn" ? "সফলভাবে লগইন হয়েছে" : "Login Successful",
          description: language === "bn" ? "আপনি সফলভাবে লগইন করেছেন।" : "You have logged in successfully.",
        })
      } catch (error: any) {
        toast({
          title: language === "bn" ? "ত্রুটি" : "Error",
          description: error.message || "লগইন ব্যর্থ হয়েছে।",
          variant: "destructive",
        })
      } finally {
        setAuthLoading(false)
      }
    }
  }
`

const signupReplacement = `
  const handleSignup = async () => {
    if (signupForm.name && signupForm.email && signupForm.password && signupForm.confirmPassword) {
      if (signupForm.password !== signupForm.confirmPassword) {
        toast({
          title: language === "bn" ? "পাসওয়ার্ড মিলছে না" : "Password mismatch",
          description: language === "bn" ? "পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড একই হতে হবে।" : "Passwords must match.",
          variant: "destructive",
        })
        return
      }

      try {
        setAuthLoading(true)
        const res = await authApi.register(signupForm.name, signupForm.email, signupForm.password, signupForm.confirmPassword)
        setToken(res.token)
        setIsLoggedIn(true)
        setUser(res.user)
        setUserProfile((prev) => ({ ...prev, ...res.user }))
        setShowLoginDialog(false)
        setSignupForm({ name: "", email: "", password: "", confirmPassword: "" })
        setIsSignupMode(false)
        await fetchCart()
        toast({
          title: language === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে" : "Account Created",
          description: language === "bn" ? "আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।" : "Account created successfully.",
        })
      } catch (error: any) {
        toast({
          title: language === "bn" ? "ত্রুটি" : "Error",
          description: error.message || "অ্যাকাউন্ট তৈরি করা যায়নি।",
          variant: "destructive",
        })
      } finally {
        setAuthLoading(false)
      }
    }
  }
`

const logoutReplacement = `
  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch (e) {
      // Ignore errors on logout
    }
    setToken(null)
    setIsLoggedIn(false)
    setUser(null)
    clearCart()
    toast({
      title: language === "bn" ? "লগআউট হয়েছে" : "Logged Out",
      description: language === "bn" ? "আপনি সফলভাবে লগআউট করেছেন।" : "You have successfully logged out.",
    })
  }
`

// Replace handleLogin
const loginStart = code.indexOf('const handleLogin = async () => {')
const loginEnd = code.indexOf('const handleSignup = async () => {')
if (loginStart !== -1 && loginEnd !== -1) {
  code = code.substring(0, loginStart) + loginReplacement.trim() + '\n\n  ' + code.substring(loginEnd)
}

// Replace handleSignup
const signupStart = code.indexOf('const handleSignup = async () => {')
const signupEnd = code.indexOf('const handleCheckout = async () => {')
if (signupStart !== -1 && signupEnd !== -1) {
  code = code.substring(0, signupStart) + signupReplacement.trim() + '\n\n  ' + code.substring(signupEnd)
}

// Replace handleLogout
const logoutStart = code.indexOf('const handleLogout = () => {')
const logoutEnd = code.indexOf('const addToCart = async', logoutStart)
if (logoutStart !== -1 && logoutEnd !== -1) {
  code = code.substring(0, logoutStart) + logoutReplacement.trim() + '\n\n  ' + code.substring(logoutEnd)
}

fs.writeFileSync('f:/Ezaz/Frontend/app/page.tsx', code)
