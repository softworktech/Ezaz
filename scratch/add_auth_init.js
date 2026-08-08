const fs = require('fs')

let code = fs.readFileSync('f:/Ezaz/Frontend/app/page.tsx', 'utf8')

const effectEnd = code.indexOf('}, [language])') // wait, what are the dependencies?
const effectInit = code.indexOf('categoriesApi.list().then(res => {')
// let's just insert it at the beginning of the effect that fetches products.
const productFetch = code.indexOf('productsApi.list().then(res => {')

const newCode = `
    // Check auth status
    if (typeof window !== 'undefined' && localStorage.getItem('adelex_token')) {
      authApi.profile().then(user => {
        setIsLoggedIn(true)
        setUser(user)
        setUserProfile(user)
        fetchCart()
      }).catch(() => {
        // Invalid token
        setToken(null)
      })
    }
`

if (productFetch !== -1) {
  code = code.substring(0, productFetch) + newCode + '    ' + code.substring(productFetch)
  fs.writeFileSync('f:/Ezaz/Frontend/app/page.tsx', code)
}
