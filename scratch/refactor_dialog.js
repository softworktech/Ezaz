const fs = require('fs')

let code = fs.readFileSync('f:/Ezaz/Frontend/app/page.tsx', 'utf8')

// The start and end tags for the first dialog
const dialog1Start = code.indexOf('<Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>')
const dialog1TriggerEnd = code.indexOf('</DialogTrigger>', dialog1Start) + '</DialogTrigger>'.length
const dialog1End = code.indexOf('</Dialog>', dialog1Start) + '</Dialog>'.length

const fullDialog = code.substring(dialog1Start, dialog1End)
// The button for the first dialog
const btn1 = `                <Button size="sm" className="h-8 px-3 text-xs" onClick={() => setShowLoginDialog(true)}>
                  {t.login}
                </Button>`

// The second dialog
const dialog2Start = code.indexOf('<Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>', dialog1End)
const dialog2End = code.indexOf('</Dialog>', dialog2Start) + '</Dialog>'.length

// The button for the second dialog
const btn2 = `                <Button onClick={() => setShowLoginDialog(true)}>
                  <User className="h-4 w-4 mr-2" />
                  {t.login}
                </Button>`

// Replace dialog 2
code = code.substring(0, dialog2Start) + btn2 + code.substring(dialog2End)

// Replace dialog 1
code = code.substring(0, dialog1Start) + btn1 + code.substring(dialog1End)

// Append fullDialog right before the final </div>
const lastDiv = code.lastIndexOf('</div>\n  )\n}')
code = code.substring(0, lastDiv) + fullDialog + '\n      ' + code.substring(lastDiv)

fs.writeFileSync('f:/Ezaz/Frontend/app/page.tsx', code)
