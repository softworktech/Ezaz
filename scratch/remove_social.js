const fs = require('fs')

let code = fs.readFileSync('f:/Ezaz/Frontend/app/page.tsx', 'utf8')

// Remove handleSocialAuth
const handleSocialStart = code.indexOf('const handleSocialAuth = async')
if (handleSocialStart !== -1) {
    const handleSocialEnd = code.indexOf('const handleCheckout = async')
    if (handleSocialEnd !== -1) {
        code = code.substring(0, handleSocialStart) + code.substring(handleSocialEnd)
    }
}

// Remove Social Auth UI
const uiStart = code.indexOf('{/* Social Auth Buttons */}')
if (uiStart !== -1) {
    const uiEnd = code.indexOf('{/* Custom Form */}', uiStart)
    if (uiEnd !== -1) {
        // Also remove the <div className="space-y-4"> wrapper that wraps Social Auth Buttons and the custom form.
        // Wait, the div wraps BOTH Social auth and custom form.
        // Let's just remove the social auth block and the separator.
        // Look at the original file:
        // <div className="space-y-4">
        //   {/* Social Auth Buttons */}
        //   ...
        //   <div className="relative">...</div>
        //   {/* Custom Form */}
        // We can just remove from {/* Social Auth Buttons */} up to just before {/* Custom Form */}
        code = code.substring(0, uiStart) + code.substring(uiEnd)
    }
}

fs.writeFileSync('f:/Ezaz/Frontend/app/page.tsx', code)
