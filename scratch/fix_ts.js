const fs = require('fs')

let code = fs.readFileSync('f:/Ezaz/Frontend/app/page.tsx', 'utf8')

code = code.replace(/setUserProfile\(user\)/g, `setUserProfile({
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          address: user.address || '',
          bio: user.bio || '',
          avatar: user.avatar || ''
        })`)

// Wait, I also need to fix `setUserProfile((prev) => ({ ...prev, ...res.user }))`
// Let's replace `...res.user` to safely fallback
code = code.replace(/\.\.\.res\.user/g, `
            name: res.user.name,
            email: res.user.email,
            phone: res.user.phone || '',
            address: res.user.address || '',
            bio: res.user.bio || '',
            avatar: res.user.avatar || ''
`)

fs.writeFileSync('f:/Ezaz/Frontend/app/page.tsx', code)
